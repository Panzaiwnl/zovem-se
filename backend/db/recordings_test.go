package db

import (
	"slices"
	"testing"

	"zovemse/backend/internal/tts"
)

// Each character has a voice of their own, so every card needs a recording by
// whoever says it. The others say cards too, in the decks of the story.
func TestCardsAreRecorded(t *testing.T) {
	others := map[string]struct {
		speaker tts.Speaker
		decks   []string // none for all of them
	}{
		"pt-hr": {tts.Julian, nil},
		"hr-pt": {tts.Kat, nil},
		"pt-it": {tts.Julian, nil},
		"it-pt": {tts.Maggie, nil},
		"pt-es": {tts.Julian, []string{"futebol", "transporte", "compras"}},
		"pt-en": {tts.Julian, []string{"cumprimentos", "transporte", "pub"}},
		"pt-ja": {tts.Julian, nil},
		"hr-ja": {tts.Kat, nil},
		"ja-pt": {tts.Kimiko, nil},
		"pt-fr": {tts.Julian, nil},
		"fr-pt": {tts.Remy, nil},
	}
	for _, code := range courseFiles {
		c, err := loadCourse(contentFiles, code)
		if err != nil {
			t.Fatal(err)
		}
		other, inStory := others[code]
		for _, d := range c.decks {
			speakers := []tts.Speaker{tts.SpeakerOf(c.target)}
			if inStory && (other.decks == nil || slices.Contains(other.decks, d.slug)) {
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
