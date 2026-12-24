// Package config reads the app configuration from environment variables.
package config

import (
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strconv"

	"github.com/joho/godotenv"
)

type Config struct {
	DatabaseURL   string
	SessionSecret []byte
	CookieSecure  bool
	Addr          string
	// ClientIPHeader is a header with the IP of the client, always set by a
	// trusted proxy. Empty when clients connect directly.
	ClientIPHeader string
	// Optional: without them, browsers read the cards with their own voices.
	AzureSpeechKey    string
	AzureSpeechRegion string
	// Optional: without them, nobody can ask for a new password by email or has
	// to confirm theirs.
	ResendKey string
	MailFrom  string
	SiteURL   string
	// ResendURL is only for trying it without sending anything.
	ResendURL string
	// Optional: without it, rate limits are kept in memory per instance.
	RedisURL string
}

// LoadDotEnv loads the closest .env found in the working directory or one of
// its parents. Variables already set win, and a missing file is fine.
func LoadDotEnv() error {
	dir, err := os.Getwd()
	if err != nil {
		return err
	}
	for {
		path := filepath.Join(dir, ".env")
		if _, err := os.Stat(path); err == nil {
			if err := godotenv.Load(path); err != nil {
				// The parser error may quote the file, so it is not included.
				return fmt.Errorf("could not parse %s", path)
			}
			return nil
		}
		parent := filepath.Dir(dir)
		if parent == dir {
			return nil
		}
		dir = parent
	}
}

func Load() (Config, error) {
	cfg := Config{
		DatabaseURL:    os.Getenv("DATABASE_URL"),
		SessionSecret:  []byte(os.Getenv("SESSION_SECRET")),
		CookieSecure:   true,
		Addr:           os.Getenv("ADDR"),
		ClientIPHeader: os.Getenv("CLIENT_IP_HEADER"),

		AzureSpeechKey:    os.Getenv("AZURE_SPEECH_KEY"),
		AzureSpeechRegion: os.Getenv("AZURE_SPEECH_REGION"),
		ResendKey: os.Getenv("RESEND_API_KEY"),
		MailFrom:  os.Getenv("MAIL_FROM"),
		SiteURL:   os.Getenv("SITE_URL"),
		ResendURL: os.Getenv("RESEND_URL"),
		RedisURL:  os.Getenv("ZOVEM_REDIS_URL"),
	}
	if cfg.Addr == "" {
		cfg.Addr = "127.0.0.1:8080"
		// Hosting services choose the port.
		if port := os.Getenv("PORT"); port != "" {
			cfg.Addr = ":" + port
		}
	}
	if cfg.ClientIPHeader == "" && os.Getenv("VERCEL") != "" {
		// Vercel overwrites this header, so clients cannot forge it.
		cfg.ClientIPHeader = "X-Vercel-Forwarded-For"
	}

	var errs []error
	if cfg.DatabaseURL == "" {
		errs = append(errs, errors.New("DATABASE_URL is required"))
	}
	if len(cfg.SessionSecret) < 32 {
		errs = append(errs, errors.New("SESSION_SECRET must have at least 32 characters"))
	}
	if v := os.Getenv("COOKIE_SECURE"); v != "" {
		secure, err := strconv.ParseBool(v)
		if err != nil {
			errs = append(errs, errors.New("COOKIE_SECURE must be true or false"))
		} else {
			cfg.CookieSecure = secure
		}
	}
	return cfg, errors.Join(errs...)
}
