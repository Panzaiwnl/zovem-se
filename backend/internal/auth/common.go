package auth

import (
	_ "embed"
	"slices"
	"strings"
	"unicode/utf8"
)

// The passwords people use the most, in small letters, sorted, and only those
// long enough to pass the other rule. From the 10k-most-common list of SecLists,
// Copyright (c) 2018 Daniel Miessler, under the MIT licence.
//
//go:embed common_passwords.txt
var commonList string

var commonPasswords = strings.Fields(commonList)

// commonWords are as weak with a year or a "!" at the end as they are alone.
var commonWords = []string{
	"senha", "minhasenha", "mudar", "teste", "brasil", "flamengo", "corinthians", "palmeiras", "saopaulo", "vasco", "gremio",
	"teamo", "amor", "amoreterno", "deus", "deusefiel", "jesus", "familia", "felicidade", "princesa", "estrela", "vitoria", "gabriel",
	"password", "passw0rd", "p@ssw0rd", "qwerty", "qwertyuiop", "asdfgh", "asdfghjkl", "abc", "abcd", "admin", "welcome", "letmein", "iloveyou", "login",
	"lozinka", "sifra", "zaporka", "hrvatska", "dinamo", "hajduk",
	"contraseña", "contrasena", "clave", "argentina", "boca", "bocajuniors", "riverplate",
	"ciao", "italia", "juventus", "tiamo", "amore",
	"motdepasse", "azerty", "azertyuiop", "marseille", "bonjour", "jetaime", "france",
	"pasuwaado", "sakura", "nihon",
	"zovemse", "zovem se", "zovem-se", "zovem_se",
}

// checkPassword refuses a password that is too short, too long or among the
// first ones anybody would try for this person.
func checkPassword(password, email, username string) error {
	switch n := utf8.RuneCountInString(password); {
	case n < MinPasswordLen:
		return ErrPasswordTooShort
	case n > MaxPasswordLen:
		return ErrPasswordTooLong
	}
	if isCommon(strings.ToLower(strings.TrimSpace(password)), email, username) {
		return ErrPasswordTooCommon
	}
	return nil
}

func isCommon(password, email, username string) bool {
	if _, found := slices.BinarySearch(commonPasswords, password); found {
		return true
	}
	if isRun(password) || isRepeated(password) {
		return true
	}
	mailbox, _, _ := strings.Cut(email, "@")
	personal := []string{email, mailbox, strings.ToLower(strings.TrimPrefix(strings.TrimSpace(username), "@"))}
	word := strings.TrimRight(password, "0123456789!@#$%&*?._- ")
	return slices.Contains(personal, password) ||
		word != "" && (slices.Contains(commonWords, word) || slices.Contains(personal, word))
}

// isRun is for characters in order, such as 23456789 or hgfedcba.
func isRun(s string) bool {
	runes := []rune(s)
	if len(runes) < 2 {
		return false
	}
	step := runes[1] - runes[0]
	if step != 1 && step != -1 {
		return false
	}
	for i := 1; i < len(runes); i++ {
		if runes[i]-runes[i-1] != step {
			return false
		}
	}
	return true
}

// isRepeated is for a short piece over and over, such as aaaaaaaa or 12121212.
func isRepeated(s string) bool {
	for size := 1; size <= 4 && size < len(s); size++ {
		if len(s)%size == 0 && strings.Repeat(s[:size], len(s)/size) == s {
			return true
		}
	}
	return false
}
