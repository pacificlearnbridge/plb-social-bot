#!/usr/bin/env python3
"""Synthesises an original, licence-free music bed + SFX for a reel brief.

Cuts, whips and text hits are read from the brief so the audio is frame-synced to the edit.
Usage: synth_audio.py briefs/x.json public/audio/x.wav
This is a placeholder bed for approval drafts; swap in a licensed track via the brief's "audio" field.
"""
import json, sys, wave
import numpy as np

SR = 48000
FPS = 30
brief = json.load(open(sys.argv[1]))
out = sys.argv[2]
bpm = brief["bpm"]
beat = 60 / bpm
total_f = sum(s["durationFrames"] for s in brief["shots"]) + brief["endCard"]["durationFrames"]
dur = total_f / FPS
n = int(dur * SR)
t = np.arange(n) / SR
rng = np.random.default_rng(7)
L = np.zeros(n); R = np.zeros(n)

def add(sig, at, gain=1.0, pan=0.0):
    i = int(at * SR)
    if i >= n: return
    seg = sig[: n - i] * gain
    L[i:i + len(seg)] += seg * (1 - max(pan, 0))
    R[i:i + len(seg)] += seg * (1 + min(pan, 0))

def env(m, a=0.005, d=0.2):
    x = np.arange(m) / SR
    return np.minimum(x / a, 1) * np.exp(-x / d)

def kick():
    m = int(0.45 * SR); x = np.arange(m) / SR
    f = 45 + 110 * np.exp(-x / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(m, 0.002, 0.16) * 1.2

def clap():
    m = int(0.25 * SR); x = np.arange(m) / SR
    nz = rng.standard_normal(m)
    nz = nz - np.convolve(nz, np.ones(24) / 24, "same")  # high-pass-ish
    bursts = sum(np.exp(-np.maximum(x - d, 0) / 0.03) * (x >= d) for d in (0, 0.012, 0.025))
    return nz * bursts * np.exp(-x / 0.09) * 0.5

def hat():
    m = int(0.08 * SR)
    nz = rng.standard_normal(m)
    nz = nz - np.convolve(nz, np.ones(8) / 8, "same")
    return nz * env(m, 0.001, 0.025) * 0.35

def pluck(freq, m=0.5):
    k = int(m * SR); x = np.arange(k) / SR
    s = sum(np.sin(2 * np.pi * freq * h * x) / h ** 1.6 for h in (1, 2, 3, 4))
    return s * env(k, 0.003, 0.14) * 0.35

def pad(freqs, length):
    k = int(length * SR); x = np.arange(k) / SR
    s = np.zeros(k)
    for f in freqs:
        for det in (-0.004, 0, 0.004):
            s += sum(np.sin(2 * np.pi * f * (1 + det) * h * x + h) / h ** 2.2 for h in (1, 2, 3, 4, 5))
    a = np.minimum(x / 0.8, 1) * np.minimum((length - x) / 0.6, 1)
    return s * a * 0.05

def bass(freq, length):
    k = int(length * SR); x = np.arange(k) / SR
    s = np.sin(2 * np.pi * freq * x) + 0.3 * np.sin(2 * np.pi * 2 * freq * x)
    return s * env(k, 0.01, length * 0.9) * 0.45

def whoosh(length=0.42, up=True):
    k = int(length * SR); x = np.arange(k) / SR
    nz = rng.standard_normal(k)
    a = np.linspace(0.02, 0.5, k) if up else np.linspace(0.5, 0.02, k)
    y = np.zeros(k); s = 0.0
    for i in range(k):
        s += a[i] * (nz[i] - s)
        y[i] = s
    e = np.sin(np.pi * np.minimum(x / length, 1)) ** 1.5
    return y * e * 1.6

def riser(length):
    k = int(length * SR); x = np.arange(k) / SR
    f = 180 * (1 + 7 * (x / length) ** 2)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.12
    nz = rng.standard_normal(k) * 0.05
    nz = np.convolve(nz, np.ones(6) / 6, "same")
    return (s + nz) * (x / length) ** 2

def boom(length=2.0):
    k = int(length * SR); x = np.arange(k) / SR
    f = 55 * np.exp(-x / 0.5) + 28
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x / 0.7) * 0.9

# --- timeline from the brief -------------------------------------------------
cuts, whips = [], []
c = 0
for s in brief["shots"]:
    if c > 0:
        (whips if s.get("enter") == "whip" else cuts).append(c / FPS)
    c += s["durationFrames"]
drop = brief.get("dropFrame", 60) / FPS          # montage / beat drop
end_card = (total_f - brief["endCard"]["durationFrames"]) / FPS

# chords: Am – F – C – G, one per bar (4 beats)
chords = [([220.0, 261.63, 329.63], 55.0), ([174.61, 220.0, 261.63], 43.65), ([261.63, 329.63, 392.0], 65.41), ([196.0, 246.94, 293.66], 49.0)]
bar = beat * 4
for b in range(int(dur / bar) + 1):
    fr, root = chords[b % 4]
    add(pad(fr, bar + 0.4), b * bar, 1.0)
    if b * bar >= drop - 1e-6 and b * bar < end_card:
        for q in range(8):
            add(bass(root, beat * 0.5), b * bar + q * beat * 0.5, 0.8 if q % 2 == 0 else 0.5)

add(riser(drop), 0, 1.0)
for k in range(int(end_card / beat)):
    tt = k * beat
    if tt < drop - 1e-6: continue
    add(kick(), tt, 0.9)
    if k % 2 == 1: add(clap(), tt, 0.8, 0.1)
    add(hat(), tt + beat / 2, 0.8, -0.2)
    arp = [c0 * 2 for c0 in chords[int(tt // bar) % 4][0]]
    add(pluck(arp[k % 3]), tt, 0.7, 0.25)
    add(pluck(arp[(k + 1) % 3] * 2, 0.3), tt + beat / 2, 0.4, -0.25)

add(boom(), drop, 0.7)
for w in whips: add(whoosh(0.35, True), w - 0.18, 0.55)
for cu in cuts: add(hat(), cu, 0.5)
add(whoosh(0.5, False), end_card - 0.05, 0.5)
add(boom(2.6), end_card, 0.8)
add(pluck(440.0, 2.0), end_card + 0.05, 0.6, 0.0)

# --- reverb, master ----------------------------------------------------------
def reverb(x, wet=0.22):
    m = int(1.6 * SR)
    ir = rng.standard_normal(m) * np.exp(-np.arange(m) / SR / 0.45)
    ir -= np.convolve(ir, np.ones(40) / 40, "same") * 0.5
    nfft = 1 << int(np.ceil(np.log2(len(x) + m)))
    y = np.fft.irfft(np.fft.rfft(x, nfft) * np.fft.rfft(ir, nfft), nfft)[: len(x)]
    return x + wet * y / np.max(np.abs(y))

L, R = reverb(L), reverb(R[::-1])[::-1] if False else reverb(R)
fade = np.minimum(t / 0.05, 1) * np.minimum((dur - t) / 0.9, 1)
L *= fade; R *= fade
peak = max(np.max(np.abs(L)), np.max(np.abs(R)))
L = np.tanh(L / peak * 1.6) * 0.7; R = np.tanh(R / peak * 1.6) * 0.7
pcm = (np.stack([L, R], 1) * 32767).astype("<i2")
with wave.open(out, "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
print(f"wrote {out} ({dur:.2f}s, {bpm} bpm, {len(whips)} whips, {len(cuts)} cuts)")
