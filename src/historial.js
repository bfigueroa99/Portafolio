// Las órdenes que ya se escribieron en la Terminal y las carpetas por las que se pasó en Archivos, sin React, para
// probarlos con node --test. Cada función devuelve otro historial, o el mismo si no hay a dónde ir.

// ----- la Terminal: { ordenes, i, borrador }. `i` es la que se está viendo; igual al largo, la línea nueva, y
// `borrador` lo que había en ella al empezar a subir.
export const SIN_ORDENES = { ordenes: [], i: 0, borrador: '' };

// Como el bash de Ubuntu (HISTCONTROL=ignoreboth): no guarda la misma orden dos veces seguidas ni la que empieza con
// un espacio.
export function recordar({ ordenes }, orden) {
  const guardar = orden.trim() && !orden.startsWith(' ') && orden !== ordenes.at(-1);
  const todas = guardar ? [...ordenes, orden] : ordenes;
  return { ordenes: todas, i: todas.length, borrador: '' };
}

// ↑ (`d` = -1) y ↓ (`d` = 1): el historial y lo que queda escrito.
export function recorrer(h, d, escrito) {
  const i = h.i + d;
  if (i < 0 || i > h.ordenes.length) return { h, escrito };
  const borrador = h.i === h.ordenes.length ? escrito : h.borrador;
  return { h: { ...h, i, borrador }, escrito: h.ordenes[i] ?? borrador };
}

// ----- las carpetas de Archivos: { pila, i }, con atrás y adelante como un navegador.
export function irA(h, carpeta) {
  if (h.pila[h.i] === carpeta) return h;
  return { pila: [...h.pila.slice(0, h.i + 1), carpeta], i: h.i + 1 };
}

export function moverse(h, d) {
  const i = Math.min(Math.max(0, h.i + d), h.pila.length - 1);
  return i === h.i ? h : { ...h, i };
}
