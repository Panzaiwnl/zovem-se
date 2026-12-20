package db

import (
	"context"
	"embed"
	"fmt"
	"io/fs"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

// Official content lives in text files, one per course, so that it can be
// reviewed and corrected without touching SQL. See content/README.md.
//
//go:embed content/*.txt
var contentFiles embed.FS

// courseFiles is also the order in which courses are listed.
var courseFiles = []string{"pt-hr", "pt-es", "pt-it", "pt-en", "pt-ja", "pt-fr", "hr-pt", "hr-ja", "ja-pt", "es-pt", "it-pt", "en-pt", "fr-pt"}

type course struct {
	code, base, target, name, place, sample string
	decks                                   []deck
}

type deck struct {
	slug, situation, name string
	cards                 []card
}

type card struct {
	front, pronunciation, translation string
	street, note, speak               *string
	register, region                  string
	profanity                         int
}

// SyncContent makes the official courses, decks and cards match the content
// files. It is safe to run any number of times and keeps users' progress:
// a card is recognized by its front. Cards that left the files are deleted.
func SyncContent(ctx context.Context, pool *pgxpool.Pool) error {
	// One batch for everything: the database may be far away, and a round
	// trip per deck adds up.
	batch := &pgx.Batch{}
	for i, code := range courseFiles {
		c, err := loadCourse(contentFiles, code)
		if err != nil {
			return err
		}
		c.queue(batch, i+1)
	}
	return pgx.BeginFunc(ctx, pool, func(tx pgx.Tx) error {
		if err := tx.SendBatch(ctx, batch).Close(); err != nil {
			return fmt.Errorf("sync content: %w", err)
		}
		return nil
	})
}

func (c course) queue(batch *pgx.Batch, position int) {
	batch.Queue(`
		INSERT INTO courses (code, base_language, target_language, name, place, sample_front, position)
		VALUES ($1, $2, $3, $4, $5, $6, $7)
		ON CONFLICT (code) DO UPDATE SET
			base_language = excluded.base_language, target_language = excluded.target_language, name = excluded.name,
			place = excluded.place, sample_front = excluded.sample_front, position = excluded.position`,
		c.code, c.base, c.target, c.name, c.place, c.sample, position)
	for i, d := range c.decks {
		batch.Queue(`
			INSERT INTO decks (course_code, name, slug, situation, position) VALUES ($1, $2, $3, $4, $5)
			ON CONFLICT (course_code, slug) WHERE owner_id IS NULL DO UPDATE SET
				name = excluded.name, situation = excluded.situation, position = excluded.position`,
			c.code, d.name, d.slug, d.situation, i+1)
		d.queueCards(batch, c.code)
	}
}

func (d deck) queueCards(batch *pgx.Batch, course string) {
	fronts := make([]string, len(d.cards))
	for i, c := range d.cards {
		fronts[i] = c.front
		// A card whose text changed has to be reviewed by a native again.
		batch.Queue(`
			INSERT INTO cards AS c (deck_id, front, pronunciation, translation, street_equivalent, cultural_note,
				register, region, profanity_level, speak_text, position)
			VALUES ((SELECT id FROM decks WHERE course_code = $1 AND slug = $2 AND owner_id IS NULL),
				$3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
			ON CONFLICT (deck_id, lower(front)) DO UPDATE SET
				front = excluded.front, pronunciation = excluded.pronunciation, translation = excluded.translation,
				street_equivalent = excluded.street_equivalent, cultural_note = excluded.cultural_note,
				register = excluded.register, region = excluded.region, profanity_level = excluded.profanity_level,
				speak_text = excluded.speak_text, position = excluded.position, updated_at = now(),
				native_reviewed = c.native_reviewed AND
					(c.front, c.pronunciation, c.translation, c.street_equivalent, c.cultural_note, c.register, c.region, c.profanity_level)
					IS NOT DISTINCT FROM
					(excluded.front, excluded.pronunciation, excluded.translation, excluded.street_equivalent, excluded.cultural_note, excluded.register, excluded.region, excluded.profanity_level)
			WHERE (c.front, c.pronunciation, c.translation, c.street_equivalent, c.cultural_note, c.register, c.region, c.profanity_level, c.speak_text, c.position)
				IS DISTINCT FROM
				(excluded.front, excluded.pronunciation, excluded.translation, excluded.street_equivalent, excluded.cultural_note, excluded.register, excluded.region, excluded.profanity_level, excluded.speak_text, excluded.position)`,
			course, d.slug, c.front, c.pronunciation, c.translation, c.street, c.note, c.register, c.region, c.profanity, c.speak, i+1)
	}
	batch.Queue(`
		DELETE FROM cards WHERE deck_id = (SELECT id FROM decks WHERE course_code = $1 AND slug = $2 AND owner_id IS NULL)
		AND lower(front) NOT IN (SELECT lower(f) FROM unnest($3::text[]) AS f)`, course, d.slug, fronts)
}

func loadCourse(files fs.FS, code string) (course, error) {
	raw, err := fs.ReadFile(files, "content/"+code+".txt")
	if err != nil {
		return course{}, err
	}
	var c course
	for i, line := range strings.Split(string(raw), "\n") {
		if err := c.parseLine(strings.TrimSpace(line)); err != nil {
			return course{}, fmt.Errorf("%s.txt:%d: %w", code, i+1, err)
		}
	}
	if c.code != code {
		return course{}, fmt.Errorf("%s.txt: course line says %q", code, c.code)
	}
	return c, nil
}

func (c *course) parseLine(line string) error {
	switch {
	case line == "":
		return nil
	case line[0] == '@':
		f, err := fields(line[1:], 6, 6)
		if err != nil {
			return err
		}
		c.code, c.base, c.target, c.name, c.place, c.sample = f[0], f[1], f[2], f[3], f[4], f[5]
		return nil
	case line[0] == '#':
		f, err := fields(line[1:], 3, 3)
		if err != nil {
			return err
		}
		c.decks = append(c.decks, deck{slug: f[0], situation: f[1], name: f[2]})
		return nil
	case len(c.decks) == 0:
		return fmt.Errorf("card before any deck")
	}

	card, err := parseCard(line)
	if err != nil {
		return err
	}
	d := &c.decks[len(c.decks)-1]
	for _, other := range d.cards {
		if strings.EqualFold(other.front, card.front) {
			return fmt.Errorf("%q appears twice in deck %s", card.front, d.slug)
		}
	}
	d.cards = append(d.cards, card)
	return nil
}

// parseCard reads: front | pronunciation | translation | street equivalent |
// register region [profanity] | note | text to speak
func parseCard(line string) (card, error) {
	f, err := fields(line, 5, 7)
	if err != nil {
		return card{}, err
	}
	if f[0] == "" || f[1] == "" || f[2] == "" {
		return card{}, fmt.Errorf("front, pronunciation and translation are required")
	}
	c := card{front: f[0], pronunciation: f[1], translation: f[2], street: optional(f[3]), note: optional(f[5]), speak: optional(f[6])}

	labels := strings.Fields(f[4])
	if len(labels) < 2 || len(labels) > 3 {
		return card{}, fmt.Errorf("labels must be: register region [profanity], got %q", f[4])
	}
	c.register, c.region = labels[0], labels[1]
	if c.register != "rua" && c.register != "neutro" && c.register != "formal" {
		return card{}, fmt.Errorf("unknown register %q", c.register)
	}
	if len(labels) == 3 {
		c.profanity, err = strconv.Atoi(labels[2])
		if err != nil || c.profanity < 1 || c.profanity > 3 {
			return card{}, fmt.Errorf("profanity must be 1 to 3, got %q", labels[2])
		}
	}
	if c.profanity >= 2 && c.note == nil {
		return card{}, fmt.Errorf("%q needs a note saying when not to use it", c.front)
	}
	return c, nil
}

// fields splits on "|" and pads up to max, so trailing columns are optional.
func fields(line string, min, max int) ([]string, error) {
	f := strings.Split(line, "|")
	if len(f) < min || len(f) > max {
		return nil, fmt.Errorf("got %d columns, want %d to %d", len(f), min, max)
	}
	for i := range f {
		f[i] = strings.TrimSpace(f[i])
	}
	for len(f) < max {
		f = append(f, "")
	}
	return f, nil
}

func optional(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}
