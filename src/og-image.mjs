// Dibuja las dos imágenes que no salen de la página: `docs/og.png` (1200 × 630, la que enseñan las redes y los
// buscadores al enlazar la página) y `docs/img/repo.png` (1280 × 640, la vista previa del repo en GitHub, que se
// sube a mano en Ajustes). Las dos llevan una hoja con los criterios y el punto de partida de la hoja de `ejemplo/`,
// leídos del propio ejemplo.
// Sin dependencias: monta una página con las tipografías y los logos del repo y la fotografía con el Chrome (o
// Edge) del equipo en modo headless. Solo hace falta volver a lanzarlo si cambia el texto, la marca o el ejemplo:
//   node src/og-image.mjs            (o CHROME=<ruta al navegador> node src/og-image.mjs)
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const rd = (f) => fs.readFileSync(path.join(here, 'app', f), 'utf8');
const docs = path.join(here, '..', 'docs');
const ASSETS = new Function('window', rd('assets.js') + '; return window.ASSETS;')({});
const b64 = (buf, tipo) => `data:${tipo};base64,${Buffer.from(buf).toString('base64')}`;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// Los colores de la página (`estilo.css`): papel, tinta y un solo acento.
const TINTA = '#1A1714', PAPEL = '#F2EDE6', BLANCO = '#FFFFFF', APAGADO = '#6B6560', RAYA = '#DCD4C9', ACENTO = '#C4693A';
const gimbal = b64(rd('gimbal-fondo.svg').replace(/color="[^"]+"/, `color="${ACENTO}"`), 'image/svg+xml');

// Lo que enseña la hoja, del ejemplo: si el ejemplo cambia, la imagen cambia con él.
const ejemplo = fs.readFileSync(path.join(here, '..', 'ejemplo', 'hoja-de-evals.md'), 'utf8').replace(/\r\n/g, '\n');
const dato = (re) => { const m = re.exec(ejemplo); if (!m) throw new Error(`El ejemplo ya no dice ${re}`); return m.slice(1); };
const [titulo] = dato(/^# Mis primeras evals: (.+)$/m);
const [pasan, casos] = dato(/\n(\d+) de (\d+) casos pasan todos los criterios/);
// Las filas de «Criterios»: número, criterio (sin lo que va entre paréntesis) y quién lo juzga.
const criterios = ejemplo.split('## Criterios')[1].split('\n## ')[0].split('\n').filter((l) => /^\| \d+ \|/.test(l))
  .map((l) => l.split('|').slice(1, -1).map((c) => c.trim())).map(([n, texto, juez]) => ({ n, texto: texto.replace(/ \([^)]*\)$/, ''), juez }));
if (criterios.length < 2) throw new Error('El ejemplo ya no tiene la tabla de criterios como se esperaba');

// `k` escala todo desde el lienzo de 1200 × 630.
const html = (w, h) => { const k = w / 1200, px = (n) => `${Math.round(n * k)}px`; return `<!doctype html><html lang="es"><head><meta charset="utf-8"><style>${rd('fonts.css')}
*{margin:0;box-sizing:border-box}
html,body{width:${w}px;height:${h}px;overflow:hidden;background:${PAPEL}}
.c{position:relative;width:${w}px;height:${h}px;padding:${px(52)} ${px(72)};color:${TINTA};font-family:Inter,sans-serif;overflow:hidden;
  background-image:linear-gradient(rgba(26,23,20,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(26,23,20,.045) 1px,transparent 1px);background-size:${px(72)} ${px(72)}}
.bg{position:absolute;width:${px(760)};height:${px(760)};right:${px(-270)};top:${px(-40)};opacity:.07}
.mk{position:absolute;width:${px(34)};height:${px(34)};border-color:rgba(26,23,20,.35);border-style:solid;border-width:0}
.tl{top:${px(24)};left:${px(24)};border-top-width:1px;border-left-width:1px}.tr{top:${px(24)};right:${px(24)};border-top-width:1px;border-right-width:1px}
.bl{bottom:${px(24)};left:${px(24)};border-bottom-width:1px;border-left-width:1px}.br{bottom:${px(24)};right:${px(24)};border-bottom-width:1px;border-right-width:1px}
header img{position:relative;height:${px(34)}}
.mono{position:relative;margin-top:${px(58)};font-family:"Space Mono",monospace;font-size:${px(16)};letter-spacing:.18em;text-transform:uppercase;color:${APAGADO}}
h1{position:relative;margin-top:${px(18)};font-family:"Source Serif 4",serif;font-weight:700;font-size:${px(60)};line-height:1.06;letter-spacing:-.01em;max-width:${px(560)}}
h1 em{font-style:normal;color:${ACENTO}}
p.sub{position:relative;margin-top:${px(24)};font-size:${px(23)};line-height:1.4;color:${APAGADO};max-width:${px(540)}}
.url{position:absolute;left:${px(72)};bottom:${px(50)};font-family:"Space Mono",monospace;font-weight:700;font-size:${px(18)};letter-spacing:.06em;color:${ACENTO}}
.hoja{position:absolute;right:${px(84)};top:${px(64)};width:${px(410)};padding:${px(28)} ${px(30)} ${px(24)};border:1px solid ${RAYA};background:${BLANCO}}
.hoja .r{font-family:"Space Mono",monospace;font-size:${px(11.5)};letter-spacing:.14em;text-transform:uppercase;color:${APAGADO}}
.hoja .t{margin-top:${px(8)};font-family:"Source Serif 4",serif;font-weight:700;font-size:${px(24)};line-height:1.15}
.hoja ol{list-style:none;margin-top:${px(16)}}
.hoja li{display:grid;grid-template-columns:${px(22)} 1fr;column-gap:${px(4)};padding:${px(9)} 0;border-top:1px solid ${RAYA};font-size:${px(14.5)};line-height:1.35}
.hoja li i{font-style:normal;font-family:"Space Mono",monospace;font-size:${px(12)};color:${APAGADO};padding-top:${px(1)}}
.hoja li b{display:block;margin-top:${px(3)};font-weight:400;font-family:"Space Mono",monospace;font-size:${px(10.5)};letter-spacing:.12em;text-transform:uppercase;color:${APAGADO}}
.hoja .pp{padding-top:${px(14)};border-top:1px solid ${TINTA}}
.hoja .pp strong{display:block;margin-top:${px(4)};font-family:"Source Serif 4",serif;font-weight:700;font-size:${px(26)};line-height:1.1}
.hoja .inv{margin-top:${px(12)};font-family:"Space Mono",monospace;font-size:${px(10.5)};letter-spacing:.06em;color:${APAGADO}}
</style></head><body><div class="c">
<img class="bg" src="${gimbal}" alt="">
<i class="mk tl"></i><i class="mk tr"></i><i class="mk bl"></i><i class="mk br"></i>
<header><img src="${ASSETS.lockupInk}" alt="Cardan School"></header>
<p class="mono">Tus primeras evals</p>
<h1>Saber si tu prompt funciona, <em>y no a ojo.</em></h1>
<p class="sub">Calificas unas salidas, salen tus criterios y queda un punto de partida para cada cambio.</p>
<span class="url">www.cardanschool.com</span>
<div class="hoja">
  <p class="r">Hoja de evals</p>
  <p class="t">${esc(titulo[0].toUpperCase() + titulo.slice(1))}</p>
  <ol>
${criterios.map((c) => `    <li><i>${esc(c.n)}</i><span>${esc(c.texto)}<b>${esc(c.juez)}</b></span></li>`).join('\n')}
  </ol>
  <div class="pp"><span class="r">Punto de partida</span><strong>${esc(pasan)} de ${esc(casos)} casos pasan</strong></div>
  <p class="inv">Ejemplo inventado</p>
</div>
</div></body></html>`; };

const browsers = [process.env.CHROME,
  'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
const browser = browsers.find((b) => b && fs.existsSync(b));
if (!browser) { console.error('No encuentro Chrome ni Edge: pásame la ruta con CHROME=<ruta>.'); process.exit(1); }

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'evals-og-'));
fs.mkdirSync(path.join(docs, 'img'), { recursive: true });
for (const [w, h, out] of [[1200, 630, path.join(docs, 'og.png')], [1280, 640, path.join(docs, 'img', 'repo.png')]]) {
  const page = path.join(dir, `${w}.html`);
  fs.writeFileSync(page, html(w, h));
  execFileSync(browser, ['--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1',
    `--window-size=${w},${h}`, '--virtual-time-budget=3000', `--user-data-dir=${path.join(dir, 'perfil')}`,
    `--screenshot=${out}`, 'file:///' + page.replace(/\\/g, '/')], { stdio: 'ignore' });
  console.log(`${w} × ${h} → ${path.relative(path.join(here, '..'), out)}`);
}
fs.rmSync(dir, { recursive: true, force: true });
