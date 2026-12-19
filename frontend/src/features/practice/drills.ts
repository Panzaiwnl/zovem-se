/**
 * The hard point of a card: the word that changes, from which form it comes,
 * the forms people mix it up with, and why it is this one. The forms are of the
 * same word, so nobody gets it right by elimination.
 */
export interface Drill {
  /** The word of the card that is asked, as it is written there. */
  answer: string
  /** Where it comes from: the form in the dictionary, or the pieces of it. */
  base: string
  /** Two forms that are wrong in this phrase. */
  wrong: [string, string]
  /** Why, in the language of whoever studies. */
  why: string
}

type Row = [front: string, answer: string, base: string, wrong1: string, wrong2: string, why: string]

const table = (rows: Row[]) =>
  Object.fromEntries(rows.map(([front, answer, base, a, b, why]): [string, Drill] => [front, { answer, base, wrong: [a, b], why }]))

/** Croatian for who speaks Portuguese: endings. A draft for a native speaker to review. */
const croatian = table([
  // Verbs
  ['Imam vremena', 'Imam', 'imati', 'Imaš', 'Ima', '“Eu” termina em “-m”: imam.'],
  ['Imaš pet minuta?', 'Imaš', 'imati', 'Imam', 'Imate', '“Você”, entre amigos, termina em “-š”: imaš.'],
  ['Kat ima pravo', 'ima', 'imati', 'imam', 'imaš', 'Ele e ela ficam sem nada no fim: ima.'],
  ['Radim sutra', 'Radim', 'raditi', 'Radiš', 'Radi', '“Eu” termina em “-m”: radim.'],
  ['Radiš sutra?', 'Radiš', 'raditi', 'Radim', 'Radite', '“Você”, entre amigos, termina em “-š”: radiš.'],
  ['Govorimo portugalski', 'Govorimo', 'govoriti', 'Govorim', 'Govorite', '“Nós” termina em “-mo”: govorimo.'],
  ['Govorite li engleski?', 'Govorite', 'govoriti', 'Govoriš', 'Govore', 'Para “o senhor” e “vocês”, o final é “-te”: govorite.'],
  ['Oni ne znaju', 'znaju', 'znati', 'zna', 'znamo', '“Eles” de “znati” é “znaju”.'],
  // Accusative
  ['Volim kavu', 'kavu', 'kava', 'kava', 'kavom', 'É daquilo que você gosta: o “-a” feminino vira “-u”.'],
  ['Pijem vodu', 'vodu', 'voda', 'voda', 'vodi', 'É o que você bebe: o “-a” feminino vira “-u”.'],
  ['Čekam Anu', 'Anu', 'Ana', 'Ana', 'Ani', 'É quem você espera: nome em “-a” também vira “-u”.'],
  ['Vidim tramvaj', 'tramvaj', 'tramvaj', 'tramvaja', 'tramvaju', 'Coisa masculina não muda quando é o que você vê.'],
  ['Čekam brata', 'brata', 'brat', 'brat', 'bratu', 'Pessoa masculina ganha “-a” quando é quem você espera.'],
  ['Jedno pivo i jednu vodu', 'jednu', 'jedna', 'jedna', 'jedno', '“Voda” é feminina, e o “uma” muda junto: jednu vodu.'],
  ['Želim crnu kavu', 'crnu', 'crna', 'crna', 'crno', 'O adjetivo acompanha “kavu”: crnu kavu.'],
  ['Poznaješ moju sestru?', 'sestru', 'sestra', 'sestra', 'sestre', 'É quem você conhece: sestra vira “sestru”.'],
  // Dative
  ['Treba mi pomoć', 'mi', 'ja', 'ja', 'me', 'A ajuda faz falta “para mim”: mi.'],
  ['Hladno mi je', 'mi', 'ja', 'ja', 'me', 'Está frio “para mim”: mi.'],
  ['Sviđa mi se Zagreb', 'Sviđa', 'sviđati se', 'Sviđam', 'Sviđaš', 'Quem agrada é Zagreb, então o verbo fica como “ele”: sviđa.'],
  ['Sviđa li ti se film?', 'ti', 'ti', 'te', 'mi', 'O filme agrada “a você”: ti. “Te” é outra forma, como em “zvat ću te”.'],
  ['Vruće mu je', 'mu', 'on', 'on', 'njega', 'Está quente “para ele”: mu.'],
  ['Dosadno joj je', 'joj', 'ona', 'ona', 'nju', 'Está chato “para ela”: joj.'],
  ['Javi Ani', 'Ani', 'Ana', 'Ana', 'Anu', 'O aviso vai “para a Ana”: nome em “-a” vira “-i”.'],
  ['Pomozi bratu', 'bratu', 'brat', 'brat', 'brata', 'A ajuda vai “para o irmão”: o masculino ganha “-u”.'],
  // Going to a place or being in it
  ['Idem u grad', 'grad', 'grad', 'gradu', 'grada', 'Você está indo: masculino fica igual, “u grad”.'],
  ['U gradu sam', 'gradu', 'grad', 'grad', 'grada', 'Você já está lá: “u gradu”.'],
  ['Idemo na more', 'more', 'more', 'moru', 'mora', 'Estamos indo: “na more”.'],
  ['Na moru smo', 'moru', 'more', 'more', 'mora', 'Já estamos lá: “na moru”.'],
  ['Idem na plažu', 'plažu', 'plaža', 'plaži', 'plaža', 'Indo, o feminino vira “-u”: na plažu.'],
  ['Na plaži sam', 'plaži', 'plaža', 'plažu', 'plaža', 'Parado lá, o feminino vira “-i”: na plaži.'],
  ['Živim u Zagrebu', 'Zagrebu', 'Zagreb', 'Zagreb', 'Zagreba', 'Morar é estar no lugar: u Zagrebu.'],
  ['Putujem u Split', 'Split', 'Split', 'Splitu', 'Splita', 'Viajar é ir para lá: Split não muda.'],
  // Genitive
  ['Nema kave', 'kave', 'kava', 'kava', 'kavu', 'Depois de “nema”, o “-a” feminino vira “-e”.'],
  ['Nemam vremena', 'vremena', 'vrijeme', 'vrijeme', 'vremenu', 'Depois de “nemam”, vrijeme vira “vremena”.'],
  ['Čaša vode', 'vode', 'voda', 'voda', 'vodu', 'Um copo “de água”: o “-e” já é o “de”.'],
  ['Kava bez šećera', 'šećera', 'šećer', 'šećer', 'šećerom', 'Depois de “bez”, o masculino ganha “-a”.'],
  ['Ja sam iz Rija', 'Rija', 'Rio', 'Rio', 'Riju', 'Depois de “iz”, Rio vira “Rija”.'],
  ['Pet eura', 'eura', 'euro', 'euro', 'euru', 'De dois em diante se diz “eura”.'],
  ['Blizu trga', 'trga', 'trg', 'trg', 'trgu', 'Depois de “blizu”, o masculino ganha “-a”.'],
  ['Dvije kave, molim', 'kave', 'kava', 'kava', 'kavu', 'Com dois, três e quatro, kava vira “kave”.'],
  // Instrumental
  ['Idem tramvajem', 'tramvajem', 'tramvaj', 'tramvaj', 'tramvaju', 'O meio de transporte ganha “-em” ou “-om”. Depois de “j”, “-em”.'],
  ['Putujemo autobusom', 'autobusom', 'autobus', 'autobus', 'autobusu', 'O meio de transporte masculino ganha “-om”.'],
  ['Kava s mlijekom', 'mlijekom', 'mlijeko', 'mlijeko', 'mlijeka', 'Depois de “s” (com), mlijeko vira “mlijekom”.'],
  ['Idem s Anom', 'Anom', 'Ana', 'Ana', 'Anu', 'Companhia: nome em “-a” vira “-om”.'],
  ['S prijateljem sam', 'prijateljem', 'prijatelj', 'prijatelj', 'prijateljom', 'Companhia masculina. Depois de “lj”, o final é “-em”, não “-om”.'],
  ['Plaćam karticom', 'karticom', 'kartica', 'kartica', 'karticu', 'O cartão é a ferramenta: kartica vira “karticom”, sem “s”.'],
  ['Ideš sa mnom?', 'mnom', 'ja', 'ja', 'mene', '“Comigo” é “sa mnom”.'],
  ['Sendvič sa sirom', 'sirom', 'sir', 'sir', 'sira', 'Depois de “sa” (com), o masculino ganha “-om”.'],
  // Past
  ['Bio sam na moru', 'Bio', 'biti', 'Bila', 'Biti', 'Homem fala “bio”. Mulher, “bila”.'],
  ['Bila sam na moru', 'Bila', 'biti', 'Bio', 'Biti', 'Mulher fala “bila”. Homem, “bio”.'],
  ['Što si radio?', 'radio', 'raditi', 'radila', 'raditi', 'A pergunta é para um homem: radio.'],
  ['Jučer sam radila', 'radila', 'raditi', 'radio', 'raditi', 'Quem fala é mulher: radila.'],
  ['Kupili smo karte', 'Kupili', 'kupiti', 'Kupio', 'Kupiti', '“Nós” pede o final de grupo: kupili.'],
  ['Ana je došla', 'došla', 'doći', 'došao', 'doći', 'Ana é mulher: došla.'],
  ['Vlak je otišao', 'otišao', 'otići', 'otišla', 'otići', '“Vlak” é masculino: otišao.'],
  ['Nisam spavao', 'spavao', 'spavati', 'spavala', 'spavati', 'Quem fala é homem: spavao.'],
  // Future
  ['Vidjet ćemo', 'ćemo', 'htjeti', 'ćeš', 'će', '“Nós” é “ćemo”, com o mesmo “-mo” de “imamo”.'],
  ['Zvat ću te sutra', 'Zvat', 'zvati', 'Zvati', 'Zovem', 'Antes de “ću”, o verbo em “-ti” perde o “i”.'],
  ['Doći ću kasnije', 'ću', 'htjeti', 'će', 'ćeš', '“Eu” no futuro é “ću”.'],
  ['Što ćeš raditi?', 'ćeš', 'htjeti', 'ću', 'će', '“Você” no futuro é “ćeš”, com o “-š” de sempre.'],
  ['Neću zakasniti', 'Neću', 'ne + ću', 'Nećeš', 'Neće', '“Eu não vou” é uma palavra só: neću.'],
  ['Hoćeš li doći?', 'Hoćeš', 'htjeti', 'Hoću', 'Hoće', 'Na pergunta com “li”, a forma cheia de “você”: hoćeš.'],
  ['Bit će super', 'će', 'htjeti', 'ću', 'ćeš', 'O plano é “ele”: će.'],
  ['Vratit ćemo se', 'Vratit', 'vratiti', 'Vratiti', 'Vratim', 'Antes de “ćemo”, o verbo em “-ti” perde o “i”.'],
  // The same points, met again in the other decks of the path
  ['Jednu kavu, molim', 'kavu', 'kava', 'kava', 'kavom', 'Ao pedir, o “-a” feminino vira “-u”.'],
  ['Idemo na kavu?', 'kavu', 'kava', 'kava', 'kavi', 'Ir “para um café”: o “-a” vira “-u”.'],
  ['Još jednu rundu', 'rundu', 'runda', 'runda', 'runde', 'É o que você pede: runda vira “rundu”.'],
  ['Bez mesa, molim', 'mesa', 'meso', 'meso', 'mesu', 'Depois de “bez” (sem), meso vira “mesa”.'],
  ['Pošalji lokaciju', 'lokaciju', 'lokacija', 'lokacija', 'lokacijom', 'É o que se manda: o “-a” vira “-u”.'],
  ['Ajmo u grad', 'grad', 'grad', 'gradu', 'grada', 'Com movimento, “grad” não muda.'],
  ['Jednu kartu, molim.', 'kartu', 'karta', 'karta', 'karte', 'Ao pedir, o “-a” feminino vira “-u”.'],
  ['Ide li ovaj tramvaj u centar?', 'centar', 'centar', 'centru', 'centra', 'O bonde vai para lá: “u centar”. Estando lá, “u centru”.'],
  ['Mogu li platiti karticom?', 'karticom', 'kartica', 'kartica', 'karticu', 'Com que se paga: kartica vira “karticom”.'],
  ['Vrećicu, molim.', 'Vrećicu', 'vrećica', 'Vrećica', 'Vrećice', 'Ao pedir, o “-a” feminino vira “-u”.'],
  ['Trebam liječnika.', 'liječnika', 'liječnik', 'liječnik', 'liječniku', 'Pessoa masculina ganha “-a” quando é de quem você precisa.'],
  ['Imam temperaturu.', 'temperaturu', 'temperatura', 'temperatura', 'temperature', 'É o que você tem: o “-a” vira “-u”.'],
  ['Imam rezervaciju.', 'rezervaciju', 'rezervacija', 'rezervacija', 'rezervacijom', 'É o que você tem: o “-a” vira “-u”.'],
  ['Zovite policiju!', 'policiju', 'policija', 'policija', 'policije', 'É quem se chama: o “-a” vira “-u”.'],
  ['Izgubio sam putovnicu.', 'putovnicu', 'putovnica', 'putovnica', 'putovnice', 'É o que você perdeu: o “-a” vira “-u”.'],
  ['Radim od kuće.', 'kuće', 'kuća', 'kuća', 'kuću', 'Depois de “od” (de), kuća vira “kuće”.'],
  ['Kad završavaš s poslom?', 'poslom', 'posao', 'posao', 'posla', 'Depois de “s” (com), posao vira “poslom”.'],
  ['Poslat ću ti mail.', 'Poslat', 'poslati', 'Poslati', 'Pošaljem', 'Antes de “ću”, o verbo em “-ti” perde o “i”.'],
])

/** Portuguese for who speaks Croatian: articles, contractions, two verbs to be. */
const portuguese = table([
  // Verbs
  ['Eu moro em Zagreb', 'moro', 'morar', 'mora', 'moram', 'Uz „eu” glagol završava na „-o”: moro.'],
  ['Você mora aqui?', 'mora', 'morar', 'moro', 'moram', 'Uz „você” oblik je kao za „ele”: mora.'],
  ['A gente fala croata', 'fala', 'falar', 'falamos', 'falo', '„A gente” znači „mi”, ali traži jedninu: fala.'],
  ['Eu não como carne', 'como', 'comer', 'come', 'comem', 'Uz „eu” glagol završava na „-o”: como.'],
  ['Você fala inglês?', 'fala', 'falar', 'falo', 'falam', 'Uz „você” oblik je kao za „ele”: fala.'],
  ['Eles moram aqui', 'moram', 'morar', 'mora', 'moro', 'Množina „eles” ovdje završava na „-am”: moram.'],
  ['Eu tenho tempo', 'tenho', 'ter', 'tem', 'têm', '„Ter” je nepravilan: eu tenho.'],
  ['A gente tem tempo', 'tem', 'ter', 'temos', 'tenho', '„A gente” traži jedninu: tem.'],
  // Ser and estar
  ['Eu sou croata', 'sou', 'ser', 'tô', 'é', 'Odakle si ne mijenja se: „ser”, dakle „sou”.'],
  ['Tô cansada', 'Tô', 'estar', 'Sou', 'Tá', 'Umor prolazi: „estar”, u govoru „tô”.'],
  ['O Rio é lindo', 'é', 'ser', 'tá', 'sou', 'Grad je lijep uvijek, ne samo danas: „é”.'],
  ['A praia tá cheia', 'tá', 'estar', 'é', 'tô', 'Puna je sada, ne uvijek: „tá”.'],
  ['Ele é médico', 'é', 'ser', 'tá', 'sou', 'Zanimanje ide uz „ser”: „é”.'],
  ['Ele tá doente', 'tá', 'estar', 'é', 'tô', 'Bolest prolazi: „tá”.'],
  ['Onde você tá?', 'tá', 'estar', 'é', 'tô', 'Gdje je netko sada uvijek je „estar”: „tá”.'],
  ['Hoje tá quente', 'tá', 'estar', 'é', 'tô', 'Vrijeme danas: „tá”.'],
  // Articles and gender
  ['O chope tá gelado', 'O', 'o / a', 'A', 'Uma', '„Chope” je muškog roda: „o chope”. Vidi se i po „gelado”.'],
  ['A praia é linda', 'linda', 'lindo', 'lindo', 'lindas', '„Praia” je ženskog roda, pa je i pridjev na „-a”.'],
  ['Um café e uma água', 'uma', 'um / uma', 'um', 'uns', '„Água” je ženskog roda: „uma água”.'],
  ['O problema é esse', 'O', 'o / a', 'A', 'As', '„Problema” je muškog roda, kao i hrvatski „problem”.'],
  ['Minha mala é preta', 'preta', 'preto', 'preto', 'pretas', '„Mala” je ženskog roda: „preta”.'],
  ['Essa cidade é linda', 'Essa', 'esse / essa', 'Esse', 'Esses', 'Riječi na „-dade” ženskog su roda: „essa cidade”.'],
  ['Duas águas, por favor', 'Duas', 'dois', 'Dois', 'Dos', 'I broj dva ima rod: „duas águas”.'],
  ['O dia tá bonito', 'bonito', 'bonito / bonita', 'bonita', 'bonitos', '„Dia” je muškog roda iako završava na „-a”.'],
  // Verbs that ask for "de"
  ['Eu gosto de praia', 'de', 'gostar + ?', 'a', 'em', '„Gostar” uvijek traži „de”.'],
  ['Você gosta de samba?', 'gosta', 'gostar', 'gosto', 'gostam', 'Glagol se slaže s „você”: gosta.'],
  ['Eu gosto de você', 'de', 'gostar + ?', 'para', 'com', '„Gostar” uvijek traži „de”, i za ljude.'],
  ['Eu gosto do Rio', 'do', 'de + o', 'da', 'no', '„De” i „o” (o Rio) daju „do”.'],
  ['Eu gostei da festa', 'da', 'de + a', 'do', 'na', '„De” i „a” (a festa) daju „da”.'],
  ['Preciso de ajuda', 'de', 'precisar + ?', 'a', 'para', 'Ispred stvari „precisar” traži „de”.'],
  ['Preciso ir', 'ir', 'vou', 'vou', 'indo', 'Iza „preciso” ide infinitiv, bez „de”: ir.'],
  ['Preciso do teu número', 'do', 'de + o', 'da', 'no', '„Número” je muškog roda: „de” i „o” daju „do”.'],
  // Contractions
  ['Tô no ônibus', 'no', 'em + o', 'na', 'em', '„Em” i „o” (o ônibus) daju „no”.'],
  ['Tô na praia', 'na', 'em + a', 'no', 'em', '„Em” i „a” (a praia) daju „na”.'],
  ['Vou pra praia', 'pra', 'para + a', 'pro', 'da', '„Para” i „a” (a praia) daju „pra”.'],
  ['Vou pro Centro', 'pro', 'para + o', 'pra', 'do', '„Para” i „o” (o Centro) daju „pro”.'],
  ['Tô vindo do hotel', 'do', 'de + o', 'da', 'no', '„De” i „o” (o hotel) daju „do”.'],
  ['Sou da Croácia', 'da', 'de + a', 'do', 'na', '„De” i „a” (a Croácia) daju „da”.'],
  ['A loja fica na esquina', 'na', 'em + a', 'no', 'em', '„Em” i „a” (a esquina) daju „na”.'],
  ['Vou pra casa', 'pra', 'para', 'pro', 'da', '„Casa” je ženskog roda i ovdje bez člana: „pra casa”.'],
  // Pronouns
  ['Me ajuda?', 'Me', 'eu', 'Eu', 'Mim', 'Meni treba pomoći: „me”, ispred glagola.'],
  ['Te ligo amanhã', 'Te', 'tu', 'Tu', 'Ti', 'Tebe zovem: „te”, ispred glagola.'],
  ['Vem comigo', 'comigo', 'com + eu', 'mim', 'eu', '„Sa mnom” je jedna riječ: „comigo”.'],
  ['Vou com você', 'você', 'você', 'te', 'ti', 'Iza „com” riječ „você” ostaje ista.'],
  ['É pra mim?', 'mim', 'eu', 'eu', 'me', 'Iza „pra” dolazi „mim”.'],
  ['Ele me ligou', 'me', 'eu', 'eu', 'mim', 'Mene je nazvao: „me”, ispred glagola.'],
  ['Fala com ela', 'ela', 'ela', 'lhe', 'se', 'Iza „com” riječ „ela” ostaje ista.'],
  ['A gente se encontra lá', 'se', 'a gente + ?', 'nos', 'me', 'Uz „a gente” ide „se”, kao uz „ela”.'],
  // Past
  ['Ontem eu fui pra praia', 'fui', 'ir', 'foi', 'vou', '„Ir” je nepravilan: eu fui, ele foi.'],
  ['Eu comi demais', 'comi', 'comer', 'comeu', 'como', 'Glagoli na „-er” uz „eu”: „-i”.'],
  ['Eu já paguei', 'paguei', 'pagar', 'pagou', 'pago', 'Glagoli na „-ar” uz „eu”: „-ei”.'],
  ['Você gostou?', 'gostou', 'gostar', 'gostei', 'gosta', 'Glagoli na „-ar” uz „você”: „-ou”.'],
  ['A gente perdeu o ônibus', 'perdeu', 'perder', 'perdi', 'perderam', '„A gente” traži jedninu: perdeu.'],
  ['O que você fez ontem?', 'fez', 'fazer', 'fiz', 'faz', '„Fazer” je nepravilan: eu fiz, você fez.'],
  ['Eles foram embora', 'foram', 'ir', 'foi', 'vão', 'Množina od „foi” je „foram”.'],
  ['Foi muito bom', 'Foi', 'ser', 'Fui', 'É', 'Za „to” ide oblik kao za „ele”: foi.'],
  // Future
  ['Vou viajar amanhã', 'viajar', 'viajo', 'viajo', 'viajei', 'Iza „vou” glagol ostaje u infinitivu.'],
  ['O que você vai fazer?', 'vai', 'ir', 'vou', 'vão', 'Uz „você” ide „vai”.'],
  ['Vou te ligar', 'ligar', 'ligo', 'ligo', 'liguei', 'Iza „vou” glagol ostaje u infinitivu, i kad je „te” između.'],
  ['A gente vai voltar', 'vai', 'ir', 'vamos', 'vão', '„A gente” traži jedninu: vai.'],
  ['Vai dar certo', 'dar', 'dá', 'dá', 'deu', 'Iza „vai” glagol ostaje u infinitivu.'],
  ['Vai chover hoje', 'chover', 'chove', 'chove', 'choveu', 'Iza „vai” glagol ostaje u infinitivu.'],
  ['Eles vão chegar tarde', 'vão', 'ir', 'vai', 'vamos', 'Množina „eles” traži „vão”.'],
  ['Não vou esquecer', 'vou', 'ir', 'vai', 'vamos', 'Uz „eu” ide „vou”. Osoba se vidi iz glagola.'],
  // The same points, met again in the other decks of the path
  ['Qual é o seu nome?', 'é', 'ser', 'tá', 'sou', 'Ime je trajno: „é”.'],
  ['A conta, por favor', 'A', 'o / a', 'O', 'Um', '„Conta” je ženskog roda: „a conta”.'],
  ['Desce mais uma', 'uma', 'um / uma', 'um', 'uns', 'Misli se na „cerveja”, ženskog roda: „uma”.'],
  ['Cadê a galera?', 'a', 'o / a', 'o', 'os', '„Galera” je ženskog roda: „a galera”.'],
  ['Tô a fim de você', 'de', 'a fim + ?', 'em', 'para', '„Tô a fim” traži „de”, kao i „gosto”.'],
  ['Esse ônibus vai pro Centro?', 'pro', 'para + o', 'pra', 'do', '„Para” i „o” (o Centro) daju „pro”.'],
  ['Uma passagem, por favor.', 'Uma', 'um / uma', 'Um', 'Uns', 'Riječi na „-agem” ženskog su roda: „uma passagem”.'],
  ['Tá muito caro.', 'Tá', 'estar', 'Tô', 'Estão', 'Riječ je o jednoj stvari, kao „ele”: „tá”.'],
  ['Preciso de um médico.', 'de', 'precisar + ?', 'a', 'para', 'Ispred osobe ili stvari „precisar” traži „de”.'],
  ['Pra duas noites.', 'duas', 'dois', 'dois', 'dos', '„Noite” je ženskog roda: „duas noites”.'],
  ['Perdi meu passaporte.', 'Perdi', 'perder', 'Perdeu', 'Perco', 'Glagoli na „-er” uz „eu”: „-i”.'],
  ['Roubaram meu celular.', 'Roubaram', 'roubar', 'Roubou', 'Roubei', 'Ne zna se tko: množina, kao „ukrali su”.'],
  ['Te mando um e-mail.', 'Te', 'tu', 'Tu', 'Ti', 'Tebi šaljem: „te”, ispred glagola.'],
  ['Sou estudante.', 'Sou', 'ser', 'Tô', 'É', 'To što jesi je „ser”: „sou”.'],
])

const drills: Record<string, Record<string, Drill>> = { 'pt-hr': croatian, 'hr-pt': portuguese }
const none: Record<string, Drill> = {}

/** The hard points of a course, by the front of the card. Most courses have none yet. */
export const drillsOf = (course: string): Record<string, Drill> => drills[course] ?? none
