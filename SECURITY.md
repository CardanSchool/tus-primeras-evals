# Seguridad

Si encuentras un fallo de seguridad (por ejemplo, una forma de que el asistente que sigue estas instrucciones
copie datos de clientes en la hoja o envíe algo por su cuenta), **no abras un issue público**. Usa «Report a
vulnerability» en la pestaña Security de este repositorio: el informe nos llega solo a nosotros.

Lo que la herramienta promete, y que está escrito como tests:

- En tu equipo no se ejecuta nada: el repo son instrucciones (`AGENTS.md`), un ejemplo y sus tests. El código de
  `src/` solo monta la página de `docs/`, que no guarda ni envía nada.
- Las instrucciones piden quitar los datos de clientes antes de pegar nada, no usan claves ni servicios y solo
  guardan la hoja y los casos si la persona lo pide.
- Ninguna hoja ni caso de quien la usa entra en este repo.

Respondemos en cuanto podamos y te contamos qué vamos a hacer.
