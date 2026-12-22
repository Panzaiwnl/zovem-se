package httpapi

import (
	"net/http"
	"strings"
	"time"
	"unicode"
	"unicode/utf8"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"

	"zovemse/backend/internal/store"
)

const (
	maxMessageLength = 1000
	maxMessagesPage  = 100
	// messageRateLimit prevents message flooding while allowing lively chats.
	messageRateLimit = 30
)

// cleanMessageBody trims surrounding whitespace, normalises line endings and
// refuses invisible control / BiDi characters (except newline and emoji ZWJ).
func cleanMessageBody(raw string) (string, bool) {
	s := strings.ReplaceAll(raw, "\r\n", "\n")
	s = strings.TrimSpace(s)
	n := utf8.RuneCountInString(s)
	if n < 1 || n > maxMessageLength {
		return "", false
	}
	if strings.ContainsFunc(s, func(r rune) bool {
		return unicode.Is(unicode.C, r) && r != '\n' && r != '\u200d'
	}) {
		return "", false
	}
	return s, true
}

type messageResponse struct {
	ID          uuid.UUID  `json:"id"`
	SenderID    uuid.UUID  `json:"sender_id"`
	RecipientID uuid.UUID  `json:"recipient_id"`
	Body        string     `json:"body"`
	CreatedAt   time.Time  `json:"created_at"`
	ReadAt      *time.Time `json:"read_at"`
}

// conversationResponse is a stretch of a conversation, oldest message first.
type conversationResponse struct {
	Messages []messageResponse `json:"messages"`
	// More tells whether there are older ones.
	More bool `json:"more"`
}

// messagePage takes up to one message more than a page. The one too many, which
// is the oldest, only tells that there are more.
func messagePage(rows []store.ListMessagesRow) conversationResponse {
	more := len(rows) > maxMessagesPage
	if more {
		rows = rows[len(rows)-maxMessagesPage:]
	}
	out := make([]messageResponse, len(rows))
	for i, m := range rows {
		out[i] = messageResponse{
			ID:          m.ID,
			SenderID:    m.SenderID,
			RecipientID: m.RecipientID,
			Body:        m.Body,
			CreatedAt:   m.CreatedAt,
			ReadAt:      m.ReadAt,
		}
	}
	return conversationResponse{Messages: out, More: more}
}

func (s *server) requireFriendship(w http.ResponseWriter, r *http.Request) (uuid.UUID, bool) {
	friendID, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
		return uuid.Nil, false
	}
	userID := currentUser(r).ID
	if friendID == userID {
		writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
		return uuid.Nil, false
	}
	a, b := orderedPair(userID, friendID)
	ok, err := s.q.AreFriends(r.Context(), store.AreFriendsParams{UserA: a, UserB: b})
	if err != nil {
		internalError(w, r, err)
		return uuid.Nil, false
	}
	if !ok {
		writeError(w, http.StatusNotFound, "not_found", "Não encontramos essa conversa.")
		return uuid.Nil, false
	}
	return friendID, true
}

// listMessages answers with the latest messages or, with ?before= and the id of
// one of them, with the ones right before it.
func (s *server) listMessages(w http.ResponseWriter, r *http.Request) {
	friendID, ok := s.requireFriendship(w, r)
	if !ok {
		return
	}
	if v := r.URL.Query().Get("before"); v != "" {
		s.listOlderMessages(w, r, friendID, v)
		return
	}
	rows, err := s.q.ListMessages(r.Context(), store.ListMessagesParams{
		UserID:   currentUser(r).ID,
		FriendID: friendID,
		MaxRows:  maxMessagesPage + 1,
	})
	if err != nil {
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, messagePage(rows))
}

func (s *server) listOlderMessages(w http.ResponseWriter, r *http.Request, friendID uuid.UUID, before string) {
	id, err := uuid.Parse(before)
	if err != nil {
		writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
		return
	}
	older, err := s.q.ListOlderMessages(r.Context(), store.ListOlderMessagesParams{
		Before:   id,
		UserID:   currentUser(r).ID,
		FriendID: friendID,
		MaxRows:  maxMessagesPage + 1,
	})
	if err != nil {
		internalError(w, r, err)
		return
	}
	rows := make([]store.ListMessagesRow, len(older))
	for i, m := range older {
		rows[i] = store.ListMessagesRow(m)
	}
	writeJSON(w, http.StatusOK, messagePage(rows))
}

func (s *server) sendMessage(w http.ResponseWriter, r *http.Request) {
	friendID, ok := s.requireFriendship(w, r)
	if !ok {
		return
	}
	var in struct {
		ClientID uuid.UUID `json:"client_id"`
		Body     string    `json:"body"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	body, valid := cleanMessageBody(in.Body)
	if !valid {
		writeError(w, http.StatusUnprocessableEntity, "invalid_message", "Escreva uma mensagem de até 1000 letras.")
		return
	}
	clientID := in.ClientID
	if clientID == uuid.Nil {
		clientID = uuid.New()
	}
	msg, err := s.q.CreateMessage(r.Context(), store.CreateMessageParams{
		SenderID:    currentUser(r).ID,
		RecipientID: friendID,
		ClientID:    clientID,
		Body:        body,
	})
	if err != nil {
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusCreated, messageResponse{
		ID:          msg.ID,
		SenderID:    msg.SenderID,
		RecipientID: msg.RecipientID,
		Body:        msg.Body,
		CreatedAt:   msg.CreatedAt,
		ReadAt:      msg.ReadAt,
	})
}

func (s *server) markMessagesRead(w http.ResponseWriter, r *http.Request) {
	friendID, ok := s.requireFriendship(w, r)
	if !ok {
		return
	}
	if err := s.q.MarkMessagesRead(r.Context(), store.MarkMessagesReadParams{
		UserID:   currentUser(r).ID,
		FriendID: friendID,
	}); err != nil {
		internalError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
