"""Más música (sin derechos de autor) para el lote de 60 anuncios.

Uso:  python3 scripts/generar_sonidos3.py     (necesita numpy y scipy)
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(__file__))
from generar_sonidos2 import (  # noqa: E402
    SR, bajo_sint, bombo, bp, campana, chiptune, env, guardar, hp, lp, marimba, metales,
    nota, palmada, pizz, platillo, poner, rhodes, sierra, shaker, supersaw, t, tarola,
)

rng = np.random.default_rng(23)
DUR = 21.0


def nuevo():
    return np.zeros(int(SR * DUR))


def terminar(m, nombre):
    fin = int(SR * 1.2)
    m[-fin:] *= np.linspace(1, 0, fin)
    guardar(nombre, m)


def cuerda(f, d=1.0, brillo=0.5):
    """Cuerda pulsada (Karplus-Strong)."""
    n = int(SR * d)
    p = max(2, int(SR / f))
    buf = lp(rng.uniform(-1, 1, p), 2000 + brillo * 6000)
    out = np.empty(n)
    for i in range(n):
        v = buf[i % p]
        out[i] = v
        buf[i % p] = 0.996 * 0.5 * (v + buf[(i + 1) % p])
    return out


_cache = {}


def rasgueo(ac, abajo=True, d=0.8):
    k = (tuple(ac), abajo, d)
    if k not in _cache:
        orden = ac if abajo else ac[::-1]
        x = np.zeros(int(SR * (d + 0.1)))
        for i, m in enumerate(orden):
            poner(x, i * 0.011, cuerda(nota(m), d), 1)
        _cache[k] = x
    return _cache[k]


def acordeon(f, d):
    tt = t(d)
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.5 * tt)
    x = sierra(f * vib, tt) + sierra(f * 1.006 * vib, tt) * 0.8 + sierra(f * 2, tt) * 0.3
    x = bp(x, 300, 3500)
    a = np.clip(tt / 0.03, 0, 1) * np.clip((d - tt) / 0.05, 0, 1)
    return x * a


def piano(f, d=2.0):
    tt = t(d)
    x = sum(np.sin(2 * np.pi * f * k * tt) * (0.6 ** (k - 1)) * np.exp(-tt * (1.5 + k)) for k in range(1, 6))
    return x * np.clip(tt / 0.004, 0, 1)


def pad(fs, d):
    tt = t(d)
    x = sum(sierra(f * 2 ** (det / 12), tt + rng.uniform(0, 1)) for f in fs for det in (-0.1, 0.1))
    x = lp(x, 1500)
    a = np.clip(tt / 0.8, 0, 1) * np.clip((d - tt) / 0.8, 0, 1)
    return x * a / (len(fs) * 2)


def cascabeles(d=0.25):
    n = int(SR * d)
    x = hp(rng.standard_normal(n), 6000) * env(n, 0.003, 25)
    for f in (5200, 6300, 7400):
        x += np.sin(2 * np.pi * f * t(d)) * env(n, 0.002, 30) * 0.3
    return x


def cencerro(d=0.2):
    tt = t(d)
    x = np.sign(np.sin(2 * np.pi * 560 * tt)) + np.sign(np.sin(2 * np.pi * 845 * tt))
    return bp(x, 500, 2500) * env(len(tt), 0.001, 25)


# ------------------------------------------------------------------ pistas
def cumbia():
    bpm = 96
    b = 60 / bpm
    m = nuevo()
    acordes = [[57, 60, 64], [52, 56, 59], [57, 60, 64], [50, 53, 57]]  # Lam Mi Lam Rem
    raices = [45, 40, 45, 38]
    melodia = [76, 74, 72, 71, 72, 74, 76, 76, 71, 72, 74, 72, 71, 69, 68, 69]
    k = 0
    ini = 0.0
    while ini < DUR:
        ac, r = acordes[k % 4], raices[k % 4]
        for j in range(4):
            poner(m, ini + j * b, bajo_sint(nota(r + (7 if j % 2 else 0)), b * 0.8, 500, 4), 0.8)
            poner(m, ini + j * b, bombo(0.3, 110, 50, 10, 0.1), 0.6 if j % 2 == 0 else 0.3)
            poner(m, ini + j * b + b / 2, sum(rhodes(nota(x + 12), b * 0.4, 8) for x in ac) / 3, 0.35)
            for s in range(4):
                poner(m, ini + j * b + s * b / 4, shaker(0.07), 0.25 if s % 2 else 0.15)
            poner(m, ini + j * b + b / 2, cencerro(), 0.12)
            if j in (1, 3):
                poner(m, ini + j * b + b / 4 * 3, tarola(0.15, 300), 0.25)
        for j in range(4):
            n = melodia[(k * 4 + j) % len(melodia)]
            poner(m, ini + j * b, acordeon(nota(n), b * 0.9), 0.22)
        k += 1
        ini += 4 * b
    terminar(m, "musica_cumbia.wav")


def pixel():
    bpm = 140
    b = 60 / bpm
    m = nuevo()
    prog = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
    mel = [72, 76, 79, 84, 83, 79, 76, 79, 81, 77, 74, 77, 79, 74, 71, 74]
    k = 0
    ini = 0.0
    while ini < DUR:
        ac = prog[k % 4]
        for j in range(16):
            poner(m, ini + j * b / 4, chiptune(nota(ac[j % 3] + 12), 0.08), 0.35)
        for j in range(8):
            poner(m, ini + j * b / 2, chiptune(nota(ac[0] - 12), 0.15), 0.6)
        for j in range(4):
            poner(m, ini + j * b, chiptune(nota(mel[(k * 4 + j) % 16]), b * 0.8), 0.45)
            poner(m, ini + j * b, bombo(0.15, 200, 60, 20, 0.3), 0.6 if j % 2 == 0 else 0)
            if j % 2:
                n = int(SR * 0.1)
                poner(m, ini + j * b, rng.standard_normal(n) * env(n, 0.001, 30), 0.35)
            poner(m, ini + j * b + b / 2, platillo(0.03, 120), 0.2)
        k += 1
        ini += 4 * b
    terminar(m, "musica_pixel.wav")


def trap():
    bpm = 140
    b = 60 / bpm
    m = nuevo()
    raices = [41, 41, 44, 39]
    campanas = [[77, 80, 84], [77, 80, 84], [80, 84, 87], [75, 79, 82]]
    k = 0
    ini = 0.0
    while ini < DUR:
        r = raices[k % 4]
        tt = t(4 * b)
        ochocho = np.tanh(np.sin(2 * np.pi * nota(r) * tt) * 2.2) * np.exp(-tt * 0.8)
        poner(m, ini, ochocho, 0.7)
        poner(m, ini, bombo(0.3, 160, 45, 12, 0.3), 0.9)
        poner(m, ini + 2.5 * b, bombo(0.3, 160, 45, 12, 0.3), 0.7)
        poner(m, ini + 2 * b, palmada(), 0.7)
        poner(m, ini + 2 * b, tarola(0.2, 180), 0.4)
        # hi-hats con redobles
        j = 0.0
        while j < 4:
            rapido = (k % 2 == 1 and 3 <= j < 4)
            paso = b / 6 if rapido else b / 2
            poner(m, ini + j * b, platillo(0.03, 140), 0.3)
            j += paso / b
        for i, n in enumerate(campanas[k % 4]):
            poner(m, ini + i * b * 0.75, campana(nota(n), 1.2, 3), 0.12)
        k += 1
        ini += 4 * b
    terminar(m, "musica_trap.wav")


def swing():
    bpm = 132
    b = 60 / bpm
    m = nuevo()
    acordes = [[62, 65, 69, 72], [55, 59, 62, 65], [60, 64, 67, 71], [57, 61, 64, 67]]  # Rem7 Sol7 Do7M La7
    caminante = [[50, 53, 57, 60], [43, 47, 50, 53], [48, 52, 55, 59], [45, 49, 52, 55]]
    k = 0
    ini = 0.0
    while ini < DUR:
        ac = acordes[k % 4]
        for j in range(4):
            poner(m, ini + j * b, pizz(nota(caminante[k % 4][j]), b), 0.9)
            poner(m, ini + j * b, platillo(0.3, 9), 0.18)
            poner(m, ini + j * b + b * 0.66, platillo(0.15, 14), 0.12)
            if j in (1, 3):
                n = int(SR * 0.15)
                poner(m, ini + j * b, bp(rng.standard_normal(n), 1500, 6000) * env(n, 0.01, 20), 0.25)
        for pos in (0.66, 2.0, 2.66):
            poner(m, ini + pos * b, sum(piano(nota(x), 0.6) for x in ac) / 4, 0.4)
        k += 1
        ini += 4 * b
    terminar(m, "musica_swing.wav")


def noticiero():
    bpm = 120
    b = 60 / bpm
    m = nuevo()
    raices = [45, 45, 41, 43]
    k = 0
    ini = 0.0
    while ini < DUR:
        r = raices[k % 4]
        for j in range(16):
            poner(m, ini + j * b / 4, bajo_sint(nota(r + (12 if j % 4 == 2 else 0)), b / 4, 900, 14), 0.5)
        for j in range(4):
            poner(m, ini + j * b, bombo(0.4, 90, 40, 6, 0.1), 0.7)
            poner(m, ini + j * b + b / 2, platillo(0.04, 80), 0.2)
        if k % 2 == 0:
            poner(m, ini, metales([nota(r + 24), nota(r + 28), nota(r + 31)], 0.5), 0.5)
            poner(m, ini + 1.5 * b, metales([nota(r + 24), nota(r + 28), nota(r + 31)], 0.3), 0.4)
        poner(m, ini, pad([nota(r + 12), nota(r + 19)], 4 * b), 0.4)
        k += 1
        ini += 4 * b
    terminar(m, "musica_noticiero.wav")


def elegante():
    bpm = 72
    b = 60 / bpm
    m = nuevo()
    acordes = [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]]
    k = 0
    ini = 0.0
    while ini < DUR:
        ac = acordes[k % 4]
        poner(m, ini, pad([nota(x) for x in ac], 4 * b + 0.6), 0.6)
        poner(m, ini, piano(nota(ac[0] - 12), 3.0), 0.6)
        for j in range(8):
            poner(m, ini + j * b / 2, piano(nota(ac[[0, 1, 2, 3, 2, 3, 1, 2][j]] + 12), 1.8), 0.35)
        poner(m, ini + 3.5 * b, campana(nota(ac[3] + 24), 1.6, 2.5), 0.08)
        k += 1
        ini += 4 * b
    terminar(m, "musica_elegante.wav")


def navideno():
    bpm = 126
    b = 60 / bpm
    m = nuevo()
    acordes = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]]
    raices = [48, 53, 55, 48]
    mel = [79, 79, 76, 79, 81, 79, 77, 76, 74, 76, 77, 79, 76, 74, 72, 72]
    k = 0
    ini = 0.0
    while ini < DUR:
        for j in range(4):
            poner(m, ini + j * b, pizz(nota(raices[k % 4] + (7 if j % 2 else 0))), 0.8)
            poner(m, ini + j * b, bombo(0.25, 110, 50, 14, 0.1), 0.4)
            for s in range(2):
                poner(m, ini + j * b + s * b / 2, cascabeles(), 0.25 if s else 0.35)
            poner(m, ini + j * b, campana(nota(mel[(k * 4 + j) % 16] + 12), 0.9, 4.5), 0.35)
            poner(m, ini + j * b + b / 2, sum(marimba(nota(x + 12), 0.3) for x in acordes[k % 4]) / 3, 0.25)
        k += 1
        ini += 4 * b
    terminar(m, "musica_navideno.wav")


def acustica():
    bpm = 104
    b = 60 / bpm
    m = nuevo()
    acordes = [[55, 59, 62, 67], [50, 55, 59, 62], [52, 55, 59, 64], [48, 52, 55, 60]]  # Sol Re Mim Do
    patron = [(0, True), (1, True), (1.5, False), (2.5, False), (3, True), (3.5, False)]
    k = 0
    ini = 0.0
    while ini < DUR:
        ac = acordes[k % 4]
        for pos, ab in patron:
            poner(m, ini + pos * b, rasgueo(ac, ab), 0.55)
        for j in range(4):
            poner(m, ini + j * b, bombo(0.3, 120, 50, 10, 0.1), 0.6 if j % 2 == 0 else 0.2)
            if j % 2:
                poner(m, ini + j * b, palmada(), 0.45)
            poner(m, ini + j * b + b / 2, shaker(), 0.25)
        poner(m, ini, bajo_sint(nota(ac[0] - 12), 2 * b, 400, 2), 0.5)
        poner(m, ini + 2 * b, bajo_sint(nota(ac[0] - 12), 2 * b, 400, 2), 0.4)
        k += 1
        ini += 4 * b
    terminar(m, "musica_acustica.wav")


if __name__ == "__main__":
    for f in (cumbia, pixel, trap, swing, noticiero, elegante, navideno, acustica):
        f()
        print("ok", f.__name__)


def efectos3():
    # gis en pizarrón (rasguño)
    d = 0.5
    n = int(SR * d)
    x = bp(rng.standard_normal(n), 1800, 7000)
    am = (np.sin(2 * np.pi * 18 * t(d)) > 0).astype(float) * 0.7 + 0.3
    guardar("gis.wav", x * am * np.sin(np.pi * np.linspace(0, 1, n)))
    # lápiz garabateando
    d = 0.45
    n = int(SR * d)
    x = bp(rng.standard_normal(n), 2500, 9000)
    am = 0.5 + 0.5 * np.sin(2 * np.pi * 9 * t(d))
    guardar("lapiz.wav", x * am * np.sin(np.pi * np.linspace(0, 1, n)) * 0.7)
    # moneda de videojuego
    a = chiptune(nota(83), 0.07) * 1.0
    b2 = chiptune(nota(88), 0.35)
    m = np.zeros(int(SR * 0.45))
    poner(m, 0, a)
    poner(m, 0.07, b2)
    guardar("moneda.wav", m)
    # subir de nivel
    m = np.zeros(int(SR * 0.9))
    for i, nn in enumerate([60, 64, 67, 72, 76, 79, 84]):
        poner(m, i * 0.07, chiptune(nota(nn + 12), 0.12))
    guardar("nivel.wav", m)
    # alerta de noticiero
    m = np.zeros(int(SR * 1.4))
    for i, nn in enumerate([69, 76, 81]):
        poner(m, i * 0.16, metales([nota(nn), nota(nn + 4)], 0.5), 1)
    poner(m, 0.48, bombo(0.8, 80, 35, 3, 0.3), 1)
    guardar("alerta.wav", m)


if __name__ == "__main__":
    efectos3()
    print("efectos ok")
