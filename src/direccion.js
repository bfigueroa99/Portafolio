import { APPS_ABRIBLES } from './terminal.js';

// La dirección del sitio dice qué está adelante: `…/#supermcp` abre la ficha de supermcp y `…/#notas`, las Notas. Así
// se puede mandar el enlace de un proyecto, y al recargar se vuelve a lo mismo.

// Qué pide una dirección: un proyecto (por su slug), una app (con los nombres que entiende `open`) o nada. Los repos
// públicos (`gh-…`) se conocen recién cuando contesta GitHub: mientras tanto, `{ espera: true }`.
export function loQuePide(hash, proyectos, cargando = false) {
  let que;
  try {
    que = decodeURIComponent(hash.replace(/^#/, '')).toLowerCase();
  } catch {
    return null;
  }
  if (proyectos.some((p) => p.slug === que)) return { proyecto: que };
  if (APPS_ABRIBLES[que]) return { app: APPS_ABRIBLES[que] };
  return cargando && que.startsWith('gh-') ? { espera: true } : null;
}

// La dirección de la ventana de adelante. Bienvenida es la portada: va sin nada.
const DE_APP = { __proto__: null, proyectos: 'proyectos', notas: 'notas', contacto: 'correo', acerca: 'acerca' };
export const direccionDe = (ventana) => {
  const que = ventana?.app === 'proyecto' ? ventana.datos : DE_APP[ventana?.app];
  return que ? `#${encodeURIComponent(que)}` : '';
};
