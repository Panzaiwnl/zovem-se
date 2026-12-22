# Gravações das fichas

Cada personagem tem a sua voz, igual em todos os aparelhos. As fichas oficiais são gravadas aqui, com as vozes do ElevenLabs (modelo `eleven_v4`), e vão junto com o backend em `backend/internal/tts/recordings/<personagem>/<língua>`.

| Personagem | Voz aberta (reserva) | Fala |
| --- | --- | --- |
| Julian | 5, masculina | Português e o que diz na história em croata, italiano, espanhol, inglês, japonês e francês |
| Kat | 4, feminina | Croata, português e o que diz na história em japonês |
| Maggie | 0, feminina | Italiano e o que diz na história em português |
| Facundo | 9, masculina | Espanhol argentino |
| Archie | 7, masculina | Inglês britânico |
| Rémy | 8, masculina | Francês, e o português que diz na história de Marselha |
| Kimiko | 2, feminina | Japonês, e o português que diz na história do Rio |

A voz de cada um no ElevenLabs está em `ELEVEN_VOICES`, no `generate.py`. A chave fica em `ELEVENLABS_API_KEY`, no `tools/voice/.env`, que nunca vai para o Git. Cada gravação gasta créditos da conta: cerca de 0,6 por caractere, e o app inteiro uns 50 mil. Com `--open-voice`, grava com a voz aberta (Supertonic), sem conta e sem custo. As gravações do Julian estão hoje com a voz aberta: para trocar, apague as dele e grave `julian/...` com ou sem `--open-voice`. Antes de gravar com uma voz nova do ElevenLabs, confira o custo de uma frase: vozes da biblioteca podem custar dezenas de vezes mais.

Quem grava o quê está em `PLAN`, no `generate.py`. As fichas que cada pessoa cria não são gravadas: usam a voz da Azure, se houver chave, ou a do navegador.

Cada frase é gravada, ouvida de volta por um reconhecedor de fala e, se não for bem entendida, gravada de novo. Isso pega erros grosseiros, mas não substitui um nativo.

Perguntas de sim ou não ("Você fala inglês?", "Ça va ?") precisam terminar com a voz subindo, e a voz às vezes as termina caindo. Entre as tentativas fica a que sobe mais (`best_take`, no `generate.py`). A voz aberta precisa ler essas perguntas com "??" para subir; a tela continua com um "?" só. Perguntas que começam com palavra de pergunta ("Onde fica?") podem terminar caindo e ficam como estão. Para regravar uma pergunta antiga, apague o arquivo dela e rode de novo.

Depois de mudar o texto de uma ficha, rode de novo. Só o que falta é gravado:

```sh
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
mkdir models && cd models
BASE=https://github.com/k2-fsa/sherpa-onnx/releases/download
curl -L $BASE/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 | tar xj
curl -L $BASE/asr-models/sherpa-onnx-whisper-small.tar.bz2 | tar xj
cd .. && .venv/bin/python generate.py --models models
```

Para gravar só uma parte, diga qual: `generate.py --models models julian/it`. Para gravar muita coisa, `--check-later` pula o reconhecedor e é umas cinco vezes mais rápido, mas ninguém confere o que foi dito: ouça depois.

As frases da página inicial (`frontend/src/assets/voices/*.mp3`) são cópias: mudou a voz de alguém, atualize-as também.

O número no começo de cada linha do resultado é a parte das letras que o reconhecedor não entendeu: 0 é perfeito. Ele erra bastante em palavras curtas e gírias, então um número alto ali não quer dizer que a gravação está ruim.

## Falas da história

Os episódios com voz estão em `recorded`, no `frontend/src/features/story/voices.test.ts`. Para gravar mais um, ou depois de mudar uma fala:

```sh
cd frontend && npx vitest run voices -u                        # refaz a lista das falas
cd ../tools/voice && .venv/bin/python story.py --models models  # grava o que falta
```

Os arquivos vão para `frontend/src/assets/voices/story`. Quando a voz erra a leitura, a grafia que ela deve ler fica em `SAY`, no `story.py`, e a tela continua igual. Depois de mexer em `SAY`, apague o arquivo da fala para gravar de novo.

Atenção às palavras soltas com letra maiúscula: "Đak" sai "dak"; "đak" sai certo.

## Licenças

- Voz: [ElevenLabs](https://elevenlabs.io), pelos termos do plano pago da conta. O app avisa que a voz é sintética.
- Voz aberta: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3), da Supertone, sob OpenRAIL-M. O app avisa que a voz é sintética.
- Reconhecedor: [Whisper](https://github.com/openai/whisper), da OpenAI, sob MIT.
