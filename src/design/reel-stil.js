// CSS für Reels (1080x1920). Safe Zones aus marke.js: Text bleibt zwischen y 230 und 1490 und links von x 920.
const { BASIS_CSS, REEL_SICHER: S } = require('./marke');

const REEL_CSS = `${BASIS_CSS}
html,body{width:1080px;height:1920px;overflow:hidden;background:#0d1514}
#reel{position:absolute;inset:0;overflow:hidden}
.szene{position:absolute;inset:0;overflow:hidden;background:#0d1514;will-change:transform}
.kamera{position:absolute;inset:0;transform-origin:50% 50%}
.vollbild .kamera img{width:100%;height:100%;object-fit:cover}
.dimmer{position:absolute;inset:0;background:linear-gradient(180deg,rgba(13,21,20,.35) 0%,rgba(13,21,20,0) 28%,rgba(13,21,20,0) 55%,rgba(13,21,20,.55) 100%)}
.rahmen .hinter{position:absolute;inset:-80px}
.rahmen .hinter img{width:100%;height:100%;object-fit:cover;filter:blur(46px) brightness(.5) saturate(.8)}
.rahmen .karte{position:absolute;left:110px;top:310px;width:860px;height:960px;background:var(--papier);padding:18px 18px 18px;box-shadow:0 40px 90px rgba(0,0,0,.45);transform:rotate(-1.2deg)}
.rahmen .karte img{width:100%;height:100%;object-fit:cover;display:block}
.breit .hinter{position:absolute;inset:-80px}
.breit .hinter img{width:100%;height:100%;object-fit:cover;filter:blur(50px) brightness(.38) saturate(.8)}
.breit .kamera{transform-origin:50% 62%}
.breit .band{position:absolute;left:0;right:0;top:700px;height:760px;overflow:hidden;box-shadow:0 30px 80px rgba(0,0,0,.35)}
.breit .band img{width:100%;height:100%;object-fit:cover}
.breit .txt{text-shadow:0 2px 18px rgba(0,0,0,.35)}
.unscharf .kamera{inset:-60px}
.unscharf .kamera img{width:100%;height:100%;object-fit:cover;filter:blur(30px) brightness(.4) saturate(.85)}
.papier{background:var(--papier)}
.papier .papierbild{position:absolute;left:72px;right:72px;top:${S.oben}px;height:1000px;overflow:hidden;border-radius:6px}
.papier .papierbild img{width:100%;height:100%;object-fit:cover}
.ende{background:var(--tinte)}
.ende .txt{left:170px;right:170px} /* symmetrisch, frei von der IG-Buttonleiste rechts */
.ende .logo{position:absolute;left:0;right:0;top:${S.oben + 60}px;display:flex;justify-content:center}
.ende .logo svg{height:120px;width:auto}
.txt{position:absolute;left:${S.links}px;right:${S.rechts}px;color:#fff}
.vollbild .txt,.rahmen .txt{text-shadow:0 2px 18px rgba(0,0,0,.35);z-index:2}
/* weicher Schatten-Hof hinter Text auf Fotos: Lesbarkeit ohne Kasten oder harten Verlauf */
.vollbild .txt:not(.zeit):not(.label)::before,.rahmen .txt:not(.zeit):not(.label)::before{content:"";position:absolute;inset:-90px -90px;z-index:-1;background:radial-gradient(ellipse at 40% 50%,rgba(13,21,20,.72) 0%,rgba(13,21,20,.45) 48%,rgba(13,21,20,0) 75%)}
.pos-oben{top:${S.oben + 40}px}
.pos-mitte{top:760px}
.pos-unten{bottom:${S.unten + 30}px}
.papier .pos-unten{bottom:${S.unten + 10}px}
.papier .txt{color:var(--tinte)}
.w{display:inline-block;will-change:transform}
.hook,.gross,.richtig,.abschluss{font-family:'Instrument Serif',serif;letter-spacing:-.01em}
.hook{font-size:112px;line-height:.98}
.gross{font-size:92px;line-height:1}
.richtig{font-size:100px;line-height:1}
.abschluss{font-size:84px;line-height:1.02;text-align:center;color:var(--papier)}
.hook em,.gross em,.richtig em,.abschluss em{font-style:italic}
.ende .abschluss em,.richtig em{color:var(--sonne)}
.zeile{font-size:52px;font-weight:600;line-height:1.18;letter-spacing:-.01em}
.zeit .pille{display:inline-block;background:rgba(243,237,227,.94);color:var(--tinte);font-weight:600;font-size:32px;letter-spacing:.04em;padding:12px 26px;border-radius:999px;text-shadow:none}
.label{font-size:26px}
.ende .label{text-align:center;color:var(--sand)}
.falsch .satz{font-size:60px;font-weight:500;line-height:1.2;background:linear-gradient(var(--sonne),var(--sonne)) no-repeat 0 58%/var(--s,0%) 7px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.falsch.lang .satz{font-size:50px}
.notiz{font-size:70px;color:var(--sonne);text-shadow:none}
.notiz span{display:inline-block;transform:rotate(-3deg)}
#blitz{position:absolute;inset:0;background:#fff7ea;opacity:0;z-index:900;pointer-events:none}
#vignette{position:absolute;inset:0;z-index:901;pointer-events:none;background:radial-gradient(ellipse at 50% 45%,rgba(0,0,0,0) 55%,rgba(0,0,0,.28) 100%)}
#korn{position:absolute;inset:0;width:1080px;height:1920px;z-index:902;opacity:.06;mix-blend-mode:overlay;pointer-events:none;image-rendering:pixelated}
`;

// Creator-Look: wie ein Handy-Video aus der IG/TikTok-App. Kein Grading-Verlauf, kein Korn, keine Vignette,
// kein Serif-Motion-Design. Text als weiße App-Kästen (kasten) oder Kontur-Untertitel (untertitel).
const CREATOR_CSS = `
#vignette,#blitz,#korn,.dimmer{display:none}
.txt::before{display:none!important}
.kasten,.untertitel{left:110px;right:170px;text-align:center;font-family:'Inter Tight',sans-serif;text-shadow:none;transform-origin:50% 50%}
.kasten{font-weight:600;font-size:58px;line-height:1.36;letter-spacing:-.005em}
.kasten .box{background:#fff;color:#0b0b0b;padding:4px 18px 6px;border-radius:12px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.untertitel{font-weight:800;font-size:68px;line-height:1.12;letter-spacing:-.01em;color:#fff}
.untertitel .box{-webkit-text-stroke:11px #000;paint-order:stroke fill}
`;

module.exports = { REEL_CSS, CREATOR_CSS };
