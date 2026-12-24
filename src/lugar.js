// Dónde cae cada ventana, sin React, para probarlo con node --test. En el teléfono la posición la pone styles.css:
// lo de aquí se usa cuando la pantalla es ancha.
export const ALTO_BARRA = 32;
// En el escritorio el dock va a la izquierda (como en Ubuntu); en el teléfono, abajo.
export const ANCHO_DOCK = 68;
export const ALTO_DOCK_MOVIL = 72;
export const ANCHO_MOVIL = 760;

// Una ventana sin alto propio (Bienvenida) mide lo que ocupa su contenido: esto es lo que se calcula que mide.
const ALTO_AUTO = 420;

const entre = (n, min, max) => Math.min(Math.max(n, min), Math.max(min, max));

// Lo que queda libre entre la barra, el dock y los bordes.
function libre({ ancho, alto }) {
  const movil = ancho < ANCHO_MOVIL;
  return { izq: movil ? 0 : ANCHO_DOCK, abajo: alto - (movil ? ALTO_DOCK_MOVIL : 0) };
}

// El tamaño que quiere la ventana (`wIdeal`, `hIdeal`) o el que cabe.
function medida({ wIdeal, hIdeal }, pantalla) {
  const { izq, abajo } = libre(pantalla);
  return {
    w: Math.min(wIdeal, pantalla.ancho - izq - 32),
    h: hIdeal === null ? null : Math.min(hIdeal, abajo - ALTO_BARRA - 24),
  };
}

function dentro({ x, y, w, h }, pantalla) {
  const { izq, abajo } = libre(pantalla);
  return {
    x: entre(x, izq + 8, pantalla.ancho - w - 8),
    y: entre(y, ALTO_BARRA + 8, abajo - (h || ALTO_AUTO) - 12),
  };
}

// Una ventana nueva: al centro, corrida en cascada según cuántas hay abiertas. Bienvenida va arriba a la izquierda.
export function ubicar({ w: wIdeal, h: hIdeal, esInicio = false }, abiertas, pantalla) {
  const { izq, abajo } = libre(pantalla);
  const { w, h } = medida({ wIdeal, hIdeal }, pantalla);
  const desfase = (abiertas % 6) * 28;
  const x = esInicio
    ? izq + Math.round(Math.max(24, (pantalla.ancho - izq) * 0.06))
    : Math.round(izq + (pantalla.ancho - izq - w) / 2 + desfase - 60);
  const y = esInicio
    ? ALTO_BARRA + Math.round(Math.max(24, pantalla.alto * 0.1))
    : Math.round(ALTO_BARRA + Math.max(16, (abajo - ALTO_BARRA - 24 - (h || 380)) / 2) + desfase - 20);
  return { wIdeal, hIdeal, w, h, ...dentro({ x, y, w, h }, pantalla) };
}

// Al cambiar el tamaño de la pantalla (una ventana del navegador más chica, un teléfono que se gira), la ventana
// vuelve a caber: si no, sus botones quedaban fuera, sin cómo alcanzarla. Devuelve la misma si no hay nada que mover.
export function acomodar(v, pantalla) {
  const { w, h } = medida(v, pantalla);
  const { x, y } = dentro({ x: v.x, y: v.y, w, h }, pantalla);
  return x === v.x && y === v.y && w === v.w && h === v.h ? v : { ...v, x, y, w, h };
}

// Con menos que esto, dos ventanas lado a lado quedan más angostas que en un teléfono.
export const cabenDos = ({ ancho }) => ancho >= 900;

// Pone una ventana en la mitad izquierda o derecha, o al centro con el tamaño que tenía antes de ocupar una mitad.
export function colocar(v, lado, pantalla) {
  const { izq, abajo } = libre(pantalla);
  const suya = v.suya || { wIdeal: v.wIdeal, hIdeal: v.hIdeal };
  if (lado === 'centro') {
    const { w, h } = medida(suya, pantalla);
    const x = Math.round(izq + (pantalla.ancho - izq - w) / 2);
    const y = Math.round(ALTO_BARRA + (abajo - ALTO_BARRA - (h || ALTO_AUTO)) / 2);
    return { ...v, ...suya, suya: null, w, h, ...dentro({ x, y, w, h }, pantalla), max: false };
  }
  const w = Math.floor((pantalla.ancho - izq - 24) / 2);
  const h = abajo - ALTO_BARRA - 24;
  const x = lado === 'izquierda' ? izq + 8 : pantalla.ancho - w - 8;
  return { ...v, suya, wIdeal: w, hIdeal: h, w, h, x, y: ALTO_BARRA + 8, max: false };
}

// Dónde queda una ventana si se suelta con el puntero ahí, como en GNOME: en el borde de arriba se maximiza y en los
// lados ocupa una mitad. Lejos de los bordes, `null`: se queda donde se soltó.
export function alBorde(x, y, pantalla) {
  if (y <= ALTO_BARRA) return 'entera';
  if (!cabenDos(pantalla)) return null;
  if (x <= libre(pantalla).izq) return 'izquierda';
  return x >= pantalla.ancho - 4 ? 'derecha' : null;
}

// Una ventana maximizada o en una mitad recupera su tamaño al arrastrarla, con la cabecera bajo el puntero en la misma
// proporción. Las demás se devuelven igual.
export function despegar(v, x, y, pantalla) {
  if (!v.max && !v.suya) return v;
  const { izq } = libre(pantalla);
  const [desde, ancho] = v.max ? [izq, pantalla.ancho - izq] : [v.x, v.w];
  const suya = v.suya || { wIdeal: v.wIdeal, hIdeal: v.hIdeal };
  const { w, h } = medida(suya, pantalla);
  return { ...v, ...suya, suya: null, max: false, w, h, x: Math.round(x - ((x - desde) / ancho) * w), y: Math.max(ALTO_BARRA + 4, y - 23) };
}

// Menos que esto y lo de adentro no se lee.
export const MINIMO = { w: 400, h: 240 };

// La ventana al tirar `dx`, `dy` de un borde o una esquina: `lado` junta norte, sur, este y oeste (`n`, `se`…). Solo se
// mueve ese lado; el de enfrente queda fijo, y ninguno pasa por debajo del dock, de la barra ni de la orilla.
export function estirar(v, lado, dx, dy, pantalla) {
  const { izq, abajo } = libre(pantalla);
  const [derecha, fondo] = [v.x + v.w, v.y + v.h];
  const [minW, minH] = [Math.min(MINIMO.w, v.w), Math.min(MINIMO.h, v.h)];
  let { x, y, w, h } = v;
  // Una ventana que ya asomaba fuera de la pantalla no salta hacia adentro al tomarla: el límite parte de donde está.
  if (lado.includes('o')) x = entre(x + dx, Math.min(x, izq + 8), derecha - minW);
  if (lado.includes('e')) w = entre(w + dx, minW, Math.max(derecha, pantalla.ancho - 8) - x);
  if (lado.includes('n')) y = entre(y + dy, Math.min(y, ALTO_BARRA + 8), fondo - minH);
  if (lado.includes('s')) h = entre(h + dy, minH, Math.max(fondo, abajo - 8) - y);
  if (lado.includes('o')) w = derecha - x;
  if (lado.includes('n')) h = fondo - y;
  if (x === v.x && y === v.y && w === v.w && h === v.h) return v;
  return { ...v, x, y, w, h, wIdeal: w, hIdeal: h, suya: null };
}

// Hasta dónde se puede llevar una ventana: su cabecera nunca queda fuera de alcance. A la izquierda se cuenta desde el
// dock, que la tapa, y asoma un poco más: ahí lo que queda a la vista son sus botones, y falta de dónde tomarla.
export function alAlcance(v, x, y, pantalla) {
  const { ancho, alto } = pantalla;
  return { x: entre(x, libre(pantalla).izq + 150 - v.w, ancho - 80), y: entre(y, ALTO_BARRA + 4, alto - 60) };
}

// Una ventana movida o estirada `paso` píxeles con una flecha. Al cambiar el tamaño, derecha y abajo la agrandan.
export function conFlecha(v, que, flecha, paso, pantalla) {
  const [dx, dy] = { ArrowLeft: [-paso, 0], ArrowRight: [paso, 0], ArrowUp: [0, -paso], ArrowDown: [0, paso] }[flecha];
  if (que === 'tamano') return estirar(v, dx ? 'e' : 's', dx, dy, pantalla);
  const { x, y } = alAlcance(v, v.x + dx, v.y + dy, pantalla);
  return x === v.x && y === v.y ? v : { ...v, x, y, suya: null };
}
