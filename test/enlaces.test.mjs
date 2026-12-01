// Los enlaces a la web de la escuela. Todo el que alguien puede pulsar dice de dónde viene (utm_source, utm_medium y
// utm_campaign) y va a /es o a /adviento, nunca a la raíz, que acaba en la versión en inglés. Las direcciones que
// solo identifican (canonical, og:url, datos estructurados) y llms.txt no llevan esa marca.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, llmsTxt, jsonLd, logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (f) => fs.readFileSync(path.join(root, f), 'utf8').replace(/\r\n/g, '\n');
const esWeb = (u) => /^(https?:\/\/)?([\w-]+\.)*cardanschool\.com(?![\w.-])/.test(u);
const validas = (medios) => medios.flatMap((m) => [L.conUtm(L.WEB_ES, m), L.conUtm(L.ADVIENTO, m), L.conUtm(L.TEMARIO, m)]);

// En un texto en Markdown: cada enlace a la web tiene que ser uno de los previstos para ese archivo, y fuera de los
// enlaces no puede quedar el dominio suelto (GitHub y muchos lectores lo convierten en un enlace sin marca).
function faltas(md, medios) {
  const out = [], re = /\[([^\]]*)\]\(([^)\s]+)\)/g;
  for (const [, , url] of md.matchAll(re)) if (esWeb(url) && !validas(medios).includes(url)) out.push(`enlace sin su marca de origen: ${url}`);
  const resto = md.replace(re, (todo, _t, url) => (esWeb(url) ? '' : todo));
  for (const m of resto.match(/\S*cardanschool\.com\S*/g) || []) out.push(`dirección fuera de un enlace: ${m}`);
  return out;
}

test('conUtm: añade la marca de origen, solo a /es y a /adviento, y solo con un medio conocido', () => {
  assert.equal(L.conUtm(L.WEB_ES, 'readme'), 'https://www.cardanschool.com/es?utm_source=tus-primeras-evals&utm_medium=readme&utm_campaign=adviento-2026');
  assert.equal(L.conUtm(L.ADVIENTO, 'asistente'), 'https://www.cardanschool.com/adviento?utm_source=tus-primeras-evals&utm_medium=asistente&utm_campaign=adviento-2026');
  assert.deepEqual(L.UTM_MEDIOS, ['readme', 'pagina', 'asistente', 'hoja']);
  assert.equal(L.UTM_ORIGEN, JSON.parse(rd('package.json')).name, 'el origen es el nombre del repo');
  assert.equal(L.conUtm(L.TEMARIO, 'asistente'), 'https://www.cardanschool.com/es/full-path-landing?utm_source=tus-primeras-evals&utm_medium=asistente&utm_campaign=adviento-2026#temario');
  assert.throws(() => L.conUtm(L.WEB_ES, 'correo'), /Medio desconocido/);
  assert.throws(() => L.conUtm(L.WEB, 'readme'), /no con/, 'la raíz acaba en la versión en inglés');
  assert.throws(() => L.conUtm(`${L.WEB}/`, 'readme'));
});

test('el comprobador caza un enlace sin marca, con otro medio, a la raíz y una dirección suelta', () => {
  const bien = `[Cardan School](${L.conUtm(L.WEB_ES, 'readme')}) y [www.cardanschool.com/adviento](${L.conUtm(L.ADVIENTO, 'readme')})`;
  assert.deepEqual(faltas(bien, ['readme']), []);
  assert.equal(faltas('[Cardan School](https://www.cardanschool.com)', ['readme']).length, 1);
  assert.equal(faltas('[Cardan School](https://www.cardanschool.com/es)', ['readme']).length, 1);
  assert.equal(faltas(bien, ['hoja']).length, 2, 'el medio es el del archivo');
  assert.equal(faltas(`[x](${L.conUtm(L.WEB_ES, 'readme').replace('/es?', '?')})`, ['readme']).length, 1);
  assert.equal(faltas('Más en www.cardanschool.com/adviento.', ['readme']).length, 1);
  assert.equal(faltas('Más en https://www.cardanschool.com/es', ['readme']).length, 1);
  assert.deepEqual(faltas('La página: https://cardanschool.github.io/tus-primeras-evals/', ['readme']), [], 'la página de GitHub no es la web');
});

test('README, AGENTS.md y el ejemplo: cada enlace a la web lleva la marca de su sitio', () => {
  const textos = fs.readdirSync(root).filter((f) => f.endsWith('.md') && f !== 'CLAUDE.md').concat(fs.readdirSync(path.join(root, 'ejemplo')).map((f) => `ejemplo/${f}`));
  const MEDIOS = { 'README.md': ['readme'], 'AGENTS.md': ['hoja', 'asistente'], 'ejemplo/hoja-de-evals.md': ['hoja'] };
  for (const f of textos) assert.deepEqual(faltas(rd(f), MEDIOS[f] || []), [], f);
  const urls = (f) => [...rd(f).matchAll(/\]\(([^)\s]+)\)/g)].map((m) => m[1]).filter(esWeb);
  assert.deepEqual([...new Set(urls('README.md'))].sort(), [L.conUtm(L.ADVIENTO, 'readme'), L.conUtm(L.TEMARIO, 'readme'), L.conUtm(L.WEB_ES, 'readme')]);
  assert.deepEqual(urls('ejemplo/hoja-de-evals.md'), [L.conUtm(L.WEB_ES, 'hoja')], 'el pie de la hoja');
  // En AGENTS.md: el pie de la plantilla viene de la hoja; la línea del calendario, de lo que escribe el asistente.
  const a = rd('AGENTS.md'), plantilla = a.match(/```markdown\n([\s\S]+?)\n```/)[1];
  assert.ok(plantilla.trimEnd().endsWith(`[www.cardanschool.com](${L.conUtm(L.WEB_ES, 'hoja')})`));
  // Al terminar Empezar, el temario primero y el calendario detrás; el temario, otra vez, solo en «Proponer una mejora».
  assert.deepEqual(urls('AGENTS.md'), [L.conUtm(L.WEB_ES, 'hoja'), L.conUtm(L.TEMARIO, 'asistente'), L.conUtm(L.ADVIENTO, 'asistente'), L.conUtm(L.ADVIENTO, 'asistente'), L.conUtm(L.TEMARIO, 'asistente')]);
  const plano = a.replace(/\s+/g, ' ');
  assert.ok(plano.includes('su enlace se copia entero') && plano.includes('Los enlaces van enteros, como están aquí'), 'el asistente no recorta el enlace');
});

test('la página: todo enlace a la web lleva la marca «pagina», también el del pie de la hoja de ejemplo', () => {
  const html = buildPage();
  const hrefs = [...html.matchAll(/<a\s[^>]*href="([^"]+)"/g)].map((m) => m[1].replace(/&amp;/g, '&')).filter(esWeb);
  assert.ok(hrefs.length >= 5, `la página tiene ${hrefs.length} enlaces a la web`);
  for (const u of hrefs) assert.ok(validas(['pagina']).includes(u), `enlace sin su marca de origen: ${u}`);
  assert.ok(hrefs.includes(L.conUtm(L.ADVIENTO, 'pagina')) && hrefs.includes(L.conUtm(L.WEB_ES, 'pagina')) && hrefs.includes(L.conUtm(L.TEMARIO, 'pagina')), 'la página lleva al temario');
  // Ninguna otra forma de llegar a la web: ni en el código de la página ni escrita a mano en la plantilla
  for (const f of ['src/app/shell.html', 'src/app/pagina.js']) assert.doesNotMatch(rd(f), /https?:\/\/[\w.]*cardanschool\.com/, `${f} escribe una dirección de la web a mano`);
  const fuera = html.replace(/<script type="application\/ld\+json">.+?<\/script>/s, '').match(/https?:\/\/www\.cardanschool\.com[^\s"'<>)`]*/g) || [];
  // Fuera de los datos estructurados, la única dirección de la web sin marca es la constante `WEB` del código, que no es un enlace.
  for (const u of fuera) assert.match(u.replace(/&amp;/g, '&'), /^https:\/\/www\.cardanschool\.com(\/(es|adviento|es\/full-path-landing)\?utm_source=.+)?$/, `dirección de la web sin marca en la página: ${u}`);
  assert.equal(fuera.filter((u) => u === L.WEB).length, 1, 'la raíz solo aparece una vez, como constante');
});

test('lo que identifica no lleva marca: canonical, og:url, imágenes, datos estructurados y llms.txt', () => {
  const html = buildPage();
  for (const re of [/<link rel="canonical" href="([^"]+)">/, /<meta property="og:url" content="([^"]+)">/, /<meta property="og:image" content="([^"]+)">/,
    /<meta name="twitter:image" content="([^"]+)">/]) { const m = re.exec(html); assert.ok(m && !m[1].includes('utm_') && !m[1].includes('?'), String(re)); }
  const ld = JSON.stringify(jsonLd());
  assert.ok(!ld.includes('utm_'), 'los datos estructurados no llevan marca de origen');
  assert.ok(!llmsTxt().includes('utm_') && !rd('docs/llms.txt').includes('utm_'), 'llms.txt no lleva marca de origen');
  // En llms.txt, a la web se va por /es, por el temario o por /adviento, nunca por la raíz
  const enLlms = llmsTxt().match(/https:\/\/www\.cardanschool\.com[^\s)]*/g) || [];
  assert.ok(enLlms.length >= 2);
  for (const u of enLlms) assert.ok([L.WEB_ES, `${L.TEMARIO}#temario`, L.ADVIENTO].includes(u), `llms.txt: ${u}`);
  // En los datos estructurados, la escuela, el Path y el calendario van por su identificador
  for (const u of ld.match(/https:\/\/www\.cardanschool\.com[^"]*/g) || []) assert.ok([L.WEB, `${L.WEB}/#organizacion`, L.TEMARIO, `${L.TEMARIO}#path`, L.ADVIENTO].includes(u), `JSON-LD: ${u}`);
  assert.doesNotMatch(rd('package.json'), /cardanschool\.com/);
});
