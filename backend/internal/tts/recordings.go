package tts

import (
	"crypto/sha256"
	"embed"
	"fmt"
)

// Phrases recorded in advance with an open voice, in one folder per character
// and language, so that each character always sounds the same. Made by
// tools/voice.
//
//go:embed recordings
var recordings embed.FS

// Recording returns the text read in advance by a character at the natural
// speed, as MP3.
func Recording(speaker Speaker, language, text string) ([]byte, bool) {
	name := fmt.Sprintf("%x", sha256.Sum256([]byte(text)))[:16]
	audio, err := recordings.ReadFile("recordings/" + string(speaker) + "/" + language + "/" + name + ".mp3")
	return audio, err == nil
}

// HasRecordings tells if the official phrases of a language were recorded.
func HasRecordings(language string) bool {
	entries, err := recordings.ReadDir("recordings/" + string(SpeakerOf(language)) + "/" + language)
	return err == nil && len(entries) > 0
}
