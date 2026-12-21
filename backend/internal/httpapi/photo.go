package httpapi

import (
	"bytes"
	"context"
	"errors"
	"image/jpeg"
	"io"
	"mime"
	"net/http"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"

	"zovemse/backend/internal/store"
)

const (
	// The site sends photos of 256 x 256, much lighter than this.
	maxPhotoBytes = 100 << 10
	// Matches the CHECK constraint on avatar_photos.jpeg.
	maxStoredPhotoBytes = 200_000
	maxPhotoSide        = 256
	// photoRateLimit is how many photos a user may send per minute.
	photoRateLimit = 10
)

var (
	errInvalidPhoto  = errors.New("invalid photo")
	errPhotoTooLarge = errors.New("photo too large")
)

// cleanPhoto draws the photo again in a new file. Only the picture goes
// through: whatever else the file had, such as where it was taken, stays out.
func cleanPhoto(raw []byte) ([]byte, error) {
	// The size comes first, as a small file may open into a huge picture.
	size, err := jpeg.DecodeConfig(bytes.NewReader(raw))
	if err != nil || size.Width < 1 || size.Height < 1 || size.Width > maxPhotoSide || size.Height > maxPhotoSide {
		return nil, errInvalidPhoto
	}
	photo, err := jpeg.Decode(bytes.NewReader(raw))
	if err != nil {
		return nil, errInvalidPhoto
	}
	var out bytes.Buffer
	if err := jpeg.Encode(&out, photo, &jpeg.Options{Quality: 85}); err != nil {
		return nil, err
	}
	if out.Len() > maxStoredPhotoBytes {
		return nil, errPhotoTooLarge
	}
	return out.Bytes(), nil
}

// withUserPhotoLock serialises saves and deletes of one user's photo so a
// concurrent delete cannot leave an orphan blob in avatar_photos.
func (s *server) withUserPhotoLock(ctx context.Context, userID uuid.UUID, fn func(q *store.Queries) (store.UserSetting, error)) (store.UserSetting, error) {
	tx, err := s.pool.Begin(ctx)
	if err != nil {
		return store.UserSetting{}, err
	}
	defer func() { _ = tx.Rollback(ctx) }()
	q := s.q.WithTx(tx)
	if err := q.LockUser(ctx, userID); err != nil {
		return store.UserSetting{}, err
	}
	settings, err := fn(q)
	if err != nil {
		return store.UserSetting{}, err
	}
	if err := tx.Commit(ctx); err != nil {
		return store.UserSetting{}, err
	}
	return settings, nil
}

func (s *server) savePhoto(w http.ResponseWriter, r *http.Request) {
	if mt, _, _ := mime.ParseMediaType(r.Header.Get("Content-Type")); mt != "image/jpeg" {
		writeError(w, http.StatusUnsupportedMediaType, "invalid_photo", "Envie a foto em JPEG.")
		return
	}
	raw, err := io.ReadAll(http.MaxBytesReader(w, r.Body, maxPhotoBytes))
	if err != nil {
		var tooLarge *http.MaxBytesError
		if errors.As(err, &tooLarge) {
			writeError(w, http.StatusRequestEntityTooLarge, "photo_too_large", "A foto é grande demais.")
		} else {
			writeInvalidPhoto(w)
		}
		return
	}
	photo, err := cleanPhoto(raw)
	if errors.Is(err, errInvalidPhoto) {
		writeInvalidPhoto(w)
		return
	}
	if errors.Is(err, errPhotoTooLarge) {
		writeError(w, http.StatusRequestEntityTooLarge, "photo_too_large", "A foto é grande demais.")
		return
	}
	if err != nil {
		internalError(w, r, err)
		return
	}
	userID := currentUser(r).ID
	settings, err := s.withUserPhotoLock(r.Context(), userID, func(q *store.Queries) (store.UserSetting, error) {
		return q.SaveAvatarPhoto(r.Context(), store.SaveAvatarPhotoParams{UserID: userID, Jpeg: photo})
	})
	if err != nil {
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, newSettingsResponse(settings))
}

func writeInvalidPhoto(w http.ResponseWriter) {
	writeError(w, http.StatusUnprocessableEntity, "invalid_photo", "Não foi possível abrir essa foto.")
}

func (s *server) deletePhoto(w http.ResponseWriter, r *http.Request) {
	userID := currentUser(r).ID
	settings, err := s.withUserPhotoLock(r.Context(), userID, func(q *store.Queries) (store.UserSetting, error) {
		return q.DeleteAvatarPhoto(r.Context(), userID)
	})
	if err != nil {
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, newSettingsResponse(settings))
}

// getPhoto gives the photo of whoever asks, and of nobody else. Browsers may
// keep it, but ask here each time, so that it does not outlive the session.
func (s *server) getPhoto(w http.ResponseWriter, r *http.Request) {
	s.serveUserPhoto(w, r, currentUser(r).ID)
}

// getUserPhoto serves a user's photo only to themselves or to accepted friends.
func (s *server) getUserPhoto(w http.ResponseWriter, r *http.Request) {
	targetID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
		return
	}
	userID := currentUser(r).ID
	if targetID != userID {
		a, b := orderedPair(userID, targetID)
		ok, err := s.q.AreFriends(r.Context(), store.AreFriendsParams{UserA: a, UserB: b})
		if err != nil {
			internalError(w, r, err)
			return
		}
		if !ok {
			writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
			return
		}
	}
	s.serveUserPhoto(w, r, targetID)
}

func (s *server) serveUserPhoto(w http.ResponseWriter, r *http.Request, userID uuid.UUID) {
	photo, err := s.q.GetAvatarPhoto(r.Context(), userID)
	if errors.Is(err, pgx.ErrNoRows) || err == nil && photo.AvatarPhoto == nil {
		writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
		return
	}
	if err != nil {
		internalError(w, r, err)
		return
	}
	etag := `"` + photo.AvatarPhoto.String() + `"`
	w.Header().Set("Cache-Control", "private, no-cache")
	w.Header().Set("ETag", etag)
	if r.Header.Get("If-None-Match") == etag {
		w.WriteHeader(http.StatusNotModified)
		return
	}
	w.Header().Set("Content-Type", "image/jpeg")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	_, _ = w.Write(photo.Jpeg)
}
