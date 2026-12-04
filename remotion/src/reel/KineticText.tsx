import {Easing, interpolate, useCurrentFrame} from 'remotion';
import {BODY, DISPLAY} from './fonts';
import type {TextEvent} from './types';

const ease = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

// Words rise out of a mask, staggered. Exit is a fast lift-and-fade.
const Line = ({text, delay, size}: {text: string; delay: number; size: number}) => {
  const frame = useCurrentFrame();
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', gap: `0 ${size * 0.26}px`}}>
      {text.split(' ').map((w, i) => {
        const p = interpolate(frame, [delay + i * 3, delay + i * 3 + 14], [0, 1], {...clamp, easing: ease});
        return (
          <span key={i} style={{overflow: 'hidden', display: 'inline-block', paddingBottom: size * 0.12, marginBottom: -size * 0.12}}>
            <span style={{display: 'inline-block', translate: `0 ${(1 - p) * 112}%`, rotate: `${(1 - p) * 4}deg`}}>{w}</span>
          </span>
        );
      })}
    </div>
  );
};

export const KineticText = ({event}: {event: TextEvent}) => {
  const frame = useCurrentFrame();
  const out = interpolate(frame, [event.durationFrames - 7, event.durationFrames], [0, 1], {...clamp, easing: Easing.in(Easing.cubic)});
  const lines = event.text.split('\n');

  if (event.style === 'hook') {
    const size = 120;
    return (
      <div
        style={{
          position: 'absolute', left: 84, right: 84, bottom: 400, fontFamily: DISPLAY, fontWeight: 800, fontSize: size,
          lineHeight: 0.96, letterSpacing: '-0.035em', color: '#fff', textShadow: '0 4px 40px rgba(0,0,0,0.35)',
          opacity: 1 - out, translate: `0 ${-out * 40}px`,
        }}
      >
        {lines.map((l, i) => (
          <Line key={i} text={l} delay={i * 9} size={size} />
        ))}
      </div>
    );
  }

  // chip: number + growing rule + label
  const rule = interpolate(frame, [0, 16], [0, 1], {...clamp, easing: ease});
  return (
    <div style={{position: 'absolute', left: 84, right: 84, bottom: 400, opacity: 1 - out, color: '#fff', fontFamily: DISPLAY}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 22, fontFamily: BODY, fontWeight: 600, fontSize: 34, letterSpacing: '0.18em', color: '#f3e3cf', marginBottom: 18}}>
        <span>{event.index}</span>
        <span style={{height: 3, width: 150 * rule, background: '#f3e3cf', display: 'inline-block'}} />
      </div>
      <div style={{fontWeight: 800, fontSize: 98, lineHeight: 1, letterSpacing: '-0.03em', textShadow: '0 4px 40px rgba(0,0,0,0.4)'}}>
        {lines.map((l, i) => (
          <Line key={i} text={l} delay={i * 4} size={98} />
        ))}
      </div>
    </div>
  );
};
