// Package tts turns phrases into speech and keeps the audio, so that each
// phrase is generated only once.
package tts

import (
	"context"
	"crypto/sha256"
	"errors"
	"fmt"
	"log/slog"

	"github.com/jackc/pgx/v5"

	"zovemse/backend/internal/store"
)

// ErrUnavailable means there is no voice service, or none for the language.
var ErrUnavailable = errors.New("tts: no voice available")

// Slowest and fastest speeds, where 100 is the natural one.
const (
	MinRate = 50
	MaxRate = 150
)

// Provider generates speech with a voice service.
type Provider interface {
	// Voice returns the voice of a character for a language tag such as "hr"
	// or "pt-BR".
	Voice(speaker Speaker, language string) (voice string, ok bool)
	// Synthesize returns the text read by the voice, as MP3.
	Synthesize(ctx context.Context, voice, text string, ratePercent int) ([]byte, error)
}

type Service struct {
	q        *store.Queries
	provider Provider
}

// NewService returns a service without voices when provider is nil.
func NewService(db store.DBTX, provider Provider) *Service {
	return &Service{q: store.New(db), provider: provider}
}

// Speech is a phrase read aloud.
type Speech struct {
	MP3 []byte
	// RatePercent is the speed of the audio. It may not be the one asked for,
	// and then the player has to speed it up or slow it down.
	RatePercent int
}

// Speak reads the text with the voice of a character: the one recorded in
// advance or, for what was not recorded, the one of the voice service.
func (s *Service) Speak(ctx context.Context, speaker Speaker, language, text string, ratePercent int) (Speech, error) {
	if recording, ok := Recording(speaker, language, text); ok {
		return Speech{MP3: recording, RatePercent: 100}, nil
	}
	ratePercent = min(max(ratePercent, MinRate), MaxRate)
	audio, err := s.generate(ctx, speaker, language, text, ratePercent)
	if err == nil {
		return Speech{MP3: audio, RatePercent: ratePercent}, nil
	}
	// Another voice is better than none.
	recording, ok := Recording(SpeakerOf(language), language, text)
	if !ok {
		return Speech{}, err
	}
	if !errors.Is(err, ErrUnavailable) {
		slog.ErrorContext(ctx, "voice service failed, using a recording", "error", err)
	}
	return Speech{MP3: recording, RatePercent: 100}, nil
}

// generate uses the voice service, at most once for each phrase.
func (s *Service) generate(ctx context.Context, speaker Speaker, language, text string, ratePercent int) ([]byte, error) {
	if s.provider == nil {
		return nil, ErrUnavailable
	}
	voice, ok := s.provider.Voice(speaker, language)
	if !ok {
		return nil, ErrUnavailable
	}
	rate := float64(ratePercent) / 100
	hash := fmt.Sprintf("%x", sha256.Sum256([]byte(text)))

	audio, err := s.q.GetCachedAudio(ctx, store.GetCachedAudioParams{TextHash: hash, Voice: voice, Rate: rate})
	if err == nil {
		return audio, nil
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		return nil, fmt.Errorf("read audio cache: %w", err)
	}

	audio, err = s.provider.Synthesize(ctx, voice, text, ratePercent)
	if err != nil {
		return nil, fmt.Errorf("generate speech: %w", err)
	}
	err = s.q.SaveAudio(ctx, store.SaveAudioParams{TextHash: hash, Voice: voice, Rate: rate, Audio: audio})
	if err != nil {
		// The person can still listen to it.
		slog.ErrorContext(ctx, "save audio", "error", err)
	}
	return audio, nil
}
