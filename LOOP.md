# Loop de Portafolio

El loop mejora el portafolio de Benjamin («La compu de Benjamin»: un escritorio Linux al estilo de GNOME, sobre la
cordillera de Santiago) de a una iteración por turno:

- lo que dice el sitio queda al día y es verdad (proyectos, repos, experiencia, notas);
- se usa bien en el teléfono, con teclado y con lector de pantalla, y carga liviano;
- cada cambio llega a `dev` con su puerta en verde, y el release lo promueve el dueño.

Lo creó la rotación de turnos-loops el 2026-12-12 con la guía `crear-loop` de skillsf99. Las decisiones que tomó
sin el dueño las confirmó él en el issue #12: `dev` es la integración, `master` el release que promueve él (y el que
despliega Vercel), y `package-lock.json` va versionado. El turno lo dispara la rotación (§«La tarea
programada»); este loop no tiene tarea propia.

## 1. Directiva vigente

Pulir y mantener lo que hay antes de sumar cosas nuevas:

1. **Verdad del contenido**: `src/datos.js` dice lo que es cierto hoy (proyectos, enlaces, fechas, cifras). Una
   cifra que envejece (repos, estrellas, edades) sale de una fuente en vivo o de un cálculo, no escrita a mano.
2. **Uso real**: teléfono, teclado, lector de pantalla y `prefers-reduced-motion`.
3. **Calidad**: pruebas de la lógica pura (`src/hora.js`, la terminal, los datos) y una build liviana.

**Nunca se toca sin un issue del dueño**: la idea (un escritorio Linux al estilo de GNOME sobre la
cordillera de Santiago), la paleta y el acento azul, sumar dependencias de ejecución (hoy solo React), datos
personales que no estén ya en el repo (correo, teléfono, dirección), `tmp.pdf`, `public/og.png` y el despliegue
(`package.json` → `deploy`, la rama `gh-pages`, Vercel). Todo el texto del sitio va en español de Chile, en el tono
del README.

## 2. Modos y turno

`python3 loop/loop.py turno` decide, sobre `origin/dev`, con esta escalera:

1. **REPARA**: la línea base de la iteración (la puerta en `origin/dev` recién salida) está roja. Arreglarla es la
   iteración entera.
2. **RAMAS**: hay una rama `loop/N` propia o varada (ajena vencida) sin fusionar: se termina (puerta, PR, merge) o
   se cierra con su motivo en la bitácora. Un reclamo ajeno vigente no se toca.
3. **PEDIDO**: un issue abierto del dueño (`OWNER`, `MEMBER` o `COLLABORATOR`) sin `loop:ignorar`,
   `loop:necesita-humano` ni `loop:en-curso`, el de número más bajo.
4. El modo con más deuda: iteraciones desde su última vez × su peso.
5. **REPOSO**: las dos últimas entradas rindieron `nada` o `loop` y `dev` no recibió cambios ajenos al loop desde
   entonces. El reposo no reclama, no escribe bitácora ni hace commit; dice qué lo despertaría.

| Modo | Peso | Qué hace | Tiene trabajo cuando |
|---|---|---|---|
| **CONTENIDO** | 3 | `src/datos.js` y los textos: proyectos que faltan o sobran, enlaces rotos, fechas, cifras escritas a mano | casi siempre: los proyectos de la cuenta cambian cada semana |
| **ACCESIBILIDAD** | 2 | teclado (foco, orden, atajos), roles y nombres para lectores de pantalla, contraste, movimiento reducido | hay una ventana, un control o un atajo sin revisar |
| **PRUEBAS** | 2 | pruebas con `node --test` en `test/` de la lógica que no es dibujo: horas y fases, órdenes de la terminal, datos | hay lógica pura sin prueba |
| **PULIDO** | 2 | detalle visual y de uso en el teléfono y el escritorio, sin cambiar la idea ni la paleta | hay un defecto que se ve |
| **RENDIMIENTO** | 1 | peso de la build, carga inicial, animaciones que cuestan | la build creció o algo se nota lento |
| **META** | 1 | el propio loop: una guarda nueva que reemplaza una nota, sin aflojar la puerta | una lección se vio dos veces o la salud lo pide |

Un modo sin trabajo de verdad no se fuerza: se anota con `Rinde: nada` y su motivo, y la próxima vez cede.

## 3. Una iteración

1. **Arranque**: worktree propio desde `origin/dev`, `python3 loop/loop.py entorno --instalar` y `python3 loop/loop.py contexto`.
2. **Reclamar**: `python3 loop/loop.py reclamar --modo <MODO>` empuja `loop/N` (sale 10 si la rama es de esta sesión: se retoma).
3. **Línea base**: `python3 loop/loop.py puerta` antes de cambiar nada. Roja → REPARA.
4. **Un cambio**, con su prueba si es lógica, y visto en el navegador si es visual.
5. **Puerta, push y PR**: la puerta en verde con todo commiteado (deja el sello), `git push -u origin HEAD:loop/N`, PR
   a `dev`.
6. **Bitácora y cierre**: la entrada en `loop/BITACORA.md` (§6), commit, push, `python3 loop/loop.py cierre N` hasta 0.
7. **Merge** con commit de merge y `python3 loop/loop.py fusionada N` en 0.

## 4. La puerta

`python3 loop/loop.py puerta`: un comando, un código (0 verde, 1 rojo, 3 entorno incompleto, que tampoco aprueba).
Nunca se encadena con otra orden (`&&`, `;`, `| tail`, `&`) ni se lee `$?` después de otra cosa: solo un `cd` puede ir
antes; una redirección (`> salida.txt 2>&1`) no es otra orden, ni el cuerpo de un heredoc. La guardia lo frena.

| Paso | Qué mira |
|---|---|
| `loop` | las pruebas de la herramienta y la guardia (`loop/test_loop.py`) |
| `check` | el validador del loop: rutas y órdenes nombradas, tabla de modos igual a la del código, prompt sin hechos, permisos y guardia |
| `pruebas` | `node --test` sobre `test/**/*.test.js`; la cantidad no baja de `loop/puerta_base.json` (trinquete) |
| `build` | `npm run build` en verde |
| `navegador` | `loop/humo.js` abre esa build con Playwright en 320 × 568, 390 × 844, 844 × 390, 768 × 1024 y 1440 × 900 y pasa por cada ventana del dock, cada ficha de proyecto y cada menú de la barra (la acostada, con el movimiento reducido); entra también por `/#supermcp` y sin JavaScript: ningún error en la consola, ninguna fila que se corte de lado sin avisar (desvanecido o «…»), ningún control sin nombre o que un clic no alcance, ningún id repetido, ningún foco que con Tab quede detrás de una ventana, ningún menú con el dock encima y ninguno que, abierto y cerrado con el teclado, pierda el foco. Antes se prueba a sí misma con una página que trae los defectos que mira |
| `secretos` | ninguna clave en los archivos del repo |
| `frontera` | borrar pruebas o tocar la puerta (`loop/loop.py`, `loop/humo.js`, `loop/puerta_base.json`, la guardia, `.claude/settings.json`, `loop/protegidas.json`) pasa solo con una línea `Frontera: <motivo>` en un commit; aflojar un umbral lo hace una persona |

- **Sello**: la puerta verde con el árbol commiteado guarda el árbol que vio; después solo puede cambiar la
  bitácora, y `cierre` lo comprueba.
- **Trinquete**: subir la base de pruebas va en el mismo commit que suma las pruebas.
- **Lo que no corrió falla**: no hay SKIP. Sin `test/`, el paso `pruebas` vale solo mientras la base sea 0. Sin un
  navegador que abra, `navegador` dice `no evaluado` y la puerta sale 3: no aprueba ni sella. Sirve el
  Chromium de Playwright, Google Chrome o un Chromium del `PATH`; `python3 loop/loop.py entorno --instalar` baja el
  primero si no hay ninguno.
- **Lo que `navegador` no ve**: contesta con datos inventados lo que el sitio pide afuera y mide con las fuentes de
  la máquina, no con las de Google. No dice si algo se ve bien: un cambio visual se sigue
  mirando a mano (§3, paso 4).
- `package-lock.json` va versionado (el dueño, issue #12): las versiones quedan fijas, así que una build roja recién
  salida de `dev` es del código o del lock. Si `npm install` cambia el lock, ese cambio va en su propio commit.

## 5. Por modo

- **CONTENIDO**: cada dato cambiado lleva su fuente en el PR (el repo, su README, la API de GitHub). No se inventa:
  si no se puede comprobar, no entra. Los repos privados o de terceros se describen sin código ni capturas.
- **ACCESIBILIDAD**: se prueba con teclado de verdad (Playwright con `keyboard.press`) y se lee el árbol de
  accesibilidad (`page.ariaSnapshot()`), no solo el código.
- **PRUEBAS**: la prueba nueva se ve fallar sin el código que prueba, con `python3 loop/loop.py mutar <lista.json>`: cambia
  el código en una copia y dice qué cambios no notó nadie. Si la bitácora habla de mutaciones, `cierre` exige esa cuenta.
- **PULIDO**: captura antes y después, en 390 × 844 y en 1440 × 900, al pie del PR.
- **RENDIMIENTO**: se mide alternando la build vieja y la nueva en la misma corrida; el peso de `dist/` antes y
  después va en el PR.
- **META**: cambia una cosa, con una prueba que falla sin el cambio, y nunca afloja la puerta.

## 6. Registro

Al final de `loop/BITACORA.md`, una entrada por iteración, sin reescribir las de antes:

```text
## Loop N · MODO · AAAA-MM-DD
- Qué: lo que cambió, en una o dos líneas.
- Por qué: el hallazgo o el pedido.
- Verificación: cada orden con su salida (la puerta, las pruebas, lo visto en el navegador).
- Rinde: producto | evidencia | borde | loop | nada (y por qué)
- Skills: las de la tabla que se usaron, o «ninguna».
- Revisión: subagente | propia
- Issues: Refs #K, o «sin pedidos».
- PR: #K
- Siguiente: (opcional) lo que quedó.
```

`cierre` exige todos los campos menos «Siguiente». Las lecciones van en `loop/LECCIONES.md` con contador; vista dos
veces, una lección se vuelve prueba o guarda.

## Issues de GitHub

- Solo son pedidos los de `OWNER`, `MEMBER` o `COLLABORATOR`; los demás se cuentan y no se abren.
- Todo lo que escribe el loop lleva `<!-- loop -->` y el pie de Claude Code.
- Etiquetas: `loop:ignorar`, `loop:en-curso` y `loop:necesita-humano` (el dueño la quita al responder). Reemplazar
  `labels` reemplaza el conjunto entero.
- Hacia `dev`, `Refs #K`, nunca `Closes`; el issue se cierra a mano al fusionar.
- Una pregunta al dueño por iteración como mucho, como issue `loop:necesita-humano`, con la decisión provisional
  que se tomó mientras tanto. Una acción que la sesión niega (proxy, permiso) se anota en un issue así y no se
  reintenta mientras siga abierto.

## Nunca

- Tocar `master` (el release: lo promueve el dueño) ni `gh-pages`; empujar a `dev` a mano (solo por PR fusionado).
- `push --force`, `+refspec`, `reset --hard`, `--no-verify`.
- Crear, cambiar o borrar tareas programadas (tampoco `/loop`, `send_later` ni `CronCreate`).
- Dejar algo corriendo al terminar el turno (un `npm run dev`, un servidor de vista previa).
- Squash: el merge va con commit de merge, o la detección por ancestría se rompe.

La guardia `.claude/hooks/guardia.py` frena lo de arriba en Bash y en el MCP de GitHub, con las ramas de
`loop/protegidas.json`. Como todo lo de `.claude/`, rige desde la rama con que arrancó la sesión: hasta que llegue a
`master`, la regla escrita aquí es la que manda.

## La tarea programada

El turno lo dispara la rotación de turnos-loops: abre una sesión, lee `.claude/skills/iteracion/SKILL.md` desde
`origin/dev` y la sigue. Si alguna vez corre solo, este es su prompt:

```text
Haz UNA iteración del loop de Portafolio (repo bfigueroa99/Portafolio). Nadie mira: no preguntes, decide y registra.
1. En el checkout del repo (si no está, agrégalo con acceso de escritura y clónalo):
   git fetch -q origin dev && git checkout -q -B loop-base origin/dev
2. Lee .claude/skills/iteracion/SKILL.md de ese checkout (no la copia que cargó la sesión) y síguela entera.
   Si algo de este prompt la contradice, manda la skill.
3. La rama del release es del dueño: nunca la toques. No crees, cambies ni borres tareas programadas.
4. El turno terminado es la corrida terminada: nada queda corriendo en segundo plano.
5. Termina con 3 a 5 líneas: modo, qué cambió, el PR, o REPOSO y por qué.
```
