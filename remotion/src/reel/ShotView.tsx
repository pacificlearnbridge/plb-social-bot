import {Video} from '@remotion/media';
import {Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import type {Shot} from './types';

export const WHIP_FRAMES = 6;
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// One cinematic grade for every shot: lifted-teal shadows, warm highlights, contrast, a touch of desaturation.
const GRADE = 'contrast(1.14) saturate(1.08) brightness(0.96) sepia(0.12) hue-rotate(-4deg)';

export const ShotView = ({shot, tail}: {shot: Shot; tail: number}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const [fx, fy] = shot.focus ?? [0.5, 0.5];
  const [z0, z1] = shot.zoom ?? [1, 1.1];
  const dur = shot.durationFrames;

  const zoom = interpolate(frame, [0, dur], [z0, z1], {...clamp, easing: Easing.bezier(0.3, 0, 0.2, 1)});
  const punch = shot.enter === 'punch' ? interpolate(frame, [0, 9], [0.1, 0], {...clamp, easing: Easing.out(Easing.cubic)}) : 0;

  // whip-pan: arrive from the side with motion blur / leave the other way
  const dir = shot.whipDir ?? 1;
  const inP = shot.enter === 'whip' ? interpolate(frame, [0, WHIP_FRAMES], [1, 0], {...clamp, easing: Easing.out(Easing.quad)}) : 0;
  const outP = tail > 0 ? interpolate(frame, [dur, dur + tail], [0, 1], {...clamp, easing: Easing.in(Easing.quad)}) : 0;
  const tx = inP * dir * 760 - outP * dir * 260;
  const blur = inP * 26 + outP * 14;

  const common = {
    width: '100%',
    height: '100%',
    objectFit: 'cover' as const,
    objectPosition: `${fx * 100}% ${fy * 100}%`,
  };

  return (
    <div
      style={{
        position: 'absolute', inset: 0, overflow: 'hidden', translate: `${tx}px 0`,
        filter: `${GRADE}${blur > 0.5 ? ` blur(${blur}px)` : ''}`,
      }}
    >
      <div style={{position: 'absolute', inset: 0, scale: String(zoom + punch), transformOrigin: `${fx * 100}% ${fy * 100}%`}}>
        {shot.kind === 'video' ? (
          <Video
            src={staticFile(shot.src)}
            muted
            objectFit="cover"
            trimBefore={Math.round((shot.trimStartSec ?? 0) * fps)}
            playbackRate={shot.speed ?? 1}
            style={common}
          />
        ) : (
          <Img src={staticFile(shot.src)} style={common} />
        )}
      </div>
    </div>
  );
};
