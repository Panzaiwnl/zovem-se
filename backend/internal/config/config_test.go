package config

import "testing"

func TestLoadAddress(t *testing.T) {
	for _, tt := range []struct{ addr, port, vercel, wantAddr, wantHeader string }{
		{"", "", "", "127.0.0.1:8080", ""},
		{"", "3000", "1", ":3000", "X-Vercel-Forwarded-For"},
		{"127.0.0.1:9000", "3000", "", "127.0.0.1:9000", ""},
	} {
		t.Setenv("DATABASE_URL", "postgres://localhost/x")
		t.Setenv("SESSION_SECRET", "0123456789012345678901234567890123456789")
		t.Setenv("CLIENT_IP_HEADER", "")
		t.Setenv("ADDR", tt.addr)
		t.Setenv("PORT", tt.port)
		t.Setenv("VERCEL", tt.vercel)
		cfg, err := Load()
		if err != nil {
			t.Fatal(err)
		}
		if cfg.Addr != tt.wantAddr || cfg.ClientIPHeader != tt.wantHeader {
			t.Errorf("%+v: got %q, %q", tt, cfg.Addr, cfg.ClientIPHeader)
		}
	}
}

func TestLoadRedisURL(t *testing.T) {
	t.Setenv("DATABASE_URL", "postgres://localhost/x")
	t.Setenv("SESSION_SECRET", "0123456789012345678901234567890123456789")
	t.Setenv("ZOVEM_REDIS_URL", "rediss://default:secret@example.com:6379")
	cfg, err := Load()
	if err != nil {
		t.Fatal(err)
	}
	if cfg.RedisURL != "rediss://default:secret@example.com:6379" {
		t.Errorf("got RedisURL=%q", cfg.RedisURL)
	}
}
