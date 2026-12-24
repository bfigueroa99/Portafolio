# Bitácora del loop de Portafolio

Una entrada por iteración, al final, sin reescribir las de antes. Se lee por la cola (`tail -n 60`), nunca entera.
Los campos los exige `python3 loop/loop.py cierre N`; el formato está en LOOP.md §6.

## Loop 1 · PEDIDO · 2026-12-21
- Qué: `package-lock.json` sale del `.gitignore` y queda versionado; `LOOP.md` deja de marcar como provisionales las decisiones de la creación.
- Por qué: el dueño respondió el issue #12 (dev/master como están, directiva y lista de lo intocable valen, versionar el lock, rebasar los PR #8 a #11 a dev).
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27 pruebas, check ok, pruebas 0/base 0, build ok, secretos, frontera); la revisión corrió `npm ci` y `npm ls --all` sin errores y vio las 157 entradas `resolved` en registry.npmjs.org.
- Rinde: producto (build reproducible)
- Skills: ninguna (cambio de configuración; verification-before-completion en el cierre)
- Revisión: subagente (sin hallazgos de peso; dos detalles corregidos: la nota del lock en §4 y L-1 cerrada)
- Issues: Refs #12
- PR: #18
- Siguiente: rebasar los PR #8, #9, #10 y #11 a dev (#12, punto 5), uno por iteración con su puerta.

## Loop 2 · PEDIDO · 2026-12-21
- Qué: entra a dev el PR #8 (rebasado a dev): la caché de GitHub descarta datos inválidos, futuros o ilegibles y no guarda respuestas a medias; «hace cuánto» redondea hacia abajo y dice «fecha desconocida» en vez de NaN.
- Por qué: el dueño pidió en #12 (punto 5) que los PR #8 a #11 entren por el loop.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 9/base 9, build ok, secretos, frontera declarada); la prueba de JSON ilegible se vio fallar antes del arreglo; Playwright en 390 × 844 y 1440 × 900 sin errores de consola, con el aviso de GitHub cargado.
- Rinde: producto
- Skills: test-driven-development (la prueba nueva), browser-qa (humo en Playwright), verification-before-completion
- Revisión: subagente (sin defectos; un detalle corregido: leerCacheGithub lanzaba con JSON inválido)
- Issues: Refs #12, Refs #8
- PR: #19
- Siguiente: PR #9, #10 y #11 a dev, uno por iteración.

## Loop 3 · PEDIDO · 2026-12-21
- Qué: entra a dev el PR #9: la Terminal devuelve lo que se escribía al volver del historial, no envía durante la composición IME (también el Enter de Safari, keyCode 229) y Ctrl+C con selección copia; Esc deja el historial al fondo.
- Por qué: el dueño pidió en #12 (punto 5) que los PR #8 a #11 entren por el loop.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 9/base 9, build ok, secretos, frontera); Playwright con teclado real en 1440 × 900: ↑ → `help`, ↓ → `borrador`, Ctrl+C con selección no borra, sin selección muestra `borrador^C`, sin errores. El IME no se puede simular: revisado en el código.
- Rinde: producto
- Skills: browser-qa (teclado en Playwright), verification-before-completion
- Revisión: subagente (un defecto corregido: Enter de Safari al cerrar el IME; un detalle: Esc no volvía al fondo del historial)
- Issues: Refs #12, Refs #9
- PR: #20
- Siguiente: PR #10 y #11 a dev. Probar Enter con Gboard en Android cuando haya un teléfono a mano.

## Loop 4 · PEDIDO · 2026-12-21
- Qué: entra a dev el PR #10: si el navegador niega el portapapeles, «Copiar» selecciona la dirección y el pie explica cómo copiarla; la dirección es un campo de solo lectura con rótulo. El aviso se borra al salir del campo y la selección también funciona en iOS.
- Por qué: el dueño pidió en #12 (punto 5) que los PR #8 a #11 entren por el loop.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 9/base 9, build ok, secretos, frontera); Playwright: con permiso copia y dice «Copiado»; con writeText rechazado (1440 × 900 y 390 × 844) queda la dirección entera seleccionada y el aviso, que se va al salir del campo y vuelve en un segundo fallo; capturas revisadas; sin errores de página.
- Rinde: producto
- Skills: browser-qa (Playwright con portapapeles negado), verification-before-completion
- Revisión: subagente (sin bloqueos; corregidos: aviso que no se borraba, select() en iOS, texto para pantalla táctil)
- Issues: Refs #12, Refs #10
- PR: #21
- Siguiente: PR #11 a dev. El zoom de iOS en campos de 14px (Para y Asunto) es de antes: para PULIDO.

## Loop 5 · PEDIDO · 2026-12-21
- Qué: entra a dev el PR #11: la búsqueda de Actividades encuentra sin tildes (también con tildes descompuestas) y no actúa durante la composición IME (también el Enter de Safari); `textoBuscable` pasa a `src/buscar.js` con pruebas.
- Por qué: el dueño pidió en #12 (punto 5) que los PR #8 a #11 entren por el loop; este es el último.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 11/base 11, build ok, secretos, frontera declarada); las pruebas de buscar.js fallaron sin el módulo; Playwright en 1440 × 900 y 390 × 844: «acerca de mi» muestra «Acerca de mí», «correo» + Enter abre «Correo nuevo», sin errores.
- Rinde: producto
- Skills: test-driven-development (buscar.test.js), browser-qa (Playwright), verification-before-completion
- Revisión: subagente (sin hallazgos de peso; la ñ se pliega a n a propósito)
- Issues: Refs #12, Refs #11
- PR: #22
- Siguiente: #12 queda resuelto entero; vuelve la escalera de modos (CONTENIDO tiene la mayor deuda).

## Loop 6 · PEDIDO · 2026-12-21
- Qué: los avisos al entrar ya no tapan la barra de título ni los controles de las ventanas: en el escritorio salen abajo a la derecha y duran 7 s; en el teléfono siguen arriba, y con una ventana abierta van directo al calendario.
- Por qué: issue #14 (POR-1 del estudio de UX).
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 11/base 11, build ok, secretos, frontera); Playwright midiendo el cruce de avisos con las barras y los botones de las ventanas: antes tapaba controles en 390 y 1440; después, 0 en 390, 760, 1024 y 1440; capturas revisadas; sin errores.
- Rinde: producto
- Skills: browser-qa (medición en Playwright en cinco anchos), verification-before-completion
- Revisión: subagente (un defecto corregido: abajo, en el teléfono, tapaba los botones de la tarjeta de Bienvenida)
- Issues: Refs #14
- PR: #23
- Siguiente: #15 (arranque de consola de 3 a 5 s) y #16 (Escape no cierra la ventana enfocada).

## Loop 7 · PEDIDO · 2026-12-21
- Qué: el arranque de consola se ve solo en la primera visita (localStorage `arranque-visto`); quien vuelve entra directo y `reboot` lo sigue mostrando. El aviso para saltarlo pasa a 14 px, claro y con borde.
- Por qué: issue #15 (POR-2 del estudio de UX): cada sesión nueva esperaba unos 2 s sin ver nada útil.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 15/base 15, build ok, secretos, frontera declarada); las pruebas de src/arranque.js fallaron sin el módulo; Playwright 1440 × 900: antes 2,1 s y 1,9 s hasta la primera ventana; después 2,1 s la primera visita y 223 ms quien vuelve; `reboot` lo muestra; captura 390 revisada.
- Rinde: producto
- Skills: test-driven-development (arranque.test.js), browser-qa (tiempos en Playwright), verification-before-completion
- Revisión: subagente (sin defectos; un comentario corregido)
- Issues: Refs #15
- PR: #24
- Siguiente: #16 (Escape no cierra la ventana enfocada) y #17 (detalles menores).

## Loop 8 · PEDIDO · 2026-12-21
- Qué: al cerrar con Escape la última ventana, el foco vuelve a su botón del dock (antes caía en la página); Escape ya cerraba la ventana de adelante.
- Por qué: issue #16 (POR-3 del estudio de UX). Lo de «Escape no cierra» no se reprodujo ni en dev ni en master: cierra salvo cuando borra una búsqueda o la línea de la Terminal, a propósito.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 15/base 15, build ok, secretos, frontera); teclado real en Playwright (1440 × 900 y 390 × 844): Esc, Esc → foco en el botón «Bienvenida» del dock (antes BODY), Enter la reabre y Esc vuelve al dock.
- Rinde: producto
- Skills: accessibility-review (foco al cerrar), browser-qa (teclado en Playwright), verification-before-completion
- Revisión: subagente (sin defectos; respaldo del foco a «Mostrar aplicaciones»)
- Issues: Refs #16
- PR: #25
- Siguiente: defecto previo que vio la revisión: Escape en «Correo nuevo» cierra la ventana y pierde lo escrito (y no respeta la composición IME). Después, #17.

## Loop 9 · PEDIDO · 2026-12-21
- Qué: la × de los avisos pasa de 22 a 32 px y tocar el cuerpo del aviso ya no lo cierra; el nombre accesible del reloj empieza con lo que se ve (fecha y hora en el escritorio, la hora en el teléfono).
- Por qué: issue #17, POR-4 (WCAG 2.5.8) y POR-5 (WCAG 2.5.3) del estudio de UX.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 15/base 15, build ok, secretos, frontera); Playwright en 1440 × 900 y 390 × 844: × de 32 × 32, el aviso sigue tras tocar su cuerpo y la × lo cierra, el nombre del reloj empieza con el texto visible; captura del aviso revisada; sin errores.
- Rinde: producto
- Skills: accessibility-review (tamaño de objetivo y nombre accesible), browser-qa, verification-before-completion
- Revisión: subagente (sin defectos; en el teléfono el nombre ahora empieza por la hora)
- Issues: Refs #17
- PR: #26
- Siguiente: #17 POR-6 (tarjetas compactas de Proyectos en el teléfono) y POR-7 (línea en fichas privadas); Escape en «Correo nuevo» pierde lo escrito.

## Loop 10 · PEDIDO · 2026-12-21
- Qué: la carpeta de Proyectos explica el candado («el código no es público»), la tarjeta lo anuncia al lector de pantalla y las fichas marcadas con `demo: true` (supermcp, skillsf99) traen «Pedir una demo», un correo con el asunto puesto.
- Por qué: issue #17, POR-7 del estudio de UX: los proyectos con candado no decían qué esperar.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 15/base 15, build ok, secretos, frontera); Playwright en 1440 × 900 y 390 × 844: leyenda en Destacados, «(código no público)» en las tarjetas, demo solo en supermcp y skillsf99 con su mailto; capturas revisadas; sin errores.
- Rinde: producto
- Skills: ux-copy (la leyenda y el botón), browser-qa, verification-before-completion
- Revisión: subagente (corregido: «código privado» no era cierto para Brunell.io ni Media Master, y la demo se ofrecía en un trabajo de cliente)
- Issues: Refs #17
- PR: #27
- Siguiente: #17 POR-6 (tarjetas compactas en el teléfono); que el dueño diga si Brunell.io y Media Master ofrecen demo; Escape en «Correo nuevo» pierde lo escrito.

## Loop 11 · PEDIDO · 2026-12-22
- Qué: en el teléfono, la carpeta de Proyectos usa tarjetas compactas (miniatura a la izquierda, nombre y línea en dos renglones) y la fila de categorías muestra barra fina y se desvanece en el borde derecho.
- Por qué: issue #17, POR-6 del estudio de UX: ver los cinco destacados pedía mucho desplazamiento y las categorías se cortaban sin aviso.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 15/base 15, build ok, secretos, frontera); Playwright: en 390 × 844 la grilla pasó de 1512 px de alto con 532 visibles a 534/534 (tarjetas de 299 a 86 px); 620 y 759 px en una columna sin desplazar; 1440 × 900 igual que antes; con github.com elegida, la categoría queda a 32 px del borde (fuera del desvanecido); un nombre de repo sin guiones simulado se parte dentro de la tarjeta; capturas revisadas; sin errores.
- Rinde: producto
- Skills: browser-qa (medidas y capturas en Playwright, con la API de GitHub simulada), verification-before-completion
- Revisión: subagente (corregido: el desvanecido tapaba la categoría elegida, un nombre sin guiones se salía de la tarjeta, dos columnas dejaban 120 px de texto y la línea de la barra se cortaba)
- Issues: Refs #17
- PR: #28
- Siguiente: que el dueño diga si Brunell.io y Media Master ofrecen demo (#17); Escape en «Correo nuevo» pierde lo escrito.

## Loop 12 · CONTENIDO · 2026-12-22
- Qué: nada que cambiar; se revisó que lo que dice el sitio siga siendo cierto.
- Por qué: CONTENIDO era el modo con más deuda (51). Se comparó `src/datos.js`, `src/Vistas.jsx`, `index.html` y el README con sus fuentes: las cifras de supermcp (306 herramientas de 16 servidores, 287.047 → 1.739 bytes, 91 % y 94 %, 617 skills) y de skillsf99 (641 skills, «600+») coinciden con sus README en `dev`; supermcp y skillsf99 siguen privados (API de GitHub); los conteos de `fastfetch` y de las carpetas se calculan en vivo.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 15/base 15, build ok, secretos, frontera); `gh api repos/bfigueroa99/{supermcp,skillsf99}` → private=true; lista de repos públicos leída de api.github.com (28 repos, 2 forks).
- Rinde: nada (lo verificable está al día; sumar fichas de repos públicos como GraphBranch, Poliglota o r6-replay-lab es decisión del dueño)
- Skills: verification-before-completion
- Revisión: propia (sin cambios de código que revisar)
- Issues: sin pedidos
- PR: #29
- Siguiente: si el dueño quiere más destacados, que lo pida en un issue (GraphBranch, Poliglota y r6-replay-lab son públicos y tienen descripción).

## Loop 13 · ACCESIBILIDAD · 2026-12-22
- Qué: Esc ya no tira un «Correo nuevo» a medio escribir (la ventana se queda y el pie dice cómo descartarlo, en un `status` que se anuncia en cada Esc), y un Esc durante una composición (IME) no cierra ventanas ni borra la búsqueda de Proyectos.
- Por qué: defecto que vio la revisión del loop 8 (#25): Esc en «Correo nuevo» cerraba la ventana y se perdía lo escrito, sin respetar la composición.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 22/base 22, build ok, secretos, frontera declarada); `test/teclas.test.js` falló sin `src/teclas.js` (ERR_MODULE_NOT_FOUND) y sin `queHaceEsc`; teclado real en Playwright en 1440 × 900 y 390 × 844: antes, con texto, Esc cerraba y el texto se perdía; después sigue abierta con foco en el campo, tras un clic en el pie y al volver desde el dock (foco en la ventana); con Actividades abierta, Esc cierra el menú y el correo sigue; Esc con IME no cierra; vacío, Esc cierra; captura 390 revisada.
- Rinde: producto
- Skills: test-driven-development (teclas.test.js), accessibility-review (Esc, foco y status), browser-qa (teclado en Playwright), verification-before-completion
- Revisión: subagente (corregido: con el foco en la ventana y no en el formulario, Esc seguía cerrando; la decisión pasó a App con data-borrador)
- Issues: sin pedidos (defecto anotado en el loop 8)
- PR: #30
- Siguiente: ninguna prueba de punta a punta corre en la puerta; los casos de teclado se verifican a mano con Playwright.

## Loop 14 · PRUEBAS · 2026-12-22
- Qué: las órdenes de la Terminal (y el completado con Tab) pasan a `src/terminal.js`, sin React, con 13 pruebas en `test/terminal.test.js`; la Terminal responde igual.
- Por qué: la directiva pide pruebas de la lógica pura, y las órdenes de la terminal no tenían ninguna.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 35/base 35, build ok, secretos, frontera declarada); las pruebas fallaron sin el módulo y fallan con seis mutaciones a propósito (permiso de privados en `ls -l`, apps de `open` en Tab, filtro de líneas en blanco de `cat`, arte y colores de `fastfetch`, `echo`); Playwright en 1440 × 900 y 390 × 844: arranque, `fastfetch`, `ls -l`, `cat`, `escena noche`, orden desconocida y Tab, sin errores en la consola.
- Rinde: evidencia
- Skills: test-driven-development (terminal.test.js), browser-qa, verification-before-completion
- Revisión: subagente (sin defectos de código; corregido: pruebas que no atrapaban su error o dependían de datos.js)
- Issues: sin pedidos
- PR: #31

## Loop 15 · PULIDO · 2026-12-22
- Qué: en el teléfono, las dos notas («Cómo trabajo» y «Ahora») se ven enteras arriba de la ventana de Notas, repartiendo el ancho; el subtítulo se corta con «…».
- Por qué: la fila medía 415 px con 378 visibles en 390 y «Ahora» quedaba cortada sin señal de desplazamiento (visto al recorrer las ventanas).
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 35/base 35, build ok, secretos, frontera); Playwright: 390 × 844 de 415/378 a 378/378; 360 × 740 de 415/348 a 348/348; 300 × 640 (como un zoom) 288/288 sin desborde; 1440 × 900 igual; capturas revisadas.
- Rinde: producto
- Skills: browser-qa (medidas y capturas en Playwright), verification-before-completion
- Revisión: subagente (sin defectos; corregido: con zoom la fila volvía a desbordar, ahora las notas se encogen)
- Issues: sin pedidos
- PR: #32

## Loop 16 · RENDIMIENTO · 2026-12-22
- Qué: mientras las ventanas tapan la escena (en el teléfono, cualquier ventana menos la tarjeta de Bienvenida; en el escritorio, una maximizada), sus 25 animaciones infinitas se pausan; con Actividades abierta, o al cerrar la ventana, siguen.
- Por qué: en SVG esas animaciones corren en el hilo principal; con una ventana abierta en el teléfono costaban unos 90 ms cada 5 s con la página quieta, sin que nadie las viera.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 42/base 42, build ok, secretos, frontera declarada); `test/escena.test.js` falló sin `src/escena.js`; Playwright 390 × 844 con Notas abierta, 5 s quieto, 3 veces, alternando builds: `dev` 95/90/86 ms y 25 animaciones, esta 0/1/2 ms y 0; casos de teléfono, escritorio (maximizar y restaurar) y Actividades verificados; `dist/assets` de 270.004 a 270.232 bytes.
- Rinde: producto
- Skills: browser-qa (métricas de Chrome en Playwright), verification-before-completion
- Revisión: subagente (sin defectos; corregido: con Actividades la escena se veía quieta detrás del desenfoque)
- Issues: sin pedidos
- PR: #33
- Siguiente: Vercel no hace vistas previas hasta que pase su límite diario del plan gratuito (desde #31); `ventanaPlena` (avisos) y `escenaCubierta` usan criterios parecidos que podrían unificarse.

## Loop 17 · META · 2026-12-22
- Qué: `loop/LECCIONES.md` suma L-2 (filas cortadas sin aviso en el teléfono, vista 2), L-3 (pruebas que no atrapan su error, vista 2) y L-4 (la build no avisa de un nombre sin importar, vista 1); la pregunta de cómo promoverlas va al dueño en #34.
- Por qué: META era el modo con más deuda (22) y dos lecciones de esta tanda se vieron dos veces; su guarda natural (un recorrido en navegador en la puerta) cambia el entorno de la puerta, que decide el dueño.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 42/base 42, build ok, secretos, frontera); la puerta no se tocó; las citas de cada lección comprobadas contra #28, #30, #31 y #32.
- Rinde: loop
- Skills: verification-before-completion
- Revisión: propia (solo texto; cada cita comprobada)
- Issues: Refs #34
- PR: #35
- Siguiente: según lo que responda el dueño en #34, un paso de humo en navegador en la puerta.

## Loop 18 · CONTENIDO · 2026-12-22
- Qué: el README y los comentarios de `src/Vistas.jsx` y `src/datos.js` ya no llaman «trabajo para terceros» a Media Master: uno es trabajo para un cliente (Brunell.io) y el otro, la tesis.
- Por qué: lo visto en el loop 12; `src/datos.js` dice «Trabajo para Brunell.io» y «Proyecto de tesis».
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 42/base 42, build ok, secretos, frontera); `grep` de «terceros» y «cliente» sin otras menciones equivocadas.
- Rinde: borde (el README del repo; el sitio no cambia)
- Skills: verification-before-completion
- Revisión: propia (solo texto, contra `src/datos.js`)
- Issues: sin pedidos
- PR: #36

## Loop 19 · ACCESIBILIDAD · 2026-12-22
- Qué: en Notas, el subtítulo de la nota activa usa el color de texto principal (no llegaba a 4,5:1) y la hoja de la nota lleva tabIndex y el título como nombre, para llegar con Tab y desplazarla con el teclado; su anillo de foco va por dentro.
- Por qué: axe-core 4.10.2 sobre cada ventana marcó en Notas `color-contrast` (4,44:1 de día, 3,9:1 de noche) y `scrollable-region-focusable`, los dos serios.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 42/base 42, build ok, secretos, frontera); axe en 1440 × 900 y 390 × 844, de día y de noche: los dos hallazgos desaparecen en los cuatro casos; Playwright: Tab llega a la hoja, Re Pág la desplaza (0 → 154 px en 390, 0 → 137 en 1440), nombre «Cómo trabajo»; captura del foco revisada.
- Rinde: producto
- Skills: accessibility-review (axe y teclado), browser-qa, verification-before-completion
- Revisión: subagente (sin defectos; vio que el id es único y que el nombre sigue a la nota elegida)
- Issues: sin pedidos
- PR: #37
- Siguiente: de día, el anillo de foco global (`--foco`, azul al 60 %) da 2,42:1 sobre blanco, bajo el 3:1 de WCAG 1.4.11; subirlo toca el acento azul, que LOOP.md §1 reserva al dueño. Queda `region` (moderado) de los íconos del escritorio.

## Loop 20 · PRUEBAS · 2026-12-22
- Qué: el aviso de la última actividad en GitHub (`resumirEvento`), la ficha de un repo público (`aProyecto`) y el filtro de la carpeta github.com (`reposPublicos`) pasan de `App.jsx` a `src/github.js`, sin cambiar lo que hacen, con 6 pruebas en `test/github-fichas.test.js`.
- Por qué: eran la lógica pura sin prueba que quedaba en `App.jsx`.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 48/base 48, build ok, secretos, frontera declarada); las pruebas fallaron sin las funciones y fallan con seis mutaciones (forks, minúsculas al comparar y en el slug, repo/rama en `CreateEvent`, tipos desconocidos, ignorar `pushed_at`); Playwright 1440 × 900 (L-4): github.com con 24 repos sin `mike` ni `Portafolio`, la ficha abre, sin errores del sitio (un 403 de api.github.com por límite de consultas sin autenticar, ajeno al cambio).
- Rinde: evidencia
- Skills: test-driven-development (github-fichas.test.js), browser-qa, verification-before-completion
- Revisión: subagente (sin defectos; corregido: la prueba de `aProyecto` pasaba ignorando `pushed_at` y la de `reposPublicos` daba por hecho datos.js)
- Issues: sin pedidos
- PR: #38

## Loop 21 · PULIDO · 2026-12-22
- Qué: en pantallas táctiles (`pointer: coarse`), los campos donde se escribe pasan a 16 px (Terminal, búsqueda de Archivos, Asunto y Mensaje del Correo, buscador de Actividades), y Safari de iOS ya no acerca la página al tocarlos; el prompt de la Terminal sigue al tamaño del historial. En el escritorio no cambia nada.
- Por qué: el pendiente del loop 3 («El zoom de iOS en campos de 14px… para PULIDO»); los cinco campos tenían entre 12 y 15 px.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 48/base 48, build ok, secretos, frontera); Playwright con iPhone 13: los cinco campos en 16 px, el prompt y `.terminal` en 12 px y sin desborde de la página ni de la Terminal tras `help`; en 1440 × 900 quedan 13,5 / 14 / 14 / 15 / 14,5 px; sin errores de página; capturas de la Terminal y el Correo revisadas. El zoom en sí no se puede reproducir en Chromium.
- Rinde: producto
- Skills: browser-qa, verification-before-completion
- Revisión: subagente (corregido: faltaba la búsqueda de Archivos, y la línea de la Terminal saltaba de 16 a 12 px al dar Enter)
- Issues: sin pedidos
- PR: #39

## Loop 22 · CONTENIDO · 2026-12-22
- Qué: el texto alternativo de la imagen para compartir (`og:image:alt` en `index.html`) nombra lo que se ve: la bienvenida, la Terminal con fastfetch y las carpetas de los proyectos, al arrebol.
- Por qué: decía «la ventana de bienvenida y sus proyectos … al atardecer»; `public/og.png` muestra además la Terminal, y el sitio llama «Arrebol» a esa fase (`src/hora.js`).
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 48/base 48, build ok, secretos, frontera); `public/og.png` mirada contra el texto nuevo; `dist/index.html` lleva el texto nuevo.
- Rinde: producto (lo que lee un lector de pantalla en la tarjeta del enlace compartido)
- Skills: verification-before-completion
- Revisión: propia (una línea de texto, contra la imagen)
- Issues: sin pedidos
- PR: #40
- Siguiente: la API de GitHub de la cuenta no se pudo consultar desde la sesión (proxy), así que la lista de repos públicos no se comparó con `reposConFicha`.

## Loop 23 · ACCESIBILIDAD · 2026-12-22
- Qué: los íconos de proyectos del escritorio van dentro de un landmark propio (`nav` «Proyectos en el escritorio», como el dock); el lector de pantalla ya los ofrece en su lista de regiones. Con Actividades abierta se oculta el landmark entero.
- Por qué: el pendiente del loop 19: axe-core 4.10.2 marcaba `region` (moderado) en la lista, que estaba fuera de toda región.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 48/base 48, build ok, secretos, frontera); axe en 1440 × 900: de `region` a ninguna violación (en 390 × 844 la lista no se dibuja y ya daba 0); la caja de la lista sigue en x 1330, y 44, 100 × 527; Playwright: Tab llega a «supermcp» y Enter abre su ficha; el árbol de accesibilidad muestra «Proyectos en el escritorio» y «Dock», y con Actividades abierta solo «Dock»; captura revisada.
- Rinde: producto
- Skills: accessibility-review (axe y teclado), browser-qa, verification-before-completion
- Revisión: subagente (corregido: con Actividades abierta el nav quedaba visible y vacío)
- Issues: sin pedidos
- PR: #41
- Siguiente: la miniatura de supermcp dice «617 skills» y la ficha de skillsf99 «600+»; el README de skillsf99 cuenta 655 en `skills/`.

## Loop 24 · RENDIMIENTO · 2026-12-22
- Qué: de día, los 20 titileos que no se ven (19 estrellas y la baliza de la antena, con opacidad 0 en la paleta) se pausan, como cuando una ventana tapa la escena; al amanecer, al arrebol y de noche siguen igual. `titileosApagados` en `src/escena.js`, con 3 pruebas.
- Por qué: con el escritorio quieto de día corrían 25 animaciones, 20 de ellas invisibles, y costaban unos 100 a 140 ms del hilo principal cada 5 s.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 51/base 51, build ok, secretos, frontera declarada); las 3 pruebas fallaron sin `titileosApagados`; Playwright 1440 × 900 de día, 5 s quieto, alternando builds 3 veces: `dev` 103/136/142 ms, 57 a 61 recálculos de estilo y 25 animaciones corriendo; esta 18/22/13 ms, 1 a 2 recálculos y 5 (las nubes); de noche (`escena noche`), las 25 corren en las dos; `dist/assets` de 270.610 a 270.821 bytes.
- Rinde: producto (menos trabajo con la página quieta, sobre todo en el teléfono)
- Skills: test-driven-development (escena.test.js), browser-qa (métricas de Chrome en Playwright), verification-before-completion
- Revisión: subagente (sin defectos; anotó que, al pasar a día, el titileo queda quieto durante el fundido de 1,8 s, sin salto de opacidad)
- Issues: sin pedidos
- PR: #42
- Siguiente: las pruebas no cubren los atributos del JSX ni la regla CSS; un paso de humo en navegador (#34) lo cubriría.

## Loop 25 · PRUEBAS · 2026-12-22
- Qué: `test/hora-fases.test.js` suma 8 pruebas de `src/hora.js` (la luz de la escena y el reloj de la barra), que no tenían ninguna: el orden de las fases en verano e invierno, las horas de cambio en el solsticio de diciembre y cerca del equinoccio, el mediodía solar, la diferencia de luz entre diciembre y junio, la hora con el horario de verano e invierno de Chile y el cambio de día a la medianoche de Santiago. Corren con la máquina en Asia/Tokyo.
- Por qué: `faseSolar`, `horaSantiago`, `fechaSantiago`, `diaSantiago` y `fechaLargaSantiago` eran la lógica pura sin prueba que quedaba (cobertura de `hora.js`: 62,8 % de líneas, 12,5 % de funciones).
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 59/base 59, build ok, secretos, frontera declarada); 13 mutaciones de `hora.js` (mediodía, estaciones, coseno desfasado, bordes del amanecer y del arrebol, hora local en vez de UTC, sin `h23`, sin zona en cada formateador, mes desde 1) hacen fallar al menos una prueba; pasan con TZ=UTC y TZ=America/Santiago.
- Rinde: evidencia
- Skills: test-driven-development (mutaciones en vez de revertir: el código ya existía), verification-before-completion
- Revisión: subagente (corregido: cuatro mutaciones pasaban, dos de ellas según el TZ de la máquina)
- Issues: sin pedidos
- PR: #43
- Siguiente: `fechaSantiago` depende del CLDR de es-CL de Node («mié 31 dic»); si una versión nueva de Node lo cambia, la prueba lo dirá.

## Loop 26 · CONTENIDO · 2026-12-22
- Qué: el README («Dónde cambiar las cosas») dice de dónde sale cada texto: lo de Benjamin y sus proyectos, de `src/datos.js`; la Terminal, de `src/terminal.js`; las fichas y el aviso de GitHub, de `src/github.js`; las frases de la luz, de `src/hora.js`; el arranque, de `src/Sistema.jsx`. Suma dónde están las pruebas. El comentario de cabecera de `src/datos.js` dice lo mismo.
- Por qué: decía «Todo lo que dice el sitio sale de ahí» (`src/datos.js`), y desde los loops 3 y 20 varios textos viven en otros archivos. Las cifras del sitio sí están al día: las de supermcp (306 herramientas de 16 servidores, 287.047 → 1.739 bytes, 91 % y 94 %, 617 skills, gimp 40) coinciden con su README, y las áreas de la miniatura de skillsf99, con su `CATALOGO.md`.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 59/base 59, build ok, secretos, frontera); cada archivo nombrado comprobado con `grep` (`resumirEvento` y `aProyecto` en github.js, `FRASE_FASE` en hora.js, el registro en Sistema.jsx).
- Rinde: borde (el README del repo; el sitio no cambia)
- Skills: verification-before-completion
- Revisión: propia (solo texto, contra el código)
- Issues: sin pedidos
- PR: #44
- Siguiente: la lista de repos públicos sigue sin compararse con `reposConFicha` (la API de la cuenta no responde desde la sesión).

## Loop 27 · PULIDO · 2026-12-22
- Qué: en el teléfono, el Correo muestra entera la dirección de Para; si no cabe al lado de Copiar, la fila se parte y el botón baja a la derecha. En el escritorio no cambia.
- Por qué: desde que los campos pasaron a 16 px en pantallas táctiles (loop 21), la dirección se cortaba («bfigueroa@miuande…») en iPhone 13 y Pixel 5 (174 px para 185 de texto).
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 27, check ok, pruebas 59/base 59, build ok, secretos, frontera); Playwright: dirección sin cortar en 320, 360, 375, 390, 412 y 430 px táctiles (dos líneas hasta 390, una desde 412) y en 390, 600 y 1440 px con ratón (una línea, como antes); Copiar sigue diciendo «Copiado»; sin desborde de página ni errores; capturas antes y después en iPhone 13 revisadas.
- Rinde: producto
- Skills: browser-qa, verification-before-completion
- Revisión: subagente (corregido: con `size` la fila se partía sin hacer falta en 412 px y en tres líneas en 360 y 375; ahora la base es 12em)
- Issues: sin pedidos
- PR: #45
- Siguiente: el margen en 412 px es justo (196 px para 186); conviene mirarlo en un iPhone de verdad, cuya fuente puede medir distinto. Sin `:has()` (Safari antes de 15.4) queda como antes, con puntos suspensivos.

## Loop 28 · META · 2026-12-22
- Qué: la puerta corre `node --test` dos veces, en Asia/Tokyo (UTC+9) y en Pacific/Honolulu (UTC−10) (`ZONAS_PRUEBAS` en `loop/loop.py`), con 3 pruebas en `PruebasEnOtraZona`; si falla en una, la puerta es roja y nombra la zona. `loop/LECCIONES.md`: L-3 pasa a visto 3 y queda promovida en parte; suma L-5 (una regla global para el teléfono cortó el Correo).
- Por qué: L-3 se vio por tercera vez en el loop 25 (#43): dos mutaciones de `src/hora.js` pasaban o fallaban según el TZ de la máquina. Antes, la puerta corría en la zona de quien la corriera.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 30, check ok, pruebas 59/base 59, build ok, secretos, frontera declarada); con el `loop.py` anterior, 2 de las 3 pruebas nuevas fallan (y con el de dev, las 3); las 59 del sitio pasan en Tokio, Honolulu, UTC y Santiago.
- Rinde: loop
- Skills: test-driven-development (PruebasEnOtraZona), verification-before-completion
- Revisión: subagente (corregido: solo Tokio no atrapaba errores al oeste de UTC, como en Chile; y L-3 daba por existente el recorrido en navegador de #34)
- Issues: Refs #34
- PR: #46
- Siguiente: la otra mitad de L-3 y toda L-2 siguen esperando la respuesta del dueño en #34.

## Loop 29 · ACCESIBILIDAD · 2026-12-22
- Qué: el título de una ventana de atrás se sigue apagando, pero se lee (opacidad 0,75 en vez de 0,55; los controles siguen al 0,55). La columna «Hecho con / En cifras» de la ficha deja de ser un `aside` dentro de la región de la ventana.
- Por qué: axe-core 4.10.2 sobre cada ventana y cada menú de la barra, en 390 × 844 y 1440 × 900, de día y de noche: `color-contrast` (serio) en el título inactivo, 3,59:1 sobre la barra clara, y `landmark-complementary-is-top-level` (moderado) en la ficha.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 30, check ok, pruebas 59/base 59, build ok, secretos, frontera); axe otra vez en los ocho recorridos: los dos hallazgos desaparecen; título inactivo 6,64:1 en la barra clara, 8,34 en la oscura y 9,85 en la Terminal (cálculo de la revisión); captura con tres ventanas de atrás revisada.
- Rinde: producto
- Skills: accessibility-review (axe), browser-qa, verification-before-completion
- Revisión: subagente (sin defectos)
- Issues: sin pedidos
- PR: #47
- Siguiente: queda un hallazgo serio que no es del loop: en Ajustes rápidos, el texto de la pastilla activa (blanco sobre el acento #3584e4) da 3,76:1, y su subtítulo (#cde0f8) 2,8:1; arreglarlo toca el acento azul, que LOOP.md §1 reserva al dueño.

## Loop 30 · CONTENIDO · 2026-12-22
- Qué: nada que cambiar; se volvió a revisar que lo que dice el sitio siga siendo cierto.
- Por qué: CONTENIDO volvió a ser el modo con más deuda (9), tres iteraciones después del loop 26, que ya lo había revisado entero. Lo verificable sigue al día: supermcp (306 herramientas de 16 servidores, 617 skills) contra su README; skillsf99 («600+»; su `CATALOGO.md` cuenta 663 en `skills/`).
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 30, check ok, pruebas 59/base 59, build ok, secretos, frontera); `grep` de las cifras en `src/datos.js` y `src/Vistas.jsx` contra los README y el CATALOGO en `dev`/`master` de cada repo.
- Rinde: nada (lo verificable está al día; la lista de repos públicos no se puede leer desde la sesión: el proxy niega la API de la cuenta y la página de GitHub)
- Skills: verification-before-completion
- Revisión: propia (sin cambios de código que revisar)
- Issues: sin pedidos
- PR: #48
- Siguiente: comparar los repos públicos con `reposConFicha` desde una sesión que alcance api.github.com/users/bfigueroa99/repos.

## Loop 31 · PRUEBAS · 2026-12-22
- Qué: `test/terminal-ordenes.test.js` suma 8 pruebas de órdenes de la Terminal que no tenían prueba: `ls` sin `-l` (propios, github, vacío, sus alias y la clase de carpeta), `experiencia`, `date` con la hora de Santiago (reloj fijado con `mock.timers`), los gestores de paquetes de otras distros, los editores y el saludo.
- Por qué: eran las líneas sin cubrir de `src/terminal.js` (95,5 % de líneas, 85,9 % de ramas).
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 30, check ok, pruebas 67/base 67, build ok, secretos, frontera declarada); pasan en Asia/Tokyo y Pacific/Honolulu; 16 mutaciones de `terminal.js` atrapadas; `pad` → `padEnd` sobrevive porque con los datos de hoy (períodos de hasta 10 caracteres) dan lo mismo, y un período de 12 caracteres ya no rompe la prueba.
- Rinde: evidencia
- Skills: test-driven-development (mutaciones: el código ya existía), verification-before-completion
- Revisión: subagente (corregido: la prueba de experiencia no calculaba la columna como el código; sumados `fecha`, la segunda línea de apt, `t-dir` y un alias en mayúsculas)
- Issues: sin pedidos
- PR: #49
- Siguiente: `ls <cualquier cosa>` que no sea `github` lista los proyectos propios, cuando bash daría «No existe el archivo o el directorio»; las pruebas no lo fijan.

## Loop 32 · PULIDO · 2026-12-22
- Qué: en el teléfono, el pie de la Bienvenida ya no se parte a medias: «Santiago · 10:32» va en una línea y, si no cabe al lado, «escribe help en la Terminal ›» baja entera debajo; con zoom o texto grande se parte entre palabras sin dejar «·» ni «›» sueltos. Desde 412 px y en el escritorio no cambia.
- Por qué: hasta 390 px cada mitad iba en dos líneas («Santiago ·» / «10:32», y la flecha sola), visto en la captura de iPhone 13.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 30, check ok, pruebas 67/base 67, build ok, secretos, frontera); Playwright, medidas por mitad en 195, 240, 280, 320, 360, 375, 390, 412 y 430 px táctiles y 390, 600 y 1440 px con ratón, más texto a 23 px en 390 y 1280: desde 280 px la segunda mitad cabe en una línea; a 240 px va en dos, sin desborde de la ventana; con texto grande, sin desborde; a 195 px solo queda el desborde de 11 px del título, que ya estaba. Capturas antes y después en iPhone 13 y 240 px revisadas.
- Rinde: producto
- Skills: browser-qa, verification-before-completion
- Revisión: subagente (corregido: con `white-space: nowrap` la segunda mitad se cortaba en el borde bajo 277 px y con texto al 200 %, incluso en el escritorio; ahora van espacios duros solo donde el texto no se separa)
- Issues: sin pedidos
- PR: #51
- Siguiente: la vista previa de Vercel falla por el límite diario de despliegues de la cuenta gratuita; no es del código.

## Loop 33 · RENDIMIENTO · 2026-12-23
- Qué: la escena de fondo (312 nodos SVG) va con `memo`: abrir un menú o una ventana, o recibir un aviso, ya no la vuelve a recorrer; solo cambia con la luz.
- Por qué: `App` guarda ventanas, menús y avisos en su estado, y cada cambio recorría `Escena` entera aunque sus props fueran las mismas.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 39, check ok, pruebas 67/base 67, build ok, navegador 12 + 12 ventanas, secretos, frontera); CPU frenada 6 veces, builds alternadas, 7 muestras de 60 cambios: 12,4 ms de script por cambio (12,0 a 14,6) → 9,3 (7,6 a 11,3).
- Rinde: producto
- Skills: performance-optimization (de turno: medir alternando y no quedarse con lo que cae dentro del ruido), revision-adversaria, verification-before-completion
- Revisión: subagente (sin defectos; repitió la medición y comparó luz, sol, paralaje y pausas entre las dos builds)
- Issues: sin pedidos
- PR: #54

## Loop 34 · CONTENIDO · 2026-12-23
- Qué: las fichas de supermcp y skillsf99 dicen en su primera frase qué es MCP y qué es una skill; las frases más largas van partidas y «sha256» se explica como la huella que delata un cambio.
- Por qué: las dos fichas principales daban por sabidas las dos palabras de las que tratan; quien no trabaja con agentes no las entendía.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 39, check ok, pruebas 67/base 67, build ok, navegador, secretos, frontera); cada afirmación contra los README de supermcp y skillsf99; `medir.py`: INFLESZ de las fichas 74 → 76.
- Rinde: producto
- Skills: plain-language (de turno), verification-before-completion
- Revisión: propia (solo texto, contra los README)
- Issues: sin pedidos
- PR: #55
- Siguiente: el catálogo de skillsf99 ya pasa de 700 skills (705 en su `master`) y el sitio dice «más de 600» y «600+»: sigue siendo cierto, pero queda corto.

## Loop 35 · ACCESIBILIDAD · 2026-12-23
- Qué: el calendario y los ajustes rápidos reciben el foco al abrirse, y al cerrar cualquier menú (también Actividades) el foco vuelve a quien lo abrió; elegir en Actividades una ventana que ya estaba adelante lo deja en ella. Con movimiento reducido las transiciones se apagan del todo.
- Por qué: con teclado, Tab en un menú abierto seguía por el escritorio de atrás, y al cerrarlo el foco caía en la página (WCAG 2.4.3).
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 39, check ok, pruebas 67/base 67, build ok, navegador, secretos, frontera); Playwright con teclado, 7 recorridos × 2 esperas (0,1 y 1 s) en escritorio, teléfono y movimiento reducido: 0 fallas; Safari de iOS solo emulado (no da foco a los botones): el foco queda en la ventana, no en el campo.
- Rinde: producto
- Skills: accessibility (de turno: gestión del foco), browser-qa, revision-adversaria
- Revisión: subagente, 2 ciclos (corregido: con Actividades abierta más de 0,3 s, o con movimiento reducido, el foco se perdía igual, porque `visibility` tenía una transición al reaparecer; y en un iPhone cerrar un menú habría abierto el teclado)
- Issues: sin pedidos
- PR: #56
- Siguiente: cerrar con × la última ventana (o una miniatura de Actividades) deja el foco en la página; en la Terminal, Shift+Tab no sale del campo.

## Loop 36 · PRUEBAS · 2026-12-23
- Qué: `test/terminal-entradas.test.js` suma 4 pruebas con entradas raras en la Terminal, y las tablas de apps, alias y fases dejan de heredar (`__proto__: null`).
- Por qué: `open constructor` abría una ventana vacía y `escena constructor` lanzaba un error después de fijar una fase que no existe; las pruebas solo usaban nombres razonables.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 39, check ok, pruebas 71/base 71, build ok, navegador, secretos, frontera); sin el arreglo fallan 2 de las 4 (las otras 2 fijan lo que ya andaba).
- Rinde: producto
- Skills: cazar-bugs (de turno, del foco «código»: ninguna de las tres sugeridas calzaba con PRUEBAS), test-driven-development, verification-before-completion
- Revisión: propia (tres líneas en tablas, con su prueba en rojo primero)
- Issues: sin pedidos
- PR: #57
- Siguiente: `man help` dice que no hay entrada, justo la que `man` sugiere; `ls foo` lista igual; Tab no completa después de un alias (`abrir n`) ni `ls github`; `open ~/supermcp` no reconoce la ruta.

## Loop 37 · PULIDO · 2026-12-23
- Qué: un aviso que llega con un menú abierto (ajustes, calendario o Actividades) va directo al calendario; ya no aparece encima del menú.
- Por qué: abrir un menú guardaba los avisos a la vista, pero no los que llegaban después; en el teléfono, el de bienvenida tapaba la mitad de los ajustes rápidos si se abrían en los primeros segundos.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 39, check ok, pruebas 71/base 71, build ok, navegador, secretos, frontera); Playwright, 3 menús × 390 × 844 y 1440 × 900: de 1 o 2 avisos encima a 0 en los seis, y los dos en el calendario; capturas antes y después revisadas.
- Rinde: producto
- Skills: click-path-audit (de turno, reserva), browser-qa, verification-before-completion
- Revisión: propia (una condición, probada en los seis casos contra la build anterior)
- Issues: sin pedidos
- PR: #58
- Siguiente: en el teléfono, «Escribir el correo» ocupa todo el ancho con el texto a la izquierda; al cambiar la luz, los botones grises de una ventana quedan ilegibles cerca de un segundo; «Escriba para buscar» trata de usted y el resto del sitio, de tú.

## Loop 38 · CONTENIDO · 2026-12-23
- Qué: quien abre el sitio sin JavaScript (o un buscador que no lo corre) lee quién es Benjamin, sus proyectos y el contacto. La lista de proyectos la pone la build desde `src/datos.js` (`src/sinjs.js`).
- Por qué: se veía una pantalla negra. El `<noscript>` empezaba bajo el borde (y = 892 de 844 en el teléfono) porque `#root` ocupa el alto entero y la página no se desplaza; y no nombraba ningún proyecto.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 39, check ok, pruebas 74/base 74, build ok, navegador, secretos, frontera declarada); Playwright con JavaScript apagado en 390 × 844 y 1440 × 900: el texto empieza en y = 0 y se desplaza hasta el final; capturas revisadas.
- Rinde: producto
- Skills: technical-seo (de turno), test-driven-development, browser-qa
- Revisión: propia (sin JavaScript no hay más estados que la página misma; vista en los dos tamaños)
- Issues: sin pedidos
- PR: #59
- Siguiente: el sitio dice «más de 600» skills y el `master` de skillsf99 ya tiene 705; `index.html` no trae datos estructurados (Person).

## Loop 39 · META · 2026-12-23
- Qué: el paso `navegador` de la puerta (`loop/humo.js`) abre y cierra con el teclado los tres menús de la barra: el foco tiene que entrar y volver a su botón. `loop/LECCIONES.md` suma L-6; `LOOP.md`, el README y la skill dicen lo que ahora mira.
- Por qué: el foco de los menús (loop 35) se había comprobado a mano, y la primera prueba pasaba porque esperaba menos que una transición de 0,28 s.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 39, check ok, pruebas 74/base 74, build ok, navegador con 12 ventanas y 3 menús por pantalla, secretos, frontera declarada); el `humo.js` nuevo sobre la build del loop 33 da 4 fallas de foco.
- Rinde: loop
- Skills: tech-debt (de turno, reserva), test-driven-development, verification-before-completion
- Revisión: propia (una prueba más, vista fallar con la build anterior)
- Issues: Refs #34
- PR: #60
- Siguiente: la puerta no abre el sitio sin JavaScript (loop 38) ni con movimiento reducido.

## Loop 40 · ACCESIBILIDAD · 2026-12-23
- Qué: al cerrar (×, `exit`) o minimizar la última ventana, el foco vuelve a su botón del dock, como con Esc; cerrar una miniatura en Actividades lo pasa a la de al lado, y «Limpiar» lo deja en el calendario. Dejar Enter apretado activa un botón una sola vez.
- Por qué: cuando el control que se usó desaparece, el navegador deja el foco en la página y hay que recorrerla entera otra vez (WCAG 2.4.3).
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 39, check ok, pruebas 75/base 75, build ok, navegador, secretos, frontera declarada); Playwright con teclado, 8 casos en escritorio, teléfono y movimiento reducido: 20 fallas antes, 0 ahora; Enter sostenido sobre la × cierra una sola ventana.
- Rinde: producto
- Skills: accessibility (de turno), test-driven-development, browser-qa, revision-adversaria
- Revisión: subagente (corregido: con Enter sostenido, el foco nuevo hacía que la misma pulsación cerrara varias ventanas o reabriera la cerrada)
- Issues: sin pedidos
- PR: #61
- Siguiente: la × de un aviso deja el foco en la página; a 320 px de ancho el dock corta el botón de Bienvenida (x = −16); en la Terminal, Shift+Tab no sale del campo.

## Loop 41 · PRUEBAS · 2026-12-23
- Qué: la Terminal entiende rutas (`~/proyectos/x/`, `./x`, `/home/benjamin/proyectos/x`) en open, cat, cd y ls; `ls` de algo que no existe da el error de ls, y `ls --help` ya no se lee como `ls -l`. `test/terminal-rutas.test.js` suma 6 pruebas.
- Por qué: pendiente del loop 31 y del 36: `ls foo` listaba los proyectos y ninguna ruta con carpeta se reconocía.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 39, check ok, pruebas 81/base 81, build ok, navegador, secretos, frontera declarada); las pruebas nuevas fallan sin el cambio y 6 mutaciones de `ruta` y de `ls` quedan atrapadas.
- Rinde: producto
- Skills: testing-strategy (de turno, del foco «código»), test-driven-development
- Revisión: propia (lógica pura, con mutaciones)
- Issues: sin pedidos
- PR: #62
- Siguiente: `man help` dice que no hay entrada, justo la que `man` sugiere; Tab no completa después de un alias (`abrir n`) ni `ls github`.

## Loop 42 · CONTENIDO · 2026-12-23
- Qué: skillsf99 dice «más de 700» en la ficha y en la miniatura, que ahora lee la cifra de `src/datos.js`; el buscador de Actividades dice «Escribe para buscar».
- Por qué: pendiente del loop 38: el `master` de skillsf99 cuenta 705 skills y el sitio decía 600; «Escriba» era el único usted del sitio fuera del chiste de `sudo`.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 81/base 81, build, navegador, secretos, frontera); cifra leída en el README de `master` de skillsf99; en el sitio construido no queda «600».
- Rinde: producto
- Skills: frontend-a11y (de turno, del foco «accesibilidad»), plain-language
- Revisión: propia (textos)
- Issues: sin pedidos
- PR: #63
- Siguiente: `public/og.png` y las portadas pueden decir 600 (la imagen la cambia el dueño); `index.html` no trae datos estructurados (Person).

## Loop 43 · PULIDO · 2026-12-23
- Qué: las ventanas cambian de luz de una vez (sin transición de fondo ni de color) y solo el cielo se demora; `.boton` centra su texto; las áreas de la miniatura de skillsf99 calzan con las filas.
- Por qué: pendiente del loop 37. Era más que los botones grises: 19 a 69 textos por ventana quedaban bajo 3:1 cerca de un segundo.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 81/base 81, build, navegador, secretos, frontera). Contraste cuadro a cuadro en 4 ventanas y los dos sentidos: peor texto de 849 a 1.248 ms antes, 92 a 236 ms después (solo `.boton`, por su fundido de 0,2 s).
- Rinde: producto
- Skills: cazar-bugs (de turno, del foco «código»)
- Revisión: propia (CSS, medido antes y después)
- Issues: sin pedidos
- PR: #64
- Siguiente: `man help` dice que no hay entrada; a 320 px el dock corta el botón de Bienvenida; el aviso del escritorio puede tapar el botón de Correo.

## Loop 44 · RENDIMIENTO · 2026-12-23
- Qué: la hoja de Google Fonts baja con `media="print"` y se aplica al llegar; `test/index.test.js` prohíbe hojas y guiones de otro servidor que frenen el dibujo.
- Por qué: la hoja bloqueaba el primer dibujo y los módulos. Con Google Fonts a 3 s la página quedaba 3 s en blanco, y colgado, no aparecía.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 82/base 82, build, navegador, secretos, frontera declarada). Primer dibujo en 390 × 844, antes → ahora: 212 → 192 ms sin demora, 1.148 → 156 a 1 s, 3.144 → 144 a 3 s, nada en 10 s → 132 colgado; la hoja queda aplicada en los tres casos en que llega.
- Rinde: producto
- Skills: performance-optimization (de turno, del foco «rendimiento»)
- Revisión: propia (una línea de HTML, medida antes y después)
- Issues: sin pedidos
- PR: #65
- Siguiente: el fondo difuminado de la barra y del dock en un teléfono lento, sin medir; el JS va en un solo archivo de 78 KB comprimido.

## Loop 45 · ACCESIBILIDAD · 2026-12-23
- Qué: un aviso no se va con el puntero encima o el foco del teclado en su ×; al irse, el foco pasa al otro aviso o a la ventana de adelante; se anuncia una vez (sin `role="status"` dentro de `aria-live`); Shift+Tab sale del campo de la Terminal.
- Por qué: pendientes del loop 40. Shift+Tab completaba igual que Tab: con teclado no había cómo volver atrás.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 82/base 82, build, navegador, secretos, frontera). En el navegador, 8 recorridos de avisos y Terminal en escritorio y teléfono: 0 fallas (5 en la build anterior con los 4 primeros); los de foco de los loops 35 y 40, 0 fallas.
- Rinde: producto
- Skills: broken-links (de turno, del foco «textos»; sin hallazgos), accessibility
- Revisión: subagente, «no está listo»: la pausa guardada dejaba avisos pegados y tres caminos la soltaban antes de tiempo. Se rehízo sin guardar estado y cada hallazgo quedó en un recorrido; la segunda vuelta fue propia.
- Issues: sin pedidos
- PR: #66
- Siguiente: el buscador de Actividades no dice cuántos resultados hay; el calendario repite «M» en martes y miércoles; a 320 px el dock corta el botón de Bienvenida.

## Loop 46 · CONTENIDO · 2026-12-23
- Qué: Brunell.io dice FastAPI y PostgreSQL (ficha, miniatura y stack) en vez de Django; supermcp dice «por defecto» en la aprobación y «las claves de su configuración» en los secretos; el piso y una etiqueta de la miniatura de Brunell.io caben en su cuadro.
- Por qué: tres datos del sitio decían más, o algo más viejo, que su fuente.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 82/base 82, build, navegador, secretos, frontera). Fuentes: búsqueda en el código vigente de la plataforma (FastAPI y PostgreSQL en cientos de archivos, Django en una prueba) y README de supermcp, «Permisos y aprobaciones».
- Rinde: producto
- Skills: make-interfaces-feel-better (de turno, del foco «interfaz»)
- Revisión: propia (textos con fuente y un dibujo mirado en los dos tamaños)
- Issues: sin pedidos
- PR: #67
- Siguiente: el CV (`tmp.pdf`, del dueño) todavía dice Django para Brunell.io; `index.html` no trae datos estructurados (Person).

## Loop 47 · PRUEBAS · 2026-12-23
- Qué: `man <orden>` muestra una página para cada orden de `help`; Tab completa después de un alias, con mayúsculas y con espacios adelante, y ofrece `github` a `ls` y las órdenes a `man`. `test/terminal-completar.test.js` suma 5 pruebas.
- Por qué: pendiente de los loops 41 y 43: `man` sugería «man help», que no existía.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 87/base 87, build, navegador, secretos, frontera declarada); las 5 pruebas fallan sin el cambio. La aserción de `man ls` del loop viejo pasó a `man sudo`.
- Rinde: producto
- Skills: plain-language (de turno, del foco «textos»), test-driven-development
- Revisión: propia (lógica pura con pruebas)
- Issues: sin pedidos
- PR: #68
- Siguiente: nada prueba la integridad de `src/datos.js` (slugs únicos, categorías que existen, nota en los privados) ni dónde cae una ventana nueva.

## Loop 48 · PULIDO · 2026-12-23
- Qué: a 320 px la ventana Proyectos y el dock caben; con el teléfono acostado el dock se achica y Bienvenida se desplaza; un aviso que se cruza con la ventana de adelante se guarda en el calendario, en cualquier tamaño.
- Por qué: pendientes de los loops 40 y 43 (el dock a 320 px, el aviso sobre «Escribir el correo»). El recorrido encontró además la lupa de Proyectos fuera de la pantalla y tres botones del dock inalcanzables en 844 × 390.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 87/base 87, build, navegador, secretos, frontera). Recorrido de `elementFromPoint` por cada control de 6 ventanas en 320 × 568, 360 × 640, 844 × 390, 768 × 1024, 1024 × 600 y 1280 × 720: 10 líneas con cortes antes, 0 después. Avisos y foco: 0 fallas.
- Rinde: producto
- Skills: click-path-audit (de turno, del foco «interfaz»)
- Revisión: propia (medida en 6 tamaños y mirada en 3)
- Issues: sin pedidos
- PR: #69
- Siguiente: la puerta solo mira 390 × 844 y 1440 × 900: ninguno de estos cortes la ponía en rojo.

## Loop 49 · META · 2026-12-23
- Qué: `loop/humo.js` suma dos pantallas (320 × 568 y 844 × 390), corre las cuatro a la vez y falla si un control no se alcanza con un clic; lección L-7. En el sitio, el calendario se desplaza con el teléfono acostado.
- Por qué: pendiente del loop 48: la puerta quedó verde con una lupa y tres botones del dock fuera de la pantalla.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 87/base 87, build, navegador en 4 pantallas, secretos, frontera declarada). La prueba nueva sobre el código del loop 47: 9 fallas; sobre el de ahora: 0, tres corridas. Su página de control ve los 4 defectos puestos.
- Rinde: loop
- Skills: cazar-bugs (de turno, del foco «código»)
- Revisión: propia (la prueba se probó contra el código con los defectos)
- Issues: sin pedidos
- PR: #70
- Siguiente: la puerta no abre el sitio sin JavaScript ni con movimiento reducido.

## Loop 50 · CONTENIDO · 2026-12-23
- Qué: la build pone en el `<head>` un JSON-LD (`ProfilePage` con `Person`) armado desde `src/datos.js` (`src/persona.js`); 4 pruebas.
- Por qué: pendiente de los loops 38, 42 y 46: el sitio no traía datos estructurados.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 91/base 91, build, navegador, secretos, frontera declarada); el bloque de `dist/index.html` se lee como JSON; 2 mutaciones atrapadas. Sin la prueba de resultados enriquecidos de Google, que pide el sitio publicado.
- Rinde: producto
- Skills: schema-markup (reserva del turno 49), test-driven-development
- Revisión: propia (datos que ya se ven, con pruebas)
- Issues: sin pedidos
- PR: #71
- Siguiente: con `master` publicado, pasar la página por la prueba de resultados enriquecidos de Google.

## Loop 51 · ACCESIBILIDAD · 2026-12-23
- Qué: anuncio de la cantidad de resultados en Actividades y Archivos; días completos para el lector en el calendario; «se abre en otra pestaña» en todos los enlaces que salen; escritorio inerte durante el arranque; Archivos busca sin tildes; rojo de error de la Terminal a `#f66151`. 1 prueba.
- Por qué: pendientes de los loops 40 y 45. Lo del arranque lo encontró la sonda de controles tapados; el rojo, axe.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 92/base 92, build, navegador, secretos, frontera declarada). axe 4.10 en 9 vistas, 2 tamaños y 4 luces, con las animaciones quietas: de 2 hallazgos a 1. Arranque con 6 formas de saltarlo y `reboot`; recorridos de foco: 0 fallas.
- Rinde: producto
- Skills: controles-tapados (de turno, del foco «interfaz»)
- Revisión: propia (medida con axe y con los recorridos de foco)
- Issues: sin pedidos
- PR: #72
- Siguiente: el texto blanco sobre el azul de la pastilla activa de Ajustes da 3,8:1 (y su línea chica, 2,8:1): toca el acento, lo decide el dueño.

## Loop 52 · PRUEBAS · 2026-12-23
- Qué: `src/lugar.js` (dónde cae una ventana, sacado de `App.jsx`) con 4 pruebas, y `acomodar`, que la hace caber al cambiar el tamaño de la pantalla; `test/datos.test.js` con 4 pruebas de `src/datos.js`.
- Por qué: pendiente del loop 47. Al sacar el cálculo se vio que nada lo repetía al achicar la pantalla: las ventanas quedaban fuera, sin cómo cerrarlas.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 100/base 100, build, navegador, secretos, frontera declarada); 9 mutaciones atrapadas. En el navegador, 1440 → 900 × 600 → 844 × 390 → 390 × 844 → 1440: antes la Terminal y Archivos fuera en dos tamaños, ahora en ninguno.
- Rinde: producto
- Skills: on-page-seo (de turno, del foco «buscadores»; sin cambios), test-driven-development
- Revisión: propia (lógica pura con mutaciones, vista en el navegador)
- Issues: sin pedidos
- PR: #73
- Siguiente: `App.jsx` sigue siendo el archivo más largo; los atajos de teclado y los avisos no tienen pruebas propias.

## Loop 53 · PULIDO · 2026-12-23
- Qué: en Actividades cada miniatura dibuja la disposición de su ventana, y con cinco o más se achican; el candado de la leyenda de Archivos no se encoge; la línea de Acerca se equilibra.
- Por qué: visto en las capturas de las 9 vistas: cinco miniaturas iguales, y en 1280 × 720 con seis ventanas los nombres de las apps bajo el borde.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 100/base 100, build, navegador, secretos, frontera); capturas antes y después en 1280 × 720 de noche y 390 × 844 de día.
- Rinde: producto
- Skills: make-interfaces-feel-better (de turno, del foco «interfaz»)
- Revisión: propia (visual, mirada en los dos tamaños)
- Issues: sin pedidos
- PR: #74
- Siguiente: `Sistema.jsx` junta arranque, avisos, calendario, ajustes y Actividades en un archivo de más de 500 líneas.

## Loop 54 · CONTENIDO · 2026-12-23
- Qué: direcciones `#slug` y `#app` que abren una ficha o una app, y la dirección sigue a la ventana de adelante (`src/direccion.js`, 5 pruebas).
- Por qué: los README de supermcp y skillsf99 enlazan a «su ficha» en el portafolio y no había cómo llegar a ella. De paso se comprobó que las cifras de supermcp (306, 16, 287 KB → 1,7 KB, 91 % y 94 %) siguen iguales en su README.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 105/base 105, build, navegador, secretos, frontera declarada); recorrido en el navegador de 11 casos sin errores en la consola.
- Rinde: producto
- Skills: technical-seo (de turno, del foco «buscadores»), test-driven-development
- Revisión: propia (lógica pura con pruebas y recorrido en el navegador)
- Issues: sin pedidos
- PR: #75
- Siguiente: cuando esto llegue a `master`, los README de supermcp y skillsf99 pueden enlazar a `/#supermcp` y `/#skillsf99` (otros repos).

## Loop 55 · RENDIMIENTO · 2026-12-23
- Qué: el arrastre usa `translate` en vez de left y top; el paralaje se detiene con un botón apretado o con la escena tapada; el alto máximo de Bienvenida ya no depende de su posición.
- Por qué: medido: quieto, escribir y abrir ventanas cuestan poco; lo caro era arrastrar. El alto máximo era un error del loop 48.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 105/base 105, build, navegador, secretos, frontera). Hilo principal en 1,5 s de arrastre a 6x, mediana de 3 alternadas: día 2.133 → 1.814 ms, noche 2.953 → 2.051; disposición 106 → 63 y 124 → 47.
- Rinde: producto
- Skills: click-path-audit (de turno, del foco «interfaz»)
- Revisión: propia (medida antes y después, posición comprobada)
- Issues: sin pedidos
- PR: #76
- Siguiente: react-dom es más de la mitad del JS (129 de 240 KB): cambiarlo sería otra dependencia, lo decide el dueño.

## Loop 56 · ACCESIBILIDAD · 2026-12-23
- Qué: estilos para `forced-colors` (bordes, selección, foco, miniaturas) y desplazamiento de la ventana entera en Archivos y Notas con poca altura en el teléfono.
- Por qué: dos formas de usar el sitio que nadie había abierto: contraste alto de Windows y zoom al 400 % (WCAG 1.4.10 y 1.4.11).
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 105/base 105, build, navegador, secretos, frontera). Capturas con colores forzados en claro y oscuro; `elementFromPoint` en cada control de 6 ventanas a 320 × 256, 640 × 360 y con el espaciado de 1.4.12: de 5 controles tapados a 0.
- Rinde: producto
- Skills: accessibility (reserva del foco «accesibilidad»)
- Revisión: propia (CSS dentro de dos consultas de medios, mirado antes y después)
- Issues: sin pedidos
- PR: #77
- Siguiente: mover una ventana solo se puede arrastrando (WCAG 2.5.7): falta otra forma, con el teclado o con un clic.

## Loop 57 · PRUEBAS · 2026-12-23
- Qué: la búsqueda de Actividades y de Archivos sale a `src/buscar.js`, con cinco pruebas; ahora mira con qué está hecho cada proyecto y acepta palabras en cualquier orden.
- Por qué: estaba repetida y sin pruebas, y «python», «react» o «yolo» no encontraban nada, que es lo que más buscaría quien contrata.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 110/base 110, build, navegador, secretos, frontera). Cinco mutaciones, cinco detectadas. En el navegador, «python» pasa de 0 a 3 proyectos propios, «react» de 0 a 2 y «yolo» de 0 a 1.
- Rinde: producto
- Skills: tech-debt (reserva del foco «codigo»)
- Revisión: propia (lógica pura con mutaciones)
- Issues: sin pedidos
- PR: #78
- Siguiente: los avisos y la tecla Super siguen sin pruebas propias.

## Loop 58 · CONTENIDO · 2026-12-23
- Qué: la página sin JavaScript suma experiencia, formación y tecnologías, desde `src/datos.js`.
- Por qué: es lo que busca quien contrata, y no estaba en el HTML servido. Las cifras de supermcp se cotejaron con su README y siguen vigentes.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 111/base 111, build, navegador, secretos, frontera). Captura sin JavaScript a 390 px.
- Rinde: producto
- Skills: technical-seo (reserva del foco «buscadores»)
- Revisión: propia (texto que ya estaba en el sitio, escapado y con prueba)
- Issues: sin pedidos
- PR: #79
- Siguiente: la nota «Cómo trabajo» dice que los identificadores van en inglés, y los de este repo van en español: lo decide el dueño.

## Loop 59 · PULIDO · 2026-12-23
- Qué: órdenes que se corren tocándolas en la Terminal; ayuda con sangría; la inicial bajo la foto de «Acerca de mí»; tres renglones para la línea de cada carpeta.
- Por qué: la crítica de las seis ventanas en teléfono y escritorio mostró una Terminal vacía donde solo se podía escribir.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 112/base 112, build, navegador, secretos, frontera). Recorrido con toques a 390 px (el teclado no se abre al tocar `help`, sí al tocar `open <nombre>`) y con ratón a 1280 px; tres recorridos de foco, 0 fallas.
- Rinde: producto
- Skills: design-critique (de turno)
- Revisión: propia (recorrida en el navegador en las dos entradas)
- Issues: sin pedidos
- PR: #80
- Siguiente: `Sistema.jsx` sigue juntando cinco cosas; code-simplification está sin usar.

## Loop 60 · META · 2026-12-23
- Qué: `loop/humo.js` entra por `/#supermcp`, sin JavaScript y con el movimiento reducido.
- Por qué: los loops 38, 54 y 58 sumaron formas de llegar al sitio que la puerta no abría.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 112/base 112, build, navegador, secretos, frontera). Cuatro defectos puestos a propósito, cuatro detectados; el primer intento no vio el texto sin desplazamiento, porque `isVisible` no mira la pantalla, y se cambió la revisión.
- Rinde: loop
- Skills: accessibility (de turno)
- Revisión: propia (con defectos puestos a propósito)
- Issues: sin pedidos
- PR: #81
- Siguiente: la puerta no mira contraste ni nombres de controles; axe pediría una dependencia de desarrollo.

## Loop 61 · ACCESIBILIDAD · 2026-12-23
- Qué: menú de la ventana (`src/MenuVentana.jsx`) con izquierda, derecha, centro, minimizar, maximizar y cerrar.
- Por qué: mover una ventana solo se podía arrastrando (WCAG 2.5.7), y con el teclado, de ninguna forma.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 114/base 114, build, navegador, secretos, frontera). Recorrido con botón secundario y con Mayús+F10 a 1280 × 720: posición y foco comprobados en cada paso; tres recorridos de foco, 0 fallas.
- Rinde: producto
- Skills: ux-copy (reserva del foco «textos»)
- Revisión: propia (lógica con pruebas y foco recorrido en el navegador)
- Issues: sin pedidos
- PR: #82
- Siguiente: en una tableta con iOS no hay botón secundario ni aviso de dedo sostenido, así que ahí el menú no sale.

## Loop 62 · CONTENIDO · 2026-12-23
- Qué: enlaces de la experiencia a sus fichas y «Siguiente proyecto» al pie de cada ficha.
- Por qué: la experiencia nombraba proyectos sin llevar a ellos, y leer los cinco pedía volver a Archivos cada vez.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 116/base 116, build, navegador, secretos, frontera). Tres fichas seguidas a 1280 y a 390 px: misma posición, una sola ventana y la dirección al día; axe, 0 hallazgos en la ficha.
- Rinde: producto
- Skills: react-performance (de turno; aportó poco)
- Revisión: propia (lógica con pruebas y vista en el navegador)
- Issues: sin pedidos
- PR: #83
- Siguiente: las tecnologías de «Con qué trabajo» podrían llevar a los proyectos hechos con cada una.

## Loop 63 · PRUEBAS · 2026-12-23
- Qué: `superSola` en `src/teclas.js` y `sumarAviso` en `src/avisos.js`, con cinco pruebas; la tecla Super usada con un clic, con Mayús o para cambiar de programa ya no abre Actividades.
- Por qué: eran las dos piezas de lógica sin prueba, y al escribirlas aparecieron tres fallas que en un Mac se ven a cada rato.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 121/base 121, build, navegador, secretos, frontera). Siete mutaciones, siete detectadas. Las cinco combinaciones en el navegador, antes y después.
- Rinde: producto
- Skills: testing-strategy (de turno)
- Revisión: propia (con mutaciones y comparada con la build anterior)
- Issues: sin pedidos
- PR: #84
- Siguiente: la lista de ventanas (abrir, enfocar, cambiar de ficha) sigue dentro de App.jsx, sin pruebas.

## Loop 64 · PULIDO · 2026-12-23
- Qué: `src/Sistema.jsx` se reparte en `src/sistema/`, una pieza por archivo; un caso más en `test/avisos.test.js`.
- Por qué: era el pendiente de los loops 53 y 59. Y una corrección: el loop 63 dice «siete mutaciones, siete detectadas» y fueron seis; no quitar el aviso repetido pasaba sin que nada lo notara. Con el caso nuevo, falla.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 121/base 121, build, navegador, secretos, frontera). La mutación pendiente, detectada. Mismo CSS, 0,3 KB menos de JavaScript; tres recorridos de foco, el menú de ventana y los controles tapados, 0 fallas.
- Rinde: borde (orden interno, sin cambio a la vista)
- Skills: code-simplification (reserva, pendiente desde el loop 53)
- Revisión: propia (código movido, no reescrito)
- Issues: sin pedidos
- PR: #85
- Siguiente: `src/App.jsx` pasa de 600 líneas; la lista de ventanas es lo próximo que puede salir, con pruebas.

## Loop 65 · RENDIMIENTO · 2026-12-23
- Qué: `index.html` trae la primera línea de la consola del arranque, y la página sin JavaScript va encima.
- Por qué: con 4G lento la pantalla estaba vacía 1,1 s, todo lo que tardaba en bajar el JavaScript.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 122/base 122, build, navegador, secretos, frontera). Primer dibujo, 3 cargas por caso a 390 × 844 con 4G lento y procesador ×4: de 1.108-1.148 a 472-504 ms en la primera visita, de 1.072-1.136 a 472-532 ms al volver; CLS 0. El LCP no cambia (2,9 s y 1,5 s): lo marca el arranque. Quitar el `z-index` de la página sin JavaScript hace fallar la puerta.
- Rinde: producto
- Skills: click-path-audit (de turno)
- Revisión: propia (medido contra la build anterior)
- Issues: sin pedidos
- PR: #86
- Siguiente: cambiar la luz cuesta unos 1,6 s de trabajo en un teléfono con procesador ×4, sin bajar de 50 cuadros por segundo; no urge.

## Loop 66 · CONTENIDO · 2026-12-23
- Qué: tecnologías con cuenta y enlace a sus proyectos (`src/apps/Chips.jsx`, `hechosCon` en `src/datos.js`).
- Por qué: la lista de tecnologías no decía cuáles tienen un proyecto que las muestre, que es lo que alguien querría comprobar.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 123/base 123, build, navegador, secretos, frontera). Recorrido a 1280 y 390 px en tres situaciones de Archivos: «React» da 2 y «Python» da 3, como dice la cuenta; foco, 0 fallas.
- Rinde: producto
- Skills: react-patterns (reserva del foco «codigo»)
- Revisión: propia (lógica con prueba y vista en el navegador)
- Issues: sin pedidos
- PR: #87
- Siguiente: JavaScript no tiene cuenta porque ninguna ficha lo nombra, aunque tres proyectos usan React o Vite; lo decide quien edite `hechoCon`.

## Loop 67 · ACCESIBILIDAD · 2026-12-23
- Qué: `useFocoDentro` retiene el foco en el calendario y los ajustes; el menú de ventana sale con el dedo sostenido; un espacio entre los dos nombres de Bienvenida.
- Por qué: era el pendiente del foco con el calendario abierto, y el del loop 61 sobre las tabletas.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 124/base 124, build, navegador, secretos, frontera). Tab y Mayús+Tab no salen de los menús; dedo sostenido, toque y arrastre a 1024 × 768; tres recorridos de foco, 0 fallas. Sin probar en un iPad de verdad. Una corrección: el loop 66 dice que tres proyectos usan React o Vite, y son dos.
- Rinde: producto
- Skills: accessibility (de turno)
- Revisión: propia (recorrida con teclado y con dedo simulado)
- Issues: sin pedidos
- PR: #88
- Siguiente: revisar el sitio con un lector de pantalla de verdad (NVDA o VoiceOver): aquí solo se miró el árbol de accesibilidad.

## Loop 68 · PRUEBAS · 2026-12-23
- Qué: `src/ventanas.js` con la lista de ventanas, y seis pruebas.
- Por qué: es lo que más usa quien visita y era la última lógica de App.jsx sin prueba. No apareció ninguna falla.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 130/base 130, build, navegador, secretos, frontera). Once mutaciones aplicadas, once detectadas. Tres recorridos de foco, 0 fallas; direcciones, fichas y menú de ventana, igual que antes.
- Rinde: evidencia
- Skills: cazar-bugs (reserva del foco «codigo»)
- Revisión: propia (con mutaciones)
- Issues: sin pedidos
- PR: #89
- Siguiente: el arranque (cuándo se salta y qué tecla) solo tiene pruebas de si se muestra.

## Loop 69 · PULIDO · 2026-12-23
- Qué: bordes que acomodan la ventana (`alBorde` y `despegar` en `src/lugar.js`), con el recuadro `.mosaico` mientras se arrastra.
- Por qué: es el gesto que espera quien usa GNOME o Windows, y una ventana maximizada no se podía arrastrar.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 132/base 132, build, navegador, secretos, frontera). Izquierda, derecha, arriba, libre, clic y doble clic a 1280 × 720, cada uno con su posición y tamaño; dedo a 1024 × 768 sin cambios.
- Rinde: producto
- Skills: make-interfaces-feel-better (reserva del foco «interfaz»)
- Revisión: propia (lógica con pruebas y recorrida en el navegador)
- Issues: sin pedidos
- PR: #90
- Siguiente: las ventanas no cambian de tamaño desde el borde, solo por mitades o maximizadas.

## Loop 70 · CONTENIDO · 2026-12-23
- Qué: nota «Trucos» en `src/datos.js`; la miniatura de supermcp dice 700+ skills.
- Por qué: los loops 54 a 69 sumaron cosas que nadie encuentra sin que se las digan, y dos cifras del mismo catálogo no calzaban.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 132/base 132, build, navegador, secretos, frontera). Capturas a 1280 y 390 px.
- Rinde: producto
- Skills: technical-seo (reserva; no aportó)
- Revisión: propia (texto cotejado con lo que hace el sitio)
- Issues: sin pedidos
- PR: #91
- Siguiente: el contenido que falta (más de Brunell.io, Media Master o Lippinet) solo lo puede dar el dueño.

## Loop 71 · META · 2026-12-23
- Qué: `sinNombre` en `loop/humo.js` (controles sin nombre e ids repetidos), `test/estilos.test.js` (clases y variables sin uso) y la lección L-8.
- Por qué: era lo que la puerta podía mirar sin sumar una dependencia. Encontró dos ids repetidos y dos variables sin uso.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 134/base 134, build, navegador, secretos, frontera). Tres defectos puestos a propósito, tres detectados, leídos en la salida de cada corrida.
- Rinde: loop
- Skills: accessibility (reserva del foco «accesibilidad»)
- Revisión: propia (con defectos puestos a propósito)
- Issues: sin pedidos
- PR: #92
- Siguiente: el contraste sigue fuera de la puerta; la única falla conocida es la pastilla activa de Ajustes, que toca el acento.

## Loop 72 · ACCESIBILIDAD · 2026-12-23
- Qué: estilos para `prefers-contrast: more` y `prefers-reduced-transparency`; foco a la vista en asunto y mensaje; texto de ejemplo con contraste; enlaces más altos para el dedo.
- Por qué: al medir tamaños y foco en cada ventana aparecieron los dos campos sin marca y los enlaces de 19 px; las dos preferencias del sistema no se atendían.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 134/base 134, build, navegador, secretos, frontera). Texto de ejemplo: 3,65:1 a 7,10:1 (oscuro) y 4,61:1 a 6,58:1 (claro). A 390 px, 0 controles de menos de 24 px. Cuatro capturas con el contraste aumentado.
- Rinde: producto
- Skills: performance-optimization (reserva; no aportó)
- Revisión: propia (estilos, medidos antes y después)
- Issues: sin pedidos
- PR: #93
- Siguiente: revisar con un lector de pantalla de verdad sigue pendiente.

## Loop 73 · PRUEBAS · 2026-12-23
- Qué: `haceCuanto` con «ayer» de calendario y años; `resumirEvento` distingue etiqueta, reapertura y fusión, y se salta lo que no sabe contar; `sitioWeb` limpia el sitio de un repo.
- Por qué: con las funciones puras cubiertas al 99 %, faltaba probarlas con datos raros de verdad de la API; salieron cuatro respuestas falsas.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 138/base 138, build, navegador, secretos, frontera). Catorce mutaciones aplicadas, catorce detectadas, leído en la salida.
- Rinde: producto
- Skills: frontend-a11y (de turno; no aportó)
- Revisión: propia (mutaciones; cobertura por archivo)
- Issues: sin pedidos
- PR: #94
- Siguiente: la lógica que vive dentro de los componentes (historial de la Terminal y de Archivos) no tiene pruebas propias.

## Loop 74 · CONTENIDO · 2026-12-23
- Qué: fichas de GraphBranch, Políglota y R6 Replay Lab con su miniatura; `reposConFicha` se calcula de los proyectos con código público.
- Por qué: los proyectos públicos más grandes de la cuenta solo aparecían con la línea de GitHub.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 138/base 138, build, navegador, secretos, frontera). Cada frase contra el README y las dependencias de su repo; capturas en 390 × 844 y 1440 × 900.
- Rinde: producto
- Skills: react-performance (de turno; no aportó)
- Revisión: propia (texto contra su fuente y capturas)
- Issues: sin pedidos
- PR: #95
- Siguiente: GraphBranch dice tener página publicada; falta comprobar que abre antes de enlazarla.

## Loop 75 · PULIDO · 2026-12-23
- Qué: `estirar` en `src/lugar.js` y `Bordes` en `src/Ventana.jsx`; el contenido de las ventanas responde al ancho de la ventana (`@container ventana`); un truco nuevo en Notas.
- Por qué: las ventanas solo cambiaban de tamaño por mitades; al probar una angosta, Archivos se cortaba.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 142/base 142, build, navegador, secretos, frontera). Ocho lados y cinco ventanas a 400 px en el navegador, 0 px de desborde; once mutaciones detectadas (una sobrevivía y pidió la cuarta prueba).
- Rinde: producto
- Skills: plain-language (de turno), make-interfaces-feel-better
- Revisión: propia (elemento por elemento contra la build anterior en cinco anchos)
- Issues: sin pedidos
- PR: #96
- Siguiente: con teclado todavía no se puede cambiar el tamaño, solo ocupar mitades o maximizar desde el menú.

## Loop 76 · RENDIMIENTO · 2026-12-23
- Qué: el nombre de una carpeta del escritorio ya no se parte («GraphBranc / h»). En rendimiento, solo mediciones.
- Por qué: había que ver qué costaban las ocho miniaturas y el cambio de tamaño, recién llegados.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 142/base 142, build, navegador, secretos, frontera). Procesador ×6: abrir Archivos 290 ms (299 con `content-visibility`); estirar, 911 → 650 ms en 12 pasos con columnas fijas, descartado porque achica las miniaturas; CLS con letras tardías, 0,006.
- Rinde: borde
- Skills: performance-optimization (de turno)
- Revisión: propia (nombres partidos contados en tres pantallas, antes y después)
- Issues: sin pedidos
- PR: #97
- Siguiente: no queda una mejora de rendimiento medible sin cambiar el aspecto o react-dom, que decide el dueño.

## Loop 77 · ACCESIBILIDAD · 2026-12-23
- Qué: `src/ConFlechas.jsx`: mover o estirar una ventana con las flechas, desde su menú; Mayús+F10 abre ese menú en todos los sistemas.
- Por qué: el cambio de tamaño del loop 75 solo tenía mouse o dedo, y mover a un lugar cualquiera también.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 143/base 143, build, navegador, secretos, frontera). Recorrido solo con teclado en el navegador; al principio el foco se perdía al terminar, corregido. Seis mutaciones detectadas.
- Rinde: producto
- Skills: testing-strategy (de turno)
- Revisión: propia (con teclado de verdad y árbol de accesibilidad)
- Issues: sin pedidos
- PR: #98
- Siguiente: falta oírlo con un lector de pantalla y probar Mayús+F10 en un Mac de verdad.

## Loop 78 · CONTENIDO · 2026-12-23
- Qué: `hasPart` en el JSON-LD de `src/persona.js`, con los ocho proyectos.
- Por qué: los buscadores que no corren JavaScript sabían quién es Benjamin, pero no qué hizo.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 144/base 144, build, navegador, secretos, frontera). Cuatro mutaciones detectadas, leído antes de escribir esto. Corrección del loop 77: de sus seis mutaciones se detectaron cinco; la otra era equivalente, y el PR #98 ya lo dice.
- Rinde: producto
- Skills: schema-markup (de turno)
- Revisión: propia (el JSON leído de la build)
- Issues: sin pedidos
- PR: #99
- Siguiente: la prueba de resultados enriquecidos de Google necesita el sitio publicado, o sea `master`.

## Loop 79 · PRUEBAS · 2026-12-23
- Qué: `src/historial.js` (Terminal y Archivos), `src/correo.js` y `completarLinea` en `src/terminal.js`, con `test/historial.test.js`.
- Por qué: era la lógica que quedaba dentro de los componentes; al probarla, el historial repetía órdenes, Tab no avanzaba y el correo no usaba CRLF.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 149/base 149, build, navegador, secretos, frontera). Doce mutaciones: once detectadas, y la que sobrevivió obligó a alargar una prueba; ahora las doce.
- Rinde: producto
- Skills: plain-language (de turno)
- Revisión: propia (mutaciones y recorrido en el navegador)
- Issues: sin pedidos
- PR: #100
- Siguiente: del arranque queda sin prueba la espera de 300 ms antes de escuchar el teclado.

## Loop 80 · PULIDO · 2026-12-23
- Qué: `ls -l` en una Terminal angosta muestra permiso, año y nombre en una línea.
- Por qué: en el teléfono el nombre caía en otra línea y la lista, ahora de ocho, no se podía leer.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 149/base 149, build, navegador, secretos, frontera). Veinte órdenes a 390 y 320 px; la prueba falla sin el cambio.
- Rinde: producto
- Skills: performance-optimization (de turno; no aportó)
- Revisión: propia (capturas antes y después)
- Issues: sin pedidos
- PR: #101
- Siguiente: nada a la vista en el teléfono ni en el escritorio; falta mirarlo en un iPad de verdad.

## Loop 81 · META · 2026-12-23
- Qué: `loop.py mutar` y su comprobación en `cierre`; la lección L-8 queda promovida.
- Por qué: dos bitácoras dieron por detectada una mutación que había sobrevivido.
- Verificación: `python3 loop/loop.py puerta` → VERDE (loop 42, check, pruebas 149/base 149, build, navegador, secretos, frontera). Corrida de muestra sobre `src/`: 2 de 3 mutaciones detectadas; la otra es la equivalente del loop 77. La guarda, rota de tres formas, hizo fallar sus pruebas las tres.
- Rinde: loop
- Skills: broken-links (de turno; sin hallazgos)
- Revisión: propia (la guarda rota a propósito)
- Issues: sin pedidos
- PR: #102
- Siguiente: al sabotear un `.py` y restaurarlo en el mismo segundo, Python usa la copia compilada vieja (se arregla con `touch`). El contraste sigue fuera de la puerta; medirlo bien pide una dependencia nueva.

## Loop 82 · CONTENIDO · 2026-12-23
- Qué: la cifra de búsqueda de supermcp dice qué mide (entre las 5 primeras) y el README cuenta la nota de trucos y lo que hacen las ventanas.
- Por qué: «de aciertos» prometía más que la fuente, que mide los 5 primeros resultados.
- Verificación: `python3 loop/loop.py puerta` → VERDE (check, pruebas 149/base 149, build, navegador, secretos, frontera). Cifras comparadas con el README de supermcp; ficha mirada a 390 y 1280 px; foco sin fallas y nada tapado en seis tamaños. axe da un solo hallazgo, el conocido: blanco sobre el acento en la pastilla activa de Ajustes (3,76 y 2,8 a 1).
- Rinde: producto
- Skills: controles-tapados (de turno; sin hallazgos)
- Revisión: propia (fuente, capturas y sondas en el navegador)
- Issues: sin pedidos
- PR: #103
- Siguiente: el contraste de esa pastilla toca el acento, así que lo decide el dueño; la prueba de resultados enriquecidos de Google espera a `master`.

## Loop 83 · ACCESIBILIDAD · 2026-12-24

- Qué: los botones del dock dicen si la app está abierta o minimizada, y cuántas ventanas tiene.
- Por qué: los puntos son `aria-hidden` y nada los reemplazaba; tras minimizar, el foco llega al botón del dock y se oía solo el nombre.
- Verificación: puerta VERDE; prueba nueva, 3 de 3 mutaciones detectadas; recorridos de foco sin fallas; axe sin hallazgos nuevos en el escritorio ni en `/pantheria-videos/` (claro y oscuro, 320 y 1280 px).
- Rinde: producto
- Skills: accessibility (de turno: nombre, rol y valor de cada control)
- Revisión: propia, con el árbol de accesibilidad antes y después de minimizar.
- Issues: ninguno
- PR: #106
- Siguiente: falta oírlo con un lector de pantalla de verdad y probar Mayús+F10 en un Mac.

## Loop 84 · PRUEBAS · 2026-12-24

- Qué: cuatro pruebas para las páginas sueltas de `public/` (enlaces, anclas, título, descripción, H1) y para cómo se comparte la portada.
- Por qué: Vite copia `public/` sin mirarlo; un enlace roto a la política de privacidad que revisa Google salía con la puerta en verde.
- Verificación: rotas a mano de seis formas (enlace, ancla, hoja, título repetido, dirección e imagen), las pruebas fallan en las seis; `loop.py mutar` solo acepta `src/`. Puerta VERDE con 154 pruebas.
- Rinde: evidencia
- Skills: on-page-seo (de turno: su lista de títulos, descripciones y enlaces internos es lo que se comprueba)
- Revisión: propia; las páginas nuevas pasan sin cambiarles nada.
- Issues: ninguno
- PR: #107
- Siguiente: del arranque queda sin prueba la espera de 300 ms antes de escuchar el teclado.

## Loop 85 · PULIDO · 2026-12-24

- Qué: el calendario no se mete bajo el dock en una tableta de pie; su tarjeta no repite la luz.
- Por qué: a 768 px el dock tapaba 24 px del panel y cortaba los avisos (visto en una captura; las revisiones anteriores miraban 1280 y el teléfono).
- Verificación: puerta VERDE; bordes medidos a ocho anchos, siempre a 6 px del dock o más; captura a 768 px.
- Rinde: producto
- Skills: plain-language (de turno: sacó la repetición; midió las fichas y notas en INFLESZ 80, sin cambios)
- Revisión: propia, con capturas a 768, 1100 y 360 px de todas las ventanas.
- Issues: ninguno
- PR: #108
- Siguiente: la puerta no mira ningún ancho entre 390 y 1440 px; una tableta de pie (768) habría mostrado esto.

## Loop 86 · CONTENIDO · 2026-12-24

- Qué: la ficha de Políglota dice su tamaño (6.500+ ejercicios, 570+ niveles, 30+ pistas) y `cat` muestra las cifras de cualquier ficha.
- Por qué: el README de Políglota lo dice y la ficha no; `cat` promete «la ficha de un proyecto, aquí mismo» y se saltaba las cifras.
- Verificación: puerta VERDE con 155 pruebas; 2 de 2 mutaciones detectadas; las semillas del repo, contadas aparte, dan 33 pistas, 148 mundos, 577 niveles y 6507 ejercicios; capturas a 390 y 1100 px.
- Rinde: producto
- Skills: cazar-bugs (reserva: cada función contra lo que promete); react-performance, saltada
- Revisión: propia.
- Issues: ninguno
- PR: #109
- Siguiente: la Terminal no entiende las comillas (`open "Media Master"`) ni `cd ..`.

## Loop 87 · RENDIMIENTO · 2026-12-24

- Qué: escribir en la Terminal ya no vuelve a armar las líneas impresas.
- Por qué: el costo de cada letra crecía con la sesión; las mediciones anteriores eran con la Terminal recién abierta.
- Verificación: puerta VERDE; procesador ×6, builds alternadas, tres vueltas: 53 a 62 → 38 a 41 ms por letra con 1.082 líneas, 33 a 34 → 23 a 28 con 362, sin diferencia que importe con 2; tocar órdenes, igual en 390 y 1280 px.
- Rinde: producto
- Skills: schema-markup (de turno: el JSON-LD cumple su lista; no aportó cambios)
- Revisión: propia; lo tocado en una línea vieja usa los datos de ahora (repos, luz), por la referencia `alTocar`.
- Issues: ninguno
- PR: #110
- Siguiente: en reposo y al abrir ventanas no aparece nada nuevo que medir; lo que pesa es react-dom.

## Loop 88 · ACCESIBILIDAD · 2026-12-24

- Qué: la Terminal dice que se sale con Mayús+Tab: en la descripción del campo, en `help` y en la nota de trucos.
- Por qué: Tab completa y no avanza; la salida existía y no se decía (WCAG 2.1.2).
- Verificación: puerta VERDE; el árbol de accesibilidad da la descripción del campo; 30 Mayús+Tab desde la Terminal recorren ventana, íconos, barra y dock; captura de `help` a 390 y 1100 px.
- Rinde: producto
- Skills: ux-copy (de turno: texto corto y la misma palabra en los tres lugares)
- Revisión: propia.
- Issues: ninguno
- PR: #111
- Siguiente: falta oírlo con un lector de pantalla de verdad.

## Loop 89 · PRUEBAS · 2026-12-24

- Qué: una ventana llevada a la izquierda conserva 150 px de cabecera fuera del dock; una prueba lo exige en todas las pantallas anchas.
- Por qué: `alAlcance` contaba desde la orilla y no desde el dock; quedaban 12 px y ningún botón, con las flechas o arrastrando en menos de 900 px.
- Verificación: puerta VERDE con 156 pruebas; 3 de 3 mutaciones detectadas; en el navegador a 800 px, de 12 px y ningún botón a 150 px y los tres. Además, 60.000 órdenes al azar en la Terminal sin errores ni textos rotos.
- Rinde: producto
- Skills: frontend-a11y (reserva: no aportó cambios); performance-optimization, saltada
- Revisión: propia, con entradas al azar sobre la geometría y la Terminal.
- Issues: ninguno
- PR: #112
- Siguiente: la Terminal no entiende las comillas (`open "Media Master"`), `cd ..` ni `open github`.

## Loop 90 · CONTENIDO · 2026-12-24

- Qué: las direcciones que imprime la Terminal se abren al tocarlas, y `open github` y `open linkedin` funcionan.
- Por qué: `contacto` daba el correo y los perfiles como texto que había que copiar a mano.
- Verificación: puerta VERDE con 158 pruebas; 5 de 5 mutaciones detectadas; en el navegador, tocar LinkedIn y escribir `open github` abren su pestaña en 390 y 1440 px.
- Rinde: producto
- Skills: make-interfaces-feel-better (de turno: área para el dedo y subrayado tenue)
- Revisión: propia; `javascript:` y `http:` no se enlazan.
- Issues: ninguno
- PR: #113
- Siguiente: la Terminal no entiende las comillas (`open "Media Master"`) ni `cd ..`.

## Loop 91 · PULIDO · 2026-12-24

- Qué: la Terminal junta lo que va entre comillas y responde bien a `cd ..`.
- Por qué: `open "Media Master"` decía «No existe», y así escribe un nombre con espacio quien usa bash.
- Verificación: puerta VERDE con 160 pruebas; 4 de 4 mutaciones detectadas; 60.000 órdenes al azar sin errores.
- Rinde: producto
- Skills: code-simplification (de turno: una sola búsqueda por orden en `ls` y `cd`)
- Revisión: propia.
- Issues: ninguno
- PR: #114
- Siguiente: la puerta no mira ningún ancho entre 390 y 1440 px.

## Loop 92 · META · 2026-12-24

- Qué: `loop/humo.js` abre también 768 × 1024 y mira si algo tapa las orillas de un menú; lección L-9.
- Por qué: el calendario bajo el dock (loop 85) pasó la puerta en verde.
- Verificación: puerta VERDE; con el defecto del loop 85 puesto de vuelta, `node loop/humo.js` sale 1 y dice «768 × 1024, el menú .calendario: un menú tapado»; la página de control ve los siete defectos y ninguno de más.
- Rinde: loop
- Skills: accessibility (de turno: no aportó cambios)
- Revisión: propia, devolviendo el defecto que la guarda tiene que ver.
- Issues: ninguno
- PR: #115
- Siguiente: el contraste sigue fuera de la puerta; medirlo bien pide una dependencia nueva.

## Loop 93 · ACCESIBILIDAD · 2026-12-24

- Qué: la ventana que recibe el foco con Tab pasa adelante, y una carpeta tapada sale por encima mientras lo tiene.
- Por qué: el foco entraba a controles tapados por otra ventana (WCAG 2.4.11, nivel AA); ningún recorrido lo miraba.
- Verificación: puerta VERDE; controles con foco y sin verse, antes y después: 16 → 0 con cuatro ventanas, 15 → 0 con una maximizada, 28 → 0 en el teléfono con tres; los otros recorridos de foco, sin fallas; captura de una carpeta sobre una ventana clara.
- Rinde: producto
- Skills: broken-links (reserva: enlaces a GitHub al día, sin cambios); on-page-seo, saltada
- Revisión: propia. Un aviso puede tapar por 7 segundos la carpeta de abajo a la derecha.
- Issues: ninguno
- PR: #116
- Siguiente: la puerta no mira si el foco se ve; se puede sumar a `loop/humo.js`.

## Loop 94 · CONTENIDO · 2026-12-24

- Qué: la ficha de R6 Replay Lab dice cómo se instala y que las partidas entran solas; el README, al día con los loops 83 a 93.
- Por qué: es lo primero que pregunta quien quiere usarlo, y estaba solo en su README.
- Verificación: puerta VERDE; cada frase cotejada con el README de r6-replay-lab; captura a 390 y 1100 px; tocar órdenes en la Terminal sigue igual.
- Rinde: producto
- Skills: react-patterns (de turno: una referencia que se escribía al dibujar pasó a un efecto)
- Revisión: propia. **Corrección al loop 93**: dice «enlaces a GitHub al día» y no se pudo comprobar; la red de la sesión contestó 403 a todos menos al de este repo.
- Issues: ninguno
- PR: #117
- Siguiente: comprobar los enlaces a GitHub desde una red que llegue.

## Loop 95 · PRUEBAS · 2026-12-24

- Qué: `loop/humo.js` abre cuatro ventanas, da la vuelta con Mayús+Tab y falla si el foco queda detrás de una.
- Por qué: el arreglo del loop 93 no tenía nada que lo cuidara.
- Verificación: puerta VERDE; sin el arreglo, la prueba sale en rojo y nombra el control; tres corridas seguidas en verde, unos 11 segundos cada una.
- Rinde: evidencia
- Skills: frontend-a11y (reserva: foco visible en cada paso); react-performance, saltada
- Revisión: propia, quitando el arreglo que la prueba cuida.
- Issues: ninguno
- PR: #118
- Siguiente: del arranque queda sin prueba la espera de 300 ms antes de escuchar el teclado.

## Loop 96 · PULIDO · 2026-12-24

- Qué: Acerca de mí, Notas y las fichas quedan al centro, con un ancho parejo, cuando la ventana es muy ancha.
- Por qué: maximizadas a 1920 px, los renglones iban de lado a lado; nadie había mirado las ventanas maximizadas en una pantalla grande.
- Verificación: puerta VERDE; capturas de las seis ventanas maximizadas a 1920 × 1000, antes y después; márgenes iguales a los de antes en 390 y 1440 px con el tamaño normal.
- Rinde: producto
- Skills: design-critique (reserva: jerarquía y espacio en blanco); technical-seo, saltada
- Revisión: propia.
- Issues: ninguno
- PR: #119
- Siguiente: mirar el sitio en un iPad y en un Mac de verdad.

## Loop 97 · RENDIMIENTO · 2026-12-24

- Qué: Vite 5.4 → 6.4.6, que cierra un aviso crítico del servidor de desarrollo. En rendimiento, solo mediciones.
- Por qué: `npm audit` marcaba dos dependencias y nadie lo corría; el sitio publicado no estaba expuesto.
- Verificación: puerta VERDE; `npm audit`, de 2 avisos a 0; seis ventanas iguales píxel a píxel; JS 87,0 → 87,7 kB comprimido, CSS igual; `npm run dev` abre sin errores. Procesador ×6, tres vueltas contra la build de esta mañana: arrastrar y mover el mouse, sin diferencia.
- Rinde: borde
- Skills: tech-debt (reserva: dependencias); plain-language, saltada
- Revisión: propia. Vite 8 bajaría 2 kB más, pero exige un Node más nuevo y sube el navegador mínimo.
- Issues: ninguno
- PR: #120
- Siguiente: React 19 y Vite 8 son decisión del dueño.

## Loop 98 · CONTENIDO · 2026-12-24

- Qué: la versión sin JavaScript trae la ficha completa de cada proyecto (descripción, cifras, tecnologías y si es privado).
- Por qué: decía solo el nombre y una línea, y es lo único que leen los buscadores y asistentes que no corren JavaScript.
- Verificación: puerta VERDE; 5 de 5 mutaciones detectadas; capturas con JavaScript apagado a 390 y 1100 px; el HTML pasa de 4,2 a 5,3 kB comprimido.
- Rinde: producto
- Skills: accessibility (de turno: cada proyecto con su título)
- Revisión: propia; los textos van escapados.
- Issues: ninguno
- PR: #121
- Siguiente: más de Brunell.io, Media Master o Lippinet solo lo puede dar el dueño.

## Loop 99 · ACCESIBILIDAD · 2026-12-24

- Qué: la línea de cada proyecto se lee entera; el tope de renglones pasa de 3 a 5.
- Por qué: la de skillsf99 se cortaba a 320 px, maximizada a 1920 y 2560 px, y con el espaciado de texto de WCAG 1.4.12.
- Verificación: puerta VERDE; medido en 8 tamaños (antes cortaba en 3, ahora en 0) y con el espaciado de WCAG 1.4.12 en escritorio y teléfono. Sin prueba automática: la medida es de navegador y la puerta no la hace.
- Rinde: producto
- Skills: on-page-seo (de turno: revisada, no aportó cambios)
- Revisión: propia; con ese espaciado siguen con «…» la fecha de una nota, la carpeta de la ruta y el título de una miniatura.
- Issues: ninguno
- PR: #122
- Siguiente: probar con un lector de pantalla de verdad, que solo puede hacer una persona.

## Loop 100 · PRUEBAS · 2026-12-24

- Qué: 5 pruebas para lo que se guarda de GitHub y para los límites al partir la pantalla y salir de maximizada.
- Por qué: de 266 cambios chicos hechos de a uno en `src/`, 30 pasaban sin que una prueba los notara.
- Verificación: puerta VERDE, 165 pruebas; 12 de 12 mutaciones detectadas. Aparte, con el reloj del navegador adelantado, la hora de la barra y la luz avanzan solas.
- Rinde: evidencia
- Skills: performance-optimization (de turno: no aportó a las pruebas)
- Revisión: propia; el resto de los 30 son casi todos equivalentes o de un instante exacto, y no se volvió a correr el barrido entero.
- Issues: ninguno
- PR: #123
- Siguiente: `useReloj` sigue sin prueba en la puerta; se vio a mano que funciona.

## Loop 101 · PULIDO · 2026-12-24

- Qué: con un teléfono acostado, «Escribir el correo» se ve sin desplazar.
- Por qué: el mensaje tenía 170 px de mínimo y con 360 a 390 px de alto el botón quedaba bajo el borde de la ventana.
- Verificación: puerta VERDE; medido antes y después en 8 tamaños (en 4 no se veía entero; ahora en todos sí) y capturas a 844×390, 667×375 y 740×360.
- Rinde: producto
- Skills: controles-tapados (de turno: su sonda encontró el botón cortado)
- Revisión: propia; quedan dos renglones de mensaje a la vista, que se desplaza por dentro. Ya estaba de antes: a 1440×900 el aviso de abajo a la derecha tapa unos segundos el ícono Portafolio, también si tiene el foco.
- Issues: ninguno
- PR: #124
- Siguiente: que el aviso no tape un ícono con el foco.

## Loop 102 · CONTENIDO · 2026-12-24

- Qué: la ficha de GraphBranch suma un párrafo sobre su panel de salud.
- Por qué: es una de sus partes más grandes y la ficha no la nombraba.
- Verificación: puerta VERDE; las cuatro cosas que nombra están en el README de GraphBranch. Las cifras de supermcp (306 y 16, 287 KB, 91 y 94 %), Políglota (6507 ejercicios, 577 niveles, 33 pistas) y skillsf99 (726) siguen al día.
- Rinde: producto
- Skills: ux-copy (reserva: la frase dice qué responde el panel, no cómo se llama el botón); saltada code-simplification, porque era una iteración de textos
- Revisión: propia.
- Issues: ninguno
- PR: #125
- Siguiente: que el aviso no tape un ícono del escritorio con el foco.

## Loop 103 · META · 2026-12-24

- Qué: la guardia frena la puerta encadenada con otra orden (`&&`, `;`, `|`, `&`, `$(…)`, `sh -c '…' | tail`); solo un `cd` puede ir antes, y una redirección o el cuerpo de un heredoc no cuentan. Lección L-10.
- Por qué: LOOP.md §4 lo pedía y era solo una nota; con `puerta | tail` el código de la línea es el de `tail`.
- Verificación: `python3 -m unittest loop.test_loop.Guardia`, antes del cambio: 8 fallas (las 8 órdenes por frenar); después, OK. Con el caso `)&` sin su arreglo, 1 falla; sin sacar los heredocs, 2. `python3 loop/loop.py puerta` → VERDE (loop 43, check, pruebas 165/base 165, build, navegador, secretos, frontera declarada).
- Rinde: loop
- Skills: schema-markup, frontend-a11y y react-performance (de turno y reservas), saltadas: el cambio no toca la página
- Revisión: subagente. Encontró cinco escapes y el falso positivo del heredoc; los seis quedaron como casos de la prueba.
- Issues: sin pedidos
- PR: #126
- Siguiente: quedan sin frenar `eval '…'` y la puerta dentro de `{ …; }` o de un `if` frena aunque no pierde el código: si molesta, se afina.

