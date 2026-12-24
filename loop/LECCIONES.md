# Lecciones del loop de Portafolio

`L-n · visto k · disparador → regla · evidencia`. Una lección vista dos veces se promueve a una prueba o a una
guarda de `loop/loop.py`, y su línea lo dice.

L-1 · visto 1 · el loop nació sin dueño a la vista (lo creó la rotación de turnos-loops) → la directiva, lo
intocable y la puerta son provisionales hasta que el dueño responda el issue `loop:necesita-humano` de su
creación · creación del loop, 2026-12-12 · resuelta: el dueño las confirmó en #12 (loop 1)

L-2 · visto 2 · en el teléfono, una fila que se desplaza de lado (`overflow-x: auto`) dejaba el último
elemento cortado sin señal → en pantallas angostas, que la fila quepa (los elementos reparten el ancho) o que avise
que sigue (desvanecido en el borde); se mide en Playwright `scrollWidth` contra `clientWidth` · categorías de
Proyectos (loop 11, #28) y notas (loop 15, #32) · promovida (#34): el paso `navegador` de la puerta (`loop/humo.js`)
falla con una fila así

L-3 · visto 3 · una prueba nueva pasaba igual con el error que decía atrapar → antes de dejar una prueba, romper a
propósito lo que prueba (una mutación por regla) y verla fallar; las de formato usan datos inventados, no los de
`src/datos.js` · pruebas de Esc sin el caso del foco en la ventana (loop 13, #30), la aserción de líneas en
blanco de `cat` (loop 14, #31) y las de `src/hora.js`, donde dos mutaciones pasaban o fallaban según el TZ de la
máquina (loop 25, #43) · promovida en parte (loop 28): la puerta corre `node --test` en Asia/Tokyo y en
Pacific/Honolulu (`ZONAS_PRUEBAS`, pruebas `PruebasEnOtraZona`), una a cada lado de UTC, así que la zona de la
máquina ya no decide; y `loop/humo.js` se prueba a sí misma en cada corrida, con una página que trae los defectos que
dice ver (#34). Para las demás pruebas no hay guarda: LOOP.md §5 PRUEBAS pide verlas fallar

L-4 · visto 1 · `npm run build` quedó verde con un nombre usado y sin importar (`fechaSantiago` en la Terminal) →
después de mover código entre archivos, cargar la página y mirar la consola · loop 14, #31 · promovida (#34): el paso
`navegador` de la puerta abre cada ventana y falla con un error en la consola

L-5 · visto 1 · una regla global para el teléfono (campos a 16 px, loop 21, #39) cortó la dirección del Correo, que
no era uno de los campos que el cambio miraba → un cambio de estilo que toca un selector amplio se mide en cada
ventana que lo usa, no solo en las que motivaron el cambio · loop 27, #45

L-6 · visto 1 · la prueba en navegador del foco pasaba con 120 ms de espera y fallaba a ritmo de persona: a los
0,3 s terminaba una transición que dejaba la ventana oculta, sin poder recibir el foco → una prueba de teclado o de
animación espera más que la transición más larga que cruza, y se repite con movimiento reducido · loop 35, #56 ·
promovida en parte (loop 39): `loop/humo.js` abre y cierra cada menú de la barra con el teclado, con 0,6 s abierto

L-7 · visto 1 · la puerta verde en 390 × 844 y 1440 × 900 no vio la lupa de Proyectos fuera de la pantalla a 320 px, ni
tres botones del dock bajo el borde con el teléfono acostado, ni un aviso encima de «Escribir el correo» → un control
que existe no es un control que se alcanza: se pregunta con `elementFromPoint` qué recibe el clic, en un teléfono
angosto y en uno acostado · loop 48, #69 · promovida (loop 49): `loop/humo.js` lo pregunta por cada control de cada
ventana y menú, en cuatro tamaños

L-8 · visto 2 · el loop 63 dijo «siete mutaciones, siete detectadas» y fueron seis: la salida mostraba `# fail 0` en
una y el resumen se escribió antes de leerla → el resumen de una corrida se escribe después de leer su salida, y un
guion de mutaciones imprime solo las que sobreviven o no se aplican, para que nada salga cuando todo está bien ·
corregido en el PR y en el loop 64, #85; otra vez en el 77 (#98): las mutaciones corren
en un comando y el PR se escribe en el siguiente · promovida (loop 81): `loop.py mutar` las corre y las cuenta, y
`cierre` no pasa si la bitácora dice otra cifra (pruebas `Mutaciones`)

L-9 · visto 1 · entre 760 y 828 px de ancho el dock tapaba el borde del calendario, y la puerta verde no lo vio: ninguna
pantalla suya caía ahí y todos los botones del menú se alcanzaban igual → se mira también el menor ancho de cada
disposición (768, la primera con el dock al costado) y se pregunta qué hay en las orillas de un menú, no solo en sus
controles · loop 85, #108 · promovida (loop 92): `loop/humo.js` abre 768 × 1024 y mira las orillas de cada menú

L-10 · visto 1 · la guarda nueva de la puerta frenaba el cuerpo de un heredoc que solo la nombraba (la línea de
Verificación de la bitácora) y dejaba pasar `(puerta); echo` → una guarda que lee órdenes saca antes el texto
(heredocs) y se revisa con ojos frescos buscando escapes y falsos positivos, no solo los casos que la motivaron ·
loop 103, #126

