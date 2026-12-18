"""Locución de los 6 primeros anuncios (Piper es_MX).
Uso: python3 voz_anuncios.py <modelo.onnx>
Lee src/voz-anuncios.json, genera public/sonidos/voz-anuncios/<anuncio>/<n>.mp3 y
escribe src/voz-anuncios-dur.json con la duración (cuadros) de cada frase."""
import io, json, math, pathlib, subprocess, sys, wave
from piper_tts import PiperVoice, SynthesisConfig

raiz = pathlib.Path(__file__).resolve().parent.parent
guion = json.loads((raiz / "src/voz-anuncios.json").read_text())
voz = PiperVoice.load(sys.argv[1])
duraciones, problemas = {}, []
for ad, info in guion.items():
    lineas = info["lineas"]
    carpeta = raiz / "public/sonidos/voz-anuncios" / ad
    carpeta.mkdir(parents=True, exist_ok=True)
    duraciones[ad] = []
    for n, (desde, texto) in enumerate(lineas):
        hasta = lineas[n + 1][0] - 3 if n + 1 < len(lineas) else info["total"] - 10
        for esc in (0.92, 0.86, 0.8):
            buf = io.BytesIO()
            with wave.open(buf, "wb") as w:
                voz.synthesize_wav(texto, w, SynthesisConfig(length_scale=esc))
            buf.seek(0)
            with wave.open(buf) as w:
                cuadros = math.ceil(w.getnframes() / w.getframerate() * 30)
            if desde + cuadros <= hasta:
                break
        if desde + cuadros > hasta:
            problemas.append((ad, n, texto, desde + cuadros - hasta))
        crudo = carpeta / f"{n}.crudo.wav"
        crudo.write_bytes(buf.getvalue())
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(crudo), "-af",
                        "highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,"
                        "loudnorm=I=-16:TP=-1.5,aresample=44100", "-ac", "1",
                        "-c:a", "libmp3lame", "-b:a", "128k", str(carpeta / f"{n}.mp3")], check=True)
        crudo.unlink()
        duraciones[ad].append([desde, cuadros])
        print(ad, n, desde, cuadros, esc, texto)
(raiz / "src/voz-anuncios-dur.json").write_text(json.dumps(duraciones))
print("SE PASAN (cuadros):", problemas)
