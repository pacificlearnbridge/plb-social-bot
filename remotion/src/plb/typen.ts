// Datenvertrag zwischen Bot (src/video/reel.js) und Remotion-Komposition.
export type Text = {
  art: 'hook' | 'gross' | 'zeile' | 'label' | 'zeit' | 'falsch' | 'richtig' | 'notiz' | 'abschluss' | 'kasten' | 'untertitel';
  text: string; ab?: number; bis?: number; y?: number; pos?: string; ausrichtung?: 'mitte'; strich?: number; takt?: number;
};
export type Szene = {
  start: number; dauer: number;
  darstellung?: 'vollbild' | 'breit' | 'rahmen' | 'unscharf' | 'papier' | 'ende';
  rein?: 'schnitt' | 'whip' | 'zoom' | 'blitz';
  medium?: {typ: 'video' | 'foto'; src?: string; von?: number; tempo?: number; fokus?: [number, number]};
  kamera?: {von: [number, number, number]; nach: [number, number, number]};
  wackeln?: number; dimmen?: number; drehung?: number; texte?: Text[];
};
export type PlbReelProps = {plan: {fps: number; dauer: number; szenen: Szene[]; akzente: number[]; look?: 'marke' | 'creator'}; css: string; logo: string};
