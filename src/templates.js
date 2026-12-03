// Pacific Learn Bridge – Marken-Vorlagen für Instagram/Facebook (1080x1350, 4:5)
// Jede Vorlage ist eine Funktion (daten, bildUrl, logoSvg) -> HTML.
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const BASE = `
<link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@300;400;600;800&family=Caveat:wght@600&family=Fraunces:ital,opsz,wght@0,9..144,500;1,9..144,400;1,9..144,500&display=block" rel="stylesheet">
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

  // 9) Reel-Textebene (1080x1920, transparent) über bewegtem Foto: Reise-Magazin-Stil, weiße Schrift, kein Kasten
  reel_text: (d, img, logo) => `${BASE}<style>
    html,body{width:1080px;height:1920px;background:transparent}
    .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.45),rgba(0,0,0,.1) 28%,rgba(0,0,0,0) 48%,rgba(0,0,0,.1) 70%,rgba(0,0,0,.55) 100%)}
    .box{position:absolute;left:90px;right:90px;top:260px;color:#fff;text-align:center;text-shadow:0 4px 30px rgba(0,0,0,.55),0 1px 3px rgba(0,0,0,.4)}
    .kicker{font-size:40px;font-weight:600;letter-spacing:.22em;text-transform:uppercase;margin-bottom:22px;opacity:.95}
    h1{font-weight:800;font-size:92px;line-height:1.06;letter-spacing:-.02em;text-wrap:balance}
    .brand{position:absolute;left:0;right:0;bottom:190px;justify-content:center;color:#fff;font-size:30px;text-shadow:0 2px 12px rgba(0,0,0,.5)}
    .brand svg{height:52px}
  </style>
  <div class="shade"></div>
  <div class="box">${d.kicker ? `<div class="kicker">${esc(d.kicker)}</div>` : ''}<h1>${esc(d.titel)}</h1></div>
  ${d.logo ? `<div class="brand">${logo}<span>Pacific Learn Bridge</span></div>` : ''}`,

  // 10) Moment: Vollbild-Foto wie im Reisemagazin, eine Zeile mit Gefühl
  moment: (d, img, logo) => `${BASE}<style>
    .shade{position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.30) 0%,rgba(0,0,0,0) 20%,rgba(0,0,0,0) 50%,rgba(0,0,0,.62) 100%)}
    .loc{position:absolute;top:64px;left:72px;color:#fff;font-size:24px;font-weight:600;letter-spacing:.24em;text-transform:uppercase;display:flex;align-items:center;gap:18px;text-shadow:0 2px 12px rgba(0,0,0,.4)}
    .loc::before{content:"";width:56px;height:2px;background:#fff}
    .bottom{position:absolute;left:72px;right:72px;bottom:150px;color:#fff;text-shadow:0 4px 30px rgba(0,0,0,.45)}
    h1{font-weight:400;font-style:italic;font-size:104px;line-height:1.02;letter-spacing:-.02em;text-wrap:balance}
    p{font-size:32px;line-height:1.4;margin-top:24px;max-width:820px;opacity:.95}
    .foot{position:absolute;left:72px;right:72px;bottom:56px;display:flex;justify-content:flex-end;color:#fff;opacity:.9}
    .foot .brand{font-size:22px}.foot .brand svg{height:34px}
  </style>
  <div class="photo" style="inset:0;background-image:url('${img}')"></div><div class="shade"></div>
  <div class="loc">${esc(d.ort)}</div>
  <div class="bottom"><h1 class="serif">${esc(d.titel)}</h1>${d.text ? `<p>${esc(d.text)}</p>` : ''}</div>
  <div class="foot"><div class="brand">${logo}<span>Pacific Learn Bridge</span></div></div>`,
};

module.exports = { templates };
