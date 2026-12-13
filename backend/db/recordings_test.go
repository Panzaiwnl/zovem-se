package db

import (
	"testing"

	"zovemse/backend/internal/tts"
)

// Few browsers can read Croatian, so every Croatian card needs a recording.
func TestCroatianCardsAreRecorded(t *testing.T) {
	c, err := loadCourse(contentFiles, "pt-hr")
	if err != nil {
		t.Fatal(err)
	}
	for _, d := range c.decks {
		for _, card := range d.cards {
			text := card.front
			if card.speak != nil {
				text = *card.speak
			}
			if _, ok := tts.Recording(c.target, text); !ok {
				t.Errorf("%q has no recording: run tools/voice/generate.py", text)
			}
		}
	}
}
