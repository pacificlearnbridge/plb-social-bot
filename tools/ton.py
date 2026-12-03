#!/usr/bin/env python3
"""Ton für Reels: Musik passend zu Länge und Tempo des Schnitts, plus Sounddesign (Whoosh, Tick, Impact).

Alles wird hier im Code synthetisiert (keine fremden Samples), daher gibt es keine Lizenzfragen.
Aufruf (vom Video-Produzenten, src/video/reel.js):
  python3 tools/ton.py --plan plan.json --out ton.wav
plan.json: {"bpm": 100, "dauer": 15.0, "stimmung": "warm", "drop": 1.8,
            "sfx": [{"art": "whoosh", "t": 3.0}, {"art": "tick", "t": 0.4}, {"art": "impact", "t": 1.8}]}
- Bis zum "drop" (Ende des Hooks) läuft die Musik gefiltert und ohne Bassdrum, danach voll:
  so trägt der Ton die Dramaturgie statt nur im Hintergrund zu laufen.
- Lautheit wird anschließend in reel.js auf -14 LUFS normalisiert.
"""
import argparse, json, wave
import numpy as np

SR = 44100
STIMMUNGEN = {  # Grundton (MIDI) und Akkordart je Takt
    'warm':    [(50, 'm'), (46, ''), (53, ''), (48, '')],      # Dm Bb F C
    'sonnig':  [(57, 'm'), (53, ''), (48, ''), (55, '')],      # Am F C G
    'leicht':  [(52, 'm'), (48, ''), (55, ''), (50, '')],      # Em C G D
    'energie': [(54, 'm'), (50, ''), (57, ''), (52, '')],      # F#m D A E
}
CHORD = {'': [0, 4, 7, 11], 'm': [0, 3, 7, 10]}

def hz(m): return 440.0 * 2 ** ((m - 69) / 12)

def filt(x, cutoff, hoch=False):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    lp = 1 / (1 + (f / cutoff) ** 4)
    X *= (1 - lp) if hoch else lp
    return np.fft.irfft(X, len(x))

def env(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / d)

def add(buf, start, sig):
    s = int(round(start * SR))
    if s < 0: sig = sig[-s:]; s = 0
    if s >= len(buf): return
    e = min(len(buf), s + len(sig)); buf[s:e] += sig[:e - s]

def musik(bpm, dauer, stimmung, drop, seed=7):
    rng = np.random.default_rng(seed)
    prog = STIMMUNGEN.get(stimmung, STIMMUNGEN['warm'])
    beat = 60 / bpm; bar = 4 * beat; n = int(dauer * SR)
    pad, bass, kick, hats, pl_l, pl_r = (np.zeros(n) for _ in range(6))
    duck = np.ones(n)
    muster = [rng.choice([0, 1, 2, 3, 4, -1], size=8, p=[.22, .2, .22, .12, .14, .1]) for _ in range(2)]
    for b in range(int(np.ceil(dauer / bar)) + 1):
        root, typ = prog[b % len(prog)]; t0 = b * bar
        L = int(bar * SR) + SR // 2; tt = np.arange(L) / SR; sig = np.zeros(L)
        for m in [root + i for i in CHORD[typ]][:3] + [root + 12]:
            for det in (-0.07, 0.0, 0.07):
                f = hz(m + det)
                for h in range(1, 8): sig += np.sin(2 * np.pi * f * h * tt + rng.uniform(0, 6.28)) / h
        sig *= np.minimum(1, tt / 0.2) * np.minimum(1, np.maximum(0, (L / SR - tt) / 0.5))
        add(pad, t0, sig * 0.011)
        for pos in ((0, 1.5, 2, 3.5) if b % 2 else (0, 1.5, 2.5, 3)):
            L = int(beat * 0.9 * SR); tt = np.arange(L) / SR; f = hz(root - 24 + (12 if root < 50 else 0))
            add(bass, t0 + pos * beat, (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt)) * env(L, 0.005, 0.25) * 0.3)
        for i, step in enumerate(muster[b % 2]):
            if step < 0: continue
            m = 72 + (root % 12) + CHORD[typ][step % 4] + (12 if step == 4 else 0)
            while m > 86: m -= 12
            L = int(0.6 * SR); tt = np.arange(L) / SR; f = hz(m)
            s = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(8 * np.pi * f * tt) * np.exp(-tt / 0.03)) * env(L, 0.002, 0.16)
            v = 0.75 + 0.25 * rng.random(); st = t0 + i * 0.5 * beat
            add(pl_l, st, s * 0.15 * v); add(pl_r, st, s * 0.15 * v)
            add(pl_l, st + 0.75 * beat, s * 0.05 * v); add(pl_r, st + 1.5 * beat, s * 0.04 * v)
        for k in range(4):
            st = t0 + k * beat
            L = int(0.35 * SR); tt = np.arange(L) / SR
            ph = 2 * np.pi * np.cumsum(50 + 90 * np.exp(-tt / 0.03)) / SR
            add(kick, st, np.sin(ph) * env(L, 0.001, 0.12) * 0.55)
            i0 = int(st * SR); i1 = min(n, i0 + int(beat * SR))
            if 0 <= i0 < n: duck[i0:i1] = np.minimum(duck[i0:i1], 1 - 0.5 * np.exp(-np.arange(i1 - i0) / SR / 0.12))
            L = int(0.08 * SR)
            add(hats, st + beat / 2, filt(rng.standard_normal(L), 7000, True) * env(L, 0.001, 0.025) * 0.09)
            if k in (1, 3):
                L = int(0.25 * SR)
                add(hats, st, filt(filt(rng.standard_normal(L), 900, True), 4000) * env(L, 0.002, 0.07) * 0.14)
    t = np.arange(n) / SR
    vor = t < drop
    # vor dem Drop: keine Kick, kein Ducking, Musik gefiltert (wie durch eine Wand) -> Spannung
    kick[vor] = 0; hats[vor] *= 0.3; duck[vor] = 1
    musik_l = filt(pad * duck, 2200) + bass * (0.5 + 0.5 * duck) + pl_l
    musik_r = filt(pad * duck, 2200) + bass * (0.5 + 0.5 * duck) + pl_r
    if drop > 0:
        gef_l, gef_r = filt(musik_l, 700), filt(musik_r, 700)
        mix = np.clip((t - drop + 0.08) / 0.08, 0, 1)
        musik_l = gef_l * (1 - mix) * 0.8 + musik_l * mix
        musik_r = gef_r * (1 - mix) * 0.8 + musik_r * mix
    left = musik_l + kick + hats; right = musik_r + kick + hats
    fade = np.minimum(1, t / 0.03) * np.minimum(1, (dauer - t) / 1.2)
    return np.stack([left * fade, right * fade], 1)

def sfx(art, rng):
    if art == 'whoosh':          # gefiltertes Rauschen mit Frequenz-Sweep, 0.45 s, Mitte = Schnitt
        L = int(0.45 * SR); tt = np.arange(L) / SR
        x = rng.standard_normal(L); out = np.zeros(L); seg = 512
        for i in range(0, L, seg):
            c = 400 + 5000 * np.sin(np.pi * min(1, i / L)) ** 2
            out[i:i + seg] = filt(x[i:i + seg], c)[:len(out[i:i + seg])]
        e = np.sin(np.pi * tt / tt[-1]) ** 2
        return np.stack([out * e * 0.55 * np.linspace(1.3, 0.5, L), out * e * 0.55 * np.linspace(0.5, 1.3, L)], 1), 0.225
    if art == 'tick':            # kurzer, weicher Klick für Text-Pops
        L = int(0.06 * SR); tt = np.arange(L) / SR
        s = np.sin(2 * np.pi * 1900 * tt) * env(L, 0.0005, 0.012) * 0.22
        return np.stack([s, s], 1), 0.0
    if art == 'impact':          # tiefer Schlag mit Rauschfahne (Ende des Hooks / Drop)
        L = int(0.9 * SR); tt = np.arange(L) / SR
        ph = 2 * np.pi * np.cumsum(38 + 70 * np.exp(-tt / 0.06)) / SR
        s = np.sin(ph) * env(L, 0.001, 0.35) * 0.7 + filt(rng.standard_normal(L), 1800) * env(L, 0.001, 0.12) * 0.12
        return np.stack([s, s], 1), 0.0
    if art == 'riser':           # Anstieg in die Pointe (0.8 s, endet auf t)
        L = int(0.8 * SR); tt = np.arange(L) / SR
        f = 300 + 1800 * (tt / tt[-1]) ** 2
        s = (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.06 + filt(rng.standard_normal(L), 3000, True) * 0.05) * (tt / tt[-1]) ** 2
        return np.stack([s, s], 1), 0.8
    raise ValueError(art)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument('--plan', required=True); ap.add_argument('--out', required=True)
    a = ap.parse_args(); plan = json.load(open(a.plan))
    rng = np.random.default_rng(plan.get('seed', 11))
    mix = musik(plan['bpm'], plan['dauer'], plan.get('stimmung', 'warm'), plan.get('drop', 0), plan.get('seed', 7))
    mix /= np.max(np.abs(mix)) * 1.6           # Musik leiser als SFX-Spitzen lassen
    fx = np.zeros_like(mix)
    for e in plan.get('sfx', []):
        s, vor = sfx(e['art'], rng)
        for ch in range(2): add(fx[:, ch], e['t'] - vor, s[:, ch] * e.get('lautst', 1.0))
    out = mix + fx * 0.55
    out /= max(1.0, np.max(np.abs(out)) * 1.02)
    with wave.open(a.out, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((out * 32767).astype('<i2').tobytes())

if __name__ == '__main__':
    main()
