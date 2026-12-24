import { experiencia, formacion, proyectos, stack } from './datos.js';

// Los proyectos y el recorrido en HTML, para quien abre el sitio sin JavaScript (y para los buscadores que no lo corren). La build
// los pone en el <noscript> de index.html (vite.config.js), así salen de src/datos.js como todo lo demás.
const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const MARCA_PROYECTOS = '<!-- proyectos -->';

// Cada uno con lo mismo que dice su ficha: hay buscadores y asistentes que leen solo esto.
export const proyectosEnHtml = (lista = proyectos) =>
  lista
    .map((p) =>
      [
        `<h3>${p.codigo ? `<a href="${escapar(p.codigo)}">${escapar(p.nombre)}</a>` : escapar(p.nombre)}</h3>`,
        `<p><strong>${escapar(p.linea)}</strong></p>`,
        ...p.descripcion.map((t) => `<p>${escapar(t)}</p>`),
        ...(p.cifras.length ? ['<ul>', ...p.cifras.map(([n, que]) => `  <li>${escapar(n)} ${escapar(que)}</li>`), '</ul>'] : []),
        ...(p.hechoCon.length ? [`<p>Hecho con ${p.hechoCon.map(escapar).join(', ')}.</p>`] : []),
        ...(p.nota ? [`<p>${escapar(p.nota)}.</p>`] : []),
      ].join('\n        '),
    )
    .join('\n        ');

export const MARCA_RECORRIDO = '<!-- recorrido -->';

const seccion = (titulo, filas) =>
  [`<h2>${titulo}</h2>`, '<ul>', ...filas.map((fila) => `  <li>${fila}</li>`), '</ul>'].join('\n        ');

// Lo mismo que cuenta «Acerca de mí»: quien contrata lo busca aunque el escritorio no abra.
export const recorridoEnHtml = ({ trabajos = experiencia, estudios = formacion, saberes = stack } = {}) =>
  [
    seccion(
      'Experiencia',
      trabajos.map(
        (t) => `<strong>${escapar(t.cargo)}</strong>, ${escapar(t.lugar)} (${escapar(t.periodo)}). ${escapar(t.detalle)}`,
      ),
    ),
    seccion(
      'Formación',
      estudios.map((e) => `<strong>${escapar(e.titulo)}</strong>, ${escapar(e.lugar)} (${escapar(e.periodo)}).`),
    ),
    seccion(
      'Con qué trabajo',
      saberes.map((s) => `<strong>${escapar(s.grupo)}</strong>: ${s.items.map(escapar).join(', ')}.`),
    ),
  ].join('\n        ');
