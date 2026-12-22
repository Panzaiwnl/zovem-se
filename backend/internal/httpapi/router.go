// Package httpapi exposes the app over HTTP.
package httpapi

import (
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/httprate"
	"github.com/jackc/pgx/v5/pgxpool"

	"zovemse/backend/internal/auth"
	"zovemse/backend/internal/review"
	"zovemse/backend/internal/store"
	"zovemse/backend/internal/tts"
)

// speechRateLimit is how many times a user may ask for speech per minute.
const (
	speechRateLimit = 120
	roundsRateLimit = 60
)

type Options struct {
	Pool          *pgxpool.Pool
	SessionSecret []byte
	CookieSecure  bool
	// AuthRateLimit is how many times one IP may sign up, log in or ask for a
	// new password per minute. Each server counts on its own, so the limits that
	// protect an account are in the database, in internal/auth/attempts.go.
	AuthRateLimit int
	// ClientIPHeader has the IP of the client when a proxy sits in front.
	// The proxy must always overwrite it.
	ClientIPHeader string
	// Voice reads the cards aloud. Without one, browsers use their own.
	Voice tts.Provider
	// Mail sends the links for a new password, which open SiteURL, and the codes
	// that confirm an email. Without it, the site offers and asks for neither.
	Mail    Mailer
	SiteURL string
}

type server struct {
	pool         *pgxpool.Pool
	q            *store.Queries
	auth         *auth.Service
	review       *review.Service
	tts          *tts.Service
	cookieSecure bool
	mail         Mailer
	siteURL      string
}

func New(opt Options) http.Handler {
	s := &server{
		pool:         opt.Pool,
		q:            store.New(opt.Pool),
		auth:         auth.NewService(opt.Pool, opt.SessionSecret),
		review:       review.NewService(opt.Pool),
		tts:          tts.NewService(opt.Pool, opt.Voice),
		cookieSecure: opt.CookieSecure,
		mail:         opt.Mail,
		siteURL:      opt.SiteURL,
	}

	// Together with SameSite=Lax cookies, blocks requests from other sites.
	crossOrigin := http.NewCrossOriginProtection()
	crossOrigin.SetDenyHandler(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		writeError(w, http.StatusForbidden, "cross_origin", "Este pedido veio de outro site e foi bloqueado.")
	}))

	r := chi.NewRouter()
	r.Use(middleware.Recoverer)
	if opt.ClientIPHeader != "" {
		r.Use(middleware.ClientIPFromHeader(opt.ClientIPHeader))
	} else {
		r.Use(middleware.ClientIPFromRemoteAddr)
	}
	r.Use(middleware.Timeout(30 * time.Second))
	r.Use(crossOrigin.Handler)
	unknownAddress := func(w http.ResponseWriter, _ *http.Request) { writeNotFound(w) }
	r.NotFound(unknownAddress)
	r.MethodNotAllowed(func(w http.ResponseWriter, r *http.Request) {
		writeError(w, http.StatusMethodNotAllowed, "method_not_allowed", "Este endereço não aceita esse tipo de pedido.")
	})

	r.Route("/api", func(r chi.Router) {
		r.Get("/health", s.health)
		r.Get("/courses", s.listCourses)

		r.Group(func(r chi.Router) {
			r.Use(httprate.Limit(opt.AuthRateLimit, time.Minute,
				httprate.WithKeyFuncs(func(r *http.Request) (string, error) {
					return clientIP(r), nil
				}),
				httprate.WithLimitHandler(writeRateLimited)))
			r.Post("/auth/signup", s.signup)
			r.Post("/auth/login", s.login)
			r.With(s.requireMail).Post("/auth/forgot", s.forgotPassword)
			r.Post("/auth/reset", s.resetPassword)
		})
		r.Post("/auth/logout", s.logout)
		r.Get("/auth/options", s.authOptions)

		// Outside the group below, whose 401 would tell that the address exists.
		r.Route("/moderation", func(r chi.Router) {
			r.Use(s.requireModerator)
			r.MethodNotAllowed(unknownAddress)
			r.Get("/", s.listCases)
			r.Post("/{id}", s.reviewCase)
			r.Post("/profiles/{id}", s.reviewProfile)
		})

		r.Group(func(r chi.Router) {
			r.Use(s.requireUser)
			r.Get("/me", s.getMe)
			r.Get("/letter", s.getLetter)
			r.Get("/letter/photos/{name}", s.getLetterPhoto)
			r.Patch("/me/settings", s.patchSettings)
			r.With(limitPerUser(passwordRateLimit)).Put("/me/password", s.changePassword)
			r.Delete("/me/sessions", s.logoutOthers)
			emails := r.With(s.requireMail)
			emails.Post("/me/email/code", s.sendEmailCode)
			emails.With(limitPerUser(codeRateLimit)).Post("/me/email/confirm", s.confirmEmail)
			emails.With(limitPerUser(passwordRateLimit)).Put("/me/email", s.correctEmail)
			r.With(httprate.Limit(usernameRateLimit, time.Minute,
				httprate.WithKeyFuncs(func(r *http.Request) (string, error) {
					return currentUser(r).ID.String(), nil
				}),
				httprate.WithLimitHandler(writeRateLimited),
			)).Put("/me/username", s.setUsername)
			r.Get("/me/photo", s.getPhoto)
			r.Delete("/me/photo", s.deletePhoto)
			r.With(httprate.Limit(photoRateLimit, time.Minute,
				httprate.WithKeyFuncs(func(r *http.Request) (string, error) {
					return currentUser(r).ID.String(), nil
				}),
				httprate.WithLimitHandler(writeRateLimited),
			)).Put("/me/photo", s.savePhoto)
			r.Get("/users/{id}/photo", s.getUserPhoto)
			r.With(limitPerUser(profileRateLimit)).Get("/profiles/{username}", s.getProfile)
			r.With(limitPerUser(reportRateLimit)).Post("/profiles/{username}/report", s.reportProfile)
			r.Get("/friends", s.listFriends)
			r.With(s.requireConfirmedEmail, httprate.Limit(friendRequestRateLimit, time.Minute,
				httprate.WithKeyFuncs(func(r *http.Request) (string, error) {
					return currentUser(r).ID.String(), nil
				}),
				httprate.WithLimitHandler(writeRateLimited),
			)).Post("/friends/requests", s.sendFriendRequest)
			r.Post("/friends/{id}/accept", s.acceptFriend)
			r.Delete("/friends/{id}", s.removeFriend)
			r.Post("/friends/{id}/block", s.blockFriend)
			r.Get("/messages/{id}", s.listMessages)
			r.Post("/messages/{id}/read", s.markMessagesRead)
			r.With(s.requireConfirmedEmail, httprate.Limit(messageRateLimit, time.Minute,
				httprate.WithKeyFuncs(func(r *http.Request) (string, error) {
					return currentUser(r).ID.String(), nil
				}),
				httprate.WithLimitHandler(writeRateLimited),
			)).Post("/messages/{id}", s.sendMessage)
			r.Put("/me/feed-terms", s.acceptFeedTerms)
			r.Get("/feed", s.listFeed)
			r.Get("/feed/new", s.countNewPosts)
			r.With(s.requireConfirmedEmail, limitPerUser(publishRateLimit)).Post("/feed", s.createPost)
			r.Get("/posts/{id}", s.getPost)
			r.Delete("/posts/{id}", s.deletePost)
			r.With(s.requireConfirmedEmail, limitPerUser(publishRateLimit)).Post("/posts/{id}/replies", s.createReply)
			// Liking and taking it back share the limit.
			likes := r.With(limitPerUser(likeRateLimit))
			likes.Put("/posts/{id}/like", s.likePost)
			likes.Delete("/posts/{id}/like", s.unlikePost)
			r.With(limitPerUser(reportRateLimit)).Post("/posts/{id}/report", s.reportPost)
			r.Get("/decks", s.listDecks)
			r.Get("/decks/{id}/cards", s.listCards)
			r.Post("/decks/{id}/reset", s.resetDeck)
			r.Post("/decks/{id}/lesson", s.completeLesson)
			// Writing a new one and changing one share the limit.
			writeCards := r.With(limitPerUser(cardRateLimit))
			writeCards.Post("/cards", s.createCard)
			writeCards.Put("/cards/{id}", s.updateCard)
			r.Delete("/cards/{id}", s.deleteCard)
			r.Get("/study/queue", s.studyQueue)
			r.Get("/study/stats", s.studyStats)
			r.Get("/study/mistakes", s.studyMistakes)
			r.Get("/study/preview/{cardID}", s.studyPreview)
			r.Post("/study/review", s.submitReviews)
			r.With(httprate.Limit(roundsRateLimit, time.Minute,
				httprate.WithKeyFuncs(func(r *http.Request) (string, error) {
					return currentUser(r).ID.String(), nil
				}),
				httprate.WithLimitHandler(writeRateLimited),
			)).Post("/study/rounds", s.saveRound)
			r.Post("/study/reset-today", s.resetToday)
			r.With(httprate.Limit(speechRateLimit, time.Minute,
				httprate.WithKeyFuncs(func(r *http.Request) (string, error) {
					return currentUser(r).ID.String(), nil
				}),
				httprate.WithLimitHandler(writeRateLimited),
			)).Get("/tts", s.speakCard)
		})
	})
	return r
}

// limitPerUser is how many requests a user may make per minute. Each call has
// a count of its own.
func limitPerUser(limit int) func(http.Handler) http.Handler {
	return httprate.Limit(limit, time.Minute,
		httprate.WithKeyFuncs(func(r *http.Request) (string, error) {
			return currentUser(r).ID.String(), nil
		}),
		httprate.WithLimitHandler(writeRateLimited),
	)
}

func writeRateLimited(w http.ResponseWriter, _ *http.Request) {
	writeError(w, http.StatusTooManyRequests, "rate_limited", "Muitas tentativas seguidas. Espere um minuto e tente de novo.")
}

func (s *server) health(w http.ResponseWriter, r *http.Request) {
	if err := s.pool.Ping(r.Context()); err != nil {
		writeError(w, http.StatusServiceUnavailable, "database_unavailable", "O banco de dados não está respondendo.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}
