export type Lang = 'de' | 'en';

export type Shot = {
  id: string;
  kind: 'video' | 'image';
  /** path inside public/, e.g. footage/cia-campus.mp4 – must exist in footage/manifest.json */
  src: string;
  /** frames this shot occupies on the timeline (use multiples of one beat) */
  durationFrames: number;
  /** video only: start offset inside the source clip, seconds */
  trimStartSec?: number;
  /** video only: playback speed (0.5 = slow motion) */
  speed?: number;
  /** crop focus, 0–1 for x / y (0.5 = centre) */
  focus?: [number, number];
  /** [start, end] zoom over the shot, e.g. [1, 1.15] = slow push-in */
  zoom?: [number, number];
  /** how the shot arrives: hard cut, cut with a scale punch, or a fast whip-pan */
  enter?: 'cut' | 'punch' | 'whip';
  whipDir?: 1 | -1;
};

export type TextEvent = {
  /** '\n' separates lines */
  text: string;
  fromFrame: number;
  durationFrames: number;
  style: 'hook' | 'chip';
  /** small running number shown on chips, e.g. "01" */
  index?: string;
};

export type EndCard = {
  durationFrames: number;
  headline: string;
  sub: string;
  cta: string;
  url: string;
  /** full shot spec used as the backdrop (its durationFrames is overridden) */
  backdrop: Shot;
};

export type ReelProps = {
  id: string;
  lang: Lang;
  bpm: number;
  /** frame where the beat drops / montage starts (audio sync) */
  dropFrame: number;
  shots: Shot[];
  texts: TextEvent[];
  endCard: EndCard;
  /** rendered by scripts/synth_audio.py → public/audio/<id>.wav */
  audio: string | null;
};

export const totalFrames = (p: ReelProps) =>
  p.shots.reduce((a, s) => a + s.durationFrames, 0) + p.endCard.durationFrames;
