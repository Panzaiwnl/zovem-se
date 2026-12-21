package httpapi

import (
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"log/slog"
	"math"
	"net/http"
	"strconv"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"

	"zovemse/backend/internal/store"
	"zovemse/backend/internal/tts"
)

// speakCard answers with the card read aloud. The frontend falls back to the
// voice of the browser on any error.
func (s *server) speakCard(w http.ResponseWriter, r *http.Request) {
	card, err := uuid.Parse(r.URL.Query().Get("card"))
	if err != nil {
		writeCardNotFound(w)
		return
	}
	rate := 1.0
	if v := r.URL.Query().Get("rate"); v != "" {
		rate, err = strconv.ParseFloat(v, 64)
		if err != nil || !(rate*100 >= tts.MinRate && rate*100 <= tts.MaxRate) {
			writeInvalidSpeechRate(w)
			return
		}
	}
	spoken, err := s.q.GetSpokenCard(r.Context(), store.GetSpokenCardParams{CardID: card, UserID: currentUser(r).ID})
	if errors.Is(err, pgx.ErrNoRows) {
		writeCardNotFound(w)
		return
	}
	if err != nil {
		internalError(w, r, err)
		return
	}

	speaker := tts.Speaker(r.URL.Query().Get("voice"))
	if !speaker.Valid() {
		speaker = tts.SpeakerOf(spoken.TargetLanguage)
	}

	// Steps of 10% keep the number of recordings of each phrase small.
	percent := int(math.Round(rate*10)) * 10
	speech, err := s.tts.Speak(r.Context(), speaker, spoken.TargetLanguage, spoken.Text, percent)
	if err != nil {
		if !errors.Is(err, tts.ErrUnavailable) {
			slog.ErrorContext(r.Context(), "speak card", "error", err)
			writeError(w, http.StatusBadGateway, "tts_failed", "Não foi possível gerar a voz agora.")
			return
		}
		if tts.HasRecordings(spoken.TargetLanguage) {
			// Only this card is missing: players must keep asking for the others.
			writeError(w, http.StatusServiceUnavailable, "tts_not_recorded", "Essa ficha não tem gravação.")
			return
		}
		writeError(w, http.StatusServiceUnavailable, "tts_unavailable", "Não há voz disponível para esse idioma.")
		return
	}
	w.Header().Set("X-Speech-Rate", strconv.FormatFloat(float64(speech.RatePercent)/100, 'f', -1, 64))
	if spoken.Official {
		sum := sha256.Sum256(speech.MP3)
		etag := `"` + hex.EncodeToString(sum[:16]) + `"`
		w.Header().Set("Cache-Control", "private, no-cache")
		w.Header().Set("ETag", etag)
		if r.Header.Get("If-None-Match") == etag {
			w.WriteHeader(http.StatusNotModified)
			return
		}
	} else {
		// Own cards can be edited in place under the same id.
		w.Header().Set("Cache-Control", "private, no-store")
	}
	w.Header().Set("Content-Type", "audio/mpeg")
	w.Header().Set("Content-Length", strconv.Itoa(len(speech.MP3)))
	_, _ = w.Write(speech.MP3)
}
