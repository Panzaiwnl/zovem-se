"""Records the lines of the story, listed in voices.json by the tests of the site.

Only what is missing is recorded, and recordings nobody uses are deleted. To
record a line again, delete its file first. See README.md.

    python story.py --models <folder>
"""

import argparse
import json
from pathlib import Path

from generate import best_take, in_turns, load_eleven, load_listener, load_voice, mp3

SITE = Path(__file__).resolve().parents[2] / "frontend/src"
LINES = SITE / "features/story/content/voices.json"
FOLDER = SITE / "assets/voices/story"
TAKES = 6
# What the voice reads when it says the line on the screen wrong. With a capital
# letter, for one, it reads the đ of a word on its own as a plain d.
SAY = {
    "Đak.": "đak",
    "Džep.": "džep",
    "Konj.": "konj",
    "Kuća.": "kuća",
    "Sad ti!": "Sad, ti!",
    "Sad ti pitaj gospođu.": "Sad, ti pitaj gospođu.",
    "Zašto „Vi“, a ne „ti“?": "Zašto Vi, a ne ti?",
    "Eki…?": "えき？",
    "ねこ": "ネコ！",
    "すし。し、は「xi」。": "寿司。シー、は、シー。",
    "すし。し、は「ši」。": "寿司。シー、は、シー。",
    "パン？「pão」？": "パン？ パウン！",
    "No Rio, a gente fala assim: E aí? Coé? Fala, mermão!": "No Rio, a gente fala assim: E aí? Cohé? Fala, mermão!",
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--models", type=Path, required=True, help="the open voice and the recognizer")
    parser.add_argument("--open-voice", action="store_true", help="record with the open voice, without ElevenLabs")
    parser.add_argument("--check-later", action="store_true", help="do not listen back to each line, which is much faster")
    args = parser.parse_args()

    lines = json.loads(LINES.read_text("utf-8"))
    FOLDER.mkdir(parents=True, exist_ok=True)
    for old in FOLDER.glob("*.mp3"):
        if old.name not in {line["file"] for line in lines}:
            old.unlink()

    speak = load_voice(args.models) if args.open_voice else load_eleven()
    listeners = {}
    missing = [line for line in lines if not (FOLDER / line["file"]).exists()]
    for language in {line["file"].split("-")[1] for line in missing}:
        listeners[language] = None if args.check_later else load_listener(args.models, language)

    def one(line):
        who, text, path = line["who"], line["text"], FOLDER / line["file"]
        language = line["file"].split("-")[1]
        samples, rate, heard, take, score, rise = best_take(text, SAY.get(text, text), who, language, speak, listeners[language], TAKES)
        path.write_bytes(mp3(samples, rate))
        ends = "" if rise is None else f" | ends {rise:.2f}"
        print(f"{who} | {score:.2f} | take {take + 1}{ends} | {len(samples) / rate:.1f}s | {text} | {heard}", flush=True)

    in_turns(one, missing)


if __name__ == "__main__":
    main()
