"""Records the lines of the story, listed in voices.json by the tests of the site.

Only what is missing is recorded, and recordings nobody uses are deleted. To
record a line again, delete its file first. See README.md.

    python story.py --models <folder>
"""

import argparse
import json
from pathlib import Path

from generate import GOOD_ENOUGH, load_listener, load_voice, mistakes, mp3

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
    parser.add_argument("--models", type=Path, required=True)
    args = parser.parse_args()

    lines = json.loads(LINES.read_text("utf-8"))
    FOLDER.mkdir(parents=True, exist_ok=True)
    for old in FOLDER.glob("*.mp3"):
        if old.name not in {line["file"] for line in lines}:
            old.unlink()

    speak = load_voice(args.models)
    listeners = {}
    for line in lines:
        who, text, path = line["who"], line["text"], FOLDER / line["file"]
        if path.exists():
            continue
        language = line["file"].split("-")[1]
        if language not in listeners:
            listeners[language] = load_listener(args.models, language)
        best = None
        for take in range(TAKES):
            samples, rate = speak(SAY.get(text, text), who, language, take)
            heard = listeners[language](samples, rate)
            score = mistakes(text, heard)
            if best is None or score < best[0]:
                best = score, samples, rate, heard, take
            if score <= GOOD_ENOUGH:
                break
        score, samples, rate, heard, take = best
        path.write_bytes(mp3(samples, rate))
        print(f"{who} | {score:.2f} | take {take + 1} | {len(samples) / rate:.1f}s | {text} | {heard}", flush=True)


if __name__ == "__main__":
    main()
