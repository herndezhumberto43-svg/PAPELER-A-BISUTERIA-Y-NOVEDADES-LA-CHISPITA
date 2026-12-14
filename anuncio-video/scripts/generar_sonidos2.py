"""Música y efectos (sin derechos de autor) para los anuncios 2 a 6.

Uso:  python3 scripts/generar_sonidos2.py      (necesita numpy y scipy)
Crea los archivos .wav en public/sonidos/
"""
import os
import wave

import numpy as np
from scipy.signal import butter, lfilter

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "..", "public", "sonidos")
os.makedirs(OUT, exist_ok=True)
rng = np.random.default_rng(11)


# ----------------------------------------------------------------- utilidades
def t(d):
    return np.arange(int(SR * d)) / SR


def guardar(nombre, x, pico_obj=0.89):
    x = np.asarray(x, dtype=np.float64)
    if x.ndim == 1:
        x = np.stack([x, x], axis=1)
    pico = np.max(np.abs(x)) or 1
    x = x / pico * pico_obj
    with wave.open(os.path.join(OUT, nombre), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype("<i2").tobytes())


def env(n, ataque=0.003, caida=8.0):
    tt = np.arange(n) / SR
    return np.clip(tt / ataque, 0, 1) * np.exp(-tt * caida)


def lp(x, fc, orden=2):
    b, a = butter(orden, min(fc, SR / 2 - 100) / (SR / 2), "low")
    return lfilter(b, a, x)


def hp(x, fc, orden=2):
    b, a = butter(orden, fc / (SR / 2), "high")
    return lfilter(b, a, x)


def bp(x, f1, f2, orden=2):
    b, a = butter(orden, [f1 / (SR / 2), f2 / (SR / 2)], "band")
    return lfilter(b, a, x)


def lp_barrido(x, f_ini, f_fin, bloques=64):
    """Filtro pasa-bajos que se abre poco a poco (por bloques)."""
    out = np.zeros_like(x)
    tam = int(np.ceil(len(x) / bloques))
    zi = None
    for k in range(bloques):
        fc = f_ini * (f_fin / f_ini) ** (k / max(1, bloques - 1))
        b, a = butter(2, min(fc, SR / 2 - 100) / (SR / 2), "low")
        seg = x[k * tam:(k + 1) * tam]
        if zi is None:
            zi = np.zeros(max(len(a), len(b)) - 1)
        y, zi = lfilter(b, a, seg, zi=zi)
        out[k * tam:k * tam + len(y)] = y
    return out


def poner(buf, inicio, x, g=1.0):
    i = int(SR * inicio)
    if i >= len(buf) or i + len(x) <= 0:
        return
    if i < 0:
        x = x[-i:]
        i = 0
    n = min(len(x), len(buf) - i)
    buf[i:i + n] += x[:n] * g


def mezcla(partes, d):
    out = np.zeros(int(SR * d))
    for ini, x, g in partes:
        poner(out, ini, x, g)
    return out


nota = lambda m: 440 * 2 ** ((m - 69) / 12)


def sierra(f, tt):
    return 2 * ((tt * f) % 1) - 1


def campana(f, d=1.2, caida=4.0):
    tt = t(d)
    x = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt * 6))
    return x * env(len(tt), 0.002, caida)


# --------------------------------------------------------------- percusiones
def bombo(d=0.4, f0=150, f1=45, caida=7, clic=0.4):
    tt = t(d)
    fr = f1 + (f0 - f1) * np.exp(-tt * 30)
    x = np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(tt), 0.001, caida)
    x[:200] += rng.standard_normal(200) * clic * np.linspace(1, 0, 200)
    return np.tanh(x * 1.5)


def tarola(d=0.25, tono=190):
    tt = t(d)
    ruido = bp(rng.standard_normal(len(tt)), 1200, 7000) * env(len(tt), 0.001, 16)
    cuerpo = np.sin(2 * np.pi * tono * tt) * env(len(tt), 0.001, 28)
    return ruido * 1.2 + cuerpo * 0.7


def palmada(d=0.25):
    n = int(SR * d)
    x = np.zeros(n)
    for k, g in [(0, 0.7), (0.011, 0.8), (0.022, 1.0)]:
        poner(x, k, rng.standard_normal(int(SR * 0.2)) * env(int(SR * 0.2), 0.0005, 22 if g == 1 else 120), g)
    return bp(x, 900, 3500) * 1.6


def platillo(d=0.06, caida=70):
    n = int(SR * d)
    return hp(rng.standard_normal(n), 7000) * env(n, 0.0005, caida)


def shaker(d=0.08):
    n = int(SR * d)
    return hp(rng.standard_normal(n), 5000) * env(n, 0.01, 50)


# --------------------------------------------------------------- instrumentos
def supersaw(fs, d, fc=2500, caida=3.0):
    tt = t(d)
    x = np.zeros(len(tt))
    for f in fs:
        for det in (-0.12, 0, 0.12):
            x += sierra(f * 2 ** (det / 12), tt + rng.uniform(0, 1))
    return lp(x, fc) * env(len(tt), 0.005, caida) / (len(fs) * 3)


def bajo_sint(f, d, fc=600, caida=5):
    tt = t(d)
    x = sierra(f, tt) * 0.6 + np.sin(2 * np.pi * f * tt)
    return np.tanh(lp(x, fc) * 1.5) * env(len(tt), 0.004, caida)


def rhodes(f, d=1.6, caida=1.6):
    tt = t(d)
    mod = 1.3 * np.sin(2 * np.pi * f * tt) * np.exp(-tt * 3)
    x = np.sin(2 * np.pi * f * tt + mod) + 0.15 * np.sin(2 * np.pi * 2 * f * tt)
    trem = 1 + 0.12 * np.sin(2 * np.pi * 4.5 * tt)
    return x * env(len(tt), 0.006, caida) * trem


def marimba(f, d=0.6):
    tt = t(d)
    x = np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt * 30)
    return x * env(len(tt), 0.002, 7)


def pizz(f, d=0.35):
    tt = t(d)
    x = sierra(f, tt)
    return lp(x, 1400) * env(len(tt), 0.003, 12)


def metales(fs, d=0.35):
    tt = t(d)
    x = sum(sierra(f, tt) + sierra(f * 1.004, tt) for f in fs)
    abre = np.clip(tt / 0.04, 0, 1)
    return lp(x * abre, 3000) * env(len(tt), 0.01, 7) / len(fs)


def bajo_funk(f, d=0.22):
    tt = t(d)
    x = sierra(f, tt) * 0.5 + np.sin(2 * np.pi * f * tt)
    x = lp(x, 900)
    x[:150] += rng.standard_normal(150) * 0.3
    return np.tanh(x * 2) * env(len(tt), 0.002, 9)


def chiptune(f, d=0.15):
    tt = t(d)
    return np.sign(np.sin(2 * np.pi * f * tt)) * env(len(tt), 0.002, 10) * 0.5


# ================================================================== EFECTOS
def efectos():
    # tic de reloj
    n = int(SR * 0.05)
    guardar("tic.wav", bp(rng.standard_normal(n), 2500, 6000) * env(n, 0.0005, 160))
    # boom (impacto grave)
    tt = t(1.6)
    fr = 30 + 90 * np.exp(-tt * 6)
    boom = np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(tt), 0.002, 2.6)
    boom += lp(rng.standard_normal(len(tt)), 600) * env(len(tt), 0.001, 9) * 0.8
    guardar("boom.wav", np.tanh(boom * 1.6))
    # subida con ruido (riser) de 2 s
    tt = t(2.0)
    r = rng.standard_normal(len(tt))
    r = lp_barrido(r, 300, 12000)
    tono = np.sin(2 * np.pi * np.cumsum(200 * 2 ** (tt * 2)) / SR) * 0.4
    guardar("riser.wav", (r + tono) * (tt / 2.0) ** 2)
    # glitch
    g = np.zeros(int(SR * 0.3))
    for k in range(8):
        f = rng.uniform(200, 3000)
        seg = np.sign(np.sin(2 * np.pi * f * t(0.03))) * rng.uniform(0.3, 1)
        poner(g, k * 0.035, seg)
    guardar("glitch.wav", g * 0.6)
    # mensaje enviado (sube)
    tt = t(0.18)
    fr = 600 + 900 * (tt / 0.18)
    guardar("msj_enviado.wav", np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(tt), 0.002, 22))
    # mensaje recibido (dos tonos)
    guardar("msj_recibido.wav", mezcla([(0, campana(987.8, 0.5, 9), 1), (0.09, campana(1318.5, 0.6, 8), 1)], 0.8))
    # escribiendo (tecleo suave) 1 s
    tec = np.zeros(int(SR * 1.0))
    k = 0.0
    while k < 0.95:
        n = int(SR * 0.02)
        poner(tec, k, bp(rng.standard_normal(n), 2000, 5000) * env(n, 0.0005, 200), rng.uniform(0.4, 1))
        k += rng.uniform(0.07, 0.14)
    guardar("tecleo.wav", tec * 0.7)
    # sacudida de caja (cascabeleo) 0.6 s
    sac = np.zeros(int(SR * 0.6))
    for k in range(14):
        n = int(SR * 0.04)
        poner(sac, k * 0.04 + rng.uniform(0, 0.01), bp(rng.standard_normal(n), 3000, 9000) * env(n, 0.001, 90), rng.uniform(0.5, 1))
    poner(sac, 0, bombo(0.15, 180, 90, 25, 0) * 0.5)
    poner(sac, 0.3, bombo(0.15, 180, 90, 25, 0) * 0.5)
    guardar("sacudida.wav", sac)
    # confeti (estallido + chispas)
    tt = t(0.12)
    est = rng.standard_normal(len(tt)) * env(len(tt), 0.001, 30)
    chispas = [(0.05 + i * 0.04, campana(rng.uniform(2500, 5000), 0.4, 14), 0.3) for i in range(12)]
    guardar("confeti.wav", mezcla([(0, bp(est, 500, 8000), 1.4)] + chispas, 1.2))
    # rayón de disco
    tt = t(0.55)
    vel = np.sin(np.pi * tt / 0.55 * 2.5) * 600 + 700
    ras = bp(rng.standard_normal(len(tt)), 400, 4000) * 0.6 + np.sin(2 * np.pi * np.cumsum(vel) / SR)
    guardar("rayon.wav", ras * env(len(tt), 0.005, 3))
    # boing
    tt = t(0.6)
    fr = 180 + 120 * np.sin(2 * np.pi * 9 * tt) * np.exp(-tt * 3) + 200 * tt
    guardar("boing.wav", np.sin(2 * np.pi * np.cumsum(fr) / SR) * env(len(tt), 0.003, 5))
    # golpe (para cada palabra)
    golpe = mezcla([(0, bombo(0.3, 200, 55, 12, 0.6), 1), (0, tarola(0.2), 0.5)], 0.3)
    guardar("golpe.wav", golpe)
    # swoosh corto
    n = int(SR * 0.25)
    s = lp_barrido(rng.standard_normal(n), 800, 9000, 16) * np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    guardar("swoosh.wav", s)
    # caja registradora
    guardar("cajita.wav", mezcla([(0, tarola(0.08, 400) * 0.5, 1), (0.06, campana(2637, 1.0, 4), 1),
                                  (0.06, campana(3520, 1.0, 4), 0.7)], 1.2))
    # sol / calor (zumbido ondulante)
    tt = t(1.8)
    cal = np.sin(2 * np.pi * (220 * tt + 6 * np.sin(2 * np.pi * 3 * tt))) * 0.6
    cal += np.sin(2 * np.pi * (330 * tt + 6 * np.sin(2 * np.pi * 3.3 * tt))) * 0.3
    guardar("calor.wav", cal * np.sin(np.pi * tt / 1.8))


# ================================================================== MÚSICA
def musica_cuenta():
    """Electrónica 120 bpm: tensión hasta 6 s, luego drop."""
    bpm, dur = 120, 18.0
    b = 60 / bpm
    m = np.zeros(int(SR * dur))
    raices = [45, 41, 48, 43]  # La m - Fa - Do - Sol
    acordes = [[57, 60, 64], [53, 57, 60], [55, 60, 64], [55, 59, 62]]
    # intro: bajo pulsando en corcheas que se abre, latido de bombo suave
    intro = np.zeros(int(SR * 6))
    for k in range(24):
        poner(intro, k * b / 2, bajo_sint(nota(45), b / 2, 400, 8), 0.8)
    intro = lp_barrido(intro, 150, 2500)
    for k in range(12):
        poner(intro, k * b, bombo(0.3, 90, 40, 10, 0), 0.6)
    poner(m, 0, intro)
    # drop desde 6 s
    compas = 4 * b
    k = 0
    ini = 6.0
    while ini < dur - 0.01:
        r, ac = raices[k % 4], acordes[k % 4]
        for j in range(4):
            poner(m, ini + j * b, bombo(), 1.0)
            poner(m, ini + j * b + b / 2, bajo_sint(nota(r), b / 2, 700, 7), 0.8)
            poner(m, ini + j * b + b / 2, platillo(0.08, 40), 0.35)
            if j in (1, 3):
                poner(m, ini + j * b, palmada(), 0.6)
        for j in (0, 0.75, 1.5, 2.5, 3.0):
            poner(m, ini + j * b, supersaw([nota(x + 12) for x in ac], b * 0.7, 3500, 6), 0.55)
        for j in range(16):
            arp = ac[j % 3] + 24
            poner(m, ini + j * b / 4, chiptune(nota(arp), 0.1), 0.08)
        k += 1
        ini += compas
    fin = int(SR * 1.2)
    m[-fin:] *= np.linspace(1, 0, fin)
    guardar("musica_cuenta.wav", m)


def musica_lofi():
    """Lo-fi 80 bpm."""
    bpm, dur = 80, 18.5
    b = 60 / bpm
    m = np.zeros(int(SR * dur))
    acordes = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [55, 59, 62, 65]]  # Fa7M Mim7 Rem7 Sol7
    bajos = [41, 40, 38, 43]
    compas = 4 * b
    k = 0
    ini = 0.0
    while ini < dur:
        ac = acordes[k % 4]
        acorde = sum(rhodes(nota(x), compas + 0.5, 0.9) for x in ac) / 4
        poner(m, ini, acorde, 0.9)
        poner(m, ini + 2.5 * b, sum(rhodes(nota(x + 12), 1.0, 2.5) for x in ac[1:3]) / 2, 0.35)
        poner(m, ini, bajo_sint(nota(bajos[k % 4]), b * 1.5, 300, 2.5), 0.7)
        poner(m, ini + 2.5 * b, bajo_sint(nota(bajos[k % 4]), b, 300, 3), 0.5)
        for j in range(8):
            sw = 0.04 if j % 2 else 0
            poner(m, ini + j * b / 2 + sw, platillo(0.05, 80), 0.18 if j % 2 else 0.25)
        poner(m, ini, bombo(0.35, 110, 45, 9, 0.1), 0.8)
        poner(m, ini + 2.5 * b, bombo(0.35, 110, 45, 9, 0.1), 0.6)
        poner(m, ini + b, lp(tarola(0.3, 170), 3000), 0.55)
        poner(m, ini + 3 * b, lp(tarola(0.3, 170), 3000), 0.55)
        k += 1
        ini += compas
    m = lp(m, 5000)
    # crujido de vinilo
    cru = np.zeros(len(m))
    idx = rng.integers(0, len(m), 900)
    cru[idx] = rng.uniform(-1, 1, len(idx))
    m += lp(cru, 3000) * 0.25 + lp(rng.standard_normal(len(m)), 1200) * 0.01
    fin = int(SR * 1.5)
    m[-fin:] *= np.linspace(1, 0, fin)
    guardar("musica_lofi.wav", m)


def musica_caja():
    """Marimba juguetona 112 bpm: suave hasta 4 s, completa después."""
    bpm, dur = 112, 16.5
    b = 60 / bpm
    m = np.zeros(int(SR * dur))
    # intro: tic-tac de marimba que crece
    for k in range(int(4.0 / (b / 2))):
        poner(m, k * b / 2, marimba(nota(79 if k % 2 == 0 else 74), 0.3), 0.25 + 0.3 * k / 16)
    ini = 4.0
    acordes = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
    bajos = [48, 45, 41, 43]
    mel = [72, 74, 76, 79, 76, 74, 72, 74, 77, 76, 74, 72, 71, 72, 74, 79]
    compas = 4 * b
    k = 0
    while ini < dur:
        ac = acordes[k % 4]
        for j in range(8):
            poner(m, ini + j * b / 2, marimba(nota(ac[j % 3] + 12), 0.4), 0.35)
        for j in range(4):
            poner(m, ini + j * b, pizz(nota(bajos[k % 4] + (7 if j % 2 else 0))), 0.7)
            poner(m, ini + j * b, bombo(0.25, 120, 50, 14, 0.1), 0.45)
            poner(m, ini + j * b + b / 2, shaker(), 0.3)
            if j in (1, 3):
                poner(m, ini + j * b, palmada(), 0.35)
        for j in range(4):
            poner(m, ini + j * b, marimba(nota(mel[(k * 4 + j) % len(mel)] + 12), 0.5), 0.45)
        k += 1
        ini += compas
    fin = int(SR * 1.2)
    m[-fin:] *= np.linspace(1, 0, fin)
    guardar("musica_caja.wav", m)


def musica_funk():
    """Funk 104 bpm con corte en 5.0 s y regreso en 5.5 s."""
    bpm, dur = 104, 18.5
    b = 60 / bpm
    m = np.zeros(int(SR * dur))
    s = b / 4
    linea = [(0, 40), (3, 40), (6, 43), (8, 45), (10, 40), (12, 47), (14, 45)]

    def compas(ini, raiz_desp=0, brillante=False):
        for pos, n_ in linea:
            poner(m, ini + pos * s, bajo_funk(nota(n_ + raiz_desp)), 0.8)
        for j in range(4):
            if j in (0, 2):
                poner(m, ini + j * b, bombo(0.35, 140, 50, 9), 0.9)
            else:
                poner(m, ini + j * b, tarola(0.25, 200), 0.75)
        poner(m, ini + 2.75 * b, bombo(0.3, 140, 50, 10), 0.6)
        for j in range(16):
            poner(m, ini + j * s, platillo(0.04, 90), 0.22 if j % 2 else 0.3)
        if brillante:
            for pos in (1.5, 3.5):
                poner(m, ini + pos * b, metales([nota(64 + raiz_desp), nota(67 + raiz_desp), nota(71 + raiz_desp)]), 0.5)

    c = 4 * b
    ini = 0.0
    k = 0
    while ini + c <= 5.0 + 0.001:
        compas(ini, 0, k % 2 == 1)
        ini += c
        k += 1
    # resto de compás hasta el corte (silencio brusco en 5.0 s)
    compas(ini, 0, True)
    corte = int(SR * 5.0)
    f = int(SR * 0.01)
    m[corte - f:corte] *= np.linspace(1, 0, f)
    m[corte:] = 0
    # regreso con más energía
    ini = 5.5
    k = 0
    while ini < dur:
        compas(ini, 5 if (k // 2) % 2 else 0, True)
        ini += c
        k += 1
    fin = int(SR * 1.2)
    m[-fin:] *= np.linspace(1, 0, fin)
    guardar("musica_funk.wav", m)


def musica_dembow():
    """Ritmo tipo dembow 100 bpm (un golpe = 18 cuadros a 30 fps)."""
    bpm, dur = 100, 20.0
    b = 60 / bpm
    s = b / 4
    m = np.zeros(int(SR * dur))
    acordes = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]
    bajos = [45, 41, 48, 43]
    total_golpes = int(dur / b)
    for g in range(total_golpes):
        ini = g * b
        final = g >= 26  # cierre más suave
        poner(m, ini, bombo(0.3, 130, 48, 11), 0.55 if final else 1.0)
        # tarola dembow: en la "a" del 1 y en el "y" del 2
        if g % 2 == 0:
            poner(m, ini + 3 * s, tarola(0.18, 220), 0.35 if final else 0.7)
        else:
            poner(m, ini + 2 * s, tarola(0.18, 220), 0.35 if final else 0.7)
        for j in range(4):
            poner(m, ini + j * s, platillo(0.04, 100), 0.12 if final else (0.25 if j % 2 else 0.18))
        cmp = (g // 4) % 4
        if g % 4 == 0:
            poner(m, ini, sum(supersaw([nota(x + 12)], b * 4, 1800, 0.6) for x in acordes[cmp]), 0.5)
            poner(m, ini, bajo_sint(nota(bajos[cmp]), b * 1.5, 500, 2), 0.7)
        if g % 4 == 2:
            poner(m, ini + s * 2, bajo_sint(nota(bajos[cmp]), b, 500, 3), 0.6)
        if not final:
            ac = acordes[cmp]
            for j in (0, 3):
                poner(m, ini + j * s, chiptune(nota(ac[(g + j) % 3] + 24), 0.09), 0.1)
    fin = int(SR * 1.5)
    m[-fin:] *= np.linspace(1, 0, fin)
    guardar("musica_dembow.wav", m)


if __name__ == "__main__":
    efectos()
    musica_cuenta()
    musica_lofi()
    musica_caja()
    musica_funk()
    musica_dembow()
    print("Listo:", sorted(os.listdir(OUT)))
