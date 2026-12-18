"""Genera la locución del anuncio Recorrido con Piper (voces es_MX).
Uso: python3 voz_recorrido.py <modelo.onnx> <carpeta_salida> [velocidad]"""
import subprocess, sys, wave, pathlib
modelo, sal = sys.argv[1], pathlib.Path(sys.argv[2])
vel = sys.argv[3] if len(sys.argv) > 3 else "0.9"
sal.mkdir(parents=True, exist_ok=True)
FRASES = [
    "¡Lo que se te ocurra!",
    "Búscalo en la app de La Chispita.",
    "Elige tus productos, y agrégalos al carrito.",
    "Lo preparamos con cariño...",
    "y te lo llevamos hasta tu casa.",
    "¡Entregado!",
    "Todo lo que necesitas.",
    "Del cuaderno, a los aretes. La Chispita: ¡muy pronto en tu celular!",
]
for i, t in enumerate(FRASES):
    f = sal / f"voz{i}.wav"
    subprocess.run([sys.executable, "-m", "piper", "-m", modelo, "-f", str(f),
                    "--length-scale", vel, "--sentence-silence", "0.1"],
                   input=t.encode(), check=True, capture_output=True)
    with wave.open(str(f)) as w:
        print(i, round(w.getnframes() / w.getframerate(), 2), t)
