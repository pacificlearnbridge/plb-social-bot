import {Composition} from 'remotion';
import {ReelCinematic, reelMetadata} from './reel/ReelCinematic';
import type {ReelProps} from './reel/types';
import de from '../briefs/cia-pool-hook.de.json';
import {PlbReel, plbMetadata} from './plb/PlbReel';
import type {PlbReelProps} from './plb/typen';

export const RemotionRoot = () => (
  <>
    {/* Instagram Reel template: 1080×1920, 30 fps. Duration comes from the brief (calculateMetadata). */}
    <Composition
      id="ReelCinematic"
      component={ReelCinematic}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={450}
      defaultProps={de as unknown as ReelProps}
      calculateMetadata={reelMetadata}
    />
    {/* Reel-Engine des Bots: Plan kommt aus src/video/reel.js (inputProps) */}
    <Composition
      id="PlbReel"
      component={PlbReel}
      width={1080}
      height={1920}
      fps={30}
      durationInFrames={30}
      defaultProps={{plan: {fps: 30, dauer: 1, szenen: [], akzente: []}, css: '', logo: ''} as PlbReelProps}
      calculateMetadata={plbMetadata}
    />
  </>
);
