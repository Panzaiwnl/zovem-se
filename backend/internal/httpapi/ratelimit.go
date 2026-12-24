package httpapi

import (
	"context"
	"fmt"
	"log/slog"
	"strconv"
	"sync"
	"time"

	"github.com/go-chi/httprate"
	"github.com/redis/go-redis/v9"
)

const redisRateLimitTimeout = 2 * time.Second

// redisLimitCounter implements httprate.LimitCounter backed by Redis so rate
// limits are shared across instances.
type redisLimitCounter struct {
	client *redis.Client
	prefix string

	mu           sync.RWMutex
	windowLength time.Duration
}

var _ httprate.LimitCounter = (*redisLimitCounter)(nil)

func newRedisLimitCounter(client *redis.Client, prefix string) *redisLimitCounter {
	return &redisLimitCounter{
		client:       client,
		prefix:       prefix,
		windowLength: time.Minute,
	}
}

func (c *redisLimitCounter) Config(_ int, windowLength time.Duration) {
	c.mu.Lock()
	c.windowLength = windowLength
	c.mu.Unlock()
}

func (c *redisLimitCounter) ttl() time.Duration {
	c.mu.RLock()
	w := c.windowLength
	c.mu.RUnlock()
	// Keep each bucket for two windows so httprate can read previousWindow
	// for its sliding-window calculation.
	return w * 2
}

func (c *redisLimitCounter) redisKey(key string, window time.Time) string {
	return fmt.Sprintf("rl:%s:%s:%d", c.prefix, key, window.Unix())
}

func (c *redisLimitCounter) Increment(key string, currentWindow time.Time) error {
	return c.IncrementBy(key, currentWindow, 1)
}

func (c *redisLimitCounter) IncrementBy(key string, currentWindow time.Time, amount int) error {
	ctx, cancel := context.WithTimeout(context.Background(), redisRateLimitTimeout)
	defer cancel()

	k := c.redisKey(key, currentWindow)
	pipe := c.client.TxPipeline()
	pipe.IncrBy(ctx, k, int64(amount))
	pipe.Expire(ctx, k, c.ttl())
	if _, err := pipe.Exec(ctx); err != nil {
		slog.Warn("redis rate limit increment failed", "prefix", c.prefix, "error", err)
	}
	return nil
}

func (c *redisLimitCounter) Get(key string, currentWindow, previousWindow time.Time) (int, int, error) {
	ctx, cancel := context.WithTimeout(context.Background(), redisRateLimitTimeout)
	defer cancel()

	vals, err := c.client.MGet(ctx,
		c.redisKey(key, currentWindow),
		c.redisKey(key, previousWindow),
	).Result()
	if err != nil {
		slog.Warn("redis rate limit get failed", "prefix", c.prefix, "error", err)
		return 0, 0, nil
	}
	return parseRedisCount(vals[0]), parseRedisCount(vals[1]), nil
}

func parseRedisCount(v any) int {
	if v == nil {
		return 0
	}
	s, ok := v.(string)
	if !ok {
		return 0
	}
	n, err := strconv.Atoi(s)
	if err != nil {
		return 0
	}
	return n
}
