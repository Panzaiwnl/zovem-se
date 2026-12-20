package tts

// Speaker is the character who says a phrase. Each one has a voice.
type Speaker string

const (
	Julian  Speaker = "julian"
	Kat     Speaker = "kat"
	Maggie  Speaker = "maggie"
	Facundo Speaker = "facundo"
	Archie  Speaker = "archie"
	Kimiko  Speaker = "kimiko"
	Remy    Speaker = "remy"
)

// Valid tells if there is such a character.
func (s Speaker) Valid() bool {
	return s == Julian || s == Kat || s == Maggie || s == Facundo || s == Archie || s == Kimiko || s == Remy
}

// SpeakerOf returns who says the cards of a language when nobody else was
// asked for: Kat speaks Croatian, Maggie Italian, Facundo Argentine Spanish,
// Archie London English, Kimiko Japanese, Rémy French, Julian everything else.
func SpeakerOf(language string) Speaker {
	switch language {
	case "hr":
		return Kat
	case "it":
		return Maggie
	case "es-AR":
		return Facundo
	case "en-GB":
		return Archie
	case "ja":
		return Kimiko
	case "fr-FR":
		return Remy
	default:
		return Julian
	}
}
