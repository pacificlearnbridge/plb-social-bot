// Veröffentlicht auf Facebook (Seite) und Instagram (Business-/Creator-Konto) über die Meta Graph API.
// Benötigte Secrets: META_TOKEN (Seiten-Zugriffsschlüssel), FB_PAGE_ID, IG_USER_ID
const fs = require('fs'), path = require('path');
const { ROOT, config } = require('./util');

const V = config.graph_version || 'v23.0';
const GRAPH = `https://graph.facebook.com/${V}`;
const TOKEN = () => need('META_TOKEN');
function need(n) { const v = process.env[n]; if (!v) throw new Error(`Secret ${n} fehlt`); return v; }
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function api(method, pfad, params = {}, body) {
  const url = new URL(pfad.startsWith('http') ? pfad : GRAPH + pfad);
  const opts = { method };
  if (body) { body.append('access_token', TOKEN()); opts.body = body; }
  else if (method === 'GET') { for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v); url.searchParams.set('access_token', TOKEN()); }
  else { opts.body = new URLSearchParams({ ...params, access_token: TOKEN() }); }
  const res = await fetch(url, opts);
  const json = await res.json().catch(() => ({}));
  if (!res.ok || json.error) throw new Error(`Meta ${method} ${pfad}: ${JSON.stringify(json.error || json)}`);
  return json;
}

function datei(rel) { const p = path.resolve(ROOT, rel); return new Blob([fs.readFileSync(p)], { type: p.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg' }); }

// ---------- Facebook ----------
async function fbFoto(rel, { veroeffentlicht, text }) {
  const form = new FormData();
  form.append('source', datei(rel), path.basename(rel));
  form.append('published', String(veroeffentlicht));
  if (text) form.append('caption', text);
  const r = await api('POST', `/${need('FB_PAGE_ID')}/photos`, {}, form);
  return r.id;
}
async function fbFotoUrl(id) {
  const r = await api('GET', `/${id}`, { fields: 'images' });
  return r.images.sort((a, b) => b.width - a.width)[0].source;
}
async function fbBeitragMehrereFotos(ids, text) {
  const params = { message: text };
  ids.forEach((id, i) => { params[`attached_media[${i}]`] = JSON.stringify({ media_fbid: id }); });
  return (await api('POST', `/${need('FB_PAGE_ID')}/feed`, params)).id;
}
async function fbReel(rel, text) {
  const page = need('FB_PAGE_ID');
  const start = await api('POST', `/${page}/video_reels`, { upload_phase: 'start' });
  const buf = fs.readFileSync(path.resolve(ROOT, rel));
  const up = await fetch(start.upload_url, { method: 'POST', headers: { Authorization: `OAuth ${TOKEN()}`, offset: '0', file_size: String(buf.length) }, body: buf });
  if (!up.ok) throw new Error('FB Reel Upload: ' + await up.text());
  await api('POST', `/${page}/video_reels`, { upload_phase: 'finish', video_id: start.video_id, video_state: 'PUBLISHED', description: text });
  return start.video_id;
}

// ---------- Instagram ----------
async function igWarte(id, maxSek = 300) {
  for (let t = 0; t < maxSek; t += 5) {
    const r = await api('GET', `/${id}`, { fields: 'status_code,status' });
    if (r.status_code === 'FINISHED') return;
    if (r.status_code === 'ERROR' || r.status_code === 'EXPIRED') throw new Error('Instagram-Verarbeitung fehlgeschlagen: ' + JSON.stringify(r));
    await sleep(5000);
  }
  throw new Error('Instagram-Verarbeitung dauert zu lange');
}
async function igVeroeffentlichen(containerId) {
  await igWarte(containerId);
  return (await api('POST', `/${need('IG_USER_ID')}/media_publish`, { creation_id: containerId })).id;
}
async function igBild(url, text) {
  const c = await api('POST', `/${need('IG_USER_ID')}/media`, { image_url: url, caption: text });
  return igVeroeffentlichen(c.id);
}
async function igKarussell(urls, text) {
  const ig = need('IG_USER_ID');
  const kinder = [];
  for (const u of urls) { const c = await api('POST', `/${ig}/media`, { image_url: u, is_carousel_item: 'true' }); await igWarte(c.id); kinder.push(c.id); }
  const c = await api('POST', `/${ig}/media`, { media_type: 'CAROUSEL', children: kinder.join(','), caption: text });
  return igVeroeffentlichen(c.id);
}
async function igReel(rel, text, coverUrl) {
  const ig = need('IG_USER_ID');
  // Eigenes Cover (gestalteter Frame mit Hook) statt eines zufälligen Standbilds
  const c = await api('POST', `/${ig}/media`, { media_type: 'REELS', upload_type: 'resumable', caption: text, share_to_feed: 'true', ...(coverUrl ? { cover_url: coverUrl } : { thumb_offset: '1000' }) });
  const buf = fs.readFileSync(path.resolve(ROOT, rel));
  const up = await fetch(`https://rupload.facebook.com/ig-api-upload/${V}/${c.id}`, { method: 'POST', headers: { Authorization: `OAuth ${TOKEN()}`, offset: '0', file_size: String(buf.length) }, body: buf });
  if (!up.ok) throw new Error('IG Reel Upload: ' + await up.text());
  return igVeroeffentlichen(c.id);
}

// ---------- Ein Post auf allen Kanälen ----------
async function veroeffentliche(post) {
  const m = post.medien, text = post.caption, ergebnis = {};
  const fb = config.facebook, ig = config.instagram;
  if (m.typ === 'bild') {
    const id = await fbFoto(m.bild, { veroeffentlicht: fb, text: fb ? text : undefined });
    if (fb) ergebnis.facebook = id;
    if (ig) ergebnis.instagram = await igBild(await fbFotoUrl(id), text);
  } else if (m.typ === 'karussell') {
    const ids = [];
    for (const b of m.bilder) ids.push(await fbFoto(b, { veroeffentlicht: false }));
    if (fb) ergebnis.facebook = await fbBeitragMehrereFotos(ids, text);
    if (ig) { const urls = []; for (const id of ids) urls.push(await fbFotoUrl(id)); ergebnis.instagram = await igKarussell(urls, text); }
  } else if (m.typ === 'reel') {
    let coverUrl;
    if (ig && m.cover) { try { coverUrl = await fbFotoUrl(await fbFoto(m.cover, { veroeffentlicht: false })); } catch (e) { console.log('Cover-Upload fehlgeschlagen, nehme Standbild:', e.message); } }
    if (ig) ergebnis.instagram = await igReel(m.video, text, coverUrl);
    if (fb) ergebnis.facebook = await fbReel(m.video, text);
  }
  return ergebnis;
}

module.exports = { veroeffentliche };
