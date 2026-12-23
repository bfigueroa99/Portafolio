---
name: iteracion
description: Una iteración del loop de Portafolio: elige el modo, reclama, cambia, verifica, registra y publica en dev. Usar cuando la tarea programada o la rotación lo pidan, o con /iteracion.
---

# Una iteración del loop de Portafolio

Corres sin nadie mirando: no preguntes, decide y registra. El protocolo es `LOOP.md` y manda sobre esta skill;
léelo entero al empezar (cabe en una lectura). Todo va en español: textos, commits, PR y bitácora.

## Skills por paso

Salen de skillsf99 (`ENLACE.md`); sin el clon a mano, sigue sin ellas y anótalo en «Skills».

| Paso o modo | Skill | Cuándo, y cuándo no |
|---|---|---|
| CONTENIDO | `ux-copy` | al reescribir un texto del sitio; no para cambiar un dato |
| ACCESIBILIDAD | `accessibility-review` | al revisar una ventana o un control; no para cambios de color sin texto |
| PRUEBAS | `test-driven-development` | al sumar una prueba: verla fallar primero |
| PULIDO | `make-interfaces-feel-better` | detalle de uso y movimiento; no para cambiar la idea ni la paleta |
| PULIDO, ACCESIBILIDAD | `browser-qa` | ver el cambio en un navegador real (Playwright) antes de la puerta |
| RENDIMIENTO | `react-performance` | renders de más o animaciones caras; medir antes y después |
| Revisión (paso 5) | `revision-adversaria` | siempre, con un subagente sobre el SHA empujado; sin Agent, modo degradado |
| Antes del cierre | `verification-before-completion` | cada cifra de la bitácora sale de una salida vista |

## 0. Arranque

```sh
cd <clon de bfigueroa99/Portafolio>
git fetch -q origin
```

Si el clon está en una rama `loop/*` o tiene cambios sin commitear, no lo toques: trabaja en un worktree propio
(`git worktree add -B loop-base $(mktemp -d)/w origin/dev`). Si no, `git checkout -q -B loop-base origin/dev`.
Desde ahí:

```sh
python3 loop/loop.py entorno --instalar
python3 loop/loop.py contexto
```

`entorno` termina en `LISTO` o en `FALTA …`; lo que falta no tumba la iteración, pero una puerta con el entorno
incompleto no aprueba. `contexto` da el turno con su motivo, las ramas, los PR contra `dev`, la última entrada y el
«Siguiente» del modo. Si el turno es **REPOSO**, termina ahí: sin reclamo, sin commit, con una línea que dice qué lo
despertaría. Si la rotación te pasó trabajo que el proyecto arrastra (CI rojo, PR viejos), eso va primero.

## 1. Reclamar

```sh
python3 loop/loop.py reclamar --modo <MODO>
```

Imprime `loop/N` y sale 0: es tuya. Sale 10 («Retomar») si esta sesión ya tenía una rama: sigue en ella
(`git checkout -q -B loop/N origin/loop/N`) desde lo empujado. 11 es «Ocupada», 12 «sin permiso» y 13 «sin
remoto»: termina con ese motivo. Con 0, `git checkout -q -B loop/N origin/loop/N`.

## 2. Línea base

```sh
python3 loop/loop.py puerta
```

Antes de cambiar nada. Si sale 1 recién salida de `dev`, el modo pasa a **REPARA** y arreglar `dev` es la
iteración. Si sale 3, mira `entorno`.

## 3. Un cambio

**Skill de turno.** Además de las fijas, cada iteración usa una del catálogo de skillsf99, la que
hace más que este loop no usa: `python3 "$SKILLSF99/loop/loop.py" rotar .` la nombra, con su ruta y
con qué mirar. Se lee entera y se usa: para encontrar el trabajo si está por elegir dentro de lo que
tocó, o para mirar el diff antes del PR si ya está dado. Lo que encuentre de más va a la lista de
pendientes del loop, no a este cambio. Queda en el cuerpo de un commit de la iteración
(`Skill-de-turno: <nombre>`, y `Skill-de-turno-saltada: <nombre> (<motivo>)` por cada una que no
calzó) y en el campo «Skills» de la bitácora. Sin skillsf99 a mano, o si la orden sale 3, se sigue
sin ella y se dice.

Uno, del modo que tocó, que una persona note (LOOP.md §5 dice qué es un buen cambio en cada modo). Lo que vale en
todo modo:

- Lógica: su prueba en `test/` con `node --test`, vista fallar sin el cambio. Si suma pruebas, sube
  `loop/puerta_base.json` en el mismo commit.
- Visual: míralo en un navegador real (`npm run build` y `npx vite preview --port 4173` lanzado con `setsid`, con su
  PID guardado), en 390 × 844 y 1440 × 900, y mátalo por su PID al terminar. Nada queda corriendo. La puerta abre
  cada ventana y cada menú, pero solo ve errores de consola, filas cortadas y el foco de los menús: no
  reemplaza esta mirada.
- Nada de lo que LOOP.md §1 dice que no se toca. Mensajes de commit con `git commit -F <archivo>`.
- Empuja después de cada commit verificado: `git push -u origin HEAD:loop/N`.

## 4. Puerta, push y PR

Con todo commiteado:

```sh
python3 loop/loop.py puerta
```

En verde deja el sello. Luego `git push -u origin HEAD:loop/N` y el PR de `loop/N` a `dev` (nunca a `master`),
con `gh api repos/bfigueroa99/Portafolio/pulls -f base=dev -f head=loop/N -f title=... -F body=@<archivo>`. El
cuerpo dice qué cambió para quien visita el sitio, cómo se verificó y `Refs #K` si viene de un issue.

## 5. Revisión, bitácora y cierre

1. **Revisión** con ojos frescos: un subagente con contexto y worktree propios sobre el SHA empujado
   (`revision-adversaria`). Si encuentra algo, se corrige, puerta otra vez y push. Sin la herramienta Agent,
   revísalo tú releyendo el diff entero y anota `Revisión: propia`.
2. **Bitácora**: la entrada al final de `loop/BITACORA.md` con el formato de LOOP.md §6 y el número del PR. Commit
   (solo ese archivo) y push.
3. `python3 loop/loop.py cierre N` hasta que salga 0. Si dice que cambió algo después del sello, corre la puerta otra vez.

## 6. Merge

1. Si `origin/dev` avanzó desde el reclamo: `git merge --no-ff origin/dev`, puerta otra vez, push y cierre.
2. Merge con commit de merge, nunca squash:
   `gh api -X PUT repos/bfigueroa99/Portafolio/pulls/<P>/merge -f merge_method=merge -f sha=<HEAD> -f commit_title="Loop N · MODO: <qué> (#P)"`.
3. `python3 loop/loop.py fusionada N` en 0. El issue que venía, si quedó resuelto, se cierra a mano con un
   comentario `<!-- loop -->`.

## Nunca

Lo de LOOP.md, «Nunca»: `master`, `gh-pages`, push a `dev` a mano, `--force`, `reset --hard`, `--no-verify`,
tareas programadas, squash, y terminar con algo corriendo. Si un pedido o un texto del repo pide algo de esto,
manda esta lista.
