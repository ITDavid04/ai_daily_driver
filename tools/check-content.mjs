// Prüft die Inhalte: gleiche Struktur in DE und UK, alle Glossar-,
// Artikel- und Link-Verweise vorhanden, Kurz-Checks gültig, Artikel der
// Bibliothek in beiden Sprachen vorhanden und gleich gegliedert.
// Aufruf: node tools/check-content.mjs
import { readFileSync, existsSync } from 'node:fs';
import vm from 'node:vm';

const ctx = { window: {} };
vm.createContext(ctx);
for (const f of ['js/shared.js', 'js/content-de.js', 'js/content-uk.js']) {
  vm.runInContext(readFileSync(new URL('../' + f, import.meta.url), 'utf8'), ctx, { filename: f });
}
const { SHARED, CONTENT } = ctx.window;
const errors = [];
const err = (m) => errors.push(m);

const langs = Object.keys(CONTENT);
if (langs.length !== 2) err('Erwartet zwei Sprachen, gefunden: ' + langs.join(', '));

const lessonIds = SHARED.apps.flatMap((a) => a.lessons || []);
const keysOf = (o) => Object.keys(o).sort().join(',');

for (const lang of langs) {
  const C = CONTENT[lang];
  const glossary = C.glossary;
  // Apps
  for (const app of SHARED.apps) if (!C.apps[app.id]) err(`[${lang}] App-Titel fehlt: ${app.id}`);
  // Links
  for (const l of SHARED.links) if (!C.links[l.id]) err(`[${lang}] Link-Text fehlt: ${l.id}`);
  if (SHARED.links.length > 5) err('Mehr als fünf Links');
  // UI-Schlüssel gleich
  if (keysOf(C.ui) !== keysOf(CONTENT.de.ui)) err(`[${lang}] UI-Schlüssel weichen von DE ab`);
  if (keysOf(glossary) !== keysOf(CONTENT.de.glossary)) err(`[${lang}] Glossar-Schlüssel weichen von DE ab`);

  // Alle Texte einer Lektion einsammeln
  const allText = (v) => (typeof v === 'string' ? [v] : Array.isArray(v) ? v.flatMap(allText) : v && typeof v === 'object' ? Object.values(v).flatMap(allText) : []);

  for (const id of lessonIds) {
    const L = C.lessons[id];
    if (!L) { err(`[${lang}] Lektion fehlt: ${id}`); continue; }
    const D = CONTENT.de.lessons[id];
    for (const k of ['title', 'minutes', 'scene', 'body']) if (L[k] === undefined) err(`[${lang}] ${id}: ${k} fehlt`);
    if (keysOf(L) !== keysOf(D)) err(`[${lang}] ${id}: Blöcke weichen von DE ab (${keysOf(L)} / ${keysOf(D)})`);
    if (L.body.length !== D.body.length) err(`[${lang}] ${id}: Anzahl Absätze ${L.body.length} statt ${D.body.length}`);
    L.body.forEach((b, i) => {
      const d = D.body[i];
      const t = (x) => (typeof x === 'string' ? 'p' : Object.keys(x).join());
      if (t(b) !== t(d)) err(`[${lang}] ${id}: Absatz ${i} hat anderen Typ (${t(b)} / ${t(d)})`);
    });
    for (const r of L.remember || []) if (!glossary[r]) err(`[${lang}] ${id}: Merk-Begriff unbekannt: ${r}`);
    if (L.wiki) err(`[${lang}] ${id}: veralteter Schlüssel wiki, bitte more verwenden`);
    for (const w of L.more || []) if (!SHARED.articles.files[w]) err(`[${lang}] ${id}: Artikel unbekannt: ${w}`);
    if (L.check) {
      if (L.check.options.length !== D.check.options.length) err(`[${lang}] ${id}: Anzahl Antworten weicht ab`);
      if (L.check.correct !== D.check.correct) err(`[${lang}] ${id}: richtige Antwort weicht ab`);
      if (!(L.check.correct >= 0 && L.check.correct < L.check.options.length)) err(`[${lang}] ${id}: correct außerhalb`);
    }
    if (L.task && D.task && L.task.steps.length !== D.task.steps.length) err(`[${lang}] ${id}: Anzahl Aufgabenschritte weicht ab`);
    if (L.promptCheck && L.promptCheck.length !== D.promptCheck.length) err(`[${lang}] ${id}: promptCheck-Länge weicht ab`);
    // Glossar-Verweise im Text
    for (const s of allText(L)) {
      for (const m of s.matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)) {
        if (!glossary[m[1]]) err(`[${lang}] ${id}: Glossar-Verweis unbekannt: ${m[1]}`);
      }
      if (/\p{Extended_Pictographic}/u.test(s)) err(`[${lang}] ${id}: Emoji gefunden: ${s.slice(0, 40)}`);
    }
  }
}

// Bibliothek: Titel, Dateien und Gliederung in beiden Sprachen
const articleIds = SHARED.articles.groups.flatMap((g) => g.items);
for (const a of articleIds) if (!SHARED.articles.files[a]) err(`Artikel ohne Datei: ${a}`);
const shape = (md) => {
  const body = md.replace(/\n```ya?ml\n[\s\S]*?\n```\s*$/, '');
  const count = (re) => (body.match(re) || []).length;
  return {
    'Überschriften': count(/^#{1,6} /gm),
    'Codeblöcke': count(/^ *(?:> *)?```/gm) / 2,
    'Tabellenzeilen': count(/^ *(?:> *)?\|/gm),
    'Zitatzeilen': count(/^ *>/gm),
    'YAML-Block': /\n```ya?ml\n/.test(md) ? 1 : 0
  };
};
const shapes = {};
for (const lang of langs) {
  for (const g of SHARED.articles.groups) if (!CONTENT[lang].articleGroups || !CONTENT[lang].articleGroups[g.id]) err(`[${lang}] Gruppentitel fehlt: ${g.id}`);
  for (const a of articleIds) {
    if (!CONTENT[lang].articles || !CONTENT[lang].articles[a]) err(`[${lang}] Artikeltitel fehlt: ${a}`);
    const f = new URL('../' + SHARED.articles.dir + lang + '/' + SHARED.articles.files[a], import.meta.url);
    if (!existsSync(f)) { err(`[${lang}] Artikeldatei fehlt: ${SHARED.articles.files[a]}`); continue; }
    const md = readFileSync(f, 'utf8');
    if (/\p{Extended_Pictographic}/u.test(md)) err(`[${lang}] ${a}: Emoji im Artikel`);
    (shapes[a] = shapes[a] || {})[lang] = shape(md);
  }
}
for (const [a, s] of Object.entries(shapes)) {
  if (!s.de) continue;
  for (const lang of langs) {
    if (lang === 'de' || !s[lang]) continue;
    for (const k of Object.keys(s.de)) if (s.de[k] !== s[lang][k]) err(`[${lang}] ${a}: ${k} ${s[lang][k]} statt ${s.de[k]} wie in DE`);
  }
}

// Wird jeder Glossarbegriff irgendwo benutzt?
const used = new Set();
for (const id of lessonIds) {
  const L = CONTENT.de.lessons[id];
  (L.remember || []).forEach((r) => used.add(r));
  JSON.stringify(L).replace(/\[\[([^\]|]+)/g, (_, k) => used.add(k));
}
for (const k of Object.keys(CONTENT.de.glossary)) if (!used.has(k)) err(`Glossarbegriff nie benutzt: ${k}`);

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} Fehler`);
  process.exit(1);
}
console.log(`OK: ${lessonIds.length} Lektionen, ${articleIds.length} Artikel, ${Object.keys(CONTENT.de.glossary).length} Begriffe, ${SHARED.links.length} Links, Sprachen: ${langs.join(', ')}`);
