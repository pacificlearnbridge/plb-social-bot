// Läuft im Browser. Baut aus einem Reel-Plan (window.PLAN) eine Szene und zeichnet jeden Frame
// deterministisch über window.zeichne(t). Kein Zufall ohne Seed, keine CSS-Animationen: jeder Frame
// ist reproduzierbar, damit Schnitt, Ton und Qualitätskontrolle zusammenpassen.
(function () {
  const P = window.PLAN, W = 1080, H = 1920;
  const S = P.sicher; // Safe Zones
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const lerp = (a, b, k) => a + (b - a) * k;
  const easeOut = k => 1 - Math.pow(1 - clamp(k), 3);
  const easeInOut = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const expoOut = k => k >= 1 ? 1 : 1 - Math.pow(2, -10 * clamp(k));
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const woerter = s => esc(s).replace(/\*([^*]+)\*/g, (m, x) => x.split(' ').map(w => `\u0001${w}`).join(' ')).split(' ')
    .map(w => w.startsWith('\u0001') ? `<span class="w"><em>${w.slice(1)}</em></span>` : `<span class="w">${w}</span>`).join(' ');

  const root = document.getElementById('reel');
  // ---------- Szenen aufbauen ----------
  const szenen = P.szenen.map((sz, i) => {
    const el = document.createElement('div'); el.className = 'szene ' + (sz.darstellung || 'vollbild'); el.style.zIndex = 10 + i;
    const m = sz.medium || {};
    const bild = m.datei ? `<img class="grade" data-qc="foto" src="${m.datei}" style="object-position:${(m.fokus || [.5, .5]).map(v => v * 100 + '%').join(' ')}">` : '';
    if (sz.darstellung === 'rahmen') el.innerHTML = `<div class="hinter">${m.datei ? `<img src="${m.datei}">` : ''}</div><div class="kamera"><div class="karte" style="transform:rotate(${sz.drehung ?? -1.2}deg)">${bild}</div></div>`;
    else if (sz.darstellung === 'breit') el.innerHTML = `<div class="hinter">${m.datei ? `<img src="${m.datei}">` : ''}</div><div class="kamera"><div class="band">${bild}</div></div>`;
    else if (sz.darstellung === 'unscharf') el.innerHTML = `<div class="kamera">${m.datei ? `<img src="${m.datei}">` : ''}</div>`;
    else if (sz.darstellung === 'papier') el.innerHTML = `<div class="kamera"><div class="papierbild">${bild}</div></div>`;
    else if (sz.darstellung === 'ende') el.innerHTML = `<div class="ende-inhalt"><div class="logo">${P.logo}</div></div>`;
    else el.innerHTML = `<div class="kamera">${bild}</div><div class="dimmer" style="opacity:${sz.dimmen ?? .18}"></div>`;
    const texte = (sz.texte || []).map(t => {
      const d = document.createElement('div'); d.className = `txt ${t.art} pos-${t.pos || 'mitte'}`; d.dataset.qc = 'text';
      if (t.y != null) { d.style.top = t.y + 'px'; d.style.bottom = 'auto'; }
      if (t.ausrichtung === 'mitte') d.style.textAlign = 'center';
      if (t.art === 'zeit') d.innerHTML = `<span class="pille">${esc(t.text)}</span>`;
      else if (t.art === 'falsch') { d.innerHTML = `<span class="satz">${esc(t.text)}</span>`; if (t.text.length > 24) d.classList.add('lang'); }
      else if (t.art === 'notiz') d.innerHTML = `<span>${esc(t.text)}</span>`;
      else if (t.art === 'label') d.innerHTML = esc(t.text);
      else if (t.art === 'kasten' || t.art === 'untertitel') d.innerHTML = `<span class="box">${esc(t.text)}</span>`;
      else d.innerHTML = woerter(t.text);
      el.appendChild(d); return { def: t, el: d, ws: [...d.querySelectorAll('.w')] };
    });
    root.appendChild(el);
    return { def: sz, el, texte, kam: el.querySelector('.kamera'), img: el.querySelector('.kamera img'), start: sz.start, ende: sz.start + sz.dauer };
  });
  const blitz = document.getElementById('blitz'), mb = document.getElementById('mbx'), korn = document.getElementById('korn');
  const kctx = korn.getContext('2d'), kd = kctx.createImageData(korn.width, korn.height);

  // Pseudozufall mit Seed (für Korn und Handkamera)
  const rnd = s => { s = Math.sin(s * 12.9898) * 43758.5453; return s - Math.floor(s); };
  const wackeln = (t, a) => [a * (Math.sin(t * 1.7) * .6 + Math.sin(t * 3.1 + 1) * .3 + Math.sin(t * 7.3 + 2) * .1),
    a * (Math.sin(t * 1.3 + 4) * .6 + Math.sin(t * 2.9 + 3) * .3 + Math.sin(t * 6.7) * .1), a * .03 * Math.sin(t * 1.1)];

  function kameraPos(sz, lokal) {
    const k = sz.def.kamera || { von: [1.04, 0, 0], nach: [1.12, 0, 0] };
    const e = easeInOut(lokal / sz.def.dauer * .9 + .05);
    let s = lerp(k.von[0], k.nach[0], e), x = lerp(k.von[1], k.nach[1], e), y = lerp(k.von[2], k.nach[2], e);
    return [s, x, y];
  }

  function textZeichnen(t, lokal, dauer) {
    const d = t.def, ab = d.ab ?? 0, bis = d.bis ?? dauer, k = lokal - ab;
    const sichtbar = k >= -0.01 && lokal <= bis;
    t.el.style.display = sichtbar ? '' : 'none';
    if (!sichtbar) return;
    const aus = clamp((bis - lokal) / .14); // Ausblenden
    t.el.style.opacity = aus;
    if (t.ws.length) t.ws.forEach((w, i) => {
      const kk = (k - i * (d.takt ?? .07)) / .32, e = expoOut(kk);
      w.style.opacity = clamp(kk * 2.2);
      w.style.transform = `translateY(${(1 - e) * 42}px) scale(${lerp(.96, 1, e)})`;
      w.style.filter = `blur(${(1 - e) * 6}px)`;
    });
    if (d.art === 'zeit') { const p = t.el.firstChild; const e = expoOut(k / .3); p.style.transform = `translateY(${(1 - e) * 20}px)`; p.style.opacity = clamp(k / .12); }
    if (d.art === 'falsch') {
      const e = expoOut(k / .3); t.el.style.transform = `translateY(${(1 - e) * 24}px)`; t.el.style.opacity = Math.min(aus, clamp(k / .15));
      t.el.querySelector('.satz').style.setProperty('--s', (easeOut((k - (d.strich ?? .7)) / .35) * 100).toFixed(1) + '%');
      t.el.querySelector('.satz').style.color = k > (d.strich ?? .7) + .2 ? 'rgba(243,237,227,.55)' : '';
    }
    if (d.art === 'notiz') t.el.firstChild.style.clipPath = `inset(0 ${100 - easeOut(k / .7) * 100}% 0 0)`;
    if (d.art === 'label') { t.el.style.opacity = Math.min(aus, clamp(k / .2)); }
  }

  window.zeichne = async function (t) {
    const warten = [];
    let blitzStaerke = 0, blur = 0;
    for (let i = 0; i < szenen.length; i++) {
      const sz = szenen[i], nx = szenen[i + 1], def = sz.def;
      const ueberg = nx ? (nx.def.rein || 'schnitt') : 'schnitt';
      const ein = def.rein || 'schnitt';
      const fenster = ueberg === 'whip' ? .16 : ueberg === 'zoom' ? .18 : 0;
      const finFenster = ein === 'whip' ? .16 : ein === 'zoom' ? .18 : 0;
      const aktiv = t >= sz.start - finFenster && t < sz.ende + fenster;
      sz.el.style.display = aktiv ? '' : 'none';
      if (!aktiv) continue;
      const lokal = t - sz.start;
      // Video-Frames: Bildquelle pro Frame wechseln
      if (def.medium && def.medium.frames && sz.img) {
        const idx = Math.min(def.medium.frames.length - 1, Math.max(0, Math.round(lokal * P.fps)));
        if (sz.img.getAttribute('src') !== def.medium.frames[idx]) { sz.img.setAttribute('src', def.medium.frames[idx]); warten.push(sz.img.decode().catch(() => {})); }
      }
      let [s, x, y] = kameraPos(sz, clamp(lokal, 0, def.dauer));
      const [wx, wy, wr] = wackeln(t + i * 10, def.wackeln ?? 6);
      // Akzente: kurzer "Punch" auf dem Beat
      for (const a of (P.akzente || [])) { const d = t - a; if (d >= 0 && d < .22) s *= 1 + .035 * (1 - d / .22) ** 2; }
      let tx = 0, op = 1, sb = 0, rot = 0;
      // Übergang hinein
      if (ein === 'whip' && lokal < .16) { const k = easeOut((lokal + .16) / .32); tx = (1 - k) * W * 1.1; sb = (1 - k) * 60; }
      if (ein === 'zoom' && lokal < .18) { const k = easeOut((lokal + .18) / .36); s *= lerp(1.5, 1, k); sb = (1 - k) * 40; op = clamp(k * 2); }
      if (ein === 'blitz' && lokal >= 0 && lokal < .2) blitzStaerke = Math.max(blitzStaerke, 1 - lokal / .2);
      // Übergang hinaus
      if (ueberg === 'whip' && t > sz.ende - .16) { const k = easeOut((t - sz.ende + .16) / .32); tx = -k * W * 1.1; sb = k * 60; }
      if (ueberg === 'zoom' && t > sz.ende - .18) { const k = easeOut((t - sz.ende + .18) / .36); s *= lerp(1, 1.35, k); sb = k * 30; }
      blur = Math.max(blur, sb);
      sz.el.style.transform = `translateX(${tx}px)`;
      sz.el.style.opacity = op;
      sz.el.style.filter = sb > .5 ? 'url(#mb)' : 'none';
      if (sz.kam) sz.kam.style.transform = `translate(${x + wx}px, ${y + wy}px) scale(${s}) rotate(${wr + rot}deg)`;
      sz.texte.forEach(tx => textZeichnen(tx, lokal, def.dauer));
    }
    mb.setAttribute('stdDeviation', `${blur.toFixed(1)} 0`);
    blitz.style.opacity = blitzStaerke * .85;
    // Filmkorn: pro Frame neues Rauschen (Seed = Frame-Nummer)
    const f = Math.round(t * P.fps), dd = kd.data;
    for (let p = 0; p < dd.length; p += 4) { const v = rnd(f * 7.31 + p * .013) * 255; dd[p] = dd[p + 1] = dd[p + 2] = v; dd[p + 3] = 255; }
    kctx.putImageData(kd, 0, 0);
    await Promise.all(warten);
  };
})();
