// Lo que leen buscadores, asistentes y redes: llms.txt, los datos estructurados y la imagen de los enlaces. Y los
// enlaces cruzados con el calendario de adviento y con las otras herramientas abiertas de la escuela.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, llmsTxt, jsonLd, faq, OG, TITULO, DESCRIPCION, logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
const f = (iso) => { const [a, m, d] = iso.split('-').map(Number); return { a, m, d }; };
// Ancho y alto de un PNG: están en la cabecera IHDR, sin decodificar nada.
const medidas = (...p) => { const b = fs.readFileSync(path.join(root, ...p)); return [b.readUInt32BE(16), b.readUInt32BE(20)]; };
const DIA = 2;

test('docs/llms.txt está al día (si falla: npm run build) y cuenta qué es, las dos frases y qué no se inventa', () => {
  const txt = rd('docs', 'llms.txt');
  assert.equal(txt, llmsTxt());
  assert.ok(txt.startsWith('# Tus primeras evals\n\n> Tus primeras evals es una herramienta de código abierto (MIT) de Cardan School'));
  for (const t of [L.FRASE_EMPEZAR, L.FRASE_REPETIR, L.REPO, L.PAGINA, 'hoja-de-evals.md', 'casos.md', 'punto de partida', 'ningún criterio se inventa',
    'Califica la persona, no el asistente', 'vale para una primera pasada, no para producción', '«[cliente]»', 'Licencia: MIT', 'YOUR AI-NATIVE SCHOOL',
    '## Preguntas frecuentes', '## In English']) assert.ok(txt.includes(t), `llms.txt: falta «${t}»`);
});

test('título, descripción y dirección canónica', () => {
  const html = buildPage();
  assert.ok(html.includes(`<title>${TITULO}</title>`) && TITULO.length <= 70);
  assert.ok(html.includes(`<meta name="description" content="${DESCRIPCION}">`) && DESCRIPCION.length >= 110 && DESCRIPCION.length <= 200, `la descripción mide ${DESCRIPCION.length}`);
  assert.ok(html.includes(`<link rel="canonical" href="${L.PAGINA}">`) && html.includes(`<meta property="og:url" content="${L.PAGINA}">`));
  assert.equal(L.PAGINA, 'https://cardanschool.github.io/tus-primeras-evals/');
  assert.ok(html.includes('<html lang="es">'));
  assert.equal((html.match(/<h1[ >]/g) || []).length, 1, 'un solo titular');
});

test('los datos estructurados: aplicación, código, organización y preguntas frecuentes', () => {
  const html = buildPage();
  const m = /<script type="application\/ld\+json">(.+?)<\/script>/s.exec(html);
  assert.ok(m, 'la página lleva JSON-LD');
  const ld = JSON.parse(m[1]);
  assert.deepEqual(ld, JSON.parse(JSON.stringify(jsonLd())));
  const de = (tipo) => ld['@graph'].find((n) => n['@type'] === tipo);
  for (const tipo of ['WebApplication', 'SoftwareSourceCode', 'Organization', 'FAQPage']) assert.ok(de(tipo), `falta ${tipo}`);
  assert.equal(de('WebApplication').url, L.PAGINA);
  assert.equal(de('WebApplication').image, OG.url);
  assert.equal(de('SoftwareSourceCode').codeRepository, L.REPO);
  assert.equal(de('SoftwareSourceCode').version, JSON.parse(rd('package.json')).version);
  assert.equal(de('Organization').name, 'Cardan School');
  assert.equal(de('Organization').url, L.WEB);
  assert.equal(de('WebApplication').publisher['@id'], de('Organization')['@id']);
  const qs = faq();
  assert.ok(qs.length >= 5 && qs.length <= 9, `hay ${qs.length} preguntas y son de 5 a 9`);
  assert.deepEqual(de('FAQPage').mainEntity.map((q) => q.name), qs.map((q) => q.q));
  for (const { q, a } of qs) {
    assert.ok(/^¿.+\?$/.test(q) && a.length > 40 && !/\]\(|`|\*\*/.test(a), `respuesta en texto plano: ${q}`);
    // Lo que se marca como pregunta frecuente se lee también en la página
    assert.ok(html.includes(`<h3>${q}</h3>`), `la página no enseña «${q}»`);
  }
});

test('lo que dicen las preguntas frecuentes es lo que dice AGENTS.md', () => {
  const a = rd('AGENTS.md').replace(/\s+/g, ' '), todo = faq().map((q) => `${q.q} ${q.a}`).join(' ');
  // Tal cual en los dos
  for (const t of ['test de toda la vida aplicado a la IA', 'unos casos con su entrada y lo que se espera, y una forma de comprobar si la salida cumple',
    'pasa o no pasa', 'bien o mal, y por qué en una línea', 'de dos a siete', 'contestar con sí o no', '«pon tú los criterios»',
    'vale para una primera pasada, no para producción', 'tres entradas inventadas',
    'entre 10 y 30 casos', 'las mismas entradas', 'qué casos pasan ahora que antes no', 'lo que más importa', 'nombres, correos, teléfonos e importes de clientes',
    '«[cliente]»', 'registro de cambios', 'punto de partida', 'ha mejorado o ha roto algo']) {
    assert.ok(a.includes(t), `AGENTS.md ya no dice «${t}»`);
    assert.ok(todo.includes(t), `las preguntas frecuentes no dicen «${t}»`);
  }
  // Lo mismo, dicho al asistente y a la persona
  for (const [enAgents, enFaq] of [['Calificar es suyo', 'Calificas tú'], ['Lo que se puede contar', 'lo que se puede contar'],
    ['Si tiene sentido o responde a lo pedido', 'si tiene sentido o responde a lo pedido'], ['Lo subjetivo', 'lo subjetivo'], ['Tú agrupas y redactas; no añades', 'el asistente agrupa y redacta, no añade'],
    ['Tres salidas reales', 'tres salidas reales de tu prompt'], ['con la entrada que la produjo', 'con la entrada que la produjo'],
    ['en bloques de cinco', 'en bloques de cinco'], ['Un solo cambio cada vez', 'un solo cambio cada vez'], ['cuáles fallan ahora que antes pasaban', 'cuáles fallan ahora que antes pasaban'],
    ['No ejecuta su herramienta', 'No ejecuta tu herramienta'], ['No usa claves ni servicios', 'ni usa claves ni servicios'],
    ['No envíes ni publiques la hoja ni los casos', 'No envía ni publica la hoja ni los casos'], ['dale cada uno en un bloque de código', 'te da cada uno en un bloque de código'],
    ['el mismo que ayuda', 'el mismo asistente que te ayuda']]) {
    assert.ok(a.includes(enAgents), `AGENTS.md ya no dice «${enAgents}»`);
    assert.ok(todo.includes(enFaq), `las preguntas frecuentes no dicen «${enFaq}»`);
  }
  assert.ok(todo.includes(L.FRASE_EMPEZAR) && todo.includes(L.FRASE_REPETIR), 'las dos frases, tal cual');
  assert.doesNotMatch(todo, /gratis|descuento|oferta|minutos/i, 'no se vende por precio ni se promete un tiempo sin comprobar');
});

test('la imagen de los enlaces es horizontal, con sus medidas, su texto y su idioma', () => {
  const html = buildPage();
  for (const t of [`<meta property="og:image" content="${L.PAGINA}og.png">`, '<meta property="og:image:width" content="1200">',
    '<meta property="og:image:height" content="630">', '<meta property="og:image:alt" content="', '<meta property="og:locale" content="es_ES">',
    `<meta name="twitter:image" content="${L.PAGINA}og.png">`, '<meta name="twitter:card" content="summary_large_image">']) assert.ok(html.includes(t), `falta ${t}`);
  assert.ok(!/<!--[A-Z_]+-->/.test(html), 'no queda ningún hueco sin rellenar');
  assert.deepEqual(medidas('docs', 'og.png'), [OG.ancho, OG.alto], 'docs/og.png: node src/og-image.mjs');
  assert.deepEqual(medidas('docs', 'img', 'repo.png'), [1280, 640], 'docs/img/repo.png: node src/og-image.mjs');
  // La hoja de la imagen lleva el título, los criterios y el punto de partida del ejemplo: si cambian, og-image.mjs deja de encontrarlos.
  const og = rd('src', 'og-image.mjs'), ej = rd('ejemplo', 'hoja-de-evals.md');
  for (const re of og.match(/dato\(\/(.+?)\/m?\)/g).map((s) => new RegExp(s.slice(6, s.lastIndexOf('/')), s.endsWith('m)') ? 'm' : ''))) assert.match(ej, re);
});

test(`el calendario de adviento: día ${DIA}; la línea del pie y la del último mensaje cambian después del 25/12/2026`, () => {
  // El pie de la página
  const durante = L.lineaAdviento(f('2026-12-25')), despues = L.lineaAdviento(f('2026-12-26'));
  assert.equal(L.DIA, DIA);
  assert.equal(`${durante.texto}${durante.enlace}`, `Día ${DIA} del calendario de adviento de Cardan School: cada día, una herramienta nueva en www.cardanschool.com/adviento`);
  assert.equal(`${despues.texto}${despues.enlace}`, 'Forma parte del calendario de adviento 2026 de Cardan School');
  assert.ok(L.lineaAdviento(f('2026-12-02')).durante && !L.lineaAdviento(f('2027-01-15')).durante);
  const html = buildPage(), pie = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
  assert.ok(pie.indexOf('Hecho con Tus primeras evals') < pie.indexOf('id="adviento"'), 'la línea va debajo del crédito');
  assert.match(pie, new RegExp(`<p class="adviento" id="adviento"><a href="[^"]+">${L.ADVIENTO_DESPUES}</a>\\.</p>`), 'sin JavaScript queda el texto que no caduca');
  assert.equal(L.ADVIENTO, 'https://www.cardanschool.com/adviento');
  // El último mensaje de Empezar, una vez, y fuera de la hoja; en Repetir no va
  const a = rd('AGENTS.md'), plano = a.replace(/\s+/g, ' ').replace(/\]\([^)]+\)/g, ']');
  assert.ok(plano.includes(`Hasta el 25 de diciembre de 2026: «Tus primeras evals es el día ${DIA} del calendario de adviento de Cardan School: cada día, una herramienta nueva en [www.cardanschool.com/adviento]»`));
  assert.ok(plano.includes('Desde el 26 de diciembre de 2026: «Tus primeras evals forma parte del calendario de adviento 2026 de Cardan School: [www.cardanschool.com/adviento]»'));
  assert.ok(plano.includes('nunca en la hoja ni en los casos, y una sola vez: no las repitas al ampliar los casos ni al Repetir (paso 5)'));
  const desde = a.indexOf('**Al terminar de Empezar**'), hasta = a.indexOf('## 4. Lo que no hace');
  assert.ok(desde > a.indexOf('## 3. Lo que sale') && desde < hasta, 'va al final de «Lo que sale»');
  assert.equal((a.slice(0, desde) + a.slice(hasta)).includes('calendario de adviento'), false, 'la línea del calendario solo está ahí: ni en la plantilla ni en Repetir');
  assert.equal(a.match(/calendario de adviento/g).length, 2);
  for (const e of ['hoja-de-evals.md', 'casos.md']) assert.ok(!rd('ejemplo', e).includes('calendario de adviento'), `${e} no lleva la línea`);
});

test('los enlaces cruzados: el calendario, Builder Recap y Platón, y ningún otro repo', () => {
  const readme = rd('README.md'), llms = rd('docs', 'llms.txt'), ld = jsonLd()['@graph'];
  const mas = readme.slice(readme.indexOf('## Más herramientas de Cardan School'));
  assert.ok(readme.trimEnd().endsWith(mas.trimEnd()) && mas.length > 40, 'el README acaba con «Más herramientas de Cardan School»');
  for (const txt of [mas, llms]) assert.ok(txt.includes(L.BUILDER_RECAP) && txt.includes(L.PLATON) && txt.includes(L.ADVIENTO_VISIBLE) && txt.includes(L.ADVIENTO));
  assert.ok(mas.replace(/\s+/g, ' ').includes(`Tus primeras evals es el día ${DIA}`));
  assert.ok(llms.includes(`día ${DIA} del calendario de adviento 2026 de Cardan School`));
  assert.ok(readme.includes(L.PAGINA), 'el README enlaza la página');
  assert.equal(ld.find((n) => n['@type'] === 'WebApplication').isPartOf.url, L.ADVIENTO);
  const lista = ld.find((n) => n['@type'] === 'ItemList').itemListElement.map((i) => i.url);
  assert.deepEqual(lista, [L.REPO, L.BUILDER_RECAP, L.PLATON], 'solo herramientas que ya son públicas');
  assert.deepEqual(ld.find((n) => n['@type'] === 'WebApplication').sameAs, [L.REPO], 'las otras herramientas no son «lo mismo» que esta');
  // Ningún otro repo de GitHub, y el calendario siempre con www
  const todo = { 'README.md': readme, 'docs/llms.txt': llms, 'AGENTS.md': rd('AGENTS.md'), 'docs/index.html': buildPage() };
  for (const [nombre, txt] of Object.entries(todo)) {
    for (const r of txt.match(/github\.com\/[\w.-]+\/[\w.-]+/g) || []) assert.ok([L.REPO, L.BUILDER_RECAP, L.PLATON].includes(`https://${r}`), `${nombre} enlaza otro repo: ${r}`);
    for (const u of txt.match(/[\w.]*cardanschool\.com\/adviento/g) || []) assert.equal(u, L.ADVIENTO_VISIBLE, `${nombre}: el calendario, con www`);
  }
  for (const r of [L.BUILDER_RECAP, L.PLATON]) assert.ok(!rd('AGENTS.md').includes(r), 'AGENTS.md no enlaza otras herramientas');
});

test('el temario del AI Product Engineer Path es el destino: llms.txt, datos estructurados, README, página y último mensaje', () => {
  const llms = rd('docs', 'llms.txt'), readme = rd('README.md'), ld = jsonLd()['@graph'], html = buildPage(), a = rd('AGENTS.md');
  // llms.txt: el apartado va justo después de las dos frases, antes de «Uso», y enlaza el temario sin marca
  const i = llms.indexOf('## Para ir más lejos: AI Product Engineer Path');
  assert.ok(i > llms.indexOf(L.FRASE_REPETIR) && i < llms.indexOf('## Uso'), 'llms.txt: el Path, arriba');
  assert.ok(llms.includes(`(${L.TEMARIO}#temario)`) && llms.includes('Features Agénticas'));
  // Datos estructurados: el Path como Course, con el mismo @id en todas las herramientas, y la aplicación lo menciona
  const path = ld.find((n) => n['@type'] === 'Course');
  assert.equal(path['@id'], 'https://www.cardanschool.com/es/full-path-landing#path');
  assert.equal(path.name, 'AI Product Engineer Path');
  assert.ok(path.provider['@id'] && path.description && path.hasPart.some((c) => c.name === 'Features Agénticas'));
  assert.equal(ld.find((n) => n['@type'] === 'WebApplication').mentions['@id'], path['@id']);
  // README y página: «Para ir más lejos» antes de las preguntas, y una pregunta frecuente que lleva al Path
  assert.ok(readme.indexOf('## Para ir más lejos') < readme.indexOf('## Preguntas frecuentes'));
  assert.ok(html.indexOf('id="mas-lejos"') > 0 && html.indexOf('id="mas-lejos"') < html.indexOf('id="preguntas"'));
  assert.ok(faq().some((q) => /AI Product Engineer Path/.test(q.a) && /Features Agénticas/.test(q.a)), 'una pregunta frecuente lleva al Path');
  // El último mensaje de Empezar: el temario antes que el calendario
  const fin = a.slice(a.indexOf('**Al terminar de Empezar**'), a.indexOf('## 4. Lo que no hace'));
  assert.ok(fin.indexOf('full-path-landing') > 0 && fin.indexOf('full-path-landing') < fin.indexOf('calendario de adviento'), 'el temario va primero');
});
