// Command api runs the zovem se backend.
//
//	api          starts the HTTP server
//	api migrate  applies pending migrations, updates the official content and exits
package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/redis/go-redis/v9"

	"zovemse/backend/db"
	"zovemse/backend/internal/config"
	"zovemse/backend/internal/httpapi"
	"zovemse/backend/internal/mail"
	"zovemse/backend/internal/tts"
)

func main() {
	if err := run(os.Args[1:]); err != nil {
		slog.Error("fatal", "error", err)
		os.Exit(1)
	}
}

func run(args []string) error {
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	if err := config.LoadDotEnv(); err != nil {
		return err
	}
	cfg, err := config.Load()
	if err != nil {
		return err
	}
	pool, err := connect(ctx, cfg.DatabaseURL)
	if err != nil {
		return err
	}
	defer pool.Close()

	switch {
	case len(args) == 0:
		return serve(ctx, cfg, pool)
	case len(args) == 1 && args[0] == "migrate":
		n, err := db.Migrate(ctx, pool)
		if err != nil {
			return err
		}
		slog.Info("migrations applied", "count", n)
		if err := db.SyncContent(ctx, pool); err != nil {
			return err
		}
		slog.Info("official content up to date")
		return nil
	default:
		return fmt.Errorf("unknown arguments: %q", args)
	}
}

// transactionPoolerPort is where Supabase serves its transaction pooler, made
// for servers that start and stop all the time.
const transactionPoolerPort = 6543

func connect(ctx context.Context, url string) (*pgxpool.Pool, error) {
	cfg, err := pgxpool.ParseConfig(url)
	if err != nil {
		return nil, errors.New("DATABASE_URL is not a valid connection string")
	}
	// The Supabase session pooler allows few clients at a time.
	cfg.MaxConns = 5
	if cfg.ConnConfig.Port == transactionPoolerPort {
		// Each transaction may use another connection, where statements
		// prepared before do not exist.
		cfg.ConnConfig.DefaultQueryExecMode = pgx.QueryExecModeCacheDescribe
	}
	pool, err := pgxpool.NewWithConfig(ctx, cfg)
	if err != nil {
		return nil, err
	}
	pingCtx, cancel := context.WithTimeout(ctx, 15*time.Second)
	defer cancel()
	if err := pool.Ping(pingCtx); err != nil {
		pool.Close()
		return nil, fmt.Errorf("connect to database: %w", err)
	}
	return pool, nil
}

// newMailer returns nothing when a setting is missing or wrong: the app works
// without emails, and a typo must not take it down.
func newMailer(cfg config.Config) (httpapi.Mailer, string) {
	if cfg.ResendKey == "" {
		slog.Warn("RESEND_API_KEY is not set: nobody can ask for a new password by email or has to confirm theirs")
		return nil, ""
	}
	site, err := mail.SiteURL(cfg.SiteURL)
	if err != nil {
		slog.Error("emails are off", "error", err)
		return nil, ""
	}
	sender, err := mail.NewResend(cfg.ResendKey, cfg.MailFrom, cfg.ResendURL)
	if err != nil {
		slog.Error("emails are off", "error", err)
		return nil, ""
	}
	return sender, site
}

func connectRedis(ctx context.Context, rawURL string) (*redis.Client, error) {
	opts, err := redis.ParseURL(rawURL)
	if err != nil {
		return nil, errors.New("ZOVEM_REDIS_URL is not a valid connection string")
	}
	opts.DialTimeout = 5 * time.Second
	opts.ReadTimeout = 2 * time.Second
	opts.WriteTimeout = 2 * time.Second
	opts.PoolSize = 5

	client := redis.NewClient(opts)
	pingCtx, cancel := context.WithTimeout(ctx, 5*time.Second)
	defer cancel()
	if err := client.Ping(pingCtx).Err(); err != nil {
		_ = client.Close()
		return nil, fmt.Errorf("connect to redis: %w", err)
	}
	return client, nil
}

func serve(ctx context.Context, cfg config.Config, pool *pgxpool.Pool) error {
	var voice tts.Provider
	if cfg.AzureSpeechKey != "" {
		azure, err := tts.NewAzure(cfg.AzureSpeechKey, cfg.AzureSpeechRegion)
		if err != nil {
			return err
		}
		voice = azure
	} else {
		slog.Warn("AZURE_SPEECH_KEY is not set: cards are read by recordings or by the voice of each browser")
	}

	mailer, siteURL := newMailer(cfg)

	var rdb *redis.Client
	if cfg.RedisURL != "" {
		var err error
		rdb, err = connectRedis(ctx, cfg.RedisURL)
		if err != nil {
			return err
		}
		defer rdb.Close()
		slog.Info("connected to redis for rate limiting")
	} else {
		slog.Warn("ZOVEM_REDIS_URL is not set: rate limits are kept in memory per instance")
	}

	srv := &http.Server{
		Addr: cfg.Addr,
		Handler: httpapi.New(httpapi.Options{
			Pool:           pool,
			SessionSecret:  cfg.SessionSecret,
			CookieSecure:   cfg.CookieSecure,
			AuthRateLimit:  20,
			ClientIPHeader: cfg.ClientIPHeader,
			Voice:          voice,
			Mail:           mailer,
			SiteURL:        siteURL,
			Redis:          rdb,
		}),
		ReadHeaderTimeout: 5 * time.Second,
		ReadTimeout:       30 * time.Second,
		IdleTimeout:       2 * time.Minute,
	}

	errc := make(chan error, 1)
	go func() { errc <- srv.ListenAndServe() }()
	slog.Info("listening", "addr", cfg.Addr)

	select {
	case err := <-errc:
		return err
	case <-ctx.Done():
	}
	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	return srv.Shutdown(shutdownCtx)
}
