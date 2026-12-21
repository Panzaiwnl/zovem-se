"""Records the official cards with an open voice for each character.

Run it again after changing the text of a card: only what is missing is
recorded, and recordings nobody uses are deleted. See README.md.

    python generate.py --models <folder> [<character>/<language>...]
"""

import argparse
import hashlib
import json
import os
import re
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

import lameenc
import numpy as np
import sherpa_onnx as sherpa

ROOT = Path(__file__).resolve().parents[2] / "backend"
TTS = "sherpa-onnx-supertonic-3-tts-int8-2026-05-11"
ASR = "sherpa-onnx-whisper-small"
# Which of the ten voices of the model each character has. 0 to 4 are women.
VOICES = {"julian": 5, "kat": 4, "maggie": 0, "facundo": 9, "archie": 7, "kimiko": 2, "remy": 8}
# Who says the cards of each course. Whoever the language belongs to says all of
# them, and the others only where they talk in the story. A course may be cut
# down to one deck: course/deck.
PLAN = {
    "kat/hr": ["pt-hr"],
    "julian/hr": ["pt-hr"],
    "julian/pt-BR": ["hr-pt", "es-pt", "it-pt", "en-pt", "ja-pt", "fr-pt"],
    "kat/pt-BR": ["hr-pt"],
    "maggie/pt-BR": ["it-pt"],
    "kimiko/pt-BR": ["ja-pt"],
    "facundo/es-AR": ["pt-es"],
    "julian/es-AR": ["pt-es/futebol", "pt-es/transporte", "pt-es/compras"],
    "archie/en-GB": ["pt-en"],
    "julian/en-GB": ["pt-en/cumprimentos", "pt-en/transporte", "pt-en/pub"],
    "maggie/it": ["pt-it"],
    "julian/it": ["pt-it"],
    "kimiko/ja": ["pt-ja", "hr-ja"],
    "kat/ja": ["hr-ja"],
    "julian/ja": ["pt-ja"],
    "remy/fr-FR": ["pt-fr"],
    "julian/fr-FR": ["pt-fr"],
    "remy/pt-BR": ["fr-pt"],
}
TAKES = 4
GOOD_ENOUGH = 0.15
# The voices of each character at ElevenLabs, which records the official cards
# now. The open voices above stay for recording without an account.
ELEVEN_VOICES = {
    "julian": "xaYEgNJAMzIbdupVlfDq",
    "kat": "2ZF8KaOKIbyb4JqexNso",
    "facundo": "txi9LWuE8tUdrmjnPriY",
    "archie": "J6fZJ9oZVkfNAzrfGJiQ",
    "maggie": "vQ4VsFS4R5ChYsyWm95H",
    "kimiko": "nLem4vre0WX4FpjUOmml",
    "remy": "vRlSfwHNbnvmJgGM7Bqc",
}
ELEVEN_MODEL = "eleven_v4"
ELEVEN_RATE = 24000
# Most of the time goes waiting for ElevenLabs, so several lines go at once.
TOGETHER = 10
# Spellings the open voice needed ("Cohé" so it would not say "quê"). The
# ElevenLabs voices read the real word.
OPEN_VOICE_ONLY = {"Cohé": "Coé", "cohé": "coé", "Cahô": "Caô", "cahôô": "caô", "cahô": "caô"}
# The open voice raises the end of a question asked twice ("??"); ElevenLabs
# does not need it.
ASK_TWICE = True


def load_voice(models):
    folder = models / TTS
    config = sherpa.OfflineTtsSupertonicModelConfig(
        duration_predictor=str(folder / "duration_predictor.int8.onnx"),
        text_encoder=str(folder / "text_encoder.int8.onnx"),
        vector_estimator=str(folder / "vector_estimator.int8.onnx"),
        vocoder=str(folder / "vocoder.int8.onnx"),
        tts_json=str(folder / "tts.json"),
        unicode_indexer=str(folder / "unicode_indexer.bin"),
        voice_style=str(folder / "voice.bin"),
    )
    tts = sherpa.OfflineTts(sherpa.OfflineTtsConfig(model=sherpa.OfflineTtsModelConfig(supertonic=config, num_threads=4)))

    def speak(text, voice, language, take):
        text = text.replace("\u00a0", " ")  # French has spaces that never break
        options = sherpa.GenerationConfig()
        options.sid = VOICES[voice]
        options.speed = 1 - 0.05 * take  # a little slower on each new take
        options.num_steps = 8
        options.extra = {"lang": language}
        audio = tts.generate(text, options)
        seconds = len(audio.samples) / audio.sample_rate
        if seconds > 2 + 0.12 * len(text):
            # The model sometimes plans many seconds for a short phrase and
            # fills them with noise. Ask for the time it should take.
            options.speed *= seconds / (0.6 + 0.07 * len(text))
            audio = tts.generate(text, options)
        return trim(np.array(audio.samples, dtype=np.float32), audio.sample_rate), audio.sample_rate

    return speak


def api_key():
    """ELEVENLABS_API_KEY, from the environment or from the .env beside this file."""
    if os.environ.get("ELEVENLABS_API_KEY"):
        return os.environ["ELEVENLABS_API_KEY"]
    env = Path(__file__).with_name(".env")
    if env.exists():
        for line in env.read_text("utf-8").splitlines():
            name, _, value = line.partition("=")
            if name.strip() == "ELEVENLABS_API_KEY":
                return value.strip().strip('"').strip("'")
    raise SystemExit("ELEVENLABS_API_KEY is missing: put it in tools/voice/.env (never in git).")


def load_eleven():
    """Speaks with each character's ElevenLabs voice. Every call is a new take."""
    global ASK_TWICE
    ASK_TWICE = False
    key = api_key()
    with_language = [True]

    def request(text, voice, language):
        body = {"text": text, "model_id": ELEVEN_MODEL}
        if with_language[0]:
            body["language_code"] = language
        req = urllib.request.Request(
            f"https://api.elevenlabs.io/v1/text-to-speech/{ELEVEN_VOICES[voice]}?output_format=pcm_{ELEVEN_RATE}",
            data=json.dumps(body).encode(), method="POST",
            headers={"xi-api-key": key, "Content-Type": "application/json"},
        )
        with urllib.request.urlopen(req, timeout=60) as res:
            return res.read()

    def speak(text, voice, language, take):
        for old, new in OPEN_VOICE_ONLY.items():
            text = text.replace(old, new)
        text = text.replace("\u00a0", " ")
        text = text.replace(" / ", ", ")  # or it reads the bar aloud: "ele barra ela"
        for attempt in range(9):
            try:
                pcm = request(text, voice, language)
                break
            except urllib.error.HTTPError as err:
                detail = err.read().decode("utf-8", "replace")
                if err.code in (400, 422) and with_language[0] and "language" in detail:
                    with_language[0] = False  # this model picks the language itself
                    continue
                if err.code in (429, 500, 502, 503, 504) and attempt < 8:
                    time.sleep(min(2 ** attempt, 20))
                    continue
                raise RuntimeError(f"ElevenLabs {err.code}: {detail[:300]}")
            except (urllib.error.URLError, TimeoutError):
                if attempt == 8:
                    raise
                time.sleep(min(2 ** attempt, 20))
        samples = np.frombuffer(pcm, dtype="<i2").astype(np.float32) / 32768
        return trim(samples, ELEVEN_RATE), ELEVEN_RATE

    return speak


def load_listener(models, language):
    prefix = str(models / ASR / "small-")
    recognizer = sherpa.OfflineRecognizer.from_whisper(
        encoder=prefix + "encoder.int8.onnx", decoder=prefix + "decoder.int8.onnx",
        tokens=prefix + "tokens.txt", language=language, num_threads=4,
    )

    one_at_a_time = threading.Lock()

    def listen(samples, rate):
        silence = np.zeros(rate // 3, dtype=np.float32)
        with one_at_a_time:
            stream = recognizer.create_stream()
            stream.accept_waveform(rate, np.concatenate([silence, samples, silence]))
            recognizer.decode_stream(stream)
            return stream.result.text.strip()

    return listen


def trim(samples, rate):
    """Cuts the silence around the phrase and evens out the volume."""
    peak = np.abs(samples).max(initial=0)
    if peak == 0:
        return samples
    loud = np.flatnonzero(np.abs(samples) > peak * 0.02)
    margin = rate // 12
    return samples[max(0, loud[0] - margin):loud[-1] + margin] * (0.89 / peak)


def mp3(samples, rate):
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(64)
    encoder.set_in_sample_rate(rate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    encoder.silence()
    pcm = (np.clip(samples, -1, 1) * 32767).astype(np.int16)
    return bytes(encoder.encode(pcm.tobytes()) + encoder.flush())


# Questions with a question word ("Where...?") may end going down. The others,
# answered with yes or no, have to end going up.
QUESTION_WORDS = {
    "pt": r"o que|que|quem|como|onde|aonde|quando|quanto|quantos|quantas|qual|quais|por que|pra que|cadê|de onde|de que|com quem|com que|coé|e aí",
    "es": r"qué|quién|cómo|dónde|adónde|cuándo|cuánto|cuántos|cuál|por qué|de dónde|de qué|a qué|con qué|en qué|para qué",
    "fr": r"qu|que|quoi|qui|comment|où|quand|combien|pourquoi|quel|quelle|d'où|à quelle",
    "it": r"che|cosa|chi|come|dove|quando|quanto|quanti|quale|perché|di dove|a che",
    "en": r"what|where|how|who|when|why|which|whose|what's|where's|how's",
    "hr": r"što|šta|kako|gdje|kad|kada|koliko|tko|zašto|koji|koja|koje|čime|odakle|kamo",
}
RISES = 1.1


def asks_yes_or_no(text, language):
    words = QUESTION_WORDS.get(language)
    start = text.strip().lstrip("¿¡«\u00a0 ").lower()
    return bool(words) and text.rstrip().endswith("?") and not re.match(rf"({words})\b", start)


def pitch(samples, rate):
    """Pitch in Hz of each voiced 40 ms frame, every 10 ms (0 when unvoiced)."""
    x = samples.astype(np.float64)
    size, hop = int(0.04 * rate), int(0.01 * rate)
    lo, hi = int(rate / 400), int(rate / 70)
    loud = np.sqrt(np.mean(x**2)) * 0.5
    out = []
    for start in range(0, len(x) - size, hop):
        f = x[start:start + size]
        if np.sqrt(np.mean(f**2)) < loud:
            out.append(0.0)
            continue
        f = f - f.mean()
        ac = np.correlate(f, f, "full")[size - 1:]
        if ac[0] <= 0:
            out.append(0.0)
            continue
        lag = lo + int(np.argmax(ac[lo:hi]))
        out.append(rate / lag if ac[lag] / ac[0] > 0.45 else 0.0)
    return np.array(out)


def ending(samples, rate):
    """The pitch at the end over the pitch before it: above 1 ends going up."""
    p = pitch(samples, rate)
    voiced = np.flatnonzero(p > 0)
    if len(voiced) < 10:
        return 1.0
    tail = p[voiced[-max(4, len(voiced) // 6):]]
    body = p[voiced[: int(len(voiced) * 0.7)]]
    return float(np.median(tail) / np.median(body))


def best_take(text, said, voice, language, speak, listen, takes):
    """Records takes until one is understood and, in a yes/no question, ends
    going up. Asked twice ("??"), the voice raises the end far more often; the
    screen keeps one mark."""
    asking = asks_yes_or_no(text, language)
    if asking and ASK_TWICE:
        said = said.rstrip("?") + "??"
    best = None
    for take in range(takes * 2 if asking and ASK_TWICE else takes):
        # Each take is a little slower; questions go through the speeds twice.
        samples, rate = speak(said, voice, language, take % takes)
        heard = listen(samples, rate) if listen else "(not checked)"
        score = mistakes(text, heard) if listen else 0.0
        rise = ending(samples, rate) if asking else None
        key = (score > GOOD_ENOUGH, asking and rise < RISES, score, -(rise or 0))
        if best is None or key < best[0]:
            best = key, samples, rate, heard, take, score, rise
        if not key[0] and not key[1]:
            break
    _, samples, rate, heard, take, score, rise = best
    return samples, rate, heard, take, score, rise


def mistakes(wanted, heard):
    """Share of the letters that were not understood."""
    a, b = (re.sub(r"[\W_]", "", s.lower()) for s in (wanted, heard))
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        previous, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            previous, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, previous + (x != y))
    return row[-1] / max(1, len(a))


def texts(source):
    """What the voice reads on each card, as in db/content.go."""
    course, _, only = source.partition("/")
    deck = ""
    for line in (ROOT / "db/content" / f"{course}.txt").read_text("utf-8").splitlines():
        line = line.strip()
        if line.startswith("#"):
            deck = line[1:].split("|")[0].strip()
        elif line and line[0] != "@" and only in ("", deck):
            fields = [f.strip() for f in line.split("|")]
            yield fields[6] if len(fields) > 6 and fields[6] else fields[0]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("parts", nargs="*", help="such as julian/it; everything without it")
    parser.add_argument("--models", type=Path, required=True, help="the open voice and the recognizer")
    parser.add_argument("--open-voice", action="store_true", help="record with the open voice, without ElevenLabs")
    parser.add_argument("--check-later", action="store_true", help="do not listen back to each line, which is much faster")
    args = parser.parse_args()

    speak = load_voice(args.models) if args.open_voice else load_eleven()
    for part in args.parts or PLAN:
        record(part, speak, None if args.check_later else args.models)


def record(part, speak, models):
    voice, tag = part.split("/")
    language = tag[:2]
    folder = ROOT / "internal/tts/recordings" / part
    folder.mkdir(parents=True, exist_ok=True)
    wanted = {hashlib.sha256(t.encode()).hexdigest()[:16] + ".mp3": t for c in PLAN[part] for t in texts(c)}
    for old in folder.glob("*.mp3"):
        if old.name not in wanted:
            old.unlink()

    listen = load_listener(models, language) if models else None

    def one(item):
        name, text = item
        samples, rate, heard, take, score, rise = best_take(text, text, voice, language, speak, listen, TAKES)
        (folder / name).write_bytes(mp3(samples, rate))
        ends = "" if rise is None else f" | ends {rise:.2f}"
        print(f"{part} | {score:.2f} | take {take + 1}{ends} | {len(samples) / rate:.1f}s | {text} | {heard}", flush=True)

    in_turns(one, [item for item in wanted.items() if not (folder / item[0]).exists()])


def in_turns(work, items):
    """Does several at once with ElevenLabs, and one by one with the open voice,
    which already uses the whole processor. Stops at the first error."""
    pool = ThreadPoolExecutor(1 if ASK_TWICE else TOGETHER)
    try:
        for _ in pool.map(work, items):
            pass
    finally:
        pool.shutdown(cancel_futures=True)


if __name__ == "__main__":
    main()
