// Agent 7 (Teil Analyse): holt Kennzahlen veröffentlichter Posts über die Meta Graph API und leitet daraus
// Empfehlungen für den Creative Director ab. Bewertet nach Shares, Saves, Wiedergabezeit und Reichweite, nicht nach Likes.
// Aufruf: node src/agenten/analyse.js   (Workflow "Performance holen", wöchentlich)
const fs = require('fs'), path = require('path');
const { ROOT, config, ladeJson, speichereJson } = require('../util');
const { frage, s, obj, arr } = require('./ki');

const GRAPH = `https://graph.facebook.com/${config.graph_version || 'v23.0'}`;
async function get(pfad, params) {
  const u = new URL(GRAPH + pfad);
  for (const [k, v] of Object.entries({ ...params, access_token: process.env.META_TOKEN })) u.searchParams.set(k, v);
  const r = await fetch(u); const j = await r.json();
  if (j.error) throw new Error(j.error.message);
  return j;
}
// Metriken einzeln abfragen: nicht jede gibt es für jeden Medientyp
async function metriken(id, liste) {
  const out = {};
  for (const m of liste) {
    try { const r = await get(`/${id}/insights`, { metric: m }); out[m] = r.data?.[0]?.values?.[0]?.value ?? r.data?.[0]?.total_value?.value ?? null; }
    catch { out[m] = null; }
  }
  return out;
}

async function main() {
  if (!process.env.META_TOKEN || !process.env.IG_USER_ID) { console.log('::warning::META_TOKEN/IG_USER_ID fehlen, keine Kennzahlen abrufbar.'); return; }
  const posts = [];
  const qdir = path.join(ROOT, 'queue');
  for (const tag of fs.readdirSync(qdir).filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d))) {
    for (const f of fs.readdirSync(path.join(qdir, tag)).filter(f => /^\d{4}\.json$/.test(f))) {
      const p = ladeJson(path.join('queue', tag, f));
      if (p.status === 'veroeffentlicht' && p.ergebnis?.instagram) posts.push(p);
    }
  }
  const werte = [];
  for (const p of posts.slice(-60)) {
    const reel = p.medien.typ === 'reel';
    const m = await metriken(p.ergebnis.instagram, ['reach', 'views', 'saved', 'shares', 'likes', 'comments', 'total_interactions', ...(reel ? ['ig_reels_avg_watch_time', 'ig_reels_video_view_total_time'] : [])]);
    werte.push({ datum: p.datum, slot: p.slot, format: p.format, vorlage: p.vorlage, saeule: p.saeule, hook: p.hook, qc: p.qc?.gesamt, ...m,
      shares_pro_reichweite: m.reach ? +((m.shares || 0) / m.reach).toFixed(4) : null, saves_pro_reichweite: m.reach ? +((m.saved || 0) / m.reach).toFixed(4) : null });
  }
  const konto = await metriken(`${process.env.IG_USER_ID}`, ['reach', 'profile_views', 'website_clicks', 'follower_count']).catch(() => ({}));
  const anfragen = fs.existsSync(path.join(ROOT, 'strategie/anfragen.md')) ? fs.readFileSync(path.join(ROOT, 'strategie/anfragen.md'), 'utf8') : '';
  let auswertung = { empfehlungen: [], erkenntnisse: [] };
  if (werte.length >= 3) {
    const { json } = await frage('analyse', `Kennzahlen der veröffentlichten Posts: ${JSON.stringify(werte)}
Konto (letzter Tag): ${JSON.stringify(konto)}. Qualifizierte Anfragen (von Bahar notiert): ${anfragen || 'keine'}
Werte aus, was funktioniert und was nicht. Bei weniger als 5 Posts pro Gruppe: "zu wenig Daten".`, {
      schema: obj({ erkenntnisse: arr(s('Aussage mit Zahl'), ''), empfehlungen: arr(s('konkrete Empfehlung für den Creative Director'), 'genau 3') }), effort: 'medium' });
    auswertung = json;
  }
  speichereJson('strategie/performance.json', { aktualisiert: new Date().toISOString(), konto, posts: werte, ...auswertung });
  console.log(`Kennzahlen für ${werte.length} Posts gespeichert.`);
}

if (require.main === module) main().catch(e => { console.error(e); process.exit(1); });
