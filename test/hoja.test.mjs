// La hoja y los casos de ejemplo cumplen el formato de AGENTS.md y cuadran entre sí: cada criterio sale de un caso,
// cada ejemplo citado está en la salida de su caso y el punto de partida cuadra con las notas.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = (...p) => fs.readFileSync(path.join(root, ...p), 'utf8').replace(/\r\n/g, '\n');

// El pie enlaza la web de la escuela diciendo que viene de una hoja (test/enlaces.test.mjs comprueba la dirección).
const PIE = 'Hecho con Tus primeras evals · Cardan School · [www.cardanschool.com](https://www.cardanschool.com/es?utm_source=tus-primeras-evals&utm_medium=hoja&utm_campaign=adviento-2026)';
const APARTADOS = ['## Qué tiene que hacer', '## Qué no debe hacer nunca', '## Criterios', '## Cómo se comprueba cada uno', '## Punto de partida', '## Registro de cambios'];
const JUECES = ['Código', 'Otro modelo', 'Una persona'];

const hoja = rd('ejemplo', 'hoja-de-evals.md');
const casosMd = rd('ejemplo', 'casos.md');

// Casos: «## Caso <n> · Bien|Mal[ (inventado)]», con su entrada, su salida y su porqué.
const casos = casosMd.split(/\n(?=## Caso \d+ · )/).slice(1).map((s) => {
  const m = s.match(/^## Caso (\d+) · (Bien|Mal)( \(inventado\))?\n/);
  assert.ok(m, `cabecera de caso mal escrita: ${s.split('\n')[0]}`);
  return { n: Number(m[1]), nota: m[2], inventado: Boolean(m[3]), texto: s };
});
const caso = (n) => casos.find((c) => c.n === n);
const tramo = (desde) => {
  const i = hoja.indexOf(desde);
  assert.ok(i >= 0, `falta «${desde}»`);
  const resto = hoja.slice(i + desde.length);
  const fin = resto.search(/\n## |\n---\n/);
  return (fin < 0 ? resto : resto.slice(0, fin)).trim();
};
const criterios = tramo('## Criterios').split('\n').filter((l) => l.startsWith('|')).slice(2)
  .map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const numeros = (s) => (s.match(/\d+/g) || []).map(Number);

test('los casos: numerados en orden, cada uno con entrada, salida y porqué', () => {
  assert.ok(casos.length >= 3, 'como mínimo, los tres de la versión corta');
  casos.forEach((c, i) => {
    assert.equal(c.n, i + 1, 'numerados en orden');
    for (const p of ['**Entrada:**', '**Salida:**', '**Por qué:**']) assert.ok(c.texto.includes(p), `caso ${c.n}: falta ${p}`);
  });
});

test('la hoja tiene sus partes en orden, la cabecera cuadra con los casos y avisa del juez', () => {
  let pos = 0;
  for (const a of [...APARTADOS, '\n---\n']) {
    const i = hoja.indexOf(a, pos);
    assert.ok(i > pos, `«${a.trim()}» falta o está fuera de orden`);
    pos = i;
  }
  assert.equal(hoja.trimEnd().split('\n').at(-1), PIE);
  const cabecera = hoja.split('\n\n')[1].replace(/\n/g, ' ');
  const m = cabecera.match(/^Empezada el .+ · (\d+) casos \((\d+) inventados?\) · Juez de esta hoja: .+vale para una primera pasada, no para producción$/);
  assert.ok(m, `cabecera: ${cabecera}`);
  assert.equal(Number(m[1]), casos.length, 'número de casos');
  assert.equal(Number(m[2]), casos.filter((c) => c.inventado).length, 'número de inventados');
});

test('de dos a siete criterios, cada uno con juez y sacado de un caso que existe', () => {
  assert.ok(criterios.length >= 2 && criterios.length <= 7, `${criterios.length} criterios`);
  criterios.forEach((c, i) => {
    assert.equal(c.length, 6, `criterio ${i + 1}: ${c.length} columnas`);
    assert.equal(c[0], String(i + 1));
    assert.ok(JUECES.includes(c[2]), `criterio ${i + 1}: juez «${c[2]}»`);
    assert.match(c[5], /^Casos? \d+/, `criterio ${i + 1}: «Sale de» no nombra un caso`);
    for (const n of numeros(c[5])) assert.ok(caso(n), `criterio ${i + 1}: el caso ${n} no existe`);
  });
});

test('cada ejemplo que pasa o no pasa está en la salida del caso que nombra', () => {
  criterios.forEach((c, i) => {
    for (const ej of [c[3], c[4]]) {
      if (ej === 'falta un ejemplo') continue;
      const m = ej.match(/^Caso (\d+): (.+)$/);
      assert.ok(m, `criterio ${i + 1}: el ejemplo no dice de qué caso es: ${ej}`);
      assert.ok(caso(Number(m[1])), `criterio ${i + 1}: el caso ${m[1]} no existe`);
      for (const cita of m[2].match(/«[^»]+»/g) || []) {
        const sinPuntos = cita.slice(1, -1).replace(/…$/, '').trim();
        assert.ok(caso(Number(m[1])).texto.includes(sinPuntos), `criterio ${i + 1}: ${cita} no está en el caso ${m[1]}`);
      }
    }
  });
});

test('cómo se comprueba: uno por criterio, y los de otro modelo con su pregunta de sí o no', () => {
  const items = tramo('## Cómo se comprueba cada uno').split(/\n(?=\d+\. )/).map((s) => s.replace(/\s+/g, ' '));
  assert.equal(items.length, criterios.length, 'una línea por criterio');
  items.forEach((s, i) => {
    assert.ok(s.startsWith(`${i + 1}. ${criterios[i][2]}`), `línea ${i + 1}: no empieza por su juez (${criterios[i][2]})`);
    if (criterios[i][2] === 'Otro modelo') assert.match(s, /«[^»]+\? Responde solo sí o no\.»/, `línea ${i + 1}: sin la pregunta de sí o no`);
  });
});

test('el punto de partida cuadra con los casos y el registro empieza por la versión inicial', () => {
  const p = tramo('## Punto de partida').replace(/\s+/g, ' ');
  const m = p.match(/^(\d+) de (\d+) casos pasan todos los criterios \(([^)]+)\)\. Me basta con que pasen (\d+) de cada 10\.$/);
  assert.ok(m, `punto de partida: ${p}`);
  assert.equal(Number(m[2]), casos.length);
  const pasan = numeros(m[3]);
  assert.equal(pasan.length, Number(m[1]), 'los casos que pasan no son tantos como dice');
  for (const n of pasan) assert.equal(caso(n).nota, 'Bien', `el caso ${n} pasa todos los criterios pero la persona lo calificó mal`);
  const filas = tramo('## Registro de cambios').split('\n').filter((l) => l.startsWith('|')).slice(2);
  assert.match(filas[0], new RegExp(`\\| Versión inicial \\| ${m[1]} de ${m[2]} \\|`));
});

test('AGENTS.md describe la misma hoja', () => {
  const plantilla = rd('AGENTS.md').match(/```markdown\n([\s\S]+?)\n```/)[1];
  for (const a of [...APARTADOS, PIE, 'vale para una primera pasada, no para producción', 'Me basta con que pasen <y> de cada 10']) {
    assert.ok(plantilla.includes(a), `la plantilla no lleva «${a}»`);
  }
});
