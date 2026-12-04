import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';

// Teal/orange split-tone, vignette and animated film grain, drawn once over the whole edit.
export const Overlays = () => {
  const frame = useCurrentFrame();
  const seed = frame % 7;
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(20,70,85,0.28) 0%, rgba(0,0,0,0) 45%, rgba(255,140,60,0.20) 100%)', mixBlendMode: 'soft-light'}} />
      <AbsoluteFill style={{background: 'radial-gradient(120% 85% at 50% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,0.55) 100%)'}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(0,0,0,0.0) 55%, rgba(0,0,0,0.5) 100%)'}} />
      <AbsoluteFill style={{opacity: 0.16, mixBlendMode: 'overlay'}}>
        <svg width="100%" height="100%">
          <filter id="g" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed={seed} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#g)" />
        </svg>
      </AbsoluteFill>
    </>
  );
};

export const Flash = ({at}: {at: number}) => {
  const frame = useCurrentFrame();
  const o = interpolate(frame, [at, at + 1, at + 6], [0, 0.35, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: '#fff4e0', opacity: o, mixBlendMode: 'screen'}} />;
};
