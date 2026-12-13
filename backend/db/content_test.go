package db

import (
	"io/fs"
	"regexp"
	"strings"
	"testing"
	"testing/fstest"
)

func TestContentFiles(t *testing.T) {
	found, err := fs.Glob(contentFiles, "content/*.txt")
	if err != nil || len(found) != len(courseFiles) {
		t.Errorf("content has %d files but courseFiles lists %d (%v)", len(found), len(courseFiles), err)
	}
	sentence := regexp.MustCompile(`[.!?]"?( |$)`)
	for _, code := range courseFiles {
		c, err := loadCourse(contentFiles, code)
		if err != nil {
			t.Error(err)
			continue
		}
		sampleFound := false
		for _, d := range c.decks {
			if len(d.cards) == 0 {
				t.Errorf("%s: deck %s is empty", code, d.slug)
			}
			for _, card := range d.cards {
				sampleFound = sampleFound || card.front == c.sample
				if card.note != nil && len(sentence.FindAllString(*card.note, -1)) > 2 {
					t.Errorf("%s: note of %q has more than two sentences", code, card.front)
				}
			}
		}
		if !sampleFound {
			t.Errorf("%s: sample card %q does not exist", code, c.sample)
		}
	}
}

func TestLoadCourseRejectsMistakes(t *testing.T) {
	const head = "@ x | a | b | n | p | s\n# d | s | Deck\n"
	for name, body := range map[string]string{
		"unknown register":       "a | b | c | | giria padrao",
		"missing region":         "a | b | c | | rua",
		"missing translation":    "a | b | | | rua padrao",
		"profanity without note": "a | b | c | | rua padrao 2",
		"profanity out of range": "a | b | c | | rua padrao 4 | note",
		"duplicate front":        "a | b | c | | rua padrao\nA | b | c | | rua padrao",
		"too few columns":        "a | b | c",
	} {
		files := fstest.MapFS{"content/x.txt": {Data: []byte(head + body)}}
		if _, err := loadCourse(files, "x"); err == nil || !strings.HasPrefix(err.Error(), "x.txt:") {
			t.Errorf("%s: got error %v", name, err)
		}
	}
}
