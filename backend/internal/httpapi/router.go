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
	"zovemse/backend/internal/store"
)

type Options struct {
	Pool          *pgxpool.Pool
	SessionSecret []byte
	CookieSecure  bool
	// AuthRateLimit is how many signup and login attempts one IP may make
	// per minute.
	AuthRateLimit int
}

type server struct {
	pool         *pgxpool.Pool
	q            *store.Queries
	auth         *auth.Service
	cookieSecure bool
}

func New(opt Options) http.Handler {
	s := &server{
		pool:         opt.Pool,
		q:            store.New(opt.Pool),
		auth:         auth.NewService(opt.Pool, opt.SessionSecret),
		cookieSecure: opt.CookieSecure,
	}

	// Together with SameSite=Lax cookies, blocks requests from other sites.
	crossOrigin := http.NewCrossOriginProtection()
	crossOrigin.SetDenyHandler(http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		writeError(w, http.StatusForbidden, "cross_origin", "Este pedido veio de outro site e foi bloqueado.")
	}))

	r := chi.NewRouter()
	r.Use(middleware.Recoverer)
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

		r.Group(func(r chi.Router) {
			r.Use(httprate.Limit(opt.AuthRateLimit, time.Minute,
				httprate.WithKeyByIP(),
				httprate.WithLimitHandler(func(w http.ResponseWriter, r *http.Request) {
					writeError(w, http.StatusTooManyRequests, "rate_limited", "Muitas tentativas seguidas. Espere um minuto e tente de novo.")
				})))
			r.Post("/auth/signup", s.signup)
			r.Post("/auth/login", s.login)
		})
		r.Post("/auth/logout", s.logout)

		r.Group(func(r chi.Router) {
			r.Use(s.requireUser)
			r.Get("/me", s.getMe)
			r.Patch("/me/settings", s.patchSettings)
		})
	})
	return r
}

func (s *server) health(w http.ResponseWriter, r *http.Request) {
	if err := s.pool.Ping(r.Context()); err != nil {
		writeError(w, http.StatusServiceUnavailable, "database_unavailable", "O banco de dados não está respondendo.")
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}
