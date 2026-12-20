package httpapi

import (
	"bytes"
	"errors"
	"image"
	"image/color"
	"image/jpeg"
	"testing"
)

func testPhoto(t *testing.T, side int) []byte {
	t.Helper()
	img := image.NewRGBA(image.Rect(0, 0, side, side))
	for i := range side * side {
		img.Set(i%side, i/side, color.RGBA{uint8(i), uint8(i / side), 90, 255})
	}
	var out bytes.Buffer
	if err := jpeg.Encode(&out, img, nil); err != nil {
		t.Fatal(err)
	}
	return out.Bytes()
}

func TestCleanPhoto(t *testing.T) {
	plain := testPhoto(t, 256)
	// A block of EXIF right after the start of the file, as cameras write it.
	secret := []byte("Exif\x00\x00GPS 45.8150 N")
	tagged := append([]byte{0xff, 0xd8, 0xff, 0xe1, 0, byte(len(secret) + 2)}, secret...)
	tagged = append(tagged, plain[2:]...)

	got, err := cleanPhoto(tagged)
	if err != nil {
		t.Fatal(err)
	}
	if bytes.Contains(got, []byte("GPS")) || bytes.Contains(got, []byte("Exif")) {
		t.Error("the photo still says where it was taken")
	}
	if size, err := jpeg.DecodeConfig(bytes.NewReader(got)); err != nil || size.Width != 256 || size.Height != 256 {
		t.Errorf("size = %v, %v", size, err)
	}

	for name, raw := range map[string][]byte{
		"empty":     nil,
		"not photo": []byte("<svg onload=alert(1)>"),
		"cut short": plain[:len(plain)/2],
		"too wide":  testPhoto(t, 257),
	} {
		if _, err := cleanPhoto(raw); !errors.Is(err, errInvalidPhoto) {
			t.Errorf("%s: err = %v", name, err)
		}
	}
}
