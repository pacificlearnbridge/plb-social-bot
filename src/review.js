// Optionale Freigabe: Der Bot legt pro Tag ein GitHub-Issue mit Vorschau an.
// Erst wenn Bahar dem Issue das Label "freigegeben" gibt, werden die Posts dieses Tages veröffentlicht.
const REPO = process.env.GITHUB_REPOSITORY;
const TOKEN = process.env.GITHUB_TOKEN;
const BRANCH = process.env.GITHUB_REF_NAME || 'main';

async function gh(method, url, body) {
  const res = await fetch('https://api.github.com' + url, {
    method, headers: { Authorization: `Bearer ${TOKEN}`, Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`GitHub ${method} ${url}: ${res.status} ${await res.text()}`);
  return res.json();
}

const titel = datum => `Freigabe Posts ${datum}`;
const bildUrl = p => `https://github.com/${REPO}/blob/${BRANCH}/${p}?raw=true`;

async function erstelleFreigabeIssue(datum, posts) {
  if (!REPO || !TOKEN) { console.log('Kein GITHUB_TOKEN, Freigabe-Issue übersprungen'); return; }
  const teile = posts.map(p => {
    const m = p.medien;
    const bilder = m.typ === 'reel' ? `![Reel-Titelbild](${bildUrl(m.cover)})\n\n[Video ansehen](${bildUrl(m.video)})`
      : m.typ === 'karussell' ? m.bilder.map(b => `<img src="${bildUrl(b)}" width="220">`).join(' ')
      : `<img src="${bildUrl(m.bild)}" width="360">`;
    return `## ${p.slot} Uhr · ${p.format}\n\n${bilder}\n\n**Text:**\n\n${p.caption}`;
  });
  const body = `Hier sind die Posts für **${datum}**.\n\n✅ Passt alles? Rechts bei **Labels** das Label **freigegeben** setzen.\n❌ Nicht posten? Issue einfach schließen.\n\n` + teile.join('\n\n---\n\n');
  try { await gh('POST', `/repos/${REPO}/labels`, { name: 'freigegeben', color: '0d9488' }); } catch { /* existiert schon */ }
  const issue = await gh('POST', `/repos/${REPO}/issues`, { title: titel(datum), body });
  console.log('Freigabe-Issue:', issue.html_url);
}

async function istFreigegeben(datum) {
  if (!REPO || !TOKEN) return false;
  const issues = await gh('GET', `/repos/${REPO}/issues?state=all&labels=freigegeben&per_page=50`);
  return issues.some(i => i.title === titel(datum));
}

module.exports = { erstelleFreigabeIssue, istFreigegeben };
