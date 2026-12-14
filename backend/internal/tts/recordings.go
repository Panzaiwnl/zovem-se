package tts

import (
	"crypto/sha256"
	"embed"
	"fmt"
)

// Phrases recorded in advance with an open voice, one folder per language.
// They cover languages most browsers cannot read. Made by tools/voice.
//
//go:embed recordings
var recordings embed.FS

// Recording returns the text read in advance at the natural speed, as MP3.
func Recording(language, text string) ([]byte, bool) {
	name := fmt.Sprintf("%x", sha256.Sum256([]byte(text)))[:16]
	audio, err := recordings.ReadFile("recordings/" + language + "/" + name + ".mp3")
	return audio, err == nil
}

// HasRecordings tells if the official phrases of a language were recorded.
func HasRecordings(language string) bool {
	entries, err := recordings.ReadDir("recordings/" + language)
	return err == nil && len(entries) > 0
}
