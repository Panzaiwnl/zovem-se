package tts

// Speaker is the character who says a phrase. Each one has a voice.
type Speaker string

const (
	Julian Speaker = "julian"
	Kat    Speaker = "kat"
	Maggie Speaker = "maggie"
)

// Valid tells if there is such a character.
func (s Speaker) Valid() bool { return s == Julian || s == Kat || s == Maggie }

// SpeakerOf returns who says the cards of a language when nobody else was
// asked for: Kat speaks Croatian, Maggie Italian, Julian everything else.
func SpeakerOf(language string) Speaker {
	switch language {
	case "hr":
		return Kat
	case "it":
		return Maggie
	default:
		return Julian
	}
}
