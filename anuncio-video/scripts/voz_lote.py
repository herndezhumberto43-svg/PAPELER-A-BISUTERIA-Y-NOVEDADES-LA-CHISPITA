"""Locución para los 60 anuncios del lote (Piper, voz es_MX).

Uso: python3 voz_lote.py <guiones.json> <modelo.onnx> <public/sonidos/voz-lote> [--medir]
Por cada anuncio genera gancho.wav, p0..pN.wav y cierre.wav, ajustando la velocidad
para que cada frase quepa en su tiempo (gancho 72, punto 54, cierre 126 cuadros).
"""
import io, json, re, sys, wave, pathlib, subprocess
from piper_tts import PiperVoice, SynthesisConfig

FPS = 30
SLOT = {"gancho": 72, "punto": 54, "cierre": 126}
MARGEN = 6  # cuadros libres al final de cada segmento

CTA = {
    "app": "Síguenos para enterarte.",
    "tienda": "Visítanos en El Porvenir.",
    "visita": "Te esperamos en El Porvenir.",
}

DIAS = {"lun": "lunes", "mar": "martes", "mié": "miércoles", "jue": "jueves",
        "vie": "viernes", "sáb": "sábado", "dom": "domingo"}

def limpia(t: str) -> str:
    t = t.replace("\n", " ")
    t = re.sub(r"[\U0001F000-\U0001FFFF\u2600-\u27BF\uFE0F\u200d]", "", t)
    t = t.replace("999 228 1699", "nueve, nueve, nueve... dos, dos, ocho... dieciséis, noventa y nueve")
    t = re.sub(r"\bCol\.", "colonia", t)
    t = re.sub(r"\bC\.\s*(\d+)", r"calle \1", t)
    t = re.sub(r"(\d+) x (\d+)", r"\1 por \2", t)
    # horas: 7am, 7 a.m., 7AM, 10:00 p.m.
    t = re.sub(r"(\d+)(?::00)?\s*a\.?\s?m\.?(?=\W|$)", r"\1 de la mañana", t, flags=re.I)
    t = re.sub(r"(\d+)(?::00)?\s*p\.?\s?m\.?(?=\W|$)", r"\1 de la noche", t, flags=re.I)
    t = re.sub(r"\b(lun|mar|mié|jue|vie|sáb|dom)\b\.?", lambda m: DIAS[m.group(1).lower()], t, flags=re.I)
    t = re.sub(r"sábado\s*[-–]\s*domingo", "sábado y domingo", t, flags=re.I)
    t = re.sub(r"(\w)\s*[-–]\s*(\w)", r"\1 a \2", t)
    t = re.sub(r"\$(\d+)", r"\1 pesos", t)
    t = t.replace("POV:", "").replace("…", "...")
    t = re.sub(r"\s+", " ", t).strip()
    letras = [c for c in t if c.isalpha()]
    if letras and sum(c.isupper() for c in letras) > len(letras) * 0.6:
        t = t.lower()
        t = re.sub(r"la chispita", "La Chispita", t)
        t = re.sub(r"\bwhatsapp\b", "WhatsApp", t)
        t = re.sub(r"el porvenir", "El Porvenir", t)
    t = t[0].upper() + t[1:]
    if t[-1] not in ".!?":
        t += "."
    return t

def sintetiza(voz, texto, escala):
    buf = io.BytesIO()
    with wave.open(buf, "wb") as w:
        voz.synthesize_wav(texto, w, SynthesisConfig(length_scale=escala))
    buf.seek(0)
    with wave.open(buf) as w:
        n, sr = w.getnframes(), w.getframerate()
    return buf.getvalue(), n / sr

def ajusta(voz, texto, cuadros):
    limite = (cuadros - MARGEN - 4) / FPS
    for escala in (0.92, 0.86):
        datos, d = sintetiza(voz, texto, escala)
        if d <= limite:
            return datos, d, escala, True
    return datos, d, escala, False

def main():
    guiones = json.load(open(sys.argv[1]))
    voz = PiperVoice.load(sys.argv[2])
    sal = pathlib.Path(sys.argv[3])
    medir = "--medir" in sys.argv
    filtro = [a for a in sys.argv[4:] if not a.startswith("--")]
    fallas = []
    tiempos_path = pathlib.Path(__file__).resolve().parent.parent / "src/lote/voz-tiempos.json"
    tiempos = json.loads(tiempos_path.read_text()) if tiempos_path.exists() else {}
    def ranura(d, base):
        import math
        nec = math.ceil(d * FPS) + 4 + MARGEN
        return max(base, math.ceil(nec / 18) * 18)
    for g in guiones:
        if filtro and not any(f in g["id"] for f in filtro):
            continue
        partes = [("gancho", limpia(g["gancho"]), SLOT["gancho"])]
        partes += [(f"p{i}", limpia(p["t"]), SLOT["punto"]) for i, p in enumerate(g["puntos"])]
        partes.append(("cierre", limpia(g["cierre"]) + " " + CTA[g["cat"]], SLOT["cierre"]))
        t = {"g": SLOT["gancho"], "p": SLOT["punto"], "c": SLOT["cierre"]}
        for nombre, texto, cuadros in partes:
            datos, d, esc, ok = ajusta(voz, texto, cuadros)
            k = "g" if nombre == "gancho" else "c" if nombre == "cierre" else "p"
            t[k] = max(t[k], ranura(d, cuadros))
            if not ok:
                fallas.append((g["id"], nombre, texto, round(d, 2), t[k]))
            if not medir:
                carpeta = sal / g["id"]
                carpeta.mkdir(parents=True, exist_ok=True)
                crudo = carpeta / f"{nombre}.crudo.wav"
                crudo.write_bytes(datos)
                subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(crudo), "-af",
                                "highpass=f=80,acompressor=threshold=-18dB:ratio=3:attack=5:release=80,"
                                "loudnorm=I=-16:TP=-1.5,aresample=44100", "-ac", "1",
                                "-c:a", "libmp3lame", "-b:a", "128k",
                                str(carpeta / f"{nombre}.mp3")], check=True)
                crudo.unlink()
        tiempos[g["id"]] = t
        print(g["id"], t, flush=True)
    if not medir:
        tiempos_path.write_text(json.dumps(tiempos, indent=1))
    print("ALARGADOS:", len(fallas))
    for f in fallas:
        print(" ", f)

main()
