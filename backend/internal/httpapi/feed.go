package httpapi

import (
	"errors"
	"net/http"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"

	"zovemse/backend/internal/store"
)

const (
	maxPostLength = 280
	feedPage      = 20
	maxNewPosts   = 99

	// Counted in the database, because on Vercel each server has its own memory.
	maxPostsPerTenMinutes = 5
	maxPostsPerDay        = 30

	repliesPage             = 50
	maxRepliesPerTenMinutes = 20
	likeRateLimit           = 60
	// publishRateLimit slows down publishing and deleting over and over, which
	// the limits above do not see.
	publishRateLimit = 30
)

var (
	postTopics = []string{"slang", "question", "culture", "chat"}
	// The codes of the languages table.
	postLanguages = []string{"hr", "pt-BR", "es-AR", "it", "en-GB", "ja", "fr-FR"}
)

// postResponse never says whether the author has a photo: only friends know.
type postResponse struct {
	ID        uuid.UUID          `json:"id"`
	Body      string             `json:"body"`
	Language  string             `json:"language"`
	Topic     string             `json:"topic"`
	Swearing  bool               `json:"swearing"`
	CreatedAt time.Time          `json:"created_at"`
	Author    postAuthorResponse `json:"author"`
	Likes     int32              `json:"likes"`
	Replies   int32              `json:"replies"`
	Liked     bool               `json:"liked"`
	Mine      bool               `json:"mine"`
	// Hidden is "under review". Only the author gets such a post.
	Hidden bool `json:"hidden"`
}

type postAuthorResponse struct {
	ID          uuid.UUID `json:"id"`
	Username    string    `json:"username"`
	DisplayName string    `json:"display_name"`
	Avatar      string    `json:"avatar"`
	AvatarColor string    `json:"avatar_color"`
}

func newPostResponse(p store.GetPostRow, viewer uuid.UUID) postResponse {
	return postResponse{
		ID:        p.ID,
		Body:      p.Body,
		Language:  p.Language,
		Topic:     p.Topic,
		Swearing:  p.Swearing,
		CreatedAt: p.CreatedAt,
		Author: postAuthorResponse{
			ID:          p.AuthorID,
			Username:    p.Username,
			DisplayName: p.DisplayName,
			Avatar:      p.Avatar,
			AvatarColor: p.AvatarColor,
		},
		Likes:   p.Likes,
		Replies: p.Replies,
		Liked:   p.Liked,
		Mine:    p.AuthorID == viewer,
		Hidden:  p.Status == "hidden",
	}
}

type feedResponse struct {
	Posts []postResponse `json:"posts"`
	// Next asks for the following page. Null on the last one.
	Next *string `json:"next"`
	// Newest is what /feed/new counts from. Only the first page has it.
	Newest *string `json:"newest"`
}

// postCursor is a place in a list of posts. It has the values and not only the
// id, so that it still works after the post is deleted.
type postCursor struct {
	at time.Time
	id uuid.UUID
}

// String keeps the microseconds, which is all that Postgres stores.
func (c postCursor) String() string {
	return strconv.FormatInt(c.at.UnixMicro(), 10) + "_" + c.id.String()
}

// maxCursorTime is far ahead of any post and still a date for Postgres.
var maxCursorTime = time.Date(9999, 1, 1, 0, 0, 0, 0, time.UTC).UnixMicro()

func parsePostCursor(raw string) (postCursor, bool) {
	micros, rawID, _ := strings.Cut(raw, "_")
	at, err := strconv.ParseInt(micros, 10, 64)
	if err != nil || at < 0 || at > maxCursorTime {
		return postCursor{}, false
	}
	id, err := uuid.Parse(rawID)
	if err != nil {
		return postCursor{}, false
	}
	return postCursor{at: time.UnixMicro(at), id: id}, true
}

func writeInvalidPost(w http.ResponseWriter, message string) {
	writeError(w, http.StatusUnprocessableEntity, "invalid_post", message)
}

func writePostLimit(w http.ResponseWriter) {
	writeError(w, http.StatusTooManyRequests, "post_limit", "Você publicou bastante. Espere um pouco para publicar de novo.")
}

func writePostNotFound(w http.ResponseWriter) {
	writeError(w, http.StatusNotFound, "not_found", "Não encontramos essa publicação.")
}

// requirePoster lets through who may publish and reply.
func (s *server) requirePoster(w http.ResponseWriter, r *http.Request) (uuid.UUID, bool) {
	return requireFeedMember(w, r, s.q, true)
}

// requireFeedMember asks for a handle and no suspension and, to write, for the
// accepted terms too.
func requireFeedMember(w http.ResponseWriter, r *http.Request, q *store.Queries, needsTerms bool) (uuid.UUID, bool) {
	userID := currentUser(r).ID
	p, err := q.GetPoster(r.Context(), userID)
	switch {
	case err != nil:
		internalError(w, r, err)
	case !p.HasUsername:
		writeError(w, http.StatusUnprocessableEntity, "username_required", "Escolha um nome de usuário antes de participar do feed.")
	case needsTerms && !p.AcceptedTerms:
		writeError(w, http.StatusUnprocessableEntity, "feed_terms_required", "Aceite as regras do feed antes de publicar.")
	case p.Suspended:
		writeError(w, http.StatusForbidden, "feed_suspended", "Sua participação no feed está suspensa.")
	default:
		return userID, true
	}
	return uuid.Nil, false
}

func (s *server) acceptFeedTerms(w http.ResponseWriter, r *http.Request) {
	if err := s.q.AcceptFeedTerms(r.Context(), currentUser(r).ID); err != nil {
		internalError(w, r, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

// feedQuery reads ?language= and the cursor in the given parameter. Both may
// be missing. On failure it has already written the response.
func feedQuery(w http.ResponseWriter, r *http.Request, cursorParam string) (language *string, cursor *postCursor, ok bool) {
	if v := r.URL.Query().Get("language"); v != "" {
		if !slices.Contains(postLanguages, v) {
			writeInvalidPost(w, "Escolha uma das línguas do feed.")
			return nil, nil, false
		}
		language = &v
	}
	if v := r.URL.Query().Get(cursorParam); v != "" {
		c, valid := parsePostCursor(v)
		if !valid {
			writeInvalidPost(w, "Não foi possível continuar daqui. Abra o feed de novo.")
			return nil, nil, false
		}
		cursor = &c
	}
	return language, cursor, true
}

func (s *server) listFeed(w http.ResponseWriter, r *http.Request) {
	language, cursor, ok := feedQuery(w, r, "cursor")
	if !ok {
		return
	}
	userID := currentUser(r).ID
	// One more than a page tells whether there is another.
	params := store.ListFeedParams{ViewerID: userID, Language: language, MaxRows: feedPage + 1}
	if v := r.URL.Query().Get("author"); v != "" {
		author, err := uuid.Parse(v)
		if err != nil {
			writeNotFound(w)
			return
		}
		params.AuthorID = &author
	}
	if cursor != nil {
		params.BeforeAt, params.BeforeID = &cursor.at, &cursor.id
	}
	rows, err := s.q.ListFeed(r.Context(), params)
	if err != nil {
		internalError(w, r, err)
		return
	}

	var out feedResponse
	if len(rows) > feedPage {
		rows = rows[:feedPage]
		last := rows[feedPage-1]
		next := postCursor{last.CreatedAt, last.ID}.String()
		out.Next = &next
	}
	if cursor == nil && len(rows) > 0 {
		newest := postCursor{rows[0].CreatedAt, rows[0].ID}.String()
		out.Newest = &newest
	}
	out.Posts = make([]postResponse, len(rows))
	for i, p := range rows {
		out.Posts[i] = newPostResponse(store.GetPostRow(p), userID)
	}
	writeJSON(w, http.StatusOK, out)
}

// countNewPosts tells how many posts came after ?since=. Without it, which is
// how someone waits on an empty feed, all of them are new.
func (s *server) countNewPosts(w http.ResponseWriter, r *http.Request) {
	language, since, ok := feedQuery(w, r, "since")
	if !ok {
		return
	}
	params := store.CountNewPostsParams{ViewerID: currentUser(r).ID, Language: language, MaxCount: maxNewPosts}
	if since != nil {
		params.SinceAt, params.SinceID = &since.at, &since.id
	}
	count, err := s.q.CountNewPosts(r.Context(), params)
	if err != nil {
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]int32{"count": count})
}

func (s *server) createPost(w http.ResponseWriter, r *http.Request) {
	userID, ok := s.requirePoster(w, r)
	if !ok {
		return
	}
	var in struct {
		ClientID uuid.UUID `json:"client_id"`
		Body     string    `json:"body"`
		Language string    `json:"language"`
		Topic    string    `json:"topic"`
		Swearing bool      `json:"swearing"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	body, valid := cleanText(in.Body, maxPostLength)
	if !valid {
		writeInvalidPost(w, "Escreva um texto de até 280 letras.")
		return
	}
	if !slices.Contains(postLanguages, in.Language) || !slices.Contains(postTopics, in.Topic) {
		writeInvalidPost(w, "Escolha a língua e o assunto da publicação.")
		return
	}
	s.publish(w, r, store.CreatePostParams{
		AuthorID: userID,
		ClientID: in.ClientID,
		Language: in.Language,
		Topic:    in.Topic,
		Swearing: in.Swearing,
		Body:     body,
	}, func(q *store.Queries, _ *store.CreatePostParams) bool {
		recent, err := q.CountRecentPosts(r.Context(), userID)
		if err != nil {
			internalError(w, r, err)
			return false
		}
		if recent.LastTenMinutes >= maxPostsPerTenMinutes || recent.LastDay >= maxPostsPerDay {
			writePostLimit(w)
			return false
		}
		return true
	})
}

// createReply takes the language and the topic of the post it answers.
func (s *server) createReply(w http.ResponseWriter, r *http.Request) {
	userID, ok := s.requirePoster(w, r)
	if !ok {
		return
	}
	parentID, ok := postID(w, r)
	if !ok {
		return
	}
	var in struct {
		ClientID uuid.UUID `json:"client_id"`
		Body     string    `json:"body"`
		Swearing bool      `json:"swearing"`
	}
	if !readJSON(w, r, &in) {
		return
	}
	body, valid := cleanText(in.Body, maxPostLength)
	if !valid {
		writeInvalidPost(w, "Escreva um texto de até 280 letras.")
		return
	}
	s.publish(w, r, store.CreatePostParams{
		AuthorID: userID,
		ClientID: in.ClientID,
		ReplyTo:  &parentID,
		Swearing: in.Swearing,
		Body:     body,
	}, func(q *store.Queries, p *store.CreatePostParams) bool {
		parent, ok := visiblePost(w, r, q, parentID, userID)
		if !ok {
			return false
		}
		// Under review it takes no replies, not even of its author.
		if parent.Status != "visible" {
			writePostNotFound(w)
			return false
		}
		grandparent, err := q.LockPost(r.Context(), parentID)
		if errors.Is(err, pgx.ErrNoRows) {
			writePostNotFound(w)
			return false
		}
		if err != nil {
			internalError(w, r, err)
			return false
		}
		if grandparent != nil {
			writeInvalidPost(w, "Não dá para responder a uma resposta.")
			return false
		}
		recent, err := q.CountRecentReplies(r.Context(), userID)
		if err != nil {
			internalError(w, r, err)
			return false
		}
		if recent >= maxRepliesPerTenMinutes {
			writePostLimit(w)
			return false
		}
		p.Language, p.Topic = parent.Language, parent.Topic
		return true
	})
}

// publish saves a post or a reply and writes the response. For a new one,
// allow checks what is particular to it, may complete it, and writes the
// response when it refuses.
func (s *server) publish(w http.ResponseWriter, r *http.Request, p store.CreatePostParams,
	allow func(*store.Queries, *store.CreatePostParams) bool) {
	if p.ClientID == uuid.Nil {
		p.ClientID = uuid.New()
	}

	tx, err := s.pool.Begin(r.Context())
	if err != nil {
		internalError(w, r, err)
		return
	}
	defer func() { _ = tx.Rollback(r.Context()) }()
	q := s.q.WithTx(tx)
	// Posts of one person wait for each other, so none slips past the limits.
	if err := q.LockUser(r.Context(), p.AuthorID); err != nil {
		internalError(w, r, err)
		return
	}
	// Again, because the suspension may have come during the wait.
	if _, ok := requireFeedMember(w, r, q, true); !ok {
		return
	}
	// Sent again after a failure: it is the first one, whatever the limits say.
	id, err := q.FindPostByClientID(r.Context(), store.FindPostByClientIDParams{AuthorID: p.AuthorID, ClientID: p.ClientID})
	if errors.Is(err, pgx.ErrNoRows) {
		if !allow(q, &p) {
			return
		}
		repeated, repeatErr := wroteRecently(r, q, p.AuthorID, p.Body)
		if repeatErr != nil {
			internalError(w, r, repeatErr)
			return
		}
		if repeated {
			writeError(w, http.StatusConflict, "repeated_post", "Você já publicou esse texto nas últimas 24 horas.")
			return
		}
		id, err = q.CreatePost(r.Context(), p)
	}
	if err != nil {
		internalError(w, r, err)
		return
	}
	// Not found when sent again after a moderator took it down.
	post, ok := visiblePost(w, r, q, id, p.AuthorID)
	if !ok {
		return
	}
	if err := tx.Commit(r.Context()); err != nil {
		internalError(w, r, err)
		return
	}
	writeJSON(w, http.StatusCreated, newPostResponse(post, p.AuthorID))
}

// postID reads the {id} of the address. One that is not an id is no post.
func postID(w http.ResponseWriter, r *http.Request) (uuid.UUID, bool) {
	id, err := uuid.Parse(chi.URLParam(r, "id"))
	if err != nil {
		writePostNotFound(w)
		return uuid.Nil, false
	}
	return id, true
}

// visiblePost is the post as the viewer sees it. On failure it has already
// written the response.
func visiblePost(w http.ResponseWriter, r *http.Request, q *store.Queries, id, viewer uuid.UUID) (store.GetPostRow, bool) {
	post, err := q.GetPost(r.Context(), store.GetPostParams{ID: id, ViewerID: viewer})
	switch {
	case errors.Is(err, pgx.ErrNoRows):
		writePostNotFound(w)
	case err != nil:
		internalError(w, r, err)
	default:
		return post, true
	}
	return store.GetPostRow{}, false
}

type threadResponse struct {
	Post    postResponse   `json:"post"`
	Replies []postResponse `json:"replies"`
	// Next asks for the following replies. Null on the last page.
	Next *string `json:"next"`
}

// getPost is a post with its replies, the oldest first.
func (s *server) getPost(w http.ResponseWriter, r *http.Request) {
	id, ok := postID(w, r)
	if !ok {
		return
	}
	_, cursor, ok := feedQuery(w, r, "cursor")
	if !ok {
		return
	}
	userID := currentUser(r).ID
	post, ok := visiblePost(w, r, s.q, id, userID)
	if !ok {
		return
	}
	params := store.ListRepliesParams{ViewerID: userID, PostID: id, MaxRows: repliesPage + 1}
	if cursor != nil {
		params.AfterAt, params.AfterID = &cursor.at, &cursor.id
	}
	rows, err := s.q.ListReplies(r.Context(), params)
	if err != nil {
		internalError(w, r, err)
		return
	}

	out := threadResponse{Post: newPostResponse(post, userID)}
	if len(rows) > repliesPage {
		rows = rows[:repliesPage]
		last := rows[repliesPage-1]
		next := postCursor{last.CreatedAt, last.ID}.String()
		out.Next = &next
	}
	out.Replies = make([]postResponse, len(rows))
	for i, p := range rows {
		out.Replies[i] = newPostResponse(store.GetPostRow(p), userID)
	}
	writeJSON(w, http.StatusOK, out)
}

func (s *server) likePost(w http.ResponseWriter, r *http.Request) {
	s.setLike(w, r, true)
}

func (s *server) unlikePost(w http.ResponseWriter, r *http.Request) {
	s.setLike(w, r, false)
}

// setLike answers with the count after the change. A post under review takes
// no likes, not even of its author.
func (s *server) setLike(w http.ResponseWriter, r *http.Request, liked bool) {
	userID, ok := requireFeedMember(w, r, s.q, false)
	if !ok {
		return
	}
	id, ok := postID(w, r)
	if !ok {
		return
	}
	post, ok := visiblePost(w, r, s.q, id, userID)
	if !ok {
		return
	}
	if post.Status != "visible" {
		writePostNotFound(w)
		return
	}
	var err error
	if liked {
		err = s.q.LikePost(r.Context(), store.LikePostParams{UserID: userID, PostID: id})
	} else {
		err = s.q.UnlikePost(r.Context(), store.UnlikePostParams{UserID: userID, PostID: id})
	}
	var pgErr *pgconn.PgError
	if errors.As(err, &pgErr) && pgErr.Code == foreignKeyViolation {
		// Deleted in the meantime.
		writePostNotFound(w)
		return
	}
	if err != nil {
		internalError(w, r, err)
		return
	}
	if post, ok = visiblePost(w, r, s.q, id, userID); !ok {
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"likes": post.Likes, "liked": post.Liked})
}

// wroteRecently tells whether the person already wrote this text, as a post or
// as a reply, in the last 24 hours. The case does not matter.
func wroteRecently(r *http.Request, q *store.Queries, userID uuid.UUID, body string) (bool, error) {
	bodies, err := q.ListRecentBodies(r.Context(), store.ListRecentBodiesParams{AuthorID: userID, Body: body})
	if err != nil {
		return false, err
	}
	return slices.ContainsFunc(bodies, func(old string) bool { return strings.EqualFold(old, body) }), nil
}

// deletePost is for the author only, and takes the replies along.
func (s *server) deletePost(w http.ResponseWriter, r *http.Request) {
	id, ok := postID(w, r)
	if !ok {
		return
	}
	deleted, err := s.q.DeletePost(r.Context(), store.DeletePostParams{ID: id, AuthorID: currentUser(r).ID})
	if err != nil {
		internalError(w, r, err)
		return
	}
	if deleted == 0 {
		writePostNotFound(w)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}
