#!/usr/bin/env python3
"""Sound for the film, made here from noise and sine waves: film-sound.py <out.wav> <seconds of the harbour> <seconds of Avenyn> <seconds of Haga> [seconds of the harbour again]

Water and wind by the river, wet traffic on Avenyn, drizzle and steps in Haga, and slow chords under all of it.
"""
import sys, wave
import numpy as np

RATE = 48000
out, parts = sys.argv[1], [float(v) for v in sys.argv[2:6]]
N = int(sum(parts) * RATE); t = np.arange(N) / RATE; rng = np.random.default_rng(1621)


def noise(low, high, slope=0.0, seed=0):
    """Stereo noise between two pitches (Hz); slope -1 is softer towards the top."""
    r = np.random.default_rng(seed); f = np.fft.rfftfreq(N, 1 / RATE); w = 1 / (1 + (low / np.maximum(f, 1)) ** 4) / (1 + (f / high) ** 4) * np.maximum(f, 20) ** slope
    s = np.stack([np.fft.irfft((r.standard_normal(len(f)) + 1j * r.standard_normal(len(f))) * w, N) for _ in range(2)]); return s / s.std()


def swell(period, depth, seed):
    """A slow, uneven rise and fall around 1."""
    r = np.random.default_rng(seed); k = np.arange(int(N / RATE / period) + 3); return np.interp(t / period, k, 1 + depth * r.uniform(-1, 1, len(k)))


def span(a, b, fade=1.5):
    return np.clip((t - a) / fade + 0.5, 0, 1) * np.clip((b - t) / fade + 0.5, 0, 1)


def add(track, at, sound, left, right):
    i = int(at * RATE); n = min(len(sound), N - i)
    if n > 0: track[0, i:i + n] += sound[:n] * left; track[1, i:i + n] += sound[:n] * right


h, a, g, e = (parts + [0.0])[:4]; harbour, avenyn, haga = span(-5, h) + (span(h + a + g, N / RATE + 5) if e else 0), span(h, h + a), span(h + a, h + a + g + (0 if e else 5))
mix = 0.030 * noise(90, 420, -0.6, 1) * swell(2.6, 0.7, 2) * harbour + 0.010 * noise(500, 2600, -0.4, 3) * swell(1.1, 0.8, 4) * harbour      # wind, lapping water
mix += (0.030 * noise(50, 260, -0.7, 5) * swell(3.5, 0.4, 6) + 0.008 * noise(900, 5200, -0.5, 7) * swell(2.2, 0.8, 8)) * avenyn                 # engines, tyres on wet asphalt
mix += (0.012 * noise(50, 200, -0.7, 9) + 0.010 * noise(2200, 8500, -0.3, 10) * swell(1.7, 0.25, 11)) * haga                                   # the city further off, drizzle
for k in range(int(g / 0.045)):   # single drops
    n = int(0.012 * RATE); q = np.arange(n) / RATE; p = rng.uniform(0.2, 0.8); add(mix, h + a + 0.6 + rng.uniform(0, g), np.sin(2 * np.pi * rng.uniform(1800, 5200) * q) * np.exp(-q * 420) * 0.012 * rng.random() ** 2, 1 - p, p)
step = np.exp(-np.arange(int(0.12 * RATE)) / RATE * 55) * np.convolve(rng.standard_normal(int(0.12 * RATE)), np.ones(14) / 14, 'same')
for k in range(int(min(g, 8) / 0.54)): add(mix, h + a + 0.35 + k * 0.54 + rng.uniform(-0.01, 0.01), step * (0.055 - 0.0022 * k) * rng.uniform(0.8, 1.1), 0.55, 0.5)

# Chords: D major with its neighbours, eight seconds each, notes that start softly one after the other and die away slowly.
music = np.zeros((2, N)); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
chords = [(38, 57, 62, 66, 69), (35, 54, 62, 66, 71), (43, 55, 59, 66, 74), (45, 57, 61, 64, 73)]; bar = 8.0
for c in range(int(np.ceil(N / RATE / bar))):
    for k, m in enumerate(chords[c % 4]):
        n = int(11 * RATE); q = np.arange(n) / RATE; f = hz(m); tone = sum(np.sin(2 * np.pi * f * j * (1 + 0.0002 * j * j) * q + k) * np.exp(-q * (0.28 + 0.22 * j)) / j ** 1.7 for j in range(1, 7)) * np.minimum(q / 0.02, 1)
        pad = sum(np.sin(2 * np.pi * f * d * q + s) for d, s in ((0.9985, 0), (1.0, 2), (1.0016, 4))) / 3 * np.sin(np.pi * np.clip(q / 11, 0, 1)) ** 1.5
        p = 0.3 + 0.1 * k; add(music, c * bar + k * 0.42 + 0.5, 0.050 * tone + 0.028 * pad, 1 - p, p)
# A large room: every sound rings on for some seconds, a little different on each side.
n = int(3.5 * RATE); q = np.arange(n) / RATE; size = 1 << int(np.ceil(np.log2(N + n)))
for s in range(2):
    r = np.random.default_rng(20 + s).standard_normal(n) * np.exp(-q * 1.7); r = np.convolve(r, np.ones(8) / 8, 'same'); r /= np.sqrt((r ** 2).sum())
    music[s] += 0.55 * np.fft.irfft(np.fft.rfft(music[s], size) * np.fft.rfft(r, size), size)[:N]
mix += music * np.clip(t / 3, 0, 1)
mix *= np.clip(t / 1.5, 0, 1) * np.clip((N / RATE - t) / 4, 0, 1); mix *= 0.7 / np.abs(mix).max()
with wave.open(out, 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(RATE); w.writeframes((mix.T * 32767).astype('<i2').tobytes())
print(f'{N / RATE:.1f} s, loudest {20 * np.log10(np.abs(mix).max()):.1f} dB, average {20 * np.log10(mix.std()):.1f} dB')
