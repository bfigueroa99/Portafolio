# La compu de Benjamin

Mi portafolio: un escritorio con ventanas, dock, terminal y mis proyectos, sobre la cordillera de Santiago. La luz
de la escena sigue la hora real de Santiago: amanecer, día, arrebol y noche.

![El escritorio al atardecer: la ventana de bienvenida y los proyectos sobre la cordillera](public/og.png)

En vivo: <https://portafolio-f99-s-projects.vercel.app>

## Qué hay adentro

| App | Qué muestra |
|---|---|
| Bienvenida | Quién soy en dos líneas y los atajos a lo demás |
| Proyectos | Un Finder con los destacados por categoría y, en «En GitHub», mis repos públicos traídos en vivo |
| Terminal | `help`, `ls`, `open supermcp`, `cat skillsf99`, `escena noche`… con Tab y el historial con ↑ ↓ |
| Notas | Cómo trabajo y en qué estoy ahora |
| Acerca de | Bio, experiencia, formación y stack |
| Correo | Arma un correo y lo abre en tu programa de correo; el sitio no guarda nada |

La barra de arriba tiene la hora de Santiago y un botón para cambiar la luz a mano. Al entrar, un aviso trae la
última actividad pública en GitHub.

## Comandos

- `npm install`: instala las dependencias
- `npm run dev`: servidor de desarrollo
- `npm run build`: la versión de producción en `dist/`
- `npm run preview`: sirve la build para probarla

## Dónde cambiar las cosas

- **Textos, experiencia, formación, proyectos y notas**: `src/datos.js`. Todo lo que dice el sitio sale de ahí.
- **La escena**: `src/Escena.jsx`. La cordillera, la ciudad y los árboles se generan con una semilla fija; los
  colores de cada fase están en `PALETAS`.
- **La hora y las fases**: `src/hora.js`. El amanecer y la puesta se calculan en UTC para no depender del horario
  de verano chileno.
- **Miniaturas de los proyectos**: `src/Vistas.jsx`. Son dibujos en SVG, porque dos de los proyectos son privados y
  otros dos son trabajo para terceros.
- **Imagen para compartir**: `public/og.png` (1200 × 630).

Sin 3D ni más dependencias que React: corre en cualquier navegador y en el teléfono, y respeta
`prefers-reduced-motion`. La idea del escritorio viene de [maxttito.dev](https://maxttito.dev); la escena, los
dibujos y el código son propios.
