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

// tagged is the black flag with the region in tag characters.
func tagged(region string) string {
	flag := "\U0001f3f4"
	for _, r := range region {
		flag += string(0xe0000 + r)
	}
	return flag + "\U000e007f"
}

func TestCleanMessageBody(t *testing.T) {
	for in, want := range map[string]string{
		"  Oi!  ":                 "Oi!",
		"linha 1\r\nlinha 2":      "linha 1\nlinha 2",
		"Bok, kak si? 😀":          "Bok, kak si? 😀",
		strings.Repeat("a", 1000): strings.Repeat("a", 1000),
		// The joiner and the variation selectors are part of these emoji.
		"\U0001f469\u200d\U0001f4bb": "\U0001f469\u200d\U0001f4bb",
		" \u2764\ufe0f ":             "\u2764\ufe0f",
		"1\ufe0f\u20e3":              "1\ufe0f\u20e3",
		// Flags of England and of Scotland, and blanks inside a text.
		"Oi " + tagged("gbeng") + tagged("gbsct"): "Oi " + tagged("gbeng") + tagged("gbsct"),
		"a\u3164\u2800\u034fb":                    "a\u3164\u2800\u034fb",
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
		"\u200d",
		"\ufe0f",
		" \u200d \n\ufe0f\u200d\U000e0100 ",
		"\u115f", "\u1160", "\u3164", "\uffa0", "\u2800", "\u034f",
		"\u3164 \u2800\u200d",
		// Tags hide text anywhere but in a flag.
		strings.TrimPrefix(tagged("gbeng"), "\U0001f3f4"),
		"oi" + strings.TrimPrefix(tagged("gbeng"), "\U0001f3f4"),
		"\U0001f3f4 " + strings.TrimPrefix(tagged("gbeng"), "\U0001f3f4"),
		"\U0001f3f4\U000e0001",
	} {
		if got, ok := cleanMessageBody(bad); ok {
			t.Errorf("cleanMessageBody(%q) = %q, want rejected", bad, got)
		}
	}
}
