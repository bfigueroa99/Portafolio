import { proyectos } from './datos.js';

// Los proyectos en HTML, para quien abre el sitio sin JavaScript (y para los buscadores que no lo corren). La build
// los pone en el <noscript> de index.html (vite.config.js), así salen de src/datos.js como todo lo demás.
const escapar = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const MARCA_PROYECTOS = '<!-- proyectos -->';

export const proyectosEnHtml = (lista = proyectos) =>
  lista
    .map((p) => {
      const nombre = p.codigo ? `<a href="${escapar(p.codigo)}">${escapar(p.nombre)}</a>` : `<strong>${escapar(p.nombre)}</strong>`;
      return `<li>${nombre}. ${escapar(p.linea)}</li>`;
    })
    .join('\n          ');
