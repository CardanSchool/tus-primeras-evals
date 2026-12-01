// Monta la página de la herramienta: un solo HTML, sin nada externo, a partir de las piezas de `src/app`, de las
// preguntas frecuentes y las tablas del README y de la hoja de `ejemplo/`. `node src/build.mjs` regenera
// `docs/index.html` y `docs/llms.txt`. Los archivos de `src/app/*.js` no son módulos: comparten ámbito.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(here, '..');
const rd = (f) => fs.readFileSync(path.join(here, 'app', f), 'utf8').replace(/\r\n/g, '\n');
const rdRaiz = (...p) => fs.readFileSync(path.join(raiz, ...p), 'utf8').replace(/\r\n/g, '\n');
const script = (code) => `<script>\n${code.replace(/<\/script/gi, '<\\/script')}\n</script>`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dataSvg = (txt) => `data:image/svg+xml;base64,${Buffer.from(txt).toString('base64')}`;

// La lógica, cargada igual que en la página: una sola fuente para Node y para el navegador.
export const logica = new Function(`${rd('logica.js')}
  return { NOMBRE, REPO, PAGINA, WEB, WEB_ES, FRASE_EMPEZAR, FRASE_REPETIR, ADVIENTO, ADVIENTO_VISIBLE, TEMARIO, ADVIENTO_DURANTE, ADVIENTO_DESPUES,
    BUILDER_RECAP, PLATON, DIA, UTM_ORIGEN, UTM_CAMPANA, UTM_MEDIOS, conUtm, lineaAdviento };`)();
const L = logica;

// --- Markdown → HTML, solo lo que usan la hoja de ejemplo y el README: títulos, párrafos, listas, tablas, negrita,
// código y enlaces. Todo el texto se escapa antes de darle formato. Un enlace relativo apunta al archivo en
// el repo; uno a la web de la escuela pasa a decir que viene de la página (en la hoja dice que viene de la hoja).
const destino = (u) => {
  if (!/^https?:/.test(u)) return `${L.REPO}/blob/main/${u}`;
  if (!u.startsWith(L.WEB)) return u;
  return L.conUtm(u.replace(/&amp;/g, '&').split('?')[0], 'pagina').replace(/&/g, '&amp;');
};
export function enLinea(md) {
  return esc(md)
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, t, u) => `<a href="${destino(u)}">${t}</a>`)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}
export function mdAHtml(md, { h1 = 'h3', h2 = 'h4' } = {}) {
  const lineas = md.replace(/\r\n/g, '\n').split('\n'), out = [];
  const celdas = (l) => l.trim().replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
  const lista = (i, re, etiqueta) => {
    const items = [];
    while (i < lineas.length && (re.test(lineas[i]) || (items.length && /^ {2,}\S/.test(lineas[i])))) {
      if (re.test(lineas[i])) items.push(lineas[i].replace(re, '')); else items[items.length - 1] += ` ${lineas[i].trim()}`;
      i++;
    }
    out.push(`<${etiqueta}>\n${items.map((t) => `<li>${enLinea(t)}</li>`).join('\n')}\n</${etiqueta}>`);
    return i;
  };
  for (let i = 0; i < lineas.length;) {
    const l = lineas[i];
    if (!l.trim()) { i++; continue; }
    if (l.startsWith('## ')) { out.push(`<${h2}>${enLinea(l.slice(3))}</${h2}>`); i++; continue; }
    if (l.startsWith('# ')) { out.push(`<${h1}>${enLinea(l.slice(2))}</${h1}>`); i++; continue; }
    if (/^---+$/.test(l.trim())) { out.push('<hr>'); i++; continue; }
    if (l.startsWith('|')) {
      const filas = []; while (i < lineas.length && lineas[i].startsWith('|')) filas.push(celdas(lineas[i++]));
      const [cab, , ...cuerpo] = filas;
      const cabecera = cab.some(Boolean) ? `<thead><tr>${cab.map((c) => `<th>${enLinea(c)}</th>`).join('')}</tr></thead>\n` : '';
      out.push(`<table>\n${cabecera}<tbody>\n${cuerpo.map((f) =>
        `<tr>${f.map((c, k) => `<td${cab[k] ? ` data-th="${esc(cab[k].replace(/\*\*/g, ''))}"` : ''}>${enLinea(c)}</td>`).join('')}</tr>`).join('\n')}\n</tbody>\n</table>`);
      continue;
    }
    if (l.startsWith('- ')) { i = lista(i, /^- /, 'ul'); continue; }
    if (/^\d+\. /.test(l)) { i = lista(i, /^\d+\. /, 'ol'); continue; }
    const parrafo = [];
    while (i < lineas.length && lineas[i].trim() && !/^(#{1,2} |\||- |\d+\. |---+$)/.test(lineas[i])) parrafo.push(lineas[i++].trim());
    out.push(`<p>${enLinea(parrafo.join(' '))}</p>`);
  }
  return out.join('\n');
}

// --- Lo que sale del README (una sola fuente): las preguntas frecuentes, la tabla de «Qué sale» y lo que hace y no. ---
const seccion = (titulo) => (rdRaiz('README.md').split(new RegExp(`^## ${titulo}\\s*$`, 'm'))[1] || '').split(/^## /m)[0];
const plano = (s) => s.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/\*\*|`/g, '').replace(/\s+/g, ' ').trim();
// Bloques «**¿Pregunta?**» + respuesta, en texto plano.
export function faq() {
  return seccion('Preguntas frecuentes').split(/\n\s*\n/).map((b) => b.trim().match(/^\*\*(¿[^*]+\?)\*\*\s*\n([\s\S]+)$/)).filter(Boolean)
    .map(([, q, a]) => ({ q: plano(q), a: plano(a) }));
}
// De «Qué sale», solo la tabla; de «Lo que hace y lo que no», solo la lista (con sus líneas de continuación).
export const queSale = () => seccion('Qué sale').split('\n').filter((l) => l.startsWith('|')).join('\n');
export const reglas = () => seccion('Lo que hace y lo que no').split('\n').filter((l) => /^(- | {2,}\S)/.test(l)).join('\n');
export const ejemplo = () => rdRaiz('ejemplo', 'hoja-de-evals.md');

// --- Para buscadores, asistentes y redes (GEO). Nada de esto carga nada: son textos y direcciones. ---
export const TITULO = 'Tus primeras evals · Saber si tu prompt funciona, y no a ojo';
export const DESCRIPCION = 'Califica unas salidas de tu prompt con tu asistente de IA, escribe tus criterios con tus porqués y deja un punto de partida '
  + 'para cada cambio. Una herramienta abierta de Cardan School.';
// Las imágenes para redes (1200 × 630) y para la vista previa del repo (1280 × 640): `node src/og-image.mjs`.
export const OG = { url: `${L.PAGINA}og.png`, ancho: 1200, alto: 630,
  alt: 'Tus primeras evals: saber si tu prompt funciona, y no a ojo. Una hoja de evals de ejemplo con sus criterios y su punto de partida, de Cardan School.' };
const CALENDARIO = 'Calendario de adviento 2026 de Cardan School';
const BUILDER_RECAP_QUE = 'Tu año construyendo con IA, en tarjetas para compartir.';
const PLATON_QUE = 'Tu prioridad del trimestre, revisada cada viernes con tu asistente de IA.';
// Los identificadores de la escuela, del Path y del calendario no llevan marca de origen: no son enlaces que se pulsen.
const ORG = { '@type': 'Organization', '@id': `${L.WEB}/#organizacion`, name: 'Cardan School', url: L.WEB, slogan: 'YOUR AI-NATIVE SCHOOL' };
// El AI Product Engineer Path: a donde lleva la herramienta. El mismo `@id` en todas las herramientas de la escuela,
// para que buscadores y asistentes vean un solo curso. Dentro, el curso que sigue a esta herramienta.
export const PATH_ID = `${L.TEMARIO}#path`;
const PATH = (org) => ({ '@type': 'Course', '@id': PATH_ID, name: 'AI Product Engineer Path', url: L.TEMARIO, inLanguage: 'es', provider: org,
  description: 'Trabaja con agentes, define productos agénticos y llévalos a producción. 4 cursos, 2 libros y unas 100 horas.',
  hasPart: [{ '@type': 'Course', name: 'Features Agénticas', provider: org,
    description: 'Diseñar, construir y operar sistemas de agentes en producción: agente frente a workflow, guardrails, seguridad y evals.' }] });

export function jsonLd() {
  const pkg = JSON.parse(rdRaiz('package.json'));
  const org = { '@id': ORG['@id'] };
  return { '@context': 'https://schema.org', '@graph': [
    { '@type': 'WebApplication', name: L.NOMBRE, url: L.PAGINA, description: DESCRIPCION, image: OG.url, inLanguage: 'es',
      applicationCategory: 'DeveloperApplication', operatingSystem: 'Cualquiera: funciona con tu asistente de IA',
      isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, publisher: org, sameAs: [L.REPO],
      mentions: { '@id': PATH_ID }, isPartOf: { '@type': 'WebPage', name: CALENDARIO, url: L.ADVIENTO, publisher: org } },
    { '@type': 'SoftwareSourceCode', name: L.NOMBRE, codeRepository: L.REPO, license: `${L.REPO}/blob/main/LICENSE`,
      version: pkg.version, programmingLanguage: 'Markdown', keywords: pkg.keywords.join(', '), author: org, description: pkg.description },
    ORG,
    PATH(org),
    { '@type': 'ItemList', name: 'Herramientas abiertas de Cardan School', itemListElement: [
      { '@type': 'ListItem', position: 1, name: L.NOMBRE, url: L.REPO },
      { '@type': 'ListItem', position: 2, name: 'Builder Recap', description: BUILDER_RECAP_QUE, url: L.BUILDER_RECAP },
      { '@type': 'ListItem', position: 3, name: 'Platón', description: PLATON_QUE, url: L.PLATON },
    ] },
    { '@type': 'FAQPage', inLanguage: 'es', mainEntity: faq().map(({ q, a }) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) },
  ] };
}

// `docs/llms.txt`: lo que un asistente necesita saber de la herramienta sin abrir la página. Sus enlaces no llevan
// marca de origen.
export function llmsTxt() {
  const repo = L.REPO.replace('https://', ''), min = (s) => `${s[0].toLowerCase()}${s.slice(1)}`;
  return `# ${L.NOMBRE}

> Tus primeras evals es una herramienta de código abierto (MIT) de Cardan School para quien usa a menudo un mismo prompt (el que resume sus reuniones, el que contesta a clientes, el que escribe sus descripciones) y hoy decide a ojo si funciona. Con el asistente de IA que ya usa (Claude, ChatGPT u otro), la persona califica tres salidas de su prompt, bien o mal y por qué; de esos porqués salen sus primeros criterios, de dos a siete, cada uno una frase que se contesta con sí o no; y queda un punto de partida para saber, cuando cambie el prompt, si ha mejorado o ha roto algo. Salen dos archivos de texto que se queda ella: la hoja de evals, con su registro de cambios, y sus casos. Califica la persona, no el asistente, y ningún criterio se inventa. En español.

Para pedírselo a un asistente hay dos frases:

- Para empezar: «${L.FRASE_EMPEZAR}».
- Cuando cambie el prompt: «${L.FRASE_REPETIR}».

## Para ir más lejos: AI Product Engineer Path

${plano(seccion('Para ir más lejos').trim().split(/\n\s*\n/)[0])}

- [Temario del AI Product Engineer Path](${L.TEMARIO}#temario): sus cursos y sus libros.

## Uso

- [Instrucciones para agentes](${L.REPO}/blob/main/AGENTS.md): lo que hace un asistente cuando le pegan una de las dos frases.
- [README](${L.REPO}/blob/main/README.md): qué sale, cómo funciona, lo que hace y lo que no, y preguntas frecuentes.
- [Hoja de evals de ejemplo](${L.REPO}/blob/main/ejemplo/hoja-de-evals.md) y [sus casos](${L.REPO}/blob/main/ejemplo/casos.md): un prompt que resume reuniones, con cinco casos. Ejemplo inventado.
- [La página](${L.PAGINA}): qué es, las dos frases para copiar y la hoja de ejemplo.

## Datos clave

- Una eval es el test de toda la vida aplicado a la IA: unos casos con su entrada y lo que se espera, y una forma de comprobar si la salida cumple. Tiene cuatro partes: los casos, qué se evalúa (los criterios), cómo se puntúa (aquí, pasa o no pasa) y quién lo juzga.
- Juzgan tres, por capas, y lo barato va primero: el código (lo que se puede contar), otro modelo (si tiene sentido o responde a lo pedido) y una persona (lo subjetivo).
- Se empieza con tres casos: tres salidas reales, cada una con su entrada. Sin casos reales, el asistente propone entradas inventadas y las marca. Para seguir, de 10 a 30 casos, calificados en bloques de cinco.
- Los criterios salen de los porqués de la persona: el asistente agrupa y redacta, no añade. Cada criterio dice quién lo juzga, cómo se comprueba, un ejemplo que pasa y uno que no, y de qué caso sale.
- «Otro modelo» es, en esta herramienta, el mismo asistente que ayuda, y la hoja lo dice: vale para una primera pasada, no para producción.
- El punto de partida es cuántos casos pasan todos los criterios, y cuántos de cada diez le bastan a la persona: lo decide ella.
- Al repetir: un solo cambio cada vez, las mismas entradas por el prompt nuevo, y qué casos fallan ahora que antes pasaban. Queda una fila en el registro de cambios.
- Sin datos de clientes: el asistente pide quitarlos antes de pegar nada y, si ve alguno, lo cambia por «[cliente]».
- No ejecuta la herramienta de la persona ni vigila nada en producción, no usa claves ni servicios y no envía ni publica la hoja ni los casos. No hay nada que instalar.
- Tus primeras evals es el día ${L.DIA} del calendario de adviento 2026 de Cardan School, que publica una herramienta nueva cada día del 1 al 25 de diciembre de 2026: [${L.ADVIENTO_VISIBLE}](${L.ADVIENTO}).
- Licencia: MIT (${repo}). Las tipografías de la página (Inter, Source Serif 4 y Space Mono) tienen la suya, SIL Open Font License 1.1.

## Preguntas frecuentes

${faq().map(({ q, a }) => `### ${q}\n\n${a}`).join('\n\n')}

## In English

Tus primeras evals ("your first evals") is an open-source (MIT) tool by Cardan School for anyone who uses the same prompt often and judges it by eye. With the AI assistant you already use (Claude, ChatGPT or another), you grade three outputs of your prompt and say why; your criteria are written from your own reasons, never made up by the assistant; and you get a baseline to tell whether the next change to the prompt made it better or broke something. To use it, tell your assistant: "${L.FRASE_EMPEZAR}". For now the instructions and the sheet are in Spanish.

## Más herramientas de Cardan School

- [Builder Recap](${L.BUILDER_RECAP}): ${min(BUILDER_RECAP_QUE)}
- [Platón](${L.PLATON}): ${min(PLATON_QUE)}
- [Calendario de adviento de Cardan School](${L.ADVIENTO}): cada día, una herramienta nueva en ${L.ADVIENTO_VISIBLE}. Tus primeras evals es el día ${L.DIA}.

## Quién lo hace

- [Cardan School](${L.WEB_ES}): YOUR AI-NATIVE SCHOOL. Enseña a construir y lanzar tu propio producto con Claude Code y agentes de IA, de la idea a producción.
`;
}

export function buildPage() {
  const A = {}; new Function('window', rd('assets.js'))({ set ASSETS(v) { Object.assign(A, v); } });
  const app = ["(() => {\n'use strict';", rd('logica.js'), rd('pagina.js'), '})();'].join('\n');
  const preguntas = faq().map(({ q, a }) => `    <div class="pregunta"><h3>${esc(q)}</h3><p>${esc(a)}</p></div>`).join('\n');
  return rd('shell.html')
    .replaceAll('<!--TITULO-->', esc(TITULO))
    .replaceAll('<!--DESCRIPCION-->', esc(DESCRIPCION))
    .replaceAll('<!--OG_IMAGEN-->', OG.url)
    .replace('<!--OG_ANCHO-->', OG.ancho).replace('<!--OG_ALTO-->', OG.alto).replace('<!--OG_ALT-->', esc(OG.alt))
    .replace('<!--JSONLD-->', () => `<script type="application/ld+json">${JSON.stringify(jsonLd()).replace(/</g, '\\u003c')}</script>`)
    .replace('<!--QUE_SALE-->', () => mdAHtml(queSale()))
    .replace('<!--EJEMPLO-->', () => mdAHtml(ejemplo()))
    .replace('<!--REGLAS-->', () => mdAHtml(reglas()))
    .replace('<!--PREGUNTAS-->', () => preguntas)
    .replace('<!--MAS_LEJOS-->', () => mdAHtml(seccion('Para ir más lejos')))
    .replace('<!--ADVIENTO-->', esc(L.conUtm(L.ADVIENTO, 'pagina'))).replace('<!--ADVIENTO_DESPUES-->', esc(L.ADVIENTO_DESPUES))
    .replaceAll('<!--PAGINA-->', L.PAGINA)
    .replaceAll('<!--WEB_ES-->', esc(L.conUtm(L.WEB_ES, 'pagina')))
    .replaceAll('<!--REPO-->', L.REPO)
    .replaceAll('<!--REPO_CORTO-->', L.REPO.replace('https://', ''))
    .replace('<!--FRASE_EMPEZAR-->', esc(L.FRASE_EMPEZAR))
    .replace('<!--FRASE_REPETIR-->', esc(L.FRASE_REPETIR))
    .replace('<!--FAVICON-->', dataSvg(rd('favicon.svg')))
    .replace('<!--GIMBAL-->', dataSvg(rd('gimbal-fondo.svg')))
    .replace('<!--LOCKUP-->', A.lockupInk)
    .replace('/*FONTS*/', () => rd('fonts.css'))
    .replace('/*CSS*/', () => rd('estilo.css'))
    .replace('<!--SCRIPTS-->', () => script(app));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const docs = path.join(raiz, 'docs');
  fs.mkdirSync(docs, { recursive: true });
  const html = buildPage();
  fs.writeFileSync(path.join(docs, 'index.html'), html);
  console.log(`docs/index.html (${Math.round(html.length / 1024)} KB)`);
  fs.writeFileSync(path.join(docs, 'llms.txt'), llmsTxt());
  console.log('docs/llms.txt');
}
