"""Records the official cards of a language with an open voice.

Run it again after changing the text of a card: only what is missing is
recorded, and recordings nobody uses are deleted. See README.md.

    python generate.py <language> <course>... --models <folder>
"""

import argparse
import hashlib
import re
from pathlib import Path

import lameenc
import numpy as np
import sherpa_onnx as sherpa

ROOT = Path(__file__).resolve().parents[2] / "backend"
TTS = "sherpa-onnx-supertonic-3-tts-int8-2026-05-11"
ASR = "sherpa-onnx-whisper-small"
VOICE = 4  # the best understood in Croatian of the ten voices
TAKES = 4
GOOD_ENOUGH = 0.15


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

    def speak(text, language, take):
        options = sherpa.GenerationConfig()
        options.sid = VOICE
        options.speed = 1 - 0.05 * take  # a little slower on each new take
        options.num_steps = 8
        options.extra = {"lang": language}
        audio = tts.generate(text, options)
        return trim(np.array(audio.samples, dtype=np.float32), audio.sample_rate), audio.sample_rate

    return speak


def load_listener(models, language):
    prefix = str(models / ASR / "small-")
    recognizer = sherpa.OfflineRecognizer.from_whisper(
        encoder=prefix + "encoder.int8.onnx", decoder=prefix + "decoder.int8.onnx",
        tokens=prefix + "tokens.txt", language=language, num_threads=4,
    )

    def listen(samples, rate):
        silence = np.zeros(rate // 3, dtype=np.float32)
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


def mistakes(wanted, heard):
    """Share of the letters that were not understood."""
    a, b = (re.sub(r"[\W_]", "", s.lower()) for s in (wanted, heard))
    row = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        previous, row[0] = row[0], i
        for j, y in enumerate(b, 1):
            previous, row[j] = row[j], min(row[j] + 1, row[j - 1] + 1, previous + (x != y))
    return row[-1] / max(1, len(a))


def texts(course):
    """What the voice reads on each card, as in db/content.go."""
    for line in (ROOT / "db/content" / f"{course}.txt").read_text("utf-8").splitlines():
        line = line.strip()
        if line and line[0] not in "@#":
            fields = [f.strip() for f in line.split("|")]
            yield fields[6] if len(fields) > 6 and fields[6] else fields[0]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("language")
    parser.add_argument("courses", nargs="+")
    parser.add_argument("--models", type=Path, required=True)
    args = parser.parse_args()

    folder = ROOT / "internal/tts/recordings" / args.language
    folder.mkdir(parents=True, exist_ok=True)
    wanted = {hashlib.sha256(t.encode()).hexdigest()[:16] + ".mp3": t for c in args.courses for t in texts(c)}
    for old in folder.glob("*.mp3"):
        if old.name not in wanted:
            old.unlink()

    speak, listen = load_voice(args.models), load_listener(args.models, args.language)
    for name, text in wanted.items():
        if (folder / name).exists():
            continue
        best = None
        for take in range(TAKES):
            samples, rate = speak(text, args.language, take)
            heard = listen(samples, rate)
            score = mistakes(text, heard)
            if best is None or score < best[0]:
                best = score, samples, rate, heard, take
            if score <= GOOD_ENOUGH:
                break
        score, samples, rate, heard, take = best
        (folder / name).write_bytes(mp3(samples, rate))
        print(f"{score:.2f} | take {take + 1} | {len(samples) / rate:.1f}s | {text} | {heard}", flush=True)


if __name__ == "__main__":
    main()
