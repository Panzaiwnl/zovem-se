package tts

import (
	"bytes"
	"context"
	"encoding/xml"
	"errors"
	"fmt"
	"io"
	"net/http"
	"regexp"
	"strings"
	"time"
)

const maxAudioBytes = 5 << 20

// azureVoices has the neural voices of a woman and of a man for each language
// taught.
var azureVoices = map[string]struct{ woman, man string }{
	"hr":    {"hr-HR-GabrijelaNeural", "hr-HR-SreckoNeural"},
	"es-AR": {"es-AR-ElenaNeural", "es-AR-TomasNeural"},
	"pt-BR": {"pt-BR-FranciscaNeural", "pt-BR-AntonioNeural"},
	"it":    {"it-IT-ElsaNeural", "it-IT-DiegoNeural"},
	"en-GB": {"en-GB-SoniaNeural", "en-GB-RyanNeural"},
	"ja":    {"ja-JP-NanamiNeural", "ja-JP-KeitaNeural"},
	"fr-FR": {"fr-FR-DeniseNeural", "fr-FR-HenriNeural"},
}

var azureRegion = regexp.MustCompile(`^[a-z0-9]+$`)

// Azure generates speech with Azure AI Speech.
type Azure struct {
	url    string
	key    string
	client *http.Client
}

// NewAzure returns a provider for a key and its region, such as "brazilsouth".
func NewAzure(key, region string) (*Azure, error) {
	if !azureRegion.MatchString(region) {
		return nil, errors.New("AZURE_SPEECH_REGION must be a region name such as brazilsouth")
	}
	return &Azure{
		url:    "https://" + region + ".tts.speech.microsoft.com/cognitiveservices/v1",
		key:    key,
		client: &http.Client{Timeout: 15 * time.Second},
	}, nil
}

func (a *Azure) Voice(speaker Speaker, language string) (string, bool) {
	voices, ok := azureVoices[language]
	if speaker == Julian || speaker == Facundo || speaker == Archie || speaker == Remy {
		return voices.man, ok
	}
	return voices.woman, ok
}

func (a *Azure) Synthesize(ctx context.Context, voice, text string, ratePercent int) ([]byte, error) {
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, a.url, strings.NewReader(ssml(voice, text, ratePercent)))
	if err != nil {
		return nil, err
	}
	req.Header.Set("Ocp-Apim-Subscription-Key", a.key)
	req.Header.Set("Content-Type", "application/ssml+xml")
	req.Header.Set("X-Microsoft-OutputFormat", "audio-24khz-48kbitrate-mono-mp3")
	req.Header.Set("User-Agent", "flashcards")

	res, err := a.client.Do(req)
	if err != nil {
		return nil, err
	}
	defer res.Body.Close()
	if res.StatusCode != http.StatusOK {
		return nil, fmt.Errorf("azure speech answered %s", res.Status)
	}
	audio, err := io.ReadAll(io.LimitReader(res.Body, maxAudioBytes+1))
	if err != nil {
		return nil, err
	}
	if len(audio) == 0 || len(audio) > maxAudioBytes {
		return nil, fmt.Errorf("azure speech sent %d bytes of audio", len(audio))
	}
	return audio, nil
}

func ssml(voice, text string, ratePercent int) string {
	var escaped bytes.Buffer
	_ = xml.EscapeText(&escaped, []byte(text)) // a buffer never fails
	// Voice names start with their locale: hr-HR-GabrijelaNeural.
	locale := voice[:strings.LastIndexByte(voice, '-')]
	return fmt.Sprintf(
		`<speak version="1.0" xmlns="http://www.w3.org/2001/10/synthesis" xml:lang="%s"><voice name="%s"><prosody rate="%+d%%">%s</prosody></voice></speak>`,
		locale, voice, ratePercent-100, escaped.String())
}
