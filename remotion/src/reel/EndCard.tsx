import {AbsoluteFill, Easing, interpolate, useCurrentFrame} from 'remotion';
import {Logo} from '../Logo';
import {BODY, DISPLAY} from './fonts';
import type {EndCard as EndCardT} from './types';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.bezier(0.16, 1, 0.3, 1);

const Rise = ({at, children, style}: {at: number; children: React.ReactNode; style?: React.CSSProperties}) => {
  const frame = useCurrentFrame();
  const p = interpolate(frame, [at, at + 22], [0, 1], {...clamp, easing: ease});
  return <div style={{opacity: p, translate: `0 ${(1 - p) * 50}px`, ...style}}>{children}</div>;
};

export const EndCard = ({card}: {card: EndCardT}) => {
  const frame = useCurrentFrame();
  const dim = interpolate(frame, [0, 14], [0, 0.72], {...clamp, easing: ease});
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{background: `rgba(14,26,28,${dim})`}} />
      <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: '0 84px 120px'}}>
        <Rise at={6}><Logo size={0.95} /></Rise>
        <Rise at={16} style={{fontFamily: DISPLAY, fontWeight: 800, fontSize: 120, lineHeight: 0.98, letterSpacing: '-0.035em', color: '#fff', marginTop: 50, whiteSpace: 'pre-line'}}>
          {card.headline}
        </Rise>
        <Rise at={26} style={{fontFamily: BODY, fontWeight: 500, fontSize: 46, color: '#f3e3cf', marginTop: 30, letterSpacing: '0.01em'}}>{card.sub}</Rise>
        <Rise at={40} style={{marginTop: 70, fontFamily: DISPLAY, fontWeight: 700, fontSize: 54, color: '#14201f', background: '#f3e3cf', padding: '26px 58px', borderRadius: 999}}>
          {card.cta}
        </Rise>
        <Rise at={50} style={{fontFamily: BODY, fontWeight: 500, fontSize: 36, letterSpacing: '0.08em', color: '#c9d6d6', marginTop: 34}}>{card.url}</Rise>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
