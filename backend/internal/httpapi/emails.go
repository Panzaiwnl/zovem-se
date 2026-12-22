package httpapi

import (
	"html"

	"zovemse/backend/internal/mail"
)

type emailTexts struct{ subject, intro, button, note string }

// By the language of whoever studies, which is how course codes start.
var resetByLanguage = map[string]emailTexts{
	"pt": {"Escolha uma senha nova", "Recebemos um pedido para trocar a senha da sua conta no zovem se.", "Escolher senha nova",
		"O link vale por 30 minutos e funciona uma vez. Se não foi você, ignore este e-mail: sua senha continua a mesma."},
	"hr": {"Odaberi novu lozinku", "Primili smo zahtjev za promjenu lozinke tvog računa na zovem se.", "Odaberi novu lozinku",
		"Poveznica vrijedi 30 minuta i može se upotrijebiti jednom. Ako to nisi tražio/la ti, zanemari ovu poruku: lozinka ostaje ista."},
	"es": {"Elegí una contraseña nueva", "Recibimos un pedido para cambiar la contraseña de tu cuenta en zovem se.", "Elegir contraseña nueva",
		"El enlace vale por 30 minutos y funciona una sola vez. Si no fuiste vos, ignorá este correo: tu contraseña sigue igual."},
	"it": {"Scegli una nuova password", "Abbiamo ricevuto una richiesta di cambiare la password del tuo account su zovem se.", "Scegli una nuova password",
		"Il link vale 30 minuti e funziona una volta sola. Se non l’hai chiesto tu, ignora questa e-mail: la password resta la stessa."},
	"en": {"Choose a new password", "We received a request to change the password of your zovem se account.", "Choose a new password",
		"The link works once, for 30 minutes. If this wasn’t you, ignore this email: your password stays the same."},
	"ja": {"新しいパスワードの設定", "zovem se のアカウントのパスワード変更の依頼を受け付けました。", "新しいパスワードを設定する",
		"リンクの有効期限は30分で、使えるのは1回だけです。心当たりがない場合は、このメールを無視してください。パスワードは変わりません。"},
	"fr": {"Choisis un nouveau mot de passe", "Nous avons reçu une demande de changement du mot de passe de ton compte zovem se.", "Choisir un nouveau mot de passe",
		"Le lien est valable 30 minutes et ne marche qu’une fois. Si ce n’était pas toi, ignore cet e-mail\u00a0: ton mot de passe reste le même."},
}

// The subject comes after the code, which then shows in the notification. There
// is no button: the code is typed in the app.
var codeByLanguage = map[string]emailTexts{
	"pt": {"é seu código do zovem se", "Digite este código no zovem se para confirmar seu e-mail:", "",
		"Ele vale por 30 minutos. Se não foi você que pediu, ignore este e-mail."},
	"hr": {"je tvoj kod za zovem se", "Upiši ovaj kod u zovem se da potvrdiš svoju e-poštu:", "",
		"Vrijedi 30 minuta. Ako ga nisi tražio/la ti, zanemari ovu poruku."},
	"es": {"es tu código de zovem se", "Escribí este código en zovem se para confirmar tu correo:", "",
		"Vale por 30 minutos. Si no lo pediste vos, ignorá este correo."},
	"it": {"è il tuo codice per zovem se", "Scrivi questo codice su zovem se per confermare la tua e-mail:", "",
		"Vale 30 minuti. Se non l’hai chiesto tu, ignora questa e-mail."},
	"en": {"is your zovem se code", "Type this code in zovem se to confirm your email:", "",
		"It works for 30 minutes. If you didn’t ask for it, ignore this email."},
	"ja": {"は zovem se の確認コードです", "zovem se でこのコードを入力して、メールアドレスを確認してください。", "",
		"有効期限は30分です。心当たりがない場合は、このメールを無視してください。"},
	"fr": {"est ton code zovem se", "Saisis ce code dans zovem se pour confirmer ton e-mail\u00a0:", "",
		"Il est valable 30 minutes. Si tu ne l’as pas demandé, ignore cet e-mail."},
}

func resetMessage(course, to, link string) mail.Message {
	t := emailTextsFor(resetByLanguage, course)
	return newEmail(to, t.subject+" · zovem se", t, link,
		`<a href="`+html.EscapeString(link)+`" style="display:inline-block;padding:14px 22px;border-radius:14px;`+
			`background:#ff902b;color:#202322;font-weight:700;text-decoration:none">`+t.button+`</a>`)
}

func codeMessage(course, to, code string) mail.Message {
	t := emailTextsFor(codeByLanguage, course)
	return newEmail(to, code+" "+t.subject, t, code, `<b style="font-size:32px;letter-spacing:6px">`+code+`</b>`)
}

func emailTextsFor(byLanguage map[string]emailTexts, course string) emailTexts {
	if t, ok := byLanguage[course[:min(2, len(course))]]; ok {
		return t
	}
	return byLanguage["pt"]
}

// newEmail puts what the email is about between its texts, once for who reads
// without HTML and once with it.
func newEmail(to, subject string, t emailTexts, plain, rich string) mail.Message {
	return mail.Message{
		To:      to,
		Subject: subject,
		Text:    t.intro + "\n\n" + plain + "\n\n" + t.note + "\n",
		HTML: `<div style="max-width:30rem;margin:0 auto;padding:24px;font:16px/1.5 sans-serif;color:#202322">` +
			`<p style="font-size:22px;font-weight:700">zovem se</p><p>` + t.intro + `</p>` +
			`<p style="margin:28px 0">` + rich + `</p>` +
			`<p style="color:#5c6361;font-size:14px">` + t.note + `</p></div>`,
	}
}
