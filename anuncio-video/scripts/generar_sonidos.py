"""Genera los efectos de sonido y la música de fondo del anuncio (sin derechos de autor).

Uso:  python3 scripts/generar_sonidos.py
Crea los archivos .wav en public/sonidos/
"""
import os
import wave

import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sonidos")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(SR * d)) / SR


def guardar(nombre, x, estereo=False):
    x = np.asarray(x, dtype=np.float64)
    pico = np.max(np.abs(x)) or 1
    x = x / pico * 0.89
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    datos = (x * 32767).astype("<i2")
    with wave.open(os.path.join(OUT, nombre), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(datos.tobytes())


def env(n, ataque=0.003, caida=8.0):
    tt = np.arange(n) / SR
    a = np.clip(tt / ataque, 0, 1)
    return a * np.exp(-tt * caida)


def lowpass(x, alfa):
    y = np.empty_like(x)
    acc = 0.0
    for i, v in enumerate(x):
        acc += alfa * (v - acc)
        y[i] = acc
    return y


def campana(f, d=1.2, caida=4.0):
    tt = t(d)
    x = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 6)
         + 0.2 * np.sin(2 * np.pi * f * 5.4 * tt) * np.exp(-tt * 10))
    return x * env(len(tt), 0.002, caida)


def mezclar(partes, d):
    out = np.zeros(int(SR * d))
    for inicio, x, g in partes:
        i = int(SR * inicio)
        n = min(len(x), len(out) - i)
        out[i:i + n] += x[:n] * g
    return out


# ---------- Efectos ----------
# Pop: burbuja que sube de tono
tt = t(0.16)
f = 300 + 900 * (tt / 0.16) ** 0.6
pop = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(tt), 0.002, 28)
guardar("pop.wav", pop)

# Whoosh: aire que pasa
n = int(SR * 0.55)
ruido = rng.standard_normal(n)
forma = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
alfas = np.linspace(0.02, 0.35, n)
y = np.empty(n)
acc = 0.0
for i in range(n):
    acc += alfas[i] * (ruido[i] - acc)
    y[i] = acc
guardar("whoosh.wav", y * forma)

# Brillitos: arpegio agudo
notas = [1568, 2093, 2637, 3136, 4186]
brillo = mezclar([(i * 0.055, campana(fq, 0.9, 7), 1 - i * 0.12) for i, fq in enumerate(notas)], 1.3)
guardar("brillo.wav", brillo)

# Clic (tocar botón)
tt = t(0.05)
clic = (np.sin(2 * np.pi * 1800 * tt) + 0.5 * rng.standard_normal(len(tt))) * env(len(tt), 0.0005, 90)
guardar("clic.wav", clic)

# Ding de carrito / caja registradora pequeña
ding = mezclar([(0, campana(1318.5, 1.0, 5), 1), (0.09, campana(1975.5, 1.2, 4.5), 0.9)], 1.4)
guardar("ding.wav", ding)

# Éxito (palomita): acorde mayor ascendente
exito = mezclar([(0, campana(523.25, 1.4, 3.5), 1), (0.08, campana(659.25, 1.4, 3.5), 0.9),
                 (0.16, campana(783.99, 1.5, 3.2), 0.9), (0.24, campana(1046.5, 1.8, 2.8), 1)], 2.2)
guardar("exito.wav", exito)

# Subida (barra de progreso)
tt = t(2.6)
fr = 220 * 2 ** (tt / 2.6 * 1.6)
sub = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.3 * np.sin(2 * np.pi * np.cumsum(fr * 2) / SR)
sub *= np.clip(tt / 0.3, 0, 1) * np.clip((2.6 - tt) / 0.25, 0, 1) * (0.3 + 0.7 * tt / 2.6)
guardar("subida.wav", sub * 0.6)

# Final: fanfarria de campanitas
fan = mezclar([(0, campana(783.99, 1.2, 4), 1), (0.12, campana(1046.5, 1.2, 4), 1),
               (0.24, campana(1318.5, 1.2, 4), 1), (0.40, campana(1567.98, 2.4, 2.2), 1.2),
               (0.40, campana(1046.5, 2.4, 2.2), 0.7)] +
              [(0.5 + i * 0.05, campana(fq, 0.8, 7), 0.35) for i, fq in enumerate([3136, 3520, 4186, 4699])],
              3.0)
guardar("final.wav", fan)


# ---------- Música de fondo (ukulele + bajo + shaker) ----------
def pluck(fq, d, brillo=0.5):
    """Cuerda pulsada (Karplus-Strong)."""
    n = int(SR * d)
    p = int(SR / fq)
    buf = rng.uniform(-1, 1, p)
    buf = lowpass(buf, brillo)
    out = np.empty(n)
    for i in range(n):
        v = buf[i % p]
        out[i] = v
        buf[i % p] = 0.996 * 0.5 * (v + buf[(i + 1) % p])
    return out


BPM = 118
beat = 60 / BPM
DUR = 24.0
nota = lambda m: 440 * 2 ** ((m - 69) / 12)
# Do - Sol - Lam - Fa (alegre)
acordes = [[60, 64, 67, 72], [59, 62, 67, 71], [57, 60, 64, 69], [57, 60, 65, 69]]
bajos = [48, 43, 45, 41]
cache = {}


def rasgueo(acorde, abajo=True, g=1.0, d=1.0):
    clave = (tuple(acorde), abajo, d)
    if clave not in cache:
        orden = acorde if abajo else acorde[::-1]
        cache[clave] = mezclar([(i * 0.012, pluck(nota(m), d, 0.55), 1) for i, m in enumerate(orden)], d + 0.1)
    return cache[clave] * g


musica = np.zeros(int(SR * DUR))
patron = [(0, True, 1), (1, True, 0.7), (1.5, False, 0.55), (2.5, False, 0.6), (3, True, 0.75), (3.5, False, 0.5)]
compas = 4 * beat
k = 0
inicio = 0.0
while inicio < DUR:
    ac = acordes[k % 4]
    partes = [(inicio + b * beat, rasgueo(ac, ab, g, 0.9), 1) for b, ab, g in patron]
    # bajo
    tb = t(compas)
    bajo = np.sin(2 * np.pi * nota(bajos[k % 4]) * tb) * env(len(tb), 0.01, 2.2)
    partes.append((inicio, bajo, 0.9))
    partes.append((inicio + 2 * beat, bajo[: int(SR * 2 * beat)], 0.6))
    for ini, x, g in partes:
        i = int(SR * ini)
        nn = min(len(x), len(musica) - i)
        if nn > 0:
            musica[i:i + nn] += x[:nn] * g
    k += 1
    inicio += compas

# shaker en contratiempos y aplauso suave en 2 y 4
n_sh = int(SR * 0.06)
shaker = rng.standard_normal(n_sh) * env(n_sh, 0.004, 60)
shaker = shaker - lowpass(shaker, 0.3)
n_cl = int(SR * 0.12)
aplauso = rng.standard_normal(n_cl) * env(n_cl, 0.001, 35)
b = 0
while b * beat * 0.5 < DUR:
    i = int(SR * b * beat * 0.5)
    if b % 2 == 1:
        nn = min(n_sh, len(musica) - i)
        musica[i:i + nn] += shaker[:nn] * 0.25
    if b % 4 == 2:
        nn = min(n_cl, len(musica) - i)
        musica[i:i + nn] += aplauso[:nn] * 0.22
    b += 1

# melodía de glockenspiel ligera
mel = [72, 76, 79, 76, 74, 79, 83, 79, 76, 72, 69, 72, 77, 76, 74, 72]
for j in range(int(DUR / (2 * beat))):
    m = mel[j % len(mel)]
    if j % 8 in (7,):
        continue
    x = campana(nota(m + 12), 1.0, 5)
    i = int(SR * j * 2 * beat)
    nn = min(len(x), len(musica) - i)
    musica[i:i + nn] += x[:nn] * 0.12

# salida suave
fin = int(SR * 1.5)
musica[-fin:] *= np.linspace(1, 0, fin)
musica[: int(SR * 0.05)] *= np.linspace(0, 1, int(SR * 0.05))
guardar("musica.wav", musica)
print("Listo:", sorted(os.listdir(OUT)))
