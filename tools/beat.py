#!/usr/bin/env python3
"""Beat- und Drop-Erkennung für lizenzierte Musik (Wellenform-Analyse, nur numpy).

Aufruf: python3 tools/beat.py musik.mp3 [--json out.json]
Ausgabe: {"bpm": 104.2, "erster_beat": 0.31, "beats": [...], "drop": 7.98, "dauer": 30.0}

Vorgehen: Audio per ffmpeg als Mono 22,05 kHz -> Spektralfluss (Onset-Stärke) -> Tempo per Autokorrelation
(60–180 BPM, bevorzugt 90–130) -> Phase des Beat-Rasters mit der größten Onset-Summe -> Drop = Beat, an dem
die Energie (gleitend über 2 s) am stärksten ansteigt. Damit legt der Video-Produzent Schnitte auf echte Beats.
"""
import json, subprocess, sys
import numpy as np

SR, HOP, N = 22050, 512, 2048


def laden(pfad):
    roh = subprocess.run(['ffmpeg', '-v', 'error', '-i', pfad, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(roh, dtype=np.float32)


def onset(x):
    fenster = np.hanning(N)
    frames = np.lib.stride_tricks.sliding_window_view(np.pad(x, (N // 2, N // 2)), N)[::HOP] * fenster
    spek = np.log1p(np.abs(np.fft.rfft(frames, axis=1)))
    fluss = np.maximum(0, np.diff(spek, axis=0)).sum(axis=1)
    fluss = np.concatenate([[0], fluss])
    fluss -= np.convolve(fluss, np.ones(16) / 16, mode='same')  # lokalen Mittelwert abziehen
    return np.maximum(fluss, 0), np.sqrt((frames ** 2).mean(axis=1))


def tempo(o):
    fps = SR / HOP
    ac = np.correlate(o, o, mode='full')[len(o) - 1:]
    lags = np.arange(len(ac))
    bpm = 60 * fps / np.maximum(lags, 1)
    gueltig = (bpm >= 60) & (bpm <= 180)
    gewicht = np.exp(-0.5 * (np.log2(bpm / 110) / 0.9) ** 2)  # leichte Vorliebe für 90–130 BPM
    score = np.where(gueltig, ac * gewicht, 0)
    lag = int(np.argmax(score))
    # Feinjustage mit parabolischer Interpolation
    if 1 <= lag < len(score) - 1:
        a, b, c = score[lag - 1], score[lag], score[lag + 1]
        lag = lag + 0.5 * (a - c) / (a - 2 * b + c + 1e-9)
    return 60 * fps / lag


def main():
    pfad = sys.argv[1]
    x = laden(pfad)
    o, rms = onset(x)
    fps = SR / HOP
    bpm = tempo(o)
    periode = fps * 60 / bpm
    phasen = np.arange(0, periode, 0.5)
    summen = [o[np.round(np.arange(p, len(o) - 1, periode)).astype(int)].sum() for p in phasen]
    p0 = phasen[int(np.argmax(summen))]
    beats = [round(float(f / fps), 3) for f in np.arange(p0, len(o) - 1, periode)]
    # Drop: größter Anstieg der Energie (2 s danach vs. 2 s davor) auf einem Beat
    w = int(2 * fps)
    def energie(a, b): return float(rms[max(0, a):max(1, b)].mean())
    kandidaten = [(energie(int(b * fps), int(b * fps) + w) - energie(int(b * fps) - w, int(b * fps)), b) for b in beats if 2 < b < len(x) / SR - 2]
    drop = max(kandidaten)[1] if kandidaten else (beats[0] if beats else 0)
    erg = {'bpm': round(float(bpm), 2), 'erster_beat': beats[0] if beats else 0, 'beats': beats, 'drop': drop, 'dauer': round(len(x) / SR, 2)}
    if '--json' in sys.argv:
        json.dump(erg, open(sys.argv[sys.argv.index('--json') + 1], 'w'), indent=1)
    print(json.dumps({k: v for k, v in erg.items() if k != 'beats'}))


if __name__ == '__main__':
    main()
