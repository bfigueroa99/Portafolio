import { ubicar } from './lugar.js';

// La lista de ventanas abiertas, sin React, para probarla con node --test. Cada función recibe la lista y devuelve
// otra, o la misma si no cambió nada (así React no vuelve a pintar). La de adelante es la de `z` más alto.
const encima = (vs) => Math.max(10, ...vs.map((v) => v.z)) + 1;

const con = (vs, id, cambio) => vs.map((v) => (v.id === id ? { ...v, ...(typeof cambio === 'function' ? cambio(v) : cambio) } : v));

// La de adelante, sin contar las minimizadas.
export const laActiva = (vs) => vs.filter((v) => !v.min).reduce((a, v) => (!a || v.z > a.z ? v : a), null);

// Abre `nueva` ({ id, app, titulo, w, h… }) o, si ya estaba, la trae adelante. `datos` se cambia solo si viene.
export function abrirVentana(vs, { w, h, ...nueva }, pantalla) {
  const z = encima(vs);
  if (vs.some((v) => v.id === nueva.id)) return con(vs, nueva.id, (v) => ({ min: false, z, datos: nueva.datos ?? v.datos }));
  const lugar = ubicar({ w, h, esInicio: nueva.app === 'inicio' }, vs.filter((v) => !v.min).length, pantalla);
  return [...vs, { ...nueva, ...lugar, z, min: false, max: false }];
}

export function traerAdelante(vs, id) {
  const v = vs.find((x) => x.id === id);
  return !v || v.z === encima(vs) - 1 ? vs : con(vs, id, { z: encima(vs) });
}

// Abre `nueva` en el lugar y con el tamaño de `id`, que se cierra. Si `nueva` ya estaba abierta, queda donde estaba.
export function reemplazarVentana(vs, id, nueva, pantalla) {
  const esta = vs.find((v) => v.id === id);
  const abiertas = abrirVentana(vs, nueva, pantalla).filter((v) => v.id !== id || id === nueva.id);
  if (!esta || vs.some((v) => v.id === nueva.id)) return abiertas;
  const { x, y, w, h, wIdeal, hIdeal, suya, max } = esta;
  return con(abiertas, nueva.id, { x, y, w, h, wIdeal, hIdeal, suya, max });
}

export const cerrarVentana = (vs, id) => vs.filter((v) => v.id !== id);
export const cambiarVentana = con;

// Lo que dicen los puntos del dock, para quien no los ve: `suyas` son las ventanas de una app. Las minimizadas se nombran
// aparte, porque desde el dock se vuelve a ellas.
export function estadoEnDock(suyas) {
  const minimizadas = suyas.filter((v) => v.min).length;
  const cuantas = (n, una) => (suyas.length === 1 ? una : `${n} ${una}${n === 1 ? '' : 's'}`);
  const abiertas = suyas.length - minimizadas;
  return [abiertas && cuantas(abiertas, 'abierta'), minimizadas && cuantas(minimizadas, 'minimizada')].filter(Boolean).join(' y ');
}
