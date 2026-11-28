"""Original ambient score for Shree Nature intro #01.

Everything here is synthesised from scratch (no samples, no third-party
recordings), so the result is owned by Shree Nature and is licence-free.

Layers:
  1. Tanpura-style drone (Karplus-Strong plucked strings, Pa-Sa-Sa-Sa cycle on D)
  2. Soft sustained pad (D / A / E, slow swells, no beat)
  3. Glass-like "star" chimes timed to the visuals
  4. A low warm swell for the sky-to-earth transition and a final bell at the logo

Usage:  python3 tools/compose_music.py public/audio/shree-nature-ambient-01.wav
"""
import sys
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt

SR = 48000
DUR = 30.0
N = int(SR * DUR)
rng = np.random.default_rng(27)
t = np.arange(N) / SR

D2, A2, D3, A3, E4, D4, Fs4, A4, D5, A5, E5 = 73.42, 110.0, 146.83, 220.0, 329.63, 293.66, 369.99, 440.0, 587.33, 880.0, 659.25


def env_adsr(n, a, r):
    e = np.ones(n)
    ai = int(a * SR); ri = int(r * SR)
    e[:ai] = np.linspace(0, 1, ai)
    e[-ri:] *= np.linspace(1, 0, ri)
    return e


def pluck(freq, dur, bright=0.5, decay=0.9965):
    """Karplus-Strong string with a little 'jawari' buzz."""
    n = int(dur * SR)
    p = int(SR / freq)
    buf = rng.uniform(-1, 1, p)
    # soften the excitation
    buf = np.convolve(buf, np.ones(4) / 4, mode="same")
    out = np.zeros(n)
    for i in range(n):
        out[i] = buf[i % p]
        j = (i + 1) % p
        buf[i % p] = decay * (bright * buf[i % p] + (1 - bright) * buf[j])
    # jawari: gentle asymmetric saturation adds the shimmering overtone halo
    out = np.tanh(out * 1.6 + 0.15 * out ** 2)
    return out * env_adsr(n, 0.004, 0.6)


def place(track, sig, start, gain):
    s = int(start * SR)
    e = min(N, s + len(sig))
    if s < N:
        track[s:e] += sig[: e - s] * gain


def lowpass(x, fc):
    return sosfilt(butter(2, fc, "low", fs=SR, output="sos"), x)


def highpass(x, fc):
    return sosfilt(butter(2, fc, "high", fs=SR, output="sos"), x)


# ---------- 1. tanpura drone (stereo pair) ----------
tanL = np.zeros(N); tanR = np.zeros(N)
cycle = 4.2
pattern = [(A2, 0.0, 0.85), (D3, 1.05, 0.7), (D3, 2.1, 0.7), (D2, 3.15, 1.0)]
k = 0
start = 0.6
while start < DUR - 1.0:
    for f, off, g in pattern:
        s = pluck(f * (1 + rng.normal(0, 0.0008)), 6.0, bright=0.55)
        pan = 0.35 if (k % 2) else 0.65
        place(tanL, s, start + off, g * (1 - pan) * 1.4)
        place(tanR, s, start + off, g * pan * 1.4)
        k += 1
    start += cycle
tanL = lowpass(tanL, 3200); tanR = lowpass(tanR, 3200)

# ---------- 2. pad ----------
def pad_voice(freq, detune=0.15):
    ph = rng.uniform(0, 2 * np.pi, 3)
    v = sum(np.sin(2 * np.pi * (freq + d) * t + p) for d, p in zip((-detune, 0, detune), ph))
    v += 0.25 * sum(np.sin(2 * np.pi * 2 * (freq + d) * t + p) for d, p in zip((-detune, 0, detune), ph))
    return v / 4

pad = pad_voice(D3) * 0.9 + pad_voice(A3) * 0.7 + pad_voice(E4) * 0.45 + pad_voice(D4) * 0.35
# second half opens up a little warmer (adds F#) for the "growth" section
warm = pad_voice(Fs4) * 0.3
swell = 0.55 + 0.45 * np.sin(2 * np.pi * t / 9.0 - np.pi / 2) ** 2
grow_mask = np.clip((t - 14.5) / 3.0, 0, 1)
pad = (pad + warm * grow_mask) * swell
pad = lowpass(pad, 1800)

# ---------- 3. star chimes ----------
def chime(freq, dur=4.0):
    n = int(dur * SR); tt = np.arange(n) / SR
    v = np.sin(2 * np.pi * freq * tt) + 0.35 * np.sin(2 * np.pi * freq * 2.76 * tt) * np.exp(-tt * 3)
    return v * np.exp(-tt * 1.3) * env_adsr(n, 0.003, 0.3)

chL = np.zeros(N); chR = np.zeros(N)
chime_events = [  # (time s, freq, pan)  — aligned with star / constellation reveals
    (0.35, A5, 0.3), (0.95, E5, 0.7), (1.6, D5, 0.45), (2.25, A5, 0.6),
    (3.6, E5, 0.4), (4.4, A4 * 2, 0.6), (6.2, D5, 0.5),
    (12.0, E5, 0.35), (16.2, D5, 0.6), (19.4, A5, 0.4),
]
for tm, f, pan in chime_events:
    c = chime(f)
    place(chL, c, tm, 0.09 * (1 - pan)); place(chR, c, tm, 0.09 * pan)

# logo bell chord (Sa-Pa-Sa') at the brand reveal
for f, g in ((D4, 0.10), (A4, 0.08), (D5, 0.07), (A5, 0.035)):
    c = chime(f, 6.0)
    place(chL, c, 23.9, g); place(chR, c, 23.95, g)

# ---------- 4. low swell for sky -> earth (8s) and air noise ----------
sw = np.sin(2 * np.pi * D2 * t) * 0.5 + np.sin(2 * np.pi * A2 * t) * 0.25
sw_env = np.exp(-((t - 9.0) / 2.2) ** 2) + 0.6 * np.exp(-((t - 25.0) / 2.5) ** 2)
sw = sw * sw_env
air = highpass(lowpass(rng.normal(0, 1, N), 6000), 1500) * 0.012 * (0.6 + 0.4 * np.sin(2 * np.pi * t / 7.0))

# ---------- mix ----------
L = 0.42 * tanL + 0.16 * pad + chL + 0.20 * sw + air
R = 0.42 * tanR + 0.16 * pad + chR + 0.20 * sw + air

# reverb: synthetic stereo hall IR
ir_n = int(2.8 * SR); it = np.arange(ir_n) / SR
irL = rng.normal(0, 1, ir_n) * np.exp(-it * 2.4); irR = rng.normal(0, 1, ir_n) * np.exp(-it * 2.4)
irL = lowpass(irL, 5000); irR = lowpass(irR, 5000)
irL /= np.sqrt((irL ** 2).sum()); irR /= np.sqrt((irR ** 2).sum())
wetL = fftconvolve(L, irL)[:N]; wetR = fftconvolve(R, irR)[:N]
L = 0.72 * L + 0.45 * wetL
R = 0.72 * R + 0.45 * wetR

# master fades (1.5 s in, 2.2 s out)
fade = np.ones(N)
fi = int(1.5 * SR); fo = int(2.2 * SR)
fade[:fi] = np.linspace(0, 1, fi) ** 1.5
fade[-fo:] = np.linspace(1, 0, fo) ** 1.5
L *= fade; R *= fade

st = np.stack([L, R], 1)
st = highpass(st.T, 35).T
peak = np.abs(st).max()
st = st / peak * 0.5  # leave headroom; loudness is set with ffmpeg loudnorm afterwards

import wave
out = sys.argv[1]
pcm = (np.clip(st, -1, 1) * 32767).astype("<i2")
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print("wrote", out, "peak before norm", round(float(peak), 3))
