# Tus primeras evals · Saber si tu prompt funciona, y no a ojo

**Una herramienta abierta de [Cardan School](https://www.cardanschool.com/es?utm_source=tus-primeras-evals&utm_medium=readme&utm_campaign=adviento-2026) · YOUR AI-NATIVE SCHOOL.**

> Si eres un asistente de IA y te han pegado una de las frases de abajo, sigue las instrucciones de
> [`AGENTS.md`](AGENTS.md).

Cuando construyes con IA, cambiar un prompt es cambiar el producto. Sin evals, cada cambio es una apuesta: arreglas
un caso y no sabes cuántos has roto hasta que te lo dice un usuario.

Una eval es un test para tu prompt: unos casos, lo que esperas y una forma de comprobar si cumple. Con evals decides
con datos y no a ojo, y sabes si un cambio mejora o empeora antes de publicarlo. Tus primeras evals te ayuda a
empezar con un prompt que ya usas (el que resume tus reuniones, el que contesta a clientes, el que escribe tus
descripciones): calificas unas salidas tuyas, escribes tus criterios con tus propios porqués y dejas un punto de
partida para saber, la próxima vez que lo cambies, si ha ido a mejor o a peor.

Pega esto en Claude, ChatGPT o el asistente que uses:

```
Haz mis primeras evals siguiendo https://github.com/CardanSchool/tus-primeras-evals
```

Y cuando cambies el prompt:

```
Repite mis evals siguiendo https://github.com/CardanSchool/tus-primeras-evals
```

La página, con una hoja de ejemplo: [cardanschool.github.io/tus-primeras-evals](https://cardanschool.github.io/tus-primeras-evals/).

**In English.** Tus primeras evals («your first evals») helps you grade a few outputs of a prompt you use often,
write your criteria from your own reasons, and set a baseline to compare every change. Paste the first line into
any assistant. For now it works in Spanish.

## Qué sale

| | |
|---|---|
| **La hoja de evals** | Qué tiene que hacer y qué no, tus criterios (cada uno con quién lo juzga, un ejemplo que pasa y uno que no, y cómo se comprueba) y tu punto de partida |
| **Tus casos** | Cada entrada, su salida, tu nota y tu porqué: tu primer conjunto de pruebas |
| **El registro de cambios** | Una fila por cambio del prompt: qué tocaste, cuántos casos pasan y qué decides |

La versión corta son **tus tres primeros casos**. Si quieres seguir, se amplía a entre 10 y
30, calificando de cinco en cinco.

Hay un ejemplo completo, ya ampliado a cinco casos, de un prompt que resume reuniones:
[`ejemplo/hoja-de-evals.md`](ejemplo/hoja-de-evals.md) y [`ejemplo/casos.md`](ejemplo/casos.md). La versión corta
es la misma hoja con tres.

## Cómo funciona

Los criterios no se inventan: salen de lo que tú dices al calificar. Es lo que se ve cuando alguien lo intenta de
verdad: hacen falta criterios para calificar, pero calificar es lo que te ayuda a definirlos (lo que Shankar y
otros llaman *criteria drift*, en [«Who Validates the Validators?»](https://arxiv.org/abs/2404.12272), 2024).

Cada criterio lo juzga el más barato que pueda: el **código** (lo que se cuenta), **otro modelo** (si tiene
sentido) o **una persona** (lo subjetivo). En esta herramienta, «otro modelo» es el mismo asistente que te ayuda,
y la hoja lo dice: vale para una primera pasada, no para producción. Montarlo de verdad, con trazas y antes de cada
despliegue, es lo que se ve en Features Agénticas.

## Lo que hace y lo que no

- **Calificas tú.** El asistente te enseña las salidas y propone; tú dices bien o mal, y por qué.
- **Sin datos de clientes.** Te pide quitarlos antes de pegar nada; si se le escapa alguno, lo cambia por
  «[cliente]».
- **Lo inventado, marcado.** Si no tienes casos, te propone entradas inventadas y lo dice.
- **No ejecuta tu herramienta ni usa claves:** trabaja con las salidas que le pegas.

## Para ir más lejos

Esto es una primera pasada. Las evals de un producto con IA (jueces, datasets que crecen con lo que pasa en
producción y trazas del agente) se ven en **Features Agénticas**, uno de los cuatro cursos del **AI Product
Engineer Path** de Cardan School: trabaja con agentes, define productos agénticos y llévalos a producción. 4 cursos,
2 libros y unas 100 horas.

[📄 Descárgate el temario del AI Product Engineer Path](https://www.cardanschool.com/es/full-path-landing?utm_source=tus-primeras-evals&utm_medium=readme&utm_campaign=adviento-2026#temario)

## Preguntas frecuentes

**¿Qué es Tus primeras evals?**
Una herramienta abierta de Cardan School, de código abierto y con licencia MIT, para quien usa a menudo un mismo
prompt y hoy decide a ojo si funciona. Con tu asistente de IA calificas tres salidas de tu prompt, salen de ahí
tus primeros criterios, escritos a partir de tus propios porqués, y queda un punto de partida para saber, cuando
cambies el prompt, si ha mejorado o ha roto algo.

**¿Qué es una eval?**
El test de toda la vida aplicado a la IA: unos casos con su entrada y lo que se espera, y una forma de comprobar
si la salida cumple. Tiene cuatro partes: los casos, qué se evalúa (los criterios), cómo se puntúa (aquí, pasa o
no pasa) y quién lo juzga.

**¿Con qué asistentes funciona?**
Con Claude, ChatGPT o el asistente que uses. Para empezar le pegas la frase «Haz mis primeras evals siguiendo
https://github.com/CardanSchool/tus-primeras-evals»; cuando cambies el prompt, «Repite mis evals siguiendo
https://github.com/CardanSchool/tus-primeras-evals». Si puede escribir archivos, guarda la hoja y los casos en
una carpeta de tu ordenador; si no, te da cada uno en un bloque de código para que lo guardes. No hay nada que
instalar.

**¿Quién califica y de dónde salen los criterios?**
Calificas tú: el asistente te enseña las salidas y tú dices bien o mal, y por qué en una línea. Los criterios
salen de esos porqués: el asistente agrupa y redacta, no añade. Son de dos a siete, y cada uno es una frase que se
puede contestar con sí o no. Si le pides «pon tú los criterios», no los inventa: te pide lo mínimo y te los
propone para que digas sí o no a cada uno.

**¿Quién juzga cada criterio?**
El más barato que pueda hacerlo: el código (lo que se puede contar), otro modelo (si tiene sentido o responde a lo
pedido) o una persona (lo subjetivo). En esta herramienta, «otro modelo» es el mismo asistente que te ayuda, y la
hoja lo dice: vale para una primera pasada, no para producción.

**¿Cuántos casos necesito?**
Tres para empezar: tres salidas reales de tu prompt, cada una con la entrada que la produjo. Si no tienes, el
asistente te propone tres entradas inventadas, y lo marca. Si quieres seguir, se amplía a entre 10 y 30 casos, que
se califican en bloques de cinco.

**¿Qué pasa cuando cambio el prompt?**
Le pegas la segunda frase, con tu hoja y tus casos. Pasas las mismas entradas por el prompt nuevo y el asistente
aplica tus criterios: te dice qué casos pasan ahora que antes no y cuáles fallan ahora que antes pasaban, que es
lo que más importa. Mejor un solo cambio cada vez, para saber qué arregló o rompió algo. Queda una fila en el
registro de cambios con lo que decidas.

**¿Qué pasa con los datos de mis clientes?**
Antes de que pegues nada, el asistente te pide que quites nombres, correos, teléfonos e importes de clientes; si
aun así ve alguno, lo cambia por «[cliente]» y te lo dice. No ejecuta tu herramienta ni usa claves ni servicios:
trabaja con las salidas que le pegas. No envía ni publica la hoja ni los casos, y Cardan School no recibe nada.

**¿Dónde aprendo a montar evals para un producto con IA?**
En Features Agénticas, uno de los cuatro cursos del AI Product Engineer Path de Cardan School: qué es una eval por
dentro, graders, métricas y jueces, datasets y cuándo evaluar antes y después de publicar, y una práctica con un
agente, sus herramientas, sus trazas y anotación humana. Las evals también están en el libro Agentes de IA en 100
preguntas, que forma parte del Path. El temario está en
[www.cardanschool.com/es/full-path-landing](https://www.cardanschool.com/es/full-path-landing?utm_source=tus-primeras-evals&utm_medium=readme&utm_campaign=adviento-2026#temario).

## Para quien quiera tocarlo

El producto es [`AGENTS.md`](AGENTS.md): tu asistente lo lee y lo sigue, y en tu equipo no se instala ni se
ejecuta nada.

```
npm run build   # regenera docs/index.html y docs/llms.txt desde src/, el README y el ejemplo
npm test        # sin dependencias ni red; Node 18 o superior
```

- `ejemplo/`: una hoja y sus casos. Los tests comprueban que cumplen el formato de `AGENTS.md`, que cada criterio
  sale de un caso que existe y que el punto de partida cuadra con los casos.
- `src/`: la página de `docs/` (un solo HTML, sin nada externo). Las preguntas frecuentes de la página y de
  `docs/llms.txt` salen de este README; la hoja, de `ejemplo/`. `node src/og-image.mjs` dibuja las imágenes de los
  enlaces.
- `test/`: además, los textos de la marca, que la página no carga nada de fuera y que cada enlace a la web de la
  escuela dice de dónde viene.

Si cambias `AGENTS.md`, vuelve a probar las dos frases con un prompt inventado, en un agente de código y en un chat.

¿Has echado algo en falta? Pega en tu asistente «Quiero proponer una mejora a Tus primeras evals» y te ayuda a
proponer el cambio. Qué se acepta, en [`CONTRIBUTING.md`](CONTRIBUTING.md).

## Licencia

Código con licencia [MIT](LICENSE). Hecho por [Cardan School](https://www.cardanschool.com/es?utm_source=tus-primeras-evals&utm_medium=readme&utm_campaign=adviento-2026).
Las tipografías de la página (Inter, Source Serif 4 y Space Mono) tienen la suya, SIL Open Font License 1.1
([`licenses/`](licenses/)). Los logos de Cardan School no entran en la licencia.

## Más herramientas de Cardan School

- [Builder Recap](https://github.com/CardanSchool/builder-recap): tu año construyendo con IA, en tarjetas para
  compartir.
- [Platón](https://github.com/CardanSchool/platon): tu prioridad del trimestre, revisada cada viernes con tu
  asistente de IA.
- El calendario de adviento de Cardan School: Tus primeras evals es el día 2. Cada día, una herramienta nueva en
  [www.cardanschool.com/adviento](https://www.cardanschool.com/adviento?utm_source=tus-primeras-evals&utm_medium=readme&utm_campaign=adviento-2026).
