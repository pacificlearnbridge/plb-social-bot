import {Audio} from '@remotion/media';
import {AbsoluteFill, Sequence, interpolate, staticFile, useVideoConfig} from 'remotion';
import {EndCard} from './EndCard';
import {loadReelFonts} from './fonts';
import {KineticText} from './KineticText';
import {Flash, Overlays} from './Overlays';
import {ShotView, WHIP_FRAMES} from './ShotView';
import type {ReelProps} from './types';
import {totalFrames} from './types';

loadReelFonts();

/**
 * Vertical (1080×1920) cinematic reel. Everything – footage, cuts, copy, end card, audio –
 * comes from the `ReelProps` brief, so agents only ever write JSON.
 */
export const ReelCinematic = (p: ReelProps) => {
  const {fps} = useVideoConfig();
  let cursor = 0;
  const placed = p.shots.map((shot, i) => {
    const from = cursor;
    cursor += shot.durationFrames;
    const next = p.shots[i + 1];
    // the outgoing shot stays on screen for the whip frames of the next one
    const tail = next?.enter === 'whip' ? WHIP_FRAMES : 0;
    return {shot, from, tail};
  });
  const endFrom = cursor;

  return (
    <AbsoluteFill style={{background: '#0b1213'}}>
      {placed.map(({shot, from, tail}) => (
        <Sequence key={shot.id} name={`Shot ${shot.id}`} from={from} durationInFrames={shot.durationFrames + tail} layout="none">
          <ShotView shot={shot} tail={tail} />
        </Sequence>
      ))}
      <Sequence name="End backdrop" from={endFrom} durationInFrames={p.endCard.durationFrames} layout="none">
        <ShotView shot={{...p.endCard.backdrop, durationFrames: p.endCard.durationFrames, enter: 'cut'}} tail={0} />
      </Sequence>
      <Overlays />
      {placed.filter((x) => x.shot.enter && x.shot.enter !== 'cut').map(({shot, from}) => (
        <Sequence key={`f-${shot.id}`} from={from} durationInFrames={10} layout="none">
          <Flash at={0} />
        </Sequence>
      ))}
      {p.texts.map((t, i) => (
        <Sequence key={i} name={`Text ${i + 1}`} from={t.fromFrame} durationInFrames={t.durationFrames} layout="none">
          <KineticText event={t} />
        </Sequence>
      ))}
      <Sequence name="End card" from={endFrom} durationInFrames={p.endCard.durationFrames} layout="none">
        <EndCard card={p.endCard} />
      </Sequence>
      {p.audio ? <Audio src={staticFile(p.audio)} /> : null}
    </AbsoluteFill>
  );
};

export const reelMetadata = ({props}: {props: ReelProps}) => ({durationInFrames: totalFrames(props), fps: 30, width: 1080, height: 1920});
