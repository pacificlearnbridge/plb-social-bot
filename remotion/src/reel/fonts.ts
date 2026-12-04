import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const DISPLAY = 'Bricolage';
export const BODY = 'InterVar';

let loaded = false;
export const loadReelFonts = () => {
  if (loaded) return;
  loaded = true;
  loadFont({family: DISPLAY, url: staticFile('fonts/Bricolage.woff2'), weight: '200 800'});
  loadFont({family: BODY, url: staticFile('fonts/Inter.woff2'), weight: '100 900'});
};
