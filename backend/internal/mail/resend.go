// Package mail sends emails with Resend.
package mail

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net/http"
	"net/mail"
	"net/url"
	"time"
)

const resendURL = "https://api.resend.com"

type Message struct {
	To      string
	Subject string
	HTML    string
	Text    string
}

type Resend struct {
	url    string
	key    string
	from   string
	client *http.Client
}

// NewResend returns a sender for a key and an address of a domain registered
// there, such as "zovem se <oi@example.com>". Without baseURL it is the real
// service; another one is only for tests.
func NewResend(key, from, baseURL string) (*Resend, error) {
	if key == "" {
		return nil, errors.New("RESEND_API_KEY is not set")
	}
	if _, err := mail.ParseAddress(from); err != nil {
		return nil, errors.New("MAIL_FROM must be an email address")
	}
	if baseURL == "" {
		baseURL = resendURL
	}
	return &Resend{url: baseURL + "/emails", key: key, from: from, client: &http.Client{Timeout: 10 * time.Second}}, nil
}

func (r *Resend) Send(ctx context.Context, m Message) error {
	body, err := json.Marshal(map[string]any{
		"from": r.from, "to": []string{m.To}, "subject": m.Subject, "html": m.HTML, "text": m.Text,
	})
	if err != nil {
		return err
	}
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, r.url, bytes.NewReader(body))
	if err != nil {
		return err
	}
	req.Header.Set("Authorization", "Bearer "+r.key)
	req.Header.Set("Content-Type", "application/json")
	// Resend refuses requests without one.
	req.Header.Set("User-Agent", "flashcards")
	res, err := r.client.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	if res.StatusCode/100 != 2 {
		// The body may quote the address of the person, so it stays out.
		return fmt.Errorf("resend answered %s", res.Status)
	}
	return nil
}

// SiteURL checks the address of the site used in links, and takes the "/" off
// the end. It is never read from the request, which could send people elsewhere.
func SiteURL(raw string) (string, error) {
	u, err := url.Parse(raw)
	if err != nil || u.Host == "" || u.User != nil || u.RawQuery != "" || u.Fragment != "" || (u.Path != "" && u.Path != "/") ||
		(u.Scheme != "https" && !(u.Scheme == "http" && u.Hostname() == "localhost")) {
		return "", errors.New("SITE_URL must be an address such as https://example.com")
	}
	return u.Scheme + "://" + u.Host, nil
}
