// Reel-Komposition des Bots (Remotion). Bekommt den Reel-Plan, den src/video/reel.js aus dem Szenenplan des
// Texters baut, und zeichnet jeden Frame als reine Funktion der Frame-Nummer: Kamera, Übergänge, Beat-Akzente,
// Motion-Typo und Korn. Gestaltung (Schriften, Farben, Safe Zones) kommt als CSS aus src/design/reel-stil.js,
// damit Feed, Reels und Qualitätskontrolle dasselbe Designsystem nutzen.
import React from 'react';
import {AbsoluteFill, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame} from 'remotion';
import type {PlbReelProps, Szene, Text} from './typen';

const W = 1080;
const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const easeOut = (k: number) => 1 - Math.pow(1 - clamp(k), 3);
const easeInOut = (k: number) => {
  k = clamp(k);
  return k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
};
const expoOut = (k: number) => (k >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(k)));
const wackeln = (t: number, a: number) => [
  a * (Math.sin(t * 1.7) * 0.6 + Math.sin(t * 3.1 + 1) * 0.3 + Math.sin(t * 7.3 + 2) * 0.1),
  a * (Math.sin(t * 1.3 + 4) * 0.6 + Math.sin(t * 2.9 + 3) * 0.3 + Math.sin(t * 6.7) * 0.1),
  a * 0.03 * Math.sin(t * 1.1),
];
const pfad = (p?: string) => (p ? staticFile(p) : undefined);

// "Ich war *nie* allein" -> Wörter, *…* kursiv
const woerter = (s: string) => {
  const out: {w: string; em: boolean; nach?: string}[] = [];
  let em = false, offen = false; // offen: vorheriger Teil endete ohne Leerzeichen
  for (const teil of s.split(/(\*)/)) {
    if (teil === '*') { em = !em; continue; }
    if (!teil) continue;
    const tokens = teil.split(' ');
    // Satzzeichen direkt nach einer Betonung ("*Gähnen*?") hängt am Wort, ohne Leerzeichen
    if (offen && out.length && tokens[0]) { out[out.length - 1].nach = (out[out.length - 1].nach ?? '') + tokens.shift(); }
    for (const w of tokens.filter(Boolean)) out.push({w, em});
    offen = !teil.endsWith(' ');
  }
  return out;
};

const Medium = ({sz, lokal, fps, klasse, ab}: {sz: Szene; lokal: number; fps: number; klasse?: string; ab: number}) => {
  const m = sz.medium;
  if (!m?.src) return null;
  const pos = `${(m.fokus?.[0] ?? 0.5) * 100}% ${(m.fokus?.[1] ?? 0.5) * 100}%`;
  const style: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos};
  if (m.typ === 'video') {
    // Clip läuft echt mit: Startpunkt im Quellclip + Tempo (Zeitlupe/Zeitraffer). Kein Ton aus dem Clip.
    // Eigene Zeitachse je Szene: der Clip startet, wenn die Szene (inkl. Übergang) beginnt
    return (
      <Sequence from={ab} layout="none">
      <OffthreadVideo
        className={klasse}
        data-qc="foto"
        src={pfad(m.src)!}
        muted
        startFrom={Math.round((m.von ?? 0) * fps)}
        playbackRate={m.tempo ?? 1}
        style={style}
        pauseWhenBuffering
      />
      </Sequence>
    );
  }
  return <Img className={klasse} data-qc="foto" src={pfad(m.src)!} style={style} />;
};

const TextEl = ({t, lokal, dauer}: {t: Text; lokal: number; dauer: number}) => {
  const ab = t.ab ?? 0, bis = t.bis ?? dauer, k = lokal - ab;
  if (k < -0.01 || lokal > bis) return null;
  const aus = clamp((bis - lokal) / 0.14);
  const style: React.CSSProperties = {opacity: aus};
  if (t.y != null) { style.top = t.y; style.bottom = 'auto'; }
  if (t.ausrichtung === 'mitte') style.textAlign = 'center';
  const cls = `txt ${t.art} pos-${t.pos ?? 'mitte'}${t.art === 'falsch' && t.text.length > 24 ? ' lang' : ''}`;

  if (t.art === 'zeit') {
    const e = expoOut(k / 0.3);
    return <div className={cls} data-qc="text" style={style}><span className="pille" style={{transform: `translateY(${(1 - e) * 20}px)`, opacity: clamp(k / 0.12)}}>{t.text}</span></div>;
  }
  if (t.art === 'falsch') {
    const e = expoOut(k / 0.3), strich = t.strich ?? 0.7;
    const s = (easeOut((k - strich) / 0.35) * 100).toFixed(1) + '%';
    return (
      <div className={cls} data-qc="text" style={{...style, transform: `translateY(${(1 - e) * 24}px)`, opacity: Math.min(aus, clamp(k / 0.15))}}>
        <span className="satz" style={{['--s' as string]: s, color: k > strich + 0.2 ? 'rgba(243,237,227,.55)' : undefined}}>{t.text}</span>
      </div>
    );
  }
  if (t.art === 'notiz') return <div className={cls} data-qc="text" style={style}><span style={{clipPath: `inset(0 ${100 - easeOut(k / 0.7) * 100}% 0 0)`}}>{t.text}</span></div>;
  // Creator-Look: Text ploppt wie in der IG/TikTok-App auf (kein Motion-Design)
  if (t.art === 'kasten' || t.art === 'untertitel') {
    const e = expoOut(k / 0.12);
    return <div className={cls} data-qc="text" style={{...style, transform: `scale(${lerp(0.9, 1, e)})`, opacity: Math.min(aus, clamp(k / 0.05))}}><span className="box">{t.text}</span></div>;
  }
  if (t.art === 'label') return <div className={cls} data-qc="text" style={{...style, opacity: Math.min(aus, clamp(k / 0.2))}}>{t.text}</div>;
  // Motion-Typo: Wörter steigen gestaffelt aus der Unschärfe auf
  return (
    <div className={cls} data-qc="text" style={style}>
      {woerter(t.text).map((x, i) => {
        const kk = (k - i * (t.takt ?? 0.07)) / 0.32, e = expoOut(kk);
        const inhalt = <>{x.em ? <em>{x.w}</em> : x.w}{x.nach}</>;
        return (
          <React.Fragment key={i}>
            <span className="w" style={{opacity: clamp(kk * 2.2), transform: `translateY(${(1 - e) * 42}px) scale(${lerp(0.96, 1, e)})`, filter: `blur(${(1 - e) * 6}px)`}}>{inhalt}</span>{' '}
          </React.Fragment>
        );
      })}
    </div>
  );
};

export const PlbReel = (p: PlbReelProps) => {
  const frame = useCurrentFrame();
  const {fps, szenen, akzente} = p.plan;
  const t = frame / fps;
  const css = p.css.split('__STATIC__/').join(staticFile('/'));
  let blitz = 0;

  const ebenen = szenen.map((sz, i) => {
    const nx = szenen[i + 1];
    const ueberg = nx ? nx.rein ?? 'schnitt' : 'schnitt', ein = sz.rein ?? 'schnitt';
    const fenster = ueberg === 'whip' ? 0.16 : ueberg === 'zoom' ? 0.18 : 0;
    const finFenster = ein === 'whip' ? 0.16 : ein === 'zoom' ? 0.18 : 0;
    const ende = sz.start + sz.dauer;
    if (!(t >= sz.start - finFenster && t < ende + fenster)) return null;
    const lokal = t - sz.start;

    // Kamera: Fahrt von "von" nach "nach" ([Skalierung, x, y]) plus Handkamera und Beat-Punch
    const k = sz.kamera ?? {von: [1.04, 0, 0], nach: [1.12, 0, 0]};
    const e = easeInOut(clamp(lokal, 0, sz.dauer) / sz.dauer * 0.9 + 0.05);
    let s = lerp(k.von[0], k.nach[0], e);
    const x = lerp(k.von[1], k.nach[1], e), y = lerp(k.von[2], k.nach[2], e);
    const [wx, wy, wr] = wackeln(t + i * 10, sz.wackeln ?? 6);
    for (const a of akzente) { const d = t - a; if (d >= 0 && d < 0.22) s *= 1 + 0.035 * (1 - d / 0.22) ** 2; }

    let tx = 0, op = 1, sb = 0;
    if (ein === 'whip' && lokal < 0.16) { const q = easeOut((lokal + 0.16) / 0.32); tx = (1 - q) * W * 1.1; sb = (1 - q) * 60; }
    if (ein === 'zoom' && lokal < 0.18) { const q = easeOut((lokal + 0.18) / 0.36); s *= lerp(1.5, 1, q); sb = (1 - q) * 40; op = clamp(q * 2); }
    if (ein === 'blitz' && lokal >= 0 && lokal < 0.2) blitz = Math.max(blitz, 1 - lokal / 0.2);
    if (ueberg === 'whip' && t > ende - 0.16) { const q = easeOut((t - ende + 0.16) / 0.32); tx = -q * W * 1.1; sb = q * 60; }
    if (ueberg === 'zoom' && t > ende - 0.18) { const q = easeOut((t - ende + 0.18) / 0.36); s *= lerp(1, 1.35, q); sb = q * 30; }

    const kam: React.CSSProperties = {transform: `translate(${x + wx}px, ${y + wy}px) scale(${s}) rotate(${wr}deg)`};
    const dar = sz.darstellung ?? 'vollbild';
    const ab = Math.max(0, Math.round((sz.start - finFenster) * fps));
    const bild = <Medium sz={sz} lokal={lokal} fps={fps} klasse="grade" ab={ab} />;
    const hinter = <Medium sz={sz} lokal={lokal} fps={fps} ab={ab} />;
    let inhalt: React.ReactNode;
    if (dar === 'rahmen') inhalt = <><div className="hinter">{hinter}</div><div className="kamera" style={kam}><div className="karte" style={{transform: `rotate(${sz.drehung ?? -1.2}deg)`}}>{bild}</div></div></>;
    else if (dar === 'breit') inhalt = <><div className="hinter">{hinter}</div><div className="kamera" style={kam}><div className="band">{bild}</div></div></>;
    else if (dar === 'unscharf') inhalt = <div className="kamera" style={kam}>{hinter}</div>;
    else if (dar === 'papier') inhalt = <div className="kamera" style={kam}><div className="papierbild">{bild}</div></div>;
    else if (dar === 'ende') inhalt = <div className="ende-inhalt"><div className="logo" dangerouslySetInnerHTML={{__html: p.logo}} /></div>;
    else inhalt = <><div className="kamera" style={kam}>{bild}</div><div className="dimmer" style={{opacity: sz.dimmen ?? 0.18}} /></>;

    const filterId = `mb${i}`;
    return (
      <div key={i} className={`szene ${dar}`} style={{zIndex: 10 + i, transform: `translateX(${tx}px)`, opacity: op, filter: sb > 0.5 ? `url(#${filterId})` : 'none'}}>
        <svg width="0" height="0" style={{position: 'absolute'}}><filter id={filterId} x="-20%" y="0" width="140%" height="100%"><feGaussianBlur stdDeviation={`${sb.toFixed(1)} 0`} /></filter></svg>
        {inhalt}
        {(sz.texte ?? []).map((tt, j) => <TextEl key={j} t={tt} lokal={lokal} dauer={sz.dauer} />)}
      </div>
    );
  });

  return (
    <AbsoluteFill style={{background: '#0d1514'}}>
      <style>{css}</style>
      <div id="reel">{ebenen}</div>
      {p.plan.look === 'creator' ? null : <>
      <div id="blitz" style={{opacity: blitz * 0.85}} />
      <div id="vignette" />
      {/* Filmkorn: pro Frame neues Rauschen (Seed = Frame) */}
      <svg style={{position: 'absolute', inset: 0, zIndex: 902, opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none'}} width="1080" height="1920">
        <filter id="korn"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={2} seed={frame % 97} stitchTiles="stitch" /><feColorMatrix type="saturate" values="0" /></filter>
        <rect width="100%" height="100%" filter="url(#korn)" />
      </svg></>}
    </AbsoluteFill>
  );
};

export const plbMetadata = ({props}: {props: PlbReelProps}) => ({
  durationInFrames: Math.round(props.plan.dauer * props.plan.fps), fps: props.plan.fps, width: 1080, height: 1920,
});
