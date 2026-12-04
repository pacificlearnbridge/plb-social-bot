// Feed-Layouts (1080x1350). Ein kleines, festes Layoutsystem statt vieler Einzelvorlagen:
//   titelbild  – Vollbild-Foto, ruhige Headline unten (Lifestyle, Destination)
//   rahmen     – Foto im Passepartout auf Papier, Bildunterschrift wie im Magazin (echte Momente, Vertrauen,
//                auch für Fotos mit niedriger Auflösung)
//   statement  – Text zuerst, ein großer Satz, kleines Foto als Stempel (Trends, Gedanken, Karussell-Titel)
//   lektion    – Karussell-Folie für Englisch-Wissen (falsch/richtig, Erklärung)
//   schluss    – letzte Karussell-Folie, leise und ohne Verkauf
// Creator-Look (seit 04.12.2026, Bahar: "wirkt nach Firmenwerbung"): ohne Logo, ohne Serif, wie aus der App
//   meme       – weißer Textbalken oben, echtes Foto darunter (Meme-/Tweet-Format)
//   pov        – Foto randlos, weißer App-Textkasten im oberen Drittel; ohne Text = reines Foto (Photo Dump)
//   notizen    – Liste im Look der Notizen-App
// Jedes Textelement trägt data-qc="text", damit die Qualitätskontrolle Lage und Größe messen kann.
const { BASIS_CSS, escHtml: esc, betont, marke } = require('./marke');

const seite = (css, body) => `<style>${BASIS_CSS}html,body{width:1080px;height:1350px;overflow:hidden;position:relative}${css}</style>${body}<div class="korn"></div>`;
const foto = (url, fokus = '50% 50%', extra = '') => `<div class="grade-wrap" ${extra}><img class="grade" src="${url}" style="width:100%;height:100%;object-fit:cover;object-position:${fokus}" data-qc="foto"></div>`;

const roh = (url, fokus = '50% 50%') => `<img src="${url}" style="width:100%;height:100%;object-fit:cover;object-position:${fokus};display:block" data-qc="foto">`;
const app = css => `<style>${BASIS_CSS}html,body{width:1080px;height:1350px;overflow:hidden;position:relative;font-family:'Inter Tight',sans-serif}${css}</style>`;

const layouts = {
  meme: (d, img) => app(`
    body{background:#fff}
    .kopf{position:absolute;left:0;right:0;top:0;height:${d.titel.length > 70 ? 330 : 270}px;display:flex;align-items:center;padding:0 64px}
    .kopf p{font-size:${d.titel.length > 70 ? 50 : 56}px;line-height:1.2;font-weight:500;color:#0b0b0b;letter-spacing:-.01em}
    .bild{position:absolute;left:0;right:0;bottom:0;top:${d.titel.length > 70 ? 330 : 270}px;overflow:hidden}`)
    + `<div class="kopf"><p data-qc="text">${esc(d.titel)}</p></div><div class="bild">${roh(img, d.fokus)}</div>`,

  pov: (d, img) => app(`
    .bild{position:absolute;inset:0}
    .kasten{position:absolute;left:110px;right:110px;top:${d.y || 300}px;text-align:center;font-size:52px;line-height:1.38;font-weight:600}
    .kasten span{background:#fff;color:#0b0b0b;padding:5px 20px 7px;border-radius:13px;-webkit-box-decoration-break:clone;box-decoration-break:clone}`)
    + `<div class="bild">${roh(img, d.fokus)}</div>${d.titel ? `<div class="kasten" data-qc="text"><span>${esc(d.titel)}</span></div>` : ''}`,

  notizen: (d) => app(`
    body{background:#fbfaf7;color:#1c1c1e}
    .leiste{position:absolute;top:70px;left:56px;right:56px;display:flex;justify-content:space-between;color:#d9a400;font-size:38px;font-weight:500}
    .datum{position:absolute;top:170px;left:0;right:0;text-align:center;color:#8e8e93;font-size:26px}
    h1{position:absolute;top:240px;left:72px;right:72px;font-size:64px;line-height:1.12;font-weight:700;letter-spacing:-.015em}
    ol{position:absolute;top:${d.titel.length > 34 ? 470 : 400}px;left:72px;right:80px;font-size:44px;line-height:1.3;padding-left:56px}
    li{margin-bottom:30px;padding-left:8px}
    li::marker{font-weight:600}`)
    + `<div class="leiste"><span>‹ Notizen</span><span>Fertig</span></div><div class="datum" data-qc="text">${esc(d.datum || '')}</div>
    <h1 data-qc="text">${esc(d.titel)}</h1><ol>${(d.punkte || []).map(x => `<li data-qc="text">${esc(x)}</li>`).join('')}</ol>`,


  titelbild: (d, img) => seite(`
    .foto{position:absolute;inset:0}
    .verlauf{position:absolute;left:0;right:0;bottom:0;height:58%;background:linear-gradient(180deg,rgba(20,32,31,0) 0%,rgba(20,32,31,.28) 38%,rgba(20,32,31,.74) 100%)}
    .oben{position:absolute;top:64px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center;color:#fff}
    .oben .label{text-shadow:0 1px 10px rgba(0,0,0,.35)}
    .unten{position:absolute;left:72px;right:72px;bottom:84px;color:#fff}
    h1{font-size:${d.titel.length > 46 ? 92 : 108}px;line-height:.98;max-width:900px;text-wrap:balance;text-shadow:0 2px 24px rgba(0,0,0,.18)}
    p{font-size:29px;line-height:1.42;margin-top:28px;max-width:760px;opacity:.92;font-weight:400}
    .linie{width:64px;height:2px;background:var(--sonne);margin-bottom:30px}`,
    `<div class="foto">${foto(img, d.fokus)}</div><div class="verlauf"></div>
    <div class="oben"><span class="label" data-qc="text">${esc(d.label)}</span>${marke('#fff')}</div>
    <div class="unten"><div class="linie"></div><h1 class="serif" data-qc="text">${betont(d.titel)}</h1>${d.text ? `<p data-qc="text">${esc(d.text)}</p>` : ''}</div>`),

  rahmen: (d, img) => seite(`
    body{background:var(--papier)}
    .bild{position:absolute;left:72px;right:72px;top:72px;height:${d.text ? 860 : 900}px;overflow:hidden;border-radius:6px}
    .text{position:absolute;left:72px;right:72px;top:${d.text ? 972 : 1012}px}
    .label{color:var(--lagune)}
    h1{font-size:62px;line-height:1.02;margin-top:18px;text-wrap:balance}
    p{font-size:26px;line-height:1.45;margin-top:16px;color:#4a5553;max-width:820px}
    .fuss{position:absolute;left:72px;right:72px;bottom:56px;display:flex;justify-content:space-between;align-items:center;color:var(--tinte);font-size:17px}
    .quelle{color:#7d8684;font-size:17px;letter-spacing:.02em}
    .notiz{position:absolute;right:96px;top:${d.text ? 880 : 920}px;transform:rotate(-4deg);font-size:46px;color:var(--sonne);background:var(--papier);padding:2px 16px;border-radius:4px}`,
    `<div class="bild">${foto(img, d.fokus)}</div>
    ${d.notiz ? `<div class="notiz" data-qc="text">${esc(d.notiz)}</div>` : ''}
    <div class="text"><div class="label" data-qc="text">${esc(d.label)}</div><h1 class="serif" data-qc="text">${betont(d.titel)}</h1>${d.text ? `<p data-qc="text">${esc(d.text)}</p>` : ''}</div>
    <div class="fuss">${marke('#14201f')}<span class="quelle" data-qc="text">${esc(d.quelle || '')}</span></div>`),

  statement: (d, img) => {
    const dunkel = d.ton === 'dunkel';
    return seite(`
    body{background:${dunkel ? 'var(--tinte)' : 'var(--papier)'};color:${dunkel ? '#f3ede3' : 'var(--tinte)'}}
    .oben{position:absolute;top:72px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:center}
    .label{color:${dunkel ? 'var(--sand)' : 'var(--lagune)'}}
    h1{position:absolute;left:72px;right:72px;top:${img ? 300 : 360}px;font-size:${d.titel.length > 70 ? 96 : 116}px;line-height:.96;text-wrap:balance}
    h1 em{color:${dunkel ? 'var(--sonne)' : 'var(--lagune)'}}
    p{position:absolute;left:72px;right:420px;bottom:96px;font-size:28px;line-height:1.45;color:${dunkel ? '#c9c2b6' : '#4a5553'}}
    .stempel{position:absolute;right:72px;bottom:80px;width:300px;height:380px;overflow:hidden;border-radius:4px;transform:rotate(3deg);box-shadow:0 24px 60px rgba(0,0,0,.25)}
    .swipe{position:absolute;left:72px;bottom:56px;font-size:17px;letter-spacing:.2em;text-transform:uppercase;font-weight:600;color:${dunkel ? 'var(--sand)' : '#7d8684'}}`,
    `<div class="oben"><span class="label" data-qc="text">${esc(d.label)}</span>${marke(dunkel ? '#f3ede3' : '#14201f')}</div>
    <h1 class="serif" data-qc="text">${betont(d.titel)}</h1>
    ${d.text ? `<p data-qc="text">${esc(d.text)}</p>` : ''}
    ${img ? `<div class="stempel">${foto(img, d.fokus)}</div>` : ''}
    ${d.swipe ? `<div class="swipe" data-qc="text">${esc(d.swipe)} →</div>` : ''}`);
  },

  lektion: (d) => seite(`
    body{background:var(--papier)}
    .oben{position:absolute;top:64px;left:72px;right:72px;display:flex;justify-content:space-between;align-items:baseline}
    .nr{font-size:150px;line-height:1;color:var(--lagune)}
    .seite{font-size:17px;letter-spacing:.2em;color:#7d8684;font-weight:600}
    .falsch{position:absolute;left:72px;right:72px;top:370px}
    .falsch .label,.richtig .label{color:#7d8684;margin-bottom:18px}
    .falsch .satz{font-size:50px;line-height:1.15;color:#7d8684;font-weight:500;text-decoration:line-through;text-decoration-color:var(--sonne);text-decoration-thickness:5px}
    .richtig{position:absolute;left:72px;right:72px;top:590px}
    .richtig .label{color:var(--lagune)}
    .richtig .satz{font-size:96px;line-height:1;text-wrap:balance}
    .warum{position:absolute;left:72px;right:72px;top:900px;font-size:29px;line-height:1.45;color:#4a5553;border-top:1.5px solid var(--sand);padding-top:30px}
    .fuss{position:absolute;left:72px;right:72px;bottom:56px}`,
    `<div class="oben"><span class="serif nr" data-qc="text">${esc(d.nummer)}</span><span class="seite" data-qc="text">${esc(d.seite || '')}</span></div>
    <div class="falsch"><div class="label" data-qc="text">Sagen viele</div><div class="satz" data-qc="text">${esc(d.falsch)}</div></div>
    <div class="richtig"><div class="label" data-qc="text">Klingt natürlich</div><div class="satz serif" data-qc="text">${betont(d.richtig)}</div></div>
    <div class="warum" data-qc="text">${esc(d.warum)}</div>
    <div class="fuss">${marke('#14201f')}</div>`),

  schluss: (d, img) => seite(`
    body{background:var(--tinte);color:#f3ede3}
    .bild{position:absolute;left:0;right:0;top:0;height:640px;overflow:hidden}
    .bild::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,32,31,0) 40%,var(--tinte))}
    .text{position:absolute;left:72px;right:72px;top:${img ? 600 : 360}px}
    h1{font-size:96px;line-height:.98;text-wrap:balance}
    h1 em{color:var(--sonne)}
    p{font-size:29px;line-height:1.45;margin-top:28px;color:#c9c2b6;max-width:820px}
    .fuss{position:absolute;left:72px;right:72px;bottom:64px;display:flex;justify-content:space-between;align-items:center;font-size:19px;color:var(--sand);letter-spacing:.08em}`,
    `${img ? `<div class="bild">${foto(img, d.fokus)}</div>` : ''}
    <div class="text"><h1 class="serif" data-qc="text">${betont(d.titel)}</h1>${d.text ? `<p data-qc="text">${esc(d.text)}</p>` : ''}</div>
    <div class="fuss">${marke('#f3ede3')}<span data-qc="text">${esc(d.hinweis || 'Mehr dazu: Link in Bio')}</span></div>`),
};

module.exports = { layouts };
