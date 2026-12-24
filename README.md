# La compu de Benjamin

Mi portafolio: un escritorio Linux, al estilo de GNOME en Ubuntu, con ventanas, dock, terminal y mis proyectos,
sobre la cordillera de Santiago. La luz de la escena sigue la hora real de Santiago: amanecer, día, arrebol y noche.

![El escritorio al arrebol: la bienvenida y la Terminal con fastfetch sobre la cordillera](public/og.png)

En vivo: <https://portafolio-f99-s-projects.vercel.app>

## Qué hay adentro

| App | Qué muestra |
|---|---|
| Bienvenida | Quién soy en dos líneas y los atajos a lo demás |
| Archivos | Los proyectos como carpetas de `~/proyectos`, al estilo de Nautilus, y en «Otras ubicaciones» mis repos públicos de GitHub, traídos en vivo |
| Terminal | Bash: `help`, `fastfetch`, `ls -l`, `open supermcp`, `open github`, `cat skillsf99`, `escena noche`, `reboot`… con Tab y el historial con ↑ ↓; las direcciones que muestra se abren al tocarlas |
| Notas | Cómo trabajo, en qué estoy ahora y los trucos de esta compu |
| Acerca de | Bio, experiencia, formación y stack |
| Correo | Arma un correo y lo abre en tu programa de correo; el sitio no guarda nada |

Arranca con el registro de systemd. La barra negra de arriba tiene Actividades (también con la tecla Super), el
reloj de Santiago con el calendario y los avisos, y los ajustes rápidos para fijar la luz a mano o reiniciar. El
dock va a la izquierda, como en Ubuntu, y en el teléfono baja. Al entrar, un aviso trae la última actividad
pública en GitHub.

Las ventanas se arrastran, se estiran desde un borde y ocupan una mitad al llevarlas a un lado. Lo mismo se puede con
el teclado: Mayús+F10 en sus botones abre su menú.

Cada proyecto tiene su dirección: `…/#supermcp` abre su ficha, y `…/#notas` o `…/#correo`, esa app (`src/direccion.js`).

## Comandos

- `npm install`: instala las dependencias
- `npm run dev`: servidor de desarrollo
- `npm run build`: la versión de producción en `dist/`
- `npm run preview`: sirve la build para probarla

## Dónde cambiar las cosas

- **Textos, experiencia, formación, proyectos y notas**: `src/datos.js`. De ahí sale lo que dice el sitio de mí y de
  mis proyectos. Lo demás tiene su archivo: las órdenes de la Terminal y sus respuestas, en `src/terminal.js`; las
  fichas de los repos públicos y el aviso de la última actividad en GitHub, en `src/github.js`; los nombres de las
  fases de la luz y sus frases, en `src/hora.js`; el registro del arranque, en `src/sistema/Arranque.jsx`.
  Quien abre el sitio sin JavaScript ve el `<noscript>` de `index.html`: la build le pone ahí los proyectos
  (`src/sinjs.js`). También pone en el `<head>` quién soy, en el formato que leen los buscadores (`src/persona.js`).
- **La escena**: `src/Escena.jsx`. La cordillera, la ciudad y los árboles se generan con una semilla fija; los
  colores de cada fase están en `PALETAS`. Cada plano (cielo, cordillera, precordillera, ciudad y cerro) es su
  propio SVG, para que el paralaje del mouse los corra sin volver a pintarlos.
- **La hora y las fases**: `src/hora.js`. El amanecer y la puesta se calculan en UTC para no depender del horario
  de verano chileno.
- **Pruebas**: `node --test` sobre `test/`, para la lógica que no es dibujo (la hora y las fases, la Terminal, GitHub,
  el teclado, los avisos, las ventanas, la búsqueda, el arranque y la escena), y `loop/humo.js`, que abre la build en un navegador, en tres
  teléfonos, una tableta y un escritorio, por la dirección de un proyecto y sin JavaScript. Falla con un error en la consola, una
  fila cortada sin aviso, un control que no se alcanza, un menú tapado o el foco del teclado perdido. La puerta
  del loop corre todo: `python3 loop/loop.py puerta`. El navegador lo maneja Playwright, que es solo de desarrollo; si
  no tienes Chrome ni Chromium, `npx playwright install chromium`.
- **La barra, el dock, Actividades y el arranque**: `src/App.jsx` y `src/sistema/`; las ventanas, en
  `src/Ventana.jsx`, con su menú en `src/MenuVentana.jsx` y el modo con flechas en
  `src/ConFlechas.jsx`; los íconos, al estilo de Adwaita, en `src/Iconos.jsx`.
- **Miniaturas de los proyectos**: `src/Vistas.jsx`. Son dibujos en SVG, porque dos de los proyectos son privados,
  uno es un trabajo para un cliente (Brunell.io) y otro es mi tesis (Media Master).
- **Imagen para compartir**: `public/og.png` (1200 × 630).
- **Páginas de PantherIA Videos**: `public/pantheria-videos/`, la página de inicio y la política de privacidad que Google
  pide para conectar ese programa con YouTube. Son HTML suelto, aparte del escritorio.

Sin 3D ni más dependencias que React: corre en cualquier navegador y en el teléfono, y respeta
`prefers-reduced-motion`. La idea de un portafolio que es un escritorio viene de [maxttito.dev](https://maxttito.dev),
el de Max Ttito ([ander0code](https://github.com/ander0code)); aquí el escritorio es Linux, y la escena, los dibujos y
el código son propios.
