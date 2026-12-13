-- +goose Up
INSERT INTO languages (code, name, tts_voice) VALUES ('hr', 'Croata', 'hr-HR-GabrijelaNeural');

INSERT INTO decks (language_code, name, slug, situation, position) VALUES
    ('hr', 'Letras que não existem em português', 'letras', 'alfabeto', 1),
    ('hr', 'Cumprimentos', 'cumprimentos', 'cumprimentos', 2);

INSERT INTO cards (deck_id, position, front, pronunciation, translation, street_equivalent, cultural_note, register, region, speak_text, native_reviewed)
SELECT d.id, v.position, v.front, v.pronunciation, v.translation, v.street_equivalent::text, v.cultural_note::text, v.register, v.region, v.speak_text::text, false
FROM decks d, (VALUES
    (1, 'Č č', 'tch forte', 'Como em "tchau", com a língua mais para trás. Ex.: čaj (chá)', NULL, NULL, 'neutro', 'padrao', 'č. čaj'),
    (2, 'Ć ć', 'tch suave', 'Como o "ti" carioca de "tia". Ex.: kuća (casa)', NULL, NULL, 'neutro', 'padrao', 'ć. kuća'),
    (3, 'Dž dž', 'dj forte', 'Como no inglês "jungle"; conta como uma letra só. Ex.: džep (bolso)', NULL, NULL, 'neutro', 'padrao', 'dž. džep'),
    (4, 'Đ đ', 'dj suave', 'Como o "di" carioca de "dia". Ex.: đak (aluno)', NULL, NULL, 'neutro', 'padrao', 'đ. đak'),
    (5, 'Lj lj', 'lh', 'Como em "filho"; conta como uma letra só. Ex.: ljubav (amor)', NULL, NULL, 'neutro', 'padrao', 'lj. ljubav'),
    (6, 'Nj nj', 'nh', 'Como em "ninho"; conta como uma letra só. Ex.: konj (cavalo)', NULL, NULL, 'neutro', 'padrao', 'nj. konj'),
    (7, 'Š š', 'x / ch', 'Como em "chave". Ex.: škola (escola)', NULL, NULL, 'neutro', 'padrao', 'š. škola'),
    (8, 'Ž ž', 'j', 'Como em "janela". Ex.: žena (mulher)', NULL, NULL, 'neutro', 'padrao', 'ž. žena')
) AS v (position, front, pronunciation, translation, street_equivalent, cultural_note, register, region, speak_text)
WHERE d.owner_id IS NULL AND d.language_code = 'hr' AND d.slug = 'letras';

INSERT INTO cards (deck_id, position, front, pronunciation, translation, street_equivalent, cultural_note, register, region, speak_text, native_reviewed)
SELECT d.id, v.position, v.front, v.pronunciation, v.translation, v.street_equivalent::text, v.cultural_note::text, v.register, v.region, v.speak_text::text, false
FROM decks d, (VALUES
    (1, 'Bok', 'Bók', 'Oi / Tchau', NULL, 'Serve tanto para chegar quanto para ir embora.', 'neutro', 'padrao', NULL),
    (2, 'Ej', 'Êi', 'E aí!', NULL, NULL, 'rua', 'padrao', NULL),
    (3, 'Kako si?', 'Káko si', 'Como você está?', 'Como cê tá?', NULL, 'neutro', 'padrao', NULL),
    (4, 'Kak si?', 'Kák si', 'Como você está?', 'Como cê tá?', NULL, 'rua', 'zagreb', NULL),
    (5, 'Dobro sam', 'Dóbro sam', 'Estou bem', 'Tô bem', NULL, 'neutro', 'padrao', NULL),
    (6, 'Dobro', 'Dóbro', 'Bem', NULL, NULL, 'neutro', 'padrao', NULL),
    (7, 'Evo, dobro', 'Évo, dóbro', 'Olha, bem', 'Tô bem', NULL, 'rua', 'padrao', NULL),
    (8, 'A ti?', 'A tí', 'E você?', NULL, NULL, 'neutro', 'padrao', NULL),
    (9, 'Ma super', 'Ma súper', 'Ah, ótimo', 'Ah, tô ótimo!', NULL, 'rua', 'padrao', NULL),
    (10, 'Što ima?', 'Shto íma', 'O que há?', 'E aí? Quais as novidades?', NULL, 'rua', 'padrao', NULL),
    (11, 'Kaj ima?', 'Kái íma', 'O que há?', 'E aí, novidades?', NULL, 'rua', 'zagreb', NULL),
    (12, 'Brate', 'Bráte', 'Irmão', 'Mano', NULL, 'rua', 'padrao', NULL),
    (13, 'Kak si, brate?', 'Kák si, bráte', 'Como você está, irmão?', 'Como cê tá, mano?', NULL, 'rua', 'zagreb', NULL),
    (14, 'Da', 'Dá', 'Sim', NULL, NULL, 'neutro', 'padrao', NULL),
    (15, 'Ajde', 'Áide', 'Vamos', 'Bora / Valeu', NULL, 'rua', 'padrao', NULL),
    (16, 'Ajmo', 'Áimo', 'Vamos', 'Vamos nessa', NULL, 'rua', 'padrao', NULL),
    (17, 'Vidimo se', 'Vídimo se', 'Nós nos vemos', 'A gente se vê', NULL, 'neutro', 'padrao', NULL),
    (18, 'Ajde, vidimo se', 'Áide, vídimo se', 'Vamos, nos vemos', 'Valeu, até mais!', NULL, 'rua', 'padrao', NULL),
    (19, 'Kako se zoveš?', 'Káko se zóvesh', 'Como você se chama?', NULL, NULL, 'neutro', 'padrao', NULL),
    (20, 'Zovem se Pedro', 'Zóvem se Pédro', 'Eu me chamo Pedro', NULL, NULL, 'neutro', 'padrao', NULL),
    (21, 'Hvala', 'Hvála', 'Obrigado', 'Valeu', NULL, 'neutro', 'padrao', NULL),
    (22, 'Molim', 'Mólim', 'De nada / Por favor', NULL, NULL, 'neutro', 'padrao', NULL)
) AS v (position, front, pronunciation, translation, street_equivalent, cultural_note, register, region, speak_text)
WHERE d.owner_id IS NULL AND d.language_code = 'hr' AND d.slug = 'cumprimentos';

-- +goose Down
DELETE FROM decks WHERE owner_id IS NULL AND language_code = 'hr' AND slug IN ('letras', 'cumprimentos');
DELETE FROM languages WHERE code = 'hr';
