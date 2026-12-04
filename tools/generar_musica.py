#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
generar_musica.py — Crea assets/audio/musica.mp3

Bucle suave tipo «caja de música» (celesta) con bajo cálido, pad tenue y
reverb natural, pensado para acompañar la carta sin quitarte el protagonismo.

El bucle es perfectamente continuo: las colas de las notas y la reverberación
del final se envuelven sobre el principio, así que al repetir no se oye ningún
corte.

Uso:   python tools/generar_musica.py
Requiere: numpy, scipy, lameenc
"""

import os
import numpy as np
from scipy.signal import butter, lfilter, fftconvolve

# --------------------------------------------------------------------------
# Parámetros generales
# --------------------------------------------------------------------------
SR = 44100            # Hz
BPM = 70.0            # tempo tranquilo
BEAT = 60.0 / BPM
BARS = 16             # 16 compases = progresión I–V–vi–IV ×4
LOOP_S = BARS * 4 * BEAT
TAIL_S = 3.0          # cola extra que se envuelve al principio
L = int(round(LOOP_S * SR))
N = L + int(TAIL_S * SR)

RUTA_SALIDA = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))),
                           'assets', 'audio', 'musica.mp3')

# Progresión romántica: C – G – Am – F (Do, Sol, La menor, Fa)
PROG = ['C', 'G', 'Am', 'F'] * 4
# Voicings con buen enlace de voces (sin saltos bruscos)
VOZ = {'C': [60, 64, 67], 'G': [59, 62, 67], 'Am': [57, 60, 64], 'F': [57, 60, 65]}
RAIZ = {'C': 48, 'G': 43, 'Am': 45, 'F': 41}   # graves: C3, G2, A2, F2

rng = np.random.default_rng(7)


def hz(midi):
    return 440.0 * 2.0 ** ((midi - 69) / 12.0)


def agregar(buf, inicio_s, senal):
    """Suma una señal en el buffer respetando los límites."""
    i0 = int(round(inicio_s * SR))
    if i0 >= len(buf):
        return
    n = min(len(senal), len(buf) - i0)
    if n > 0:
        buf[i0:i0 + n] += senal[:n]


# --------------------------------------------------------------------------
# Instrumentos
# --------------------------------------------------------------------------
def caja_musical(midi, amp):
    """Nota de caja de música: parciales brillantes con decaimiento exponencial."""
    f = hz(midi)
    dur = 2.4
    t = np.arange(int(dur * SR)) / SR
    parciales = [(1.00, 1.00, 1.9),
                 (2.00, 0.45, 2.6),
                 (3.01, 0.22, 3.4),
                 (4.02, 0.10, 4.6),
                 (5.04, 0.05, 6.0)]
    s = np.zeros_like(t)
    for r, a, dec in parciales:
        s += a * np.sin(2 * np.pi * f * r * t + rng.uniform(0, 6.283)) * np.exp(-t * dec)
    ataque = np.clip(t / 0.004, 0, 1)          # 4 ms de ataque: sin clics
    return s * ataque * amp


def bajo(midi, amp):
    """Bajo suave y redondo."""
    f = hz(midi)
    dur = 2.6
    t = np.arange(int(dur * SR)) / SR
    s = (np.sin(2 * np.pi * f * t)
         + 0.32 * np.sin(4 * np.pi * f * t)
         + 0.10 * np.sin(6 * np.pi * f * t))
    env = np.clip(t / 0.012, 0, 1) * np.exp(-t * 1.45)
    return s * env * amp


def pad(notas, dur_s, amp):
    """Alma armónica muy tenue detrás de la melodía (dos desafinados por nota)."""
    total = dur_s + 0.6
    t = np.arange(int(total * SR)) / SR
    s = np.zeros_like(t)
    for m in notas:
        f = hz(m)
        for det in (-1.0, 1.0):
            s += np.sin(2 * np.pi * f * (1 + det * 0.0016) * t + rng.uniform(0, 6.283))
    env = np.clip(t / 0.45, 0, 1) * np.clip((total - t) / 0.55, 0, 1)
    return s * env * amp / max(len(notas), 1)


def crear_ir(segundos=1.7, semilla=1):
    """Respuesta impulso de reverb: ruido con caída exponencial, filtrado."""
    r = np.random.default_rng(semilla)
    n = int(segundos * SR)
    t = np.arange(n) / SR
    ir = r.normal(0, 1, n) * np.exp(-t / 0.55)
    b, a = butter(2, 5200 / (SR / 2), 'low')
    ir = lfilter(b, a, ir)
    b, a = butter(2, 260 / (SR / 2), 'high')
    ir = lfilter(b, a, ir)
    ir[:int(0.018 * SR)] = 0                    # pre-delay de 18 ms
    ir /= np.sqrt(np.sum(ir ** 2))              # energía unitaria
    return ir


# --------------------------------------------------------------------------
# Composición
# --------------------------------------------------------------------------
def componer():
    caja = np.zeros(N)      # arpegio + melodía
    bajos = np.zeros(N)
    pads = np.zeros(N)

    # --- Arpegio de caja de música (corcheas) ---
    patron = [(0, 0), (1, 0), (2, 0), (1, 0), (0, 1), (1, 0), (2, 0), (1, 0)]
    for barra, acorde in enumerate(PROG):
        notas = VOZ[acorde]
        t_barra = barra * 4 * BEAT
        for i, (idx, octava) in enumerate(patron):
            nota = notas[idx] + 12 * octava
            amp = 0.16 * (0.92 + 0.08 * rng.random())
            t0 = t_barra + i * (BEAT / 2) + rng.uniform(-0.006, 0.006)
            agregar(caja, t0, caja_musical(nota, amp))

    # --- Bajo: raíz en los tiempos 1 y 3 de cada compás ---
    for barra, acorde in enumerate(PROG):
        t_barra = barra * 4 * BEAT
        agregar(bajos, t_barra, bajo(RAIZ[acorde], 0.20))
        agregar(bajos, t_barra + 2 * BEAT, bajo(RAIZ[acorde], 0.13))

    # --- Pad: un acorde sostenido por compás ---
    for barra, acorde in enumerate(PROG):
        agregar(pads, barra * 4 * BEAT, pad(VOZ[acorde], 4 * BEAT, 0.055))

    # --- Melodía (tiempos 0-based dentro de cada compás) ---
    melodía = [
        # Frase A
        (1, 0, 76, 2), (1, 2, 79, 2), (2, 0, 74, 2), (2, 2, 71, 2),
        (3, 0, 72, 2), (3, 2, 76, 2), (4, 0, 77, 3), (4, 3, 76, 1),
        # Frase B
        (5, 0, 76, 2), (5, 2, 79, 2), (6, 0, 81, 2), (6, 2, 79, 2),
        (7, 0, 76, 2), (7, 2, 72, 2), (8, 0, 74, 4),
        # Puente (compases 9-10 en silencio: respira el arpegio)
        (11, 0, 72, 2), (11, 2, 76, 2), (12, 0, 77, 2), (12, 2, 79, 2),
        # Frase A' de cierre
        (13, 0, 76, 2), (13, 2, 79, 2), (14, 0, 74, 2), (14, 2, 71, 2),
        (15, 0, 72, 2), (15, 2, 76, 2), (16, 0, 77, 2), (16, 2, 72, 2),
    ]
    for barra, tiempo, midi, dur in melodía:
        t0 = (barra - 1) * 4 * BEAT + tiempo * BEAT + rng.uniform(-0.008, 0.008)
        amp = 0.30 * (0.94 + 0.06 * rng.random())
        agregar(caja, t0, caja_musical(midi, amp) * (1.0 + 0.001 * dur))

    return caja, bajos, pads


# --------------------------------------------------------------------------
# Mezcla, reverb estéreo y bucle sin cortes
# --------------------------------------------------------------------------
def mezclar(caja, bajos, pads):
    # Filtro cálido al pad
    b, a = butter(2, 1400 / (SR / 2), 'low')
    pads = lfilter(b, a, pads)
    seco = caja + bajos + pads

    irL = crear_ir(semilla=11)
    irR = crear_ir(semilla=23)
    húmedoL = fftconvolve(seco, irL)[:N]
    húmedoR = fftconvolve(seco, irR)[:N]

    izq = seco + 0.38 * húmedoL
    der = seco + 0.38 * húmedoR
    return izq, der


def envolver_bucle(x):
    """Suma la cola final sobre el principio: el bucle queda continuo."""
    cola = N - L
    y = x[:L].copy()
    y[:cola] += x[L:L + cola]
    return y


def suavizar(x):
    """Normaliza y limita con suavidad (sin recortes duros)."""
    pico = np.max(np.abs(x))
    if pico > 0:
        x = x / pico
    x = np.tanh(x * 1.3) / np.tanh(1.3)
    return x * 0.92


def guardar_mp3(izq, der, ruta, bitrate=112):
    import lameenc
    enc = lameenc.Encoder()
    enc.set_bit_rate(bitrate)
    enc.set_in_sample_rate(SR)
    enc.set_channels(2)
    enc.set_quality(2)
    estéreo = np.stack([izq, der], axis=1)
    pcm = (np.clip(estéreo, -1, 1) * 32767.0).astype('<i2').tobytes()
    datos = enc.encode(pcm) + enc.flush()
    os.makedirs(os.path.dirname(ruta), exist_ok=True)
    with open(ruta, 'wb') as f:
        f.write(datos)
    return len(datos)


def main():
    print(f'Componiendo {BARS} compases a {BPM:.0f} BPM ({LOOP_S:.1f} s de bucle)…')
    caja, bajos, pads = componer()
    izq, der = mezclar(caja, bajos, pads)
    izq = suavizar(envolver_bucle(izq))
    der = suavizar(envolver_bucle(der))

    assert np.all(np.isfinite(izq)) and np.all(np.isfinite(der)), 'Señal con NaN'
    tam = guardar_mp3(izq, der, RUTA_SALIDA)

    rms = float(np.sqrt(np.mean((izq ** 2 + der ** 2) / 2)))
    print(f'Listo: {RUTA_SALIDA}')
    print(f'  duración : {len(izq) / SR:.1f} s (bucle continuo)')
    print(f'  pico     : {max(np.max(np.abs(izq)), np.max(np.abs(der))):.3f}')
    print(f'  RMS      : {rms:.3f}')
    print(f'  tamaño   : {tam / 1024:.0f} KB (MP3 {112} kbps estéreo)')


if __name__ == '__main__':
    main()
