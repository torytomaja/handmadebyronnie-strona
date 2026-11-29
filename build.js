// Skrypt budujący: zbiera treści z folderu content/ (to, co zapisuje panel /admin)
// i tworzy jeden plik data/site-data.js, który czyta strona.
// Uruchamia go Netlify przy każdej zmianie (polecenie: node build.js).
// Nie wymaga instalowania żadnych paczek.
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const C = (...p) => path.join(ROOT, 'content', ...p);
const readJson = (f, fallback = {}) => {
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); }
  catch (e) { if (fs.existsSync(f)) console.warn('Błąd w pliku', f, e.message); return fallback; }
};
const readDir = (dir) => fs.existsSync(dir)
  ? fs.readdirSync(dir).filter(f => f.endsWith('.json'))
      .map(f => ({ ...readJson(path.join(dir, f)), id: f.replace(/\.json$/, '') }))
  : [];

// Ścieżki zdjęć: panel zapisuje "/images/...", strona używa ścieżek względnych.
const img = (p) => String(p || '').replace(/^\/+/, '');
const arr = (v) => Array.isArray(v) ? v.filter(Boolean) : (v ? [v] : []);

// Bardzo prosty Markdown: nagłówki, listy, pogrubienie, kursywa, linki, akapity.
function md(src) {
  const e = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const inl = s => e(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, '$1<em>$2</em>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) =>
      /^(https?:|mailto:|#|\/)/.test(u) ? `<a href="${u.replace(/"/g, '%22')}">${t}</a>` : t);
  const out = []; let list = null, para = [];
  const flush = () => {
    if (para.length) { out.push('<p>' + para.map(inl).join('<br>') + '</p>'); para = []; }
    if (list) { out.push(`<${list.t}>` + list.i.map(x => `<li>${inl(x)}</li>`).join('') + `</${list.t}>`); list = null; }
  };
  for (const line of String(src || '').split(/\r?\n/)) {
    let m;
    if (!line.trim()) { flush(); continue; }
    if ((m = line.match(/^(#{1,3})\s+(.*)/))) { flush(); const l = m[1].length + 1; out.push(`<h${l}>${inl(m[2])}</h${l}>`); continue; }
    const ul = line.match(/^\s*[-*]\s+(.*)/), ol = line.match(/^\s*\d+[.)]\s+(.*)/);
    if (ul || ol) {
      const t = ul ? 'ul' : 'ol';
      if (para.length || (list && list.t !== t)) flush();
      if (!list) list = { t, i: [] };
      list.i.push((ul || ol)[1]); continue;
    }
    if (list) flush();
    para.push(line);
  }
  flush();
  return out.join('\n');
}

const produkty = readDir(C('produkty')).map(p => ({
  id: p.id,
  tytul: p.tytul || 'Bez nazwy',
  kategoria: p.kategoria || 'Inne',
  zdjecia: arr(p.zdjecia).map(img),
  opis: md(p.opis),
  cena: (p.cena === '' || p.cena == null) ? null : Number(p.cena),
  status: p.status || 'dostępny',
  motywy: arr(p.motywy), estetyki: arr(p.estetyki), metal: arr(p.metal),
  wymiary: p.wymiary || '',
  wyrozniony: !!p.wyrozniony,
  data: String(p.data || ''),
})).sort((a, b) => b.data.localeCompare(a.data));

const projekty = readDir(C('projekty')).map(p => ({
  id: p.id, tytul: p.tytul || 'Bez nazwy', kategoria: p.kategoria || '',
  zdjecia: arr(p.zdjecia).map(img), opis: md(p.opis), data: String(p.data || ''),
})).sort((a, b) => b.data.localeCompare(a.data));

const strony = {};
for (const s of readDir(C('strony'))) strony[s.id] = { tytul: s.tytul || '', html: md(s.tresc) };

const u = readJson(C('ustawienia.json'));
const ustawienia = { ...u, o_mnie: md(u.o_mnie), kontakt: u.kontakt || {} };

const SITE = { produkty, projekty, strony, ustawienia, podglad: process.env.PODGLAD === '1' };
const outFile = process.env.OUT || path.join(ROOT, 'data', 'site-data.js');
fs.mkdirSync(path.dirname(outFile), { recursive: true });
fs.writeFileSync(outFile, '// Plik generowany automatycznie przez build.js – nie edytuj ręcznie.\nwindow.SITE = ' + JSON.stringify(SITE) + ';\n');
console.log(`Gotowe: ${produkty.length} produktów, ${projekty.length} projektów → ${path.relative(ROOT, outFile)}`);

// Gotowa strona do publikacji trafia do folderu dist/ (z niego korzysta Cloudflare Pages).
if (!process.env.OUT) {
  const DIST = path.join(ROOT, 'dist');
  fs.rmSync(DIST, { recursive: true, force: true });
  for (const item of ['index.html', 'favicon.png', 'css', 'js', 'data', 'images', 'admin']) {
    const src = path.join(ROOT, item);
    if (fs.existsSync(src)) fs.cpSync(src, path.join(DIST, item), { recursive: true });
  }
  console.log('Strona gotowa w folderze dist/');
}
