// La página publicada es la que sale de src/, el README y el ejemplo; no llama a nada de fuera; y cuenta lo mismo
// que el repo: las dos frases, qué sale y la hoja de evals de ejemplo entera.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildPage, mdAHtml, enLinea, queSale, reglas, ejemplo, logica as L } from '../src/build.mjs';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');
// El texto que se lee: sin etiquetas, sin estilos ni scripts, con las entidades deshechas y los espacios juntos.
const texto = (html) => html.replace(/<(style|script)[\s\S]*?<\/\1>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const sinMarcas = (md) => md.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/^#{1,2} /gm, '').replace(/^\|[-| ]+\|$/gm, '').replace(/^(- |\d+\. )/gm, '')
  .replace(/^---$/gm, '').replace(/\*\*|`|\|/g, ' ').replace(/\s+/g, ' ').trim();

test('docs/index.html está al día con src/, el README y el ejemplo (si falla: npm run build)', () => {
  assert.equal(rd('docs', 'index.html'), buildPage());
});

test('la página no carga nada de fuera: solo enlaza a la escuela y a sus repos', () => {
  const html = buildPage();
  assert.ok(!/\b(fetch|XMLHttpRequest|WebSocket|EventSource|sendBeacon|importScripts)\s*\(/.test(html), 'sin llamadas de red');
  assert.ok(!/<(script|link|img|iframe)[^>]+(src|href)="(https?:)?\/\//i.test(html.replace(/<link rel="canonical"[^>]*>/, '')), 'nada se carga desde fuera');
  assert.ok(!/url\(\s*["']?https?:/i.test(html), 'el CSS no carga nada de fuera');
  assert.ok(!/localStorage|sessionStorage|indexedDB|document\.cookie/.test(html), 'no guarda nada');
  // Además de la escuela y del repo: las otras dos herramientas abiertas y el vocabulario de los datos estructurados (no se carga).
  const permitidas = [L.PAGINA, L.REPO, L.WEB, L.BUILDER_RECAP, L.PLATON, 'https://schema.org'];
  for (const u of html.match(/https?:\/\/[^\s"'<>)`»]+/g) || []) assert.ok(permitidas.some((p) => u.startsWith(p)), `dirección no prevista: ${u}`);
  for (const f of ['logica.js', 'pagina.js']) {
    assert.ok(!/innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function/.test(rd('src', 'app', f)), `${f} no usa HTML ni evalúa texto`);
  }
});

test('la página lleva las dos frases tal cual, cada una con su botón de copiar, y el crédito de la escuela', () => {
  const html = buildPage();
  for (const frase of [L.FRASE_EMPEZAR, L.FRASE_REPETIR]) for (const f of ['AGENTS.md', 'README.md']) assert.ok(rd(f).includes(frase), `${f} lleva «${frase}»`);
  assert.ok(html.includes(`<code id="frase-empezar">${L.FRASE_EMPEZAR}</code>`) && html.includes('data-copiar="frase-empezar"'));
  assert.ok(html.includes(`<code id="frase-repetir">${L.FRASE_REPETIR}</code>`) && html.includes('data-copiar="frase-repetir"'));
  assert.ok(html.indexOf('frase-empezar') < html.indexOf('frase-repetir'), 'primero la de empezar');
  const pie = html.slice(html.indexOf('<footer'), html.indexOf('</footer>'));
  assert.match(pie, /Hecho con Tus primeras evals · Cardan School · <a href="[^"]+">www\.cardanschool\.com<\/a>/, 'el crédito, como en la hoja');
  assert.ok(html.includes('alt="Cardan School · Your AI-native school"'), 'el lockup de la escuela en la cabecera');
  assert.ok(html.includes(`<a href="${L.REPO}">`) && html.includes(`<a href="${L.REPO}/blob/main/ejemplo/casos.md">`), 'enlaza el repo y los casos del ejemplo');
});

test('qué sale, lo que hace y lo que no, y la hoja de ejemplo, enteros y tal como están en el repo', () => {
  const t = texto(buildPage());
  // La hoja de ejemplo, palabra por palabra
  assert.ok(t.includes(sinMarcas(ejemplo())), 'la hoja de la página no es la de ejemplo/hoja-de-evals.md');
  // Las tres filas de «Qué sale» y las cuatro líneas de «Lo que hace y lo que no» del README
  const filas = queSale().split('\n').slice(2);
  assert.equal(filas.length, 3, 'la tabla de «Qué sale» del README tiene tres filas');
  assert.equal(reglas().split('\n').filter((l) => l.startsWith('- ')).length, 4);
  for (const md of [filas.join('\n'), reglas()]) assert.ok(t.includes(sinMarcas(md)), `falta en la página: ${sinMarcas(md).slice(0, 60)}…`);
  assert.equal((buildPage().match(/<table>/g) || []).length, 3, 'la de «Qué sale» y las dos de la hoja');
  assert.equal((buildPage().match(/<ol>/g) || []).length, 1, '«Cómo se comprueba cada uno», numerado');
});

test('lo que viene del README y del ejemplo se escapa antes de darle formato', () => {
  assert.equal(enLinea('<img src=x onerror=alert(1)> **a** `b`'), '&lt;img src=x onerror=alert(1)&gt; <strong>a</strong> <code>b</code>');
  assert.equal(enLinea('[uno](ejemplo/casos.md) y [dos](https://arxiv.org/abs/2404.12272)'),
    `<a href="${L.REPO}/blob/main/ejemplo/casos.md">uno</a> y <a href="https://arxiv.org/abs/2404.12272">dos</a>`);
  // Un enlace a la web de la escuela pasa a decir que viene de la página
  assert.equal(enLinea(`[www.cardanschool.com](${L.conUtm(L.WEB_ES, 'hoja')})`),
    `<a href="${L.conUtm(L.WEB_ES, 'pagina').replace(/&/g, '&amp;')}">www.cardanschool.com</a>`);
  const html = mdAHtml('# T\n\n## S\n\nUno\ndos.\n\n| A | B |\n|---|---|\n| 1 | 2 |\n\n| | |\n|---|---|\n| x | y |\n\n- x\n  y\n- z\n\n1. a\n   b\n2. c\n\n---\n');
  assert.equal(html, '<h3>T</h3>\n<h4>S</h4>\n<p>Uno dos.</p>\n<table>\n<thead><tr><th>A</th><th>B</th></tr></thead>\n<tbody>\n'
    + '<tr><td data-th="A">1</td><td data-th="B">2</td></tr>\n</tbody>\n</table>\n<table>\n<tbody>\n<tr><td>x</td><td>y</td></tr>\n</tbody>\n</table>\n'
    + '<ul>\n<li>x y</li>\n<li>z</li>\n</ul>\n<ol>\n<li>a b</li>\n<li>c</li>\n</ol>\n<hr>');
});
