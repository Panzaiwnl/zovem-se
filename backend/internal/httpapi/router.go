// Package httpapi exposes the app over HTTP.
package httpapi

import (
	"net/http"
	"time"

	"github.com/go-chi/chi/v5"
	"github.com/go-chi/chi/v5/middleware"
	"github.com/go-chi/httprate"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"

	"zovemse/backend/internal/auth"
	"zovemse/backend/internal/review"
	"zovemse/backend/internal/store"
	"zovemse/backend/internal/tts"
)

// speechRateLimit is how many times a user may ask for speech per minute.
const speechRateLimit = 120

type Options struct {
	Pool          *pgxpool.Pool
	SessionSecret []byte
	CookieSecure  bool
	// AuthRateLimit is how many signup and login attempts one IP may make
	// per minute.
	AuthRateLimit int
	// ClientIPHeader has the IP of the client when a proxy sits in front.
	// The proxy must always overwrite it.
	ClientIPHeader string
	// Voice reads the cards aloud. Without one, browsers use their own.
	Voice tts.Provider
	// Redis stores rate-limit counters across instances. Without it,
	// counters stay in memory.
	Redis *redis.Client
}

type server struct {
	pool         *pgxpool.Pool
	q            *store.Queries
	auth         *auth.Service
	review       *review.Service
	tts          *tts.Service
	cookieSecure bool
}

func New(opt Options) http.Handler {
	s := &server{
		pool:         opt.Pool,
		q:            store.New(opt.Pool),
		auth:         auth.NewService(opt.Pool, opt.SessionSecret),
		review:       review.NewService(opt.Pool),
		tts:          tts.NewService(opt.Pool, opt.Voice),
		cookieSecure: opt.CookieSecure,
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
	r.NotFound(func(w http.ResponseWriter, r *http.Request) {
		writeError(w, http.StatusNotFound, "not_found", "Não encontramos o que você procura.")
	})
	r.MethodNotAllowed(func(w http.ResponseWriter, r *http.Request) {
		writeError(w, http.StatusMethodNotAllowed, "method_not_allowed", "Este endereço não aceita esse tipo de pedido.")
	})

	r.Route("/api", func(r chi.Router) {
		r.Get("/health", s.health)
		r.Get("/courses", s.listCourses)

		r.Group(func(r chi.Router) {
			r.Use(httprate.Limit(opt.AuthRateLimit, time.Minute,
				rateLimitOptions(opt.Redis, "auth", func(r *http.Request) (string, error) {
					return httprate.CanonicalizeIP(middleware.GetClientIP(r.Context())), nil
				})...))
			r.Post("/auth/signup", s.signup)
			r.Post("/auth/login", s.login)
		})
		r.Post("/auth/logout", s.logout)

		r.Group(func(r chi.Router) {
			r.Use(s.requireUser)
			r.Get("/me", s.getMe)
			r.Patch("/me/settings", s.patchSettings)
			r.Get("/decks", s.listDecks)
			r.Get("/decks/{id}/cards", s.listCards)
			r.Post("/decks/{id}/reset", s.resetDeck)
			r.Get("/study/queue", s.studyQueue)
			r.Get("/study/preview/{cardID}", s.studyPreview)
			r.Post("/study/review", s.submitReviews)
			r.Post("/study/reset-today", s.resetToday)
			r.With(httprate.Limit(speechRateLimit, time.Minute,
				rateLimitOptions(opt.Redis, "tts", func(r *http.Request) (string, error) {
					return currentUser(r).ID.String(), nil
				})...,
			)).Get("/tts", s.speakCard)
		})
	})
	return r
}

func rateLimitOptions(client *redis.Client, prefix string, keyFunc httprate.KeyFunc) []httprate.Option {
	opts := []httprate.Option{
		httprate.WithKeyFuncs(keyFunc),
		httprate.WithLimitHandler(writeRateLimited),
	}
	if client != nil {
		opts = append(opts, httprate.WithLimitCounter(newRedisLimitCounter(client, prefix)))
	}
	return opts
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
