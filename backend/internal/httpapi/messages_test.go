package httpapi

import (
	"strings"
	"testing"

	"github.com/google/uuid"

	"zovemse/backend/internal/store"
)

func TestMessagePage(t *testing.T) {
	// The database is asked for one more than a page, which comes first.
	rows := make([]store.ListMessagesRow, maxMessagesPage+1)
	for i := range rows {
		rows[i].ID = uuid.New()
	}
	full := messagePage(rows)
	if len(full.Messages) != maxMessagesPage || !full.More {
		t.Errorf("%d messages, more = %v", len(full.Messages), full.More)
	}
	if full.Messages[0].ID != rows[1].ID || full.Messages[maxMessagesPage-1].ID != rows[maxMessagesPage].ID {
		t.Error("the one too many is not the oldest")
	}
	if all := messagePage(rows[1:]); len(all.Messages) != maxMessagesPage || all.More {
		t.Errorf("a page with everything: %d messages, more = %v", len(all.Messages), all.More)
	}
	if none := messagePage(nil); none.Messages == nil || none.More {
		t.Errorf("an empty chat = %+v", none)
	}
}

func TestCleanMessageBody(t *testing.T) {
	for in, want := range map[string]string{
		"  Oi!  ":                 "Oi!",
		"linha 1\r\nlinha 2":      "linha 1\nlinha 2",
		"Bok, kak si? 😀":          "Bok, kak si? 😀",
		strings.Repeat("a", 1000): strings.Repeat("a", 1000),
	} {
		if got, ok := cleanMessageBody(in); !ok || got != want {
			t.Errorf("cleanMessageBody(%q) = %q, %v; want %q, true", in, got, ok, want)
		}
	}

	for _, bad := range []string{
		"",
		"   \n\t  ",
		strings.Repeat("a", 1001),
		"oi\u202etudo",
		"oi\x00fim",
	} {
		if got, ok := cleanMessageBody(bad); ok {
			t.Errorf("cleanMessageBody(%q) = %q, want rejected", bad, got)
		}
	}
}
