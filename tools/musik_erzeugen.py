#!/usr/bin/env python3
"""Erzeugt lizenzfreie Hintergrundmusik für Reels (eigene Synthese, keine fremden Samples).

Aufruf: python3 tools/musik_erzeugen.py   (braucht numpy und ffmpeg)
Ergebnis: assets/musik/*.m4a, je ca. 20 Sekunden, Lautheit für Instagram angepasst.
Da alles hier im Code entsteht, gibt es keine Lizenz- oder Urheberrechtsfragen.
"""
import os, subprocess, wave
import numpy as np

SR = 44100
OUT = os.path.join(os.path.dirname(__file__), '..', 'assets', 'musik')

def midi_hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def lowpass(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x))

def highpass(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x))

def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

def add(buf, start, sig):
    s = int(start * SR)
    if s >= len(buf): return
    e = min(len(buf), s + len(sig)); buf[s:e] += sig[:e - s]

CHORD = {'': [0, 4, 7, 11], 'm': [0, 3, 7, 10]}

def track(name, bpm, prog, seed, dauer=20.0, swing=0.0, pluck_oct=72):
    rng = np.random.default_rng(seed)
    beat = 60 / bpm; bar = 4 * beat
    n = int(dauer * SR)
    pad = np.zeros(n); pl_l = np.zeros(n); pl_r = np.zeros(n); bass = np.zeros(n); drums = np.zeros(n)
    t_all = np.arange(n) / SR
    duck = np.ones(n)
    nbars = int(np.ceil(dauer / bar))
    # Pluck-Muster (Achtel), pro Takt leicht variiert
    muster = [rng.choice([0, 1, 2, 3, 4, -1], size=8, p=[.22, .2, .22, .12, .14, .1]) for _ in range(2)]
    for b in range(nbars):
        root, typ = prog[b % len(prog)]
        tones = [root + i for i in CHORD[typ]]
        t0 = b * bar
        # Pad: verstimmte Sägezähne (additiv), weich gefiltert
        L = int(bar * SR) + SR // 2
        tt = np.arange(L) / SR; sig = np.zeros(L)
        for m in tones[:3] + [tones[0] + 12]:
            for det in (-0.08, 0.0, 0.08):
                f = midi_hz(m + det)
                for h in range(1, 9): sig += np.sin(2 * np.pi * f * h * tt + rng.uniform(0, 6.28)) / h
        sig *= np.minimum(1, tt / 0.25) * np.minimum(1, np.maximum(0, (L / SR - tt) / 0.5))
        add(pad, t0, sig * 0.012)
        # Bass
        for pos in (0, 1.5, 2, 3.5) if b % 2 else (0, 1.5, 2.5, 3):
            L = int(beat * 0.9 * SR); tt = np.arange(L) / SR
            f = midi_hz(root - 24 + (12 if root < 50 else 0))
            s = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * env(L, 0.005, 0.25)
            add(bass, t0 + pos * beat, s * 0.32)
        # Pluck (Marimba-artig) mit Ping-Pong-Echo
        pat = muster[b % 2]
        for i, step in enumerate(pat):
            if step < 0: continue
            m = pluck_oct + (root % 12) + CHORD[typ][step % 4] + (12 if step == 4 else 0)
            while m > 86: m -= 12
            pos = i * 0.5 + (swing if i % 2 else 0)
            L = int(0.6 * SR); tt = np.arange(L) / SR; f = midi_hz(m)
            s = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt / 0.03)) * env(L, 0.002, 0.16)
            vel = 0.75 + 0.25 * rng.random()
            st = t0 + pos * beat
            add(pl_l, st, s * 0.16 * vel); add(pl_r, st, s * 0.16 * vel)
            add(pl_l, st + 0.75 * beat, s * 0.06 * vel); add(pl_r, st + 1.5 * beat, s * 0.04 * vel)
        # Drums: Four-on-the-floor, Offbeat-Hi-Hat, Clap auf 2 und 4
        for k in range(4):
            st = t0 + k * beat
            L = int(0.35 * SR); tt = np.arange(L) / SR
            ph = 2 * np.pi * np.cumsum(50 + 90 * np.exp(-tt / 0.03)) / SR
            add(drums, st, np.sin(ph) * env(L, 0.001, 0.12) * 0.55)
            i0 = int(st * SR); i1 = min(n, i0 + int(beat * SR))
            if i0 < n:
                x = np.arange(i1 - i0) / SR
                duck[i0:i1] = np.minimum(duck[i0:i1], 1 - 0.55 * np.exp(-x / 0.12))
            L = int(0.08 * SR)
            hat = highpass(rng.standard_normal(L), 7000) * env(L, 0.001, 0.025)
            add(drums, st + beat / 2 + (swing * beat if swing else 0), hat * 0.10)
            if k in (1, 3):
                L = int(0.25 * SR)
                cl = lowpass(highpass(rng.standard_normal(L), 900), 4000) * env(L, 0.002, 0.07)
                add(drums, st, cl * 0.16)
    pad = lowpass(pad, 2200) * duck; bass *= (0.5 + 0.5 * duck)
    left = pad + bass + drums + pl_l; right = pad + bass + drums + pl_r
    # sanftes Ein- und Ausblenden
    fade = np.minimum(1, t_all / 0.05) * np.minimum(1, (dauer - t_all) / 1.5)
    st = np.stack([left * fade, right * fade], 1)
    st /= np.max(np.abs(st)) * 1.05
    wav = os.path.join(OUT, name + '.wav')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((st * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-y', '-loglevel', 'error', '-i', wav, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11',
                    '-ar', '44100', '-c:a', 'aac', '-b:a', '160k', os.path.join(OUT, name + '.m4a')], check=True)
    os.remove(wav)
    print('erstellt', name)

if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    # (Grundton als MIDI-Nummer, Dur '' / Moll 'm')
    track('sonnig',  112, [(57, 'm'), (53, ''), (48, ''), (55, '')], seed=1)          # Am F C G
    track('chill',    96, [(52, 'm'), (48, ''), (55, ''), (50, '')], seed=2, swing=0.08)  # Em C G D
    track('energie', 122, [(54, 'm'), (50, ''), (57, ''), (52, '')], seed=3)          # F#m D A E
    track('warm',    104, [(50, 'm'), (46, ''), (53, ''), (48, '')], seed=4)          # Dm Bb F C
