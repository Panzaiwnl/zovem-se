package httpapi_test

import (
	"context"
	"fmt"
	"net/http"
	"net/http/httptest"
	"os"
	"strings"
	"testing"
	"time"

	"github.com/redis/go-redis/v9"

	"zovemse/backend/internal/config"
	"zovemse/backend/internal/httpapi"
)

// Behind a proxy every request comes from the same address, so the limit has
// to follow the header. The empty body never reaches the database.
func TestLoginLimitFollowsClientIP(t *testing.T) {
	h := httpapi.New(httpapi.Options{SessionSecret: make([]byte, 32), AuthRateLimit: 2, ClientIPHeader: "X-Client"})
	login := func(ip string) int {
		r := httptest.NewRequest("POST", "/api/auth/login", strings.NewReader(""))
		r.Header.Set("Content-Type", "application/json")
		r.Header.Set("X-Client", ip)
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		return w.Code
	}
	for i, want := range []int{http.StatusBadRequest, http.StatusBadRequest, http.StatusTooManyRequests} {
		if got := login("203.0.113.1"); got != want {
			t.Errorf("attempt %d: got %d, want %d", i+1, got, want)
		}
	}
	if got := login("203.0.113.2"); got != http.StatusBadRequest {
		t.Errorf("another client was blocked too: %d", got)
	}
}

func TestRedisRateLimitFailsOpenWhenUnreachable(t *testing.T) {
	rdb := redis.NewClient(&redis.Options{
		Addr:        "127.0.0.1:1",
		DialTimeout: 200 * time.Millisecond,
		MaxRetries:  0,
	})
	t.Cleanup(func() { _ = rdb.Close() })

	h := httpapi.New(httpapi.Options{
		SessionSecret:  make([]byte, 32),
		AuthRateLimit:  2,
		ClientIPHeader: "X-Client",
		Redis:          rdb,
	})
	r := httptest.NewRequest("POST", "/api/auth/login", strings.NewReader(""))
	r.Header.Set("Content-Type", "application/json")
	r.Header.Set("X-Client", "203.0.113.99")
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	if w.Code != http.StatusBadRequest {
		t.Fatalf("got %d, want %d (fail open when redis is unreachable)", w.Code, http.StatusBadRequest)
	}
}

func TestRedisRateLimitSharedAcrossInstances(t *testing.T) {
	_ = config.LoadDotEnv()
	rawURL := os.Getenv("ZOVEM_REDIS_URL")
	if rawURL == "" {
		t.Skip("ZOVEM_REDIS_URL is not set")
	}
	opts, err := redis.ParseURL(rawURL)
	if err != nil {
		t.Fatalf("parse ZOVEM_REDIS_URL: %v", err)
	}
	rdb := redis.NewClient(opts)
	t.Cleanup(func() { _ = rdb.Close() })

	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	if err := rdb.Ping(ctx).Err(); err != nil {
		t.Fatalf("ping redis: %v", err)
	}

	// Unique IP per test run so parallel or repeated runs don't collide.
	testIP := fmt.Sprintf("198.51.100.%d", time.Now().UnixNano()%250+1)
	t.Cleanup(func() {
		cleanCtx, cleanCancel := context.WithTimeout(context.Background(), 5*time.Second)
		defer cleanCancel()
		keys, _ := rdb.Keys(cleanCtx, "rl:auth:"+testIP+":*").Result()
		if len(keys) > 0 {
			_ = rdb.Del(cleanCtx, keys...).Err()
		}
	})

	// Two separate router instances sharing the same Redis.
	h1 := httpapi.New(httpapi.Options{
		SessionSecret:  make([]byte, 32),
		AuthRateLimit:  2,
		ClientIPHeader: "X-Client",
		Redis:          rdb,
	})
	h2 := httpapi.New(httpapi.Options{
		SessionSecret:  make([]byte, 32),
		AuthRateLimit:  2,
		ClientIPHeader: "X-Client",
		Redis:          rdb,
	})

	login := func(h http.Handler) int {
		r := httptest.NewRequest("POST", "/api/auth/login", strings.NewReader(""))
		r.Header.Set("Content-Type", "application/json")
		r.Header.Set("X-Client", testIP)
		w := httptest.NewRecorder()
		h.ServeHTTP(w, r)
		return w.Code
	}

	if got := login(h1); got != http.StatusBadRequest {
		t.Fatalf("instance 1 attempt 1: got %d, want %d", got, http.StatusBadRequest)
	}
	if got := login(h2); got != http.StatusBadRequest {
		t.Fatalf("instance 2 attempt 2: got %d, want %d", got, http.StatusBadRequest)
	}
	if got := login(h1); got != http.StatusTooManyRequests {
		t.Fatalf("instance 1 attempt 3: got %d, want %d (shared limit across instances)", got, http.StatusTooManyRequests)
	}
}
