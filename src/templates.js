// Pacific Learn Bridge – Marken-Vorlagen für Instagram/Facebook (1080x1350, 4:5)
// Jede Vorlage ist eine Funktion (daten, bildUrl, logoSvg) -> HTML.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));


// Linien-Icons im Stil des Feeds (dünne Striche)
const ic = d => `<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICONS = {
  hut: ic('<path d="M2 9l10-5 10 5-10 5z"/><path d="M6 11v5c3 2 9 2 12 0v-5"/>'),
  haus: ic('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  menschen: ic('<circle cx="9" cy="8" r="3"/><circle cx="17" cy="9" r="2.4"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="M15 14.5c3 0 6 2 6 5"/>'),
  palme: ic('<path d="M12 21c0-5 1-9 0-12"/><path d="M12 9C9 6 5 6 3 8c3-.5 6 .5 9 1z"/><path d="M12 9c3-3 7-3 9-1-3-.5-6 .5-9 1z"/><path d="M12 9c-1-3 0-6 3-7-1 2-2 4-3 7z"/><path d="M8 21h8"/>'),
  welt: ic('<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c3 3 3 15 0 18c-3-3-3-15 0-18z"/>'),
  herz: ic('<path d="M12 20s-7-4.5-7-10a4 4 0 017-2.5A4 4 0 0119 10c0 5.5-7 10-7 10z"/>'),
  buch: ic('<path d="M4 5c3-1 6-1 8 1v14c-2-2-5-2-8-1z"/><path d="M20 5c-3-1-6-1-8 1v14c2-2 5-2 8-1z"/>'),
  flugzeug: ic('<path d="M2 13l8-1 5-8h2l-2 8 5 .5 1.5-2h1.5l-1 3.5 1 3.5h-1.5L20 15.5l-5 .5 2 8h-2l-5-8-8-1z" transform="scale(.9) translate(1 -1)"/>'),
  sonne: ic('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>'),
  stern: ic('<path d="M12 3l2.6 5.6 6 .7-4.5 4 1.3 6-5.4-3.1-5.4 3.1 1.3-6-4.5-4 6-.7z"/>'),
};
const PINSEL = `<svg class="pinsel" viewBox="0 0 400 30" preserveAspectRatio="none"><path d="M6 20 C 90 10, 220 8, 394 14" stroke="#f2c94c" stroke-width="7" fill="none" stroke-linecap="round" opacity=".95"/><path d="M30 24 C 140 17, 260 16, 360 19" stroke="#f2c94c" stroke-width="3" fill="none" stroke-linecap="round" opacity=".7"/></svg>`;
const FUNKEN = `<svg class="funken" viewBox="0 0 60 60"><path d="M10 40 L18 30 M24 22 L28 8 M36 26 L50 14" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/></svg>`;

const BASE = `
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;600;800&family=Caveat:wght@600&family=Fraunces:ital,opsz,wght@0,9..144,500;1,9..144,400;1,9..144,500&family=Playfair+Display:ital,wght@0,500;0,600;1,500&family=Allura&family=Sacramento&display=block" rel="stylesheet">
<style>
:root{--teal:#0d9488;--deep:#0b4f4a;--sand:#c1b5a4;--sandlight:#f4efe7;--blue:#93a7a8;--ink:#10201f}
*{box-sizing:border-box;margin:0;padding:0}
html,body{width:1080px;height:1350px;overflow:hidden}
body{font-family:'Plus Jakarta Sans',sans-serif;color:var(--ink);position:relative;-webkit-font-smoothing:antialiased}
.photo{position:absolute;background-size:cover;background-position:center}
.brand{display:flex;align-items:center;gap:16px;font-weight:600;font-size:26px;letter-spacing:.01em}
.brand svg{height:44px;width:auto}
.photo~.top .brand,.photo~.shade~.top .brand{text-shadow:0 2px 12px rgba(0,0,0,.45);filter:drop-shadow(0 2px 6px rgba(0,0,0,.35))}
.hand{font-family:'Caveat',cursive;font-weight:600}
.serif{font-family:'Fraunces',serif;font-optical-sizing:auto}
.pf{font-family:'Playfair Display',serif}
.script{font-family:'Allura',cursive;font-weight:400}
.warm{filter:sepia(.22) saturate(1.18) contrast(.96) brightness(1.04)}
.pill{display:inline-block;padding:12px 26px;border-radius:999px;font-weight:600;font-size:26px}
</style>`;

const templates = {
  // 1) Destination: Vollbild-Foto, Verlauf unten, große Headline
  destination: (d, img, logo) => `${BASE}<style>
    .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.35) 0%,rgba(0,0,0,0) 22%,rgba(0,0,0,0) 45%,rgba(6,40,38,.88) 100%)}
    .top{position:absolute;top:56px;left:64px;right:64px;display:flex;justify-content:space-between;align-items:center;color:#fff}
    .loc{background:rgba(255,255,255,.18);backdrop-filter:blur(8px);border:1px solid rgba(255,255,255,.45);color:#fff}
    .bottom{position:absolute;left:64px;right:64px;bottom:72px;color:#fff}
    .kicker{font-size:64px;color:#9ee8de;margin-bottom:6px}
    h1{font-weight:800;font-size:96px;line-height:1.0;letter-spacing:-.02em;text-wrap:balance}
    p{font-size:32px;font-weight:400;line-height:1.4;margin-top:26px;max-width:880px;opacity:.95}
  </style>
  <div class="photo" style="inset:0;background-image:url('${img}')"></div><div class="shade"></div>
  <div class="top"><div class="brand">${logo}<span>Pacific Learn Bridge</span></div><span class="pill loc">📍 ${esc(d.ort)}</span></div>
  <div class="bottom"><div class="hand kicker">${esc(d.kicker)}</div><h1>${esc(d.titel)}</h1><p>${esc(d.text)}</p></div>`,

  // 2) Englisch-Tipp: Foto oben, türkises Feld unten mit falsch/richtig
  tipp: (d, img, logo) => `${BASE}<style>
    .panel{position:absolute;left:0;right:0;bottom:0;height:760px;background:var(--teal);color:#fff;padding:70px 72px 0}
    .panel::before{content:"";position:absolute;left:0;right:0;top:-1px;height:120px;transform:translateY(-100%);background:linear-gradient(0deg,var(--teal),rgba(13,148,136,0))}
    .label{background:#fff;color:var(--teal);font-weight:800}
    h1{font-weight:800;font-size:64px;line-height:1.08;margin:34px 0 40px;text-wrap:balance}
    .row{display:flex;align-items:center;gap:26px;font-size:46px;margin:18px 0;padding:22px 30px;border-radius:22px}
    .bad{background:rgba(0,0,0,.16);text-decoration:line-through;text-decoration-thickness:3px;opacity:.85}
    .good{background:#fff;color:var(--deep);font-weight:600}
    .mark{font-size:40px;width:48px;text-align:center;text-decoration:none;display:inline-block}
    .foot{position:absolute;left:72px;right:72px;bottom:56px;display:flex;justify-content:space-between;align-items:center;font-size:26px}
    .foot .brand svg{height:38px}
    .foot .brand{font-size:24px}
  </style>
  <div class="photo" style="left:0;right:0;top:0;height:680px;background-image:url('${img}')"></div>
  <div class="panel"><span class="pill label">${esc(d.label)}</span><h1>${esc(d.titel)}</h1>
    <div class="row bad"><span class="mark">✕</span><span>${esc(d.falsch)}</span></div>
    <div class="row good"><span class="mark">✓</span><span>${esc(d.richtig)}</span></div>
  </div>
  <div class="foot" style="color:#fff"><div class="brand">${logo}<span>Pacific Learn Bridge</span></div><span>${esc(d.hinweis)}</span></div>`,

  // 3) Wusstest du? – Sand-Hintergrund, Foto im Bogen, Fakt groß
  fakt: (d, img, logo) => `${BASE}<style>
    body{background:var(--sandlight)}
    .arch{position:absolute;right:64px;top:64px;width:520px;height:700px;border-radius:260px 260px 28px 28px;overflow:hidden;box-shadow:0 30px 60px rgba(16,32,31,.18)}
    .arch div{position:absolute;inset:0;background-size:cover;background-position:center}
    .left{position:absolute;left:72px;top:96px;width:400px}
    .q{font-size:88px;color:var(--teal);line-height:.95}
    .num{position:absolute;left:72px;right:72px;top:820px}
    h1{font-weight:800;font-size:72px;line-height:1.05;letter-spacing:-.015em;color:var(--deep);text-wrap:balance}
    p{font-size:32px;line-height:1.45;margin-top:26px;color:#3b4a48;max-width:900px}
    .foot{position:absolute;left:72px;right:72px;bottom:56px;display:flex;justify-content:space-between;align-items:center;color:var(--deep)}
    .cta{background:var(--teal);color:#fff}
  </style>
  <div class="arch"><div style="background-image:url('${img}')"></div></div>
  <div class="left"><div class="hand q">${esc(d.kicker)}</div></div>
  <div class="num"><h1>${esc(d.titel)}</h1><p>${esc(d.text)}</p></div>
  <div class="foot"><div class="brand">${logo}<span>Pacific Learn Bridge</span></div><span class="pill cta">${esc(d.cta)}</span></div>`,

  // 4) Angebot / Aufruf: Hochformat-Foto, Karte mit Leistungen
  angebot: (d, img, logo) => `${BASE}<style>
    .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,40,38,.55),rgba(6,40,38,0) 30%)}
    .top{position:absolute;top:56px;left:64px;color:#fff}
    .card{position:absolute;left:48px;right:48px;bottom:48px;background:#fff;border-radius:32px;padding:40px 52px 36px;box-shadow:0 30px 80px rgba(0,0,0,.25)}
    .kicker{font-size:46px;color:var(--teal)}
    h1{font-weight:800;font-size:56px;line-height:1.04;letter-spacing:-.015em;color:var(--deep);margin:2px 0 22px;text-wrap:balance}
    ul{list-style:none;display:grid;grid-template-columns:1fr 1fr;gap:10px 30px;font-size:27px;color:#2e3c3b}
    li::before{content:"✓";color:var(--teal);font-weight:800;margin-right:12px}
    .row{display:flex;justify-content:space-between;align-items:center;margin-top:26px;border-top:2px solid #eee8de;padding-top:24px}
    .cta{background:var(--teal);color:#fff;font-size:30px;padding:16px 34px}
    .url{font-size:26px;color:#6b7776}
  </style>
  <div class="photo" style="inset:0;background-image:url('${img}');background-position:center 20%"></div><div class="shade"></div>
  <div class="top"><div class="brand">${logo}<span>Pacific Learn Bridge</span></div></div>
  <div class="card"><div class="hand kicker">${esc(d.kicker)}</div><h1>${esc(d.titel)}</h1>
    <ul>${(d.punkte || []).map(p => `<li>${esc(p)}</li>`).join('')}</ul>
    <div class="row"><span class="url">pacificlearnbridge.com</span><span class="pill cta">${esc(d.cta)}</span></div></div>`,

  // 5) Campusleben / Familien: zwei Fotos, Band in Sand
  campus: (d, img, logo, img2) => `${BASE}<style>
    body{background:#fff}
    .a{left:0;top:0;width:1080px;height:700px}
    .b{right:64px;top:560px;width:420px;height:420px;border-radius:50%;border:14px solid #fff;box-shadow:0 20px 50px rgba(0,0,0,.18)}
    .txt{position:absolute;left:72px;top:760px;width:520px}
    .kicker{font-size:56px;color:var(--teal)}
    h1{font-weight:800;font-size:66px;line-height:1.04;color:var(--deep);letter-spacing:-.015em;text-wrap:balance}
    p{font-size:30px;line-height:1.45;color:#3b4a48;margin-top:22px}
    .band{position:absolute;left:0;right:0;bottom:0;height:150px;background:var(--sand);display:flex;align-items:center;justify-content:space-between;padding:0 72px;color:var(--ink)}
    .tags{display:flex;gap:14px}.tags span{background:rgba(255,255,255,.55);font-size:24px;padding:10px 20px}
  </style>
  <div class="photo a" style="background-image:url('${img}')"></div>
  <div class="photo b" style="background-image:url('${img2 || img}')"></div>
  <div class="txt"><div class="hand kicker">${esc(d.kicker)}</div><h1>${esc(d.titel)}</h1><p>${esc(d.text)}</p></div>
  <div class="band"><div class="brand">${logo}<span>Pacific Learn Bridge</span></div><div class="tags">${(d.tags || []).map(t => `<span class="pill">${esc(t)}</span>`).join('')}</div></div>`,
  // 6) Karussell: Titelfolie mit Hook
  karussell_titel: (d, img, logo) => `${BASE}<style>
    .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(6,40,38,.15),rgba(6,40,38,.85) 70%)}
    .top{position:absolute;top:56px;left:64px;right:64px;display:flex;justify-content:space-between;color:#fff}
    .count{background:#fff;color:var(--teal)}
    .bottom{position:absolute;left:64px;right:64px;bottom:90px;color:#fff}
    .kicker{font-size:60px;color:#9ee8de}
    h1{font-weight:800;font-size:104px;line-height:.98;letter-spacing:-.025em;text-wrap:balance}
    .swipe{margin-top:40px;font-size:32px;font-weight:600;display:flex;align-items:center;gap:14px}
  </style>
  <div class="photo" style="inset:0;background-image:url('${img}')"></div><div class="shade"></div>
  <div class="top"><div class="brand">${logo}<span>Pacific Learn Bridge</span></div><span class="pill count">${esc(d.anzahl)}</span></div>
  <div class="bottom"><div class="hand kicker">${esc(d.kicker)}</div><h1>${esc(d.titel)}</h1><div class="swipe">Wischen →</div></div>`,

  // 7) Karussell: Inhaltsfolie (Nummer, Aussage, Foto)
  karussell_punkt: (d, img, logo) => `${BASE}<style>
    body{background:var(--sandlight)}
    .n{position:absolute;left:72px;top:64px;font-weight:800;font-size:200px;line-height:1;color:var(--teal)}
    .img{left:72px;right:72px;top:330px;height:560px;border-radius:32px}
    .txt{position:absolute;left:72px;right:72px;top:940px}
    h1{font-weight:800;font-size:64px;line-height:1.05;color:var(--deep);letter-spacing:-.015em;text-wrap:balance}
    p{font-size:32px;line-height:1.45;color:#3b4a48;margin-top:20px}
    .page{position:absolute;right:72px;top:96px;font-size:28px;color:#6b7776}
    .foot{position:absolute;left:72px;bottom:48px;color:var(--deep)}.foot .brand svg{height:34px}.foot .brand{font-size:22px}
  </style>
  <div class="n">${esc(d.nummer)}</div><div class="page">${esc(d.seite)}</div>
  <div class="photo img" style="background-image:url('${img}')"></div>
  <div class="txt"><h1>${esc(d.titel)}</h1><p>${esc(d.text)}</p></div>
  <div class="foot"><div class="brand">${logo}<span>Pacific Learn Bridge</span></div></div>`,

  // 8) Karussell: Schlussfolie mit Aufruf
  karussell_cta: (d, img, logo) => `${BASE}<style>
    body{background:var(--teal);color:#fff}
    .c{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:0 90px}
    .c svg{height:120px;width:auto;margin-bottom:50px}
    .kicker{font-size:64px;color:#c9f3ec}
    h1{font-weight:800;font-size:84px;line-height:1.02;letter-spacing:-.02em;margin:10px 0 40px;text-wrap:balance}
    .actions{display:flex;flex-direction:column;gap:18px;font-size:34px;font-weight:600}
    .actions span{background:rgba(255,255,255,.16);border-radius:999px;padding:18px 40px}
    .handle{margin-top:50px;font-size:30px;opacity:.9}
  </style>
  <div class="c">${logo}<div class="hand kicker">${esc(d.kicker)}</div><h1>${esc(d.titel)}</h1>
  <div class="actions">${(d.aktionen || []).map(a => `<span>${esc(a)}</span>`).join('')}</div><div class="handle">pacificlearnbridge.com</div></div>`,

  // 9) Reel-Textebene (1080x1920, transparent): ruhige Serifenschrift wie im eigenen POV-Reel, Kicker in Script
  reel_text: (d, img, logo) => `${BASE}<style>
    html,body{width:1080px;height:1920px;background:transparent}
    .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(40,20,0,.18),rgba(0,0,0,0) 25%,rgba(0,0,0,0) 58%,rgba(30,15,0,.55) 78%,rgba(30,15,0,.6) 100%)}
    .box{position:absolute;left:80px;right:80px;top:1360px;color:#fff;text-align:center;text-shadow:0 3px 22px rgba(40,20,0,.6),0 1px 3px rgba(0,0,0,.35)}
    .kicker{font-size:140px;line-height:.85;margin-bottom:10px;white-space:nowrap}
    h1{font-weight:600;font-size:74px;line-height:1.14;text-wrap:balance}
    .brand{position:absolute;left:0;right:0;bottom:170px;justify-content:center;color:#fff;font-size:28px;text-shadow:0 2px 12px rgba(0,0,0,.5)}
    .brand svg{height:48px}
  </style>
  <div class="shade"></div>
  <div class="box">${d.kicker ? `<div class="script kicker">${esc(d.kicker)}</div>` : ''}<h1 class="pf">${esc(d.titel)}</h1></div>
  ${d.logo ? `<div class="brand">${logo}<span>Pacific Learn Bridge</span></div>` : ''}`,

  // 10) Moment im Feed-Look: warmes Vollbild, Script-Titel + Serifenzeile mit gelbem Pinselstrich, optionale Pillen-Liste
  moment: (d, img, logo) => { const rechts = d.ausrichtung !== 'links'; return `${BASE}<style>
    .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(40,20,0,.38) 0%,rgba(40,20,0,.12) 30%,rgba(0,0,0,0) 48%,rgba(30,15,0,.18) 100%)}
    .kopf{position:absolute;top:90px;${rechts ? 'right:70px;text-align:right' : 'left:70px;text-align:left'};width:820px;color:#fff;text-shadow:0 2px 18px rgba(60,30,0,.45)}
    .kicker{font-size:136px;line-height:1;white-space:nowrap;transform:rotate(-4deg);transform-origin:${rechts ? 'right' : 'left'} center;margin-bottom:14px}
    h1{font-weight:500;font-size:66px;line-height:1.1;margin-top:0;display:inline-block;position:relative;white-space:nowrap}
    .pinsel{position:absolute;left:-10px;right:-10px;bottom:-22px;width:calc(100% + 20px);height:30px}
    .kopf .wrap{position:relative;display:inline-block}
    .funken{position:absolute;width:64px;height:64px;top:-34px;${rechts ? 'right:-46px;transform:scaleX(-1)' : 'right:-46px'}}
    .liste{position:absolute;${rechts ? 'right:70px' : 'left:70px'};bottom:${d.akzent ? '230px' : '150px'};display:flex;flex-direction:column;gap:16px;align-items:${rechts ? 'flex-end' : 'flex-start'}}
    .pille{display:flex;align-items:center;gap:16px;background:rgba(251,245,235,.92);color:#3d3226;border-radius:999px;padding:12px 30px 12px 16px;font-size:30px;box-shadow:0 6px 18px rgba(60,30,0,.15)}
    .pille i{display:flex;width:46px;height:46px;border-radius:50%;border:1.5px solid #8a7660;align-items:center;justify-content:center;color:#5a4a38}
    .akzent{position:absolute;${rechts ? 'right:80px' : 'left:80px'};bottom:120px;color:#fff;font-size:76px;transform:rotate(-5deg);text-shadow:0 2px 14px rgba(60,30,0,.45)}
    .foot{position:absolute;left:0;right:0;bottom:44px;display:flex;justify-content:center;color:#fff;opacity:.9}
    .foot .brand{font-size:20px;text-shadow:0 2px 10px rgba(0,0,0,.35)}.foot .brand svg{height:30px}
  </style>
  <div class="photo warm" style="inset:0;background-image:url('${img}')"></div><div class="shade"></div>
  <div class="kopf">${d.kicker ? `<div class="wrap">${FUNKEN}<div class="script kicker">${esc(d.kicker)}</div></div>` : FUNKEN}<h1 class="pf">${esc(d.titel)}${PINSEL}</h1></div>
  ${(d.punkte || []).length ? `<div class="liste">${d.punkte.map(p => `<div class="pille pf"><i>${ICONS[p.icon] || ICONS.stern}</i><span>${esc(p.text)}</span></div>`).join('')}</div>` : ''}
  ${d.akzent ? `<div class="script akzent">${esc(d.akzent)}</div>` : ''}
  <div class="foot"><div class="brand">${logo}<span>Pacific Learn Bridge</span></div></div>`; },
};

module.exports = { templates };
