package db

import (
	"testing"

	"zovemse/backend/internal/tts"
)

// Each character has a voice of their own, so every card needs a recording by
// whoever says it. The others say cards too, in the decks of the story.
func TestCardsAreRecorded(t *testing.T) {
	others := map[string]struct {
		speaker tts.Speaker
		deck    string // empty for all of them
	}{
		"pt-hr": {tts.Julian, "cumprimentos"},
		"hr-pt": {tts.Kat, ""},
		"pt-it": {tts.Julian, ""},
		"it-pt": {tts.Maggie, ""},
		"pt-es": {tts.Julian, "futebol"},
		"pt-en": {tts.Julian, "cumprimentos"},
	}
	for _, code := range courseFiles {
		c, err := loadCourse(contentFiles, code)
		if err != nil {
			t.Fatal(err)
		}
		other, inStory := others[code]
		for _, d := range c.decks {
			speakers := []tts.Speaker{tts.SpeakerOf(c.target)}
			if inStory && (other.deck == "" || other.deck == d.slug) {
				speakers = append(speakers, other.speaker)
			}
			for _, card := range d.cards {
				text := card.front
				if card.speak != nil {
					text = *card.speak
				}
				for _, speaker := range speakers {
					if _, ok := tts.Recording(speaker, c.target, text); !ok {
						t.Errorf("%s: %s did not record %q: run tools/voice/generate.py", code, speaker, text)
					}
				}
			}
		}
	}
}
