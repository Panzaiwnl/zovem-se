package httpapi

import (
	"bytes"
	"errors"
	"net/http"
	"slices"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"zovemse/backend/internal/auth"
	"zovemse/backend/internal/store"
)

const (
	usernameCooldown = 30 * 24 * time.Hour
	// friendRequestRateLimit prevents username enumeration and request spam.
	friendRequestRateLimit = 10
	usernameRateLimit      = 10
)

func cleanUsername(raw string) (string, bool) {
	return auth.CleanUsername(raw)
}

// orderedPair puts two UUIDs in the same byte order Postgres uses for uuid < uuid.
func orderedPair(a, b uuid.UUID) (uuid.UUID, uuid.UUID) {
	if bytes.Compare(a[:], b[:]) < 0 {
		return a, b
	}
	return b, a
}

func isUniqueViolation(err error) bool {
	var pgErr *pgconn.PgError
	return errors.As(err, &pgErr) && pgErr.Code == "23505"
}

func (s *server) setUsername(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Username string `json:"username"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	clean, ok := cleanUsername(in.Username)
	if !ok {
		writeError(w, http.StatusUnprocessableEntity, "invalid_username", "Use de 3 a 20 letras sem acento, números ou _.")
		return
	}

	userID := currentUser(r).ID
	now := time.Now().UTC()

	tx, err := s.pool.Begin(r.Context())
	if err != nil {
		internalError(w, r, err)
		return
	}
	defer func() { _ = tx.Rollback(r.Context()) }()
	q := s.q.WithTx(tx)
	if err := q.LockUser(r.Context(), userID); err != nil {
		internalError(w, r, err)
		return
	}
	current, err := q.GetSettings(r.Context(), userID)
	if err != nil {
		internalError(w, r, err)
		return
	}
	if current.Username != nil && *current.Username == clean {
		writeJSON(w, http.StatusOK, newSettingsResponse(current))
		return
	}
	if current.Username != nil && current.UsernameChangedAt != nil && now.Before(current.UsernameChangedAt.Add(usernameCooldown)) {
		writeError(w, http.StatusUnprocessableEntity, "username_cooldown", "Você só pode trocar seu nome de usuário a cada 30 dias.")
		return
	}
	updated, err := q.SetUsername(r.Context(), store.SetUsernameParams{
		UserID:    userID,
		Username:  &clean,
		ChangedAt: &now,
	})
	if err != nil {
		if isUniqueViolation(err) {
			writeError(w, http.StatusConflict, "username_taken", "Esse nome de usuário já está em uso.")
			return
		}
		internalError(w, r, err)
		return
	}
	if err := tx.Commit(r.Context()); err != nil {
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, newSettingsResponse(updated))
}

type lastMessageResponse struct {
	Body      string    `json:"body"`
	CreatedAt time.Time `json:"created_at"`
	Mine      bool      `json:"mine"`
}

type friendResponse struct {
	ID          uuid.UUID  `json:"id"`
	Username    string     `json:"username"`
	DisplayName string     `json:"display_name"`
	Avatar      string     `json:"avatar"`
	AvatarColor string     `json:"avatar_color"`
	// AvatarPhoto is only shared once the friendship is accepted.
	AvatarPhoto *uuid.UUID           `json:"avatar_photo"`
	CourseCode  string               `json:"course_code"`
	Since       time.Time            `json:"since"`
	Unread      int32                `json:"unread,omitempty"`
	LastMessage *lastMessageResponse `json:"last_message,omitempty"`
}

func (s *server) listFriends(w http.ResponseWriter, r *http.Request) {
	userID := currentUser(r).ID
	rows, err := s.q.ListFriendships(r.Context(), userID)
	if err != nil {
		internalError(w, r, err)
		return
	}
	unreadRows, err := s.q.CountUnreadBySender(r.Context(), userID)
	if err != nil {
		internalError(w, r, err)
		return
	}
	unreadBy := make(map[uuid.UUID]int32, len(unreadRows))
	for _, u := range unreadRows {
		unreadBy[u.SenderID] = u.Unread
	}
	lastRows, err := s.q.ListLastMessages(r.Context(), userID)
	if err != nil {
		internalError(w, r, err)
		return
	}
	lastBy := make(map[uuid.UUID]lastMessageResponse, len(lastRows))
	for _, m := range lastRows {
		lastBy[m.OtherID] = lastMessageResponse{
			Body:      m.Body,
			CreatedAt: m.CreatedAt,
			Mine:      m.SenderID == userID,
		}
	}
	friends := make([]friendResponse, 0)
	incoming := make([]friendResponse, 0)
	outgoing := make([]friendResponse, 0)
	blocked := make([]friendResponse, 0)

	for _, row := range rows {
		username := ""
		if row.Username != nil {
			username = *row.Username
		}
		item := friendResponse{
			ID:          row.UserID,
			Username:    username,
			DisplayName: row.DisplayName,
			Avatar:      row.Avatar,
			AvatarColor: row.AvatarColor,
			CourseCode:  row.CourseCode,
			Since:       row.UpdatedAt,
		}
		switch row.Status {
		case "accepted":
			item.AvatarPhoto = row.AvatarPhoto
			item.Unread = unreadBy[row.UserID]
			if last, ok := lastBy[row.UserID]; ok {
				item.LastMessage = &last
			}
			friends = append(friends, item)
		case "pending":
			if row.RequesterID == userID {
				// Knowing a handle must not be enough to see who is behind
				// it: until they accept, only the handle shows.
				item.DisplayName, item.Avatar, item.AvatarColor, item.CourseCode = "", "", "", ""
				outgoing = append(outgoing, item)
			} else {
				incoming = append(incoming, item)
			}
		case "blocked":
			// The course would show who is behind a stranger, so it stays out.
			item.CourseCode = ""
			blocked = append(blocked, item)
		}
	}

	// Most recently active conversations first.
	slices.SortStableFunc(friends, func(a, b friendResponse) int {
		at, bt := a.Since, b.Since
		if a.LastMessage != nil {
			at = a.LastMessage.CreatedAt
		}
		if b.LastMessage != nil {
			bt = b.LastMessage.CreatedAt
		}
		if bt.After(at) {
			return 1
		}
		if at.After(bt) {
			return -1
		}
		return 0
	})

	writeJSON(w, http.StatusOK, map[string]any{
		"friends":  friends,
		"incoming": incoming,
		"outgoing": outgoing,
		"blocked":  blocked,
	})
}

func (s *server) sendFriendRequest(w http.ResponseWriter, r *http.Request) {
	var in struct {
		Username string `json:"username"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	clean, ok := cleanUsername(in.Username)
	if !ok {
		writeError(w, http.StatusUnprocessableEntity, "invalid_username", "Use de 3 a 20 letras sem acento, números ou _.")
		return
	}

	userID := currentUser(r).ID
	target, err := s.q.FindUserByUsername(r.Context(), &clean)
	if errors.Is(err, pgx.ErrNoRows) {
		writeError(w, http.StatusNotFound, "user_not_found", "Não encontramos ninguém com esse nome de usuário.")
		return
	}
	if err != nil {
		internalError(w, r, err)
		return
	}
	if target.UserID == userID {
		writeError(w, http.StatusUnprocessableEntity, "cannot_add_self", "Você não pode adicionar a si mesmo.")
		return
	}

	a, b := orderedPair(userID, target.UserID)
	existing, err := s.q.GetFriendship(r.Context(), store.GetFriendshipParams{UserA: a, UserB: b})
	if err == nil {
		switch existing.Status {
		case "accepted":
			writeError(w, http.StatusConflict, "already_friends", "Vocês já são amigos.")
		case "blocked":
			if existing.BlockedBy != nil && *existing.BlockedBy == userID {
				writeError(w, http.StatusUnprocessableEntity, "user_blocked", "Desbloqueie essa pessoa antes de enviar um pedido.")
			} else {
				// Do not reveal that the other person blocked this account.
				writeError(w, http.StatusNotFound, "user_not_found", "Não encontramos ninguém com esse nome de usuário.")
			}
		case "pending":
			if existing.RequesterID == userID {
				writeError(w, http.StatusConflict, "request_already_sent", "Você já enviou um pedido para essa pessoa.")
				return
			}
			// Both people asked each other: accept right away.
			if _, err := s.q.AcceptFriendship(r.Context(), store.AcceptFriendshipParams{UserA: a, UserB: b, RequesterID: userID}); err != nil {
				internalError(w, r, err)
				return
			}
			writeJSON(w, http.StatusOK, map[string]string{"status": "accepted"})
		}
		return
	}
	if !errors.Is(err, pgx.ErrNoRows) {
		internalError(w, r, err)
		return
	}

	if _, err := s.q.CreateFriendRequest(r.Context(), store.CreateFriendRequestParams{
		UserA: a, UserB: b, RequesterID: userID,
	}); err != nil {
		if isUniqueViolation(err) {
			writeError(w, http.StatusConflict, "request_already_sent", "Você já enviou um pedido para essa pessoa.")
			return
		}
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusCreated, map[string]string{"status": "pending"})
}

func (s *server) acceptFriend(w http.ResponseWriter, r *http.Request) {
	otherID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
		return
	}
	userID := currentUser(r).ID
	a, b := orderedPair(userID, otherID)
	if _, err := s.q.AcceptFriendship(r.Context(), store.AcceptFriendshipParams{UserA: a, UserB: b, RequesterID: userID}); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			writeError(w, http.StatusNotFound, "not_found", "Não encontramos esse pedido de amizade.")
			return
		}
		internalError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) removeFriend(w http.ResponseWriter, r *http.Request) {
	otherID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
		return
	}
	userID := currentUser(r).ID
	a, b := orderedPair(userID, otherID)
	if _, err := s.q.DeleteFriendship(r.Context(), store.DeleteFriendshipParams{UserA: a, UserB: b, BlockedBy: &userID}); err != nil {
		internalError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func (s *server) blockFriend(w http.ResponseWriter, r *http.Request) {
	otherID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
		return
	}
	userID := currentUser(r).ID
	if otherID == userID {
		writeError(w, http.StatusUnprocessableEntity, "cannot_add_self", "Você não pode bloquear a si mesmo.")
		return
	}
	a, b := orderedPair(userID, otherID)
	if _, err := s.q.BlockUser(r.Context(), store.BlockUserParams{UserA: a, UserB: b, ActorID: userID}); err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			// The other person already blocked this account.
			w.WriteHeader(http.StatusNoContent)
			return
		}
		internalError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
