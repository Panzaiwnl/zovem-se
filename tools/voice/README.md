# Gravações das fichas

Quase nenhum navegador tem voz em croata. Por isso, as frases oficiais em croata são gravadas aqui, com uma voz sintética aberta, e vão junto com o backend em `backend/internal/tts/recordings`. Com uma chave da Azure configurada, a voz dela passa na frente.

Cada frase é gravada, ouvida de volta por um reconhecedor de fala e, se não for bem entendida, gravada de novo. Isso pega erros grosseiros, mas não substitui um nativo.

Depois de mudar o texto de uma ficha em croata, rode de novo. Só o que falta é gravado:

```sh
python3 -m venv .venv && .venv/bin/pip install -r requirements.txt
mkdir models && cd models
BASE=https://github.com/k2-fsa/sherpa-onnx/releases/download
curl -L $BASE/tts-models/sherpa-onnx-supertonic-3-tts-int8-2026-05-11.tar.bz2 | tar xj
curl -L $BASE/asr-models/sherpa-onnx-whisper-small.tar.bz2 | tar xj
cd .. && .venv/bin/python generate.py hr pt-hr --models models
```

A coluna da esquerda do resultado é a parte das letras que o reconhecedor não entendeu: 0 é perfeito. Ele erra bastante em palavras curtas e gírias, então um número alto ali não quer dizer que a gravação está ruim.

## Licenças

- Voz: [Supertonic 3](https://huggingface.co/Supertone/supertonic-3), da Supertone, sob OpenRAIL-M. O app avisa que a voz é sintética.
- Reconhecedor: [Whisper](https://github.com/openai/whisper), da OpenAI, sob MIT.
