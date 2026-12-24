import assert from 'node:assert/strict';
import test from 'node:test';
import { acomodar, alAlcance, alBorde, ALTO_BARRA, ALTO_DOCK_MOVIL, ANCHO_DOCK, ANCHO_MOVIL, cabenDos, colocar, conFlecha, despegar, estirar, MINIMO, ubicar } from '../src/lugar.js';

const PANTALLAS = [[1440, 900], [1280, 720], [1024, 600], [844, 390], [760, 1000], [759, 1000], [390, 844], [320, 568], [2560, 1440]].map(
  ([ancho, alto]) => ({ ancho, alto }),
);
const TAMANOS = [[920, 580], [680, 440], [560, 560], [880, 640]];
const cabe = (v, { ancho, alto }, donde) => {
  const movil = ancho < ANCHO_MOVIL;
  assert.ok(v.x >= (movil ? 0 : ANCHO_DOCK), `${donde}: bajo el dock (${v.x})`);
  assert.ok(v.x + v.w <= ancho, `${donde}: se sale por la derecha`);
  assert.ok(v.y >= ALTO_BARRA, `${donde}: bajo la barra (${v.y})`);
  if (v.h !== null) assert.ok(v.y + v.h <= alto - (movil ? ALTO_DOCK_MOVIL : 0), `${donde}: se sale por abajo`);
};

test('una ventana nueva cabe entera en cualquier pantalla, con cualquier cantidad de abiertas', () => {
  for (const p of PANTALLAS) {
    for (const [w, h] of TAMANOS) for (let n = 0; n < 8; n++) cabe(ubicar({ w, h }, n, p), p, `${w}×${h} n.º ${n} en ${p.ancho}×${p.alto}`);
    cabe(ubicar({ w: 420, h: null, esInicio: true }, 0, p), p, `Bienvenida en ${p.ancho}×${p.alto}`);
  }
});

test('en una pantalla grande conserva su tamaño y baja en cascada', () => {
  const p = { ancho: 1920, alto: 1080 };
  const [a, b] = [0, 1].map((n) => ubicar({ w: 680, h: 440 }, n, p));
  assert.deepEqual([a.w, a.h], [680, 440]);
  assert.deepEqual([b.x - a.x, b.y - a.y], [28, 28]);
  assert.equal(ubicar({ w: 680, h: 440 }, 6, p).x, a.x, 'la séptima vuelve al principio');
});

test('al achicarse la pantalla, la ventana vuelve a caber; al agrandarse, recupera su tamaño', () => {
  const grande = { ancho: 1440, alto: 900 };
  for (const p of PANTALLAS) {
    const v = { id: 'x', ...ubicar({ w: 920, h: 580 }, 3, grande) };
    const chica = acomodar(v, p);
    cabe(chica, p, `${p.ancho}×${p.alto}`);
    const vuelta = acomodar(chica, grande);
    assert.deepEqual([vuelta.id, vuelta.w, vuelta.h], ['x', 920, 580]);
  }
});

test('si no hay nada que mover, devuelve la misma ventana', () => {
  const p = { ancho: 1440, alto: 900 };
  const v = ubicar({ w: 420, h: null, esInicio: true }, 0, p);
  assert.equal(acomodar(v, p), v);
});

test('dos ventanas puestas a los lados caben, no se pisan y se quedan ahí si la pantalla no cambia', () => {
  for (const p of PANTALLAS.filter(cabenDos)) {
    const v = ubicar({ w: 920, h: 580 }, 2, p);
    const [izq, der] = ['izquierda', 'derecha'].map((lado) => colocar({ ...v, max: true }, lado, p));
    for (const una of [izq, der]) {
      cabe(una, p, `${p.ancho}×${p.alto}`);
      assert.equal(una.max, false);
      assert.equal(acomodar(una, p), una);
    }
    assert.ok(izq.x + izq.w < der.x, `se pisan en ${p.ancho}×${p.alto}`);
  }
});

test('al centro, la ventana recupera el tamaño que tenía antes de ocupar una mitad', () => {
  const p = { ancho: 1440, alto: 900 };
  for (const [w, h] of [[680, 440], [420, null]]) {
    const v = ubicar({ w, h }, 1, p);
    const vuelta = colocar(colocar(colocar(v, 'izquierda', p), 'derecha', p), 'centro', p);
    assert.deepEqual([vuelta.w, vuelta.h], [w, h]);
    assert.equal(vuelta.x - ANCHO_DOCK, p.ancho - vuelta.x - vuelta.w, 'queda al centro');
  }
});

test('soltar en un borde maximiza u ocupa una mitad; lejos de los bordes no pasa nada', () => {
  const p = { ancho: 1440, alto: 900 };
  assert.equal(alBorde(700, ALTO_BARRA, p), 'entera');
  assert.equal(alBorde(2, 10, p), 'entera', 'en la esquina gana el borde de arriba');
  assert.equal(alBorde(ANCHO_DOCK, 400, p), 'izquierda');
  assert.equal(alBorde(1439, 400, p), 'derecha');
  for (const [x, y] of [[700, 400], [ANCHO_DOCK + 1, 400], [1430, 400], [700, 899], [700, ALTO_BARRA + 1]]) assert.equal(alBorde(x, y, p), null, `${x},${y}`);
  assert.equal(alBorde(1, 400, { ancho: 800, alto: 600 }), null, 'donde no caben dos no hay mitades');
});

test('al arrastrarla, una maximizada o en una mitad vuelve a su tamaño bajo el puntero', () => {
  const p = { ancho: 1440, alto: 900 };
  const v = ubicar({ w: 680, h: 440 }, 0, p);
  for (const pegada of [{ ...v, max: true }, colocar(v, 'derecha', p), { ...colocar(v, 'izquierda', p), max: true }]) {
    const x = (pegada.max ? ANCHO_DOCK : pegada.x) + 100;
    const libre = despegar(pegada, x, 60, p);
    assert.deepEqual([libre.w, libre.h, libre.max, libre.suya], [680, 440, false, null]);
    assert.ok(x > libre.x && x < libre.x + libre.w && libre.y < 60, 'el puntero sigue sobre la cabecera');
  }
  assert.equal(despegar(v, 500, 60, p), v);
});

test('al tirar de un borde se mueve ese lado y el de enfrente queda fijo', () => {
  const p = { ancho: 1440, alto: 900 };
  const v = { id: 'x', x: 300, y: 200, w: 680, h: 440, suya: { wIdeal: 1, hIdeal: 1 } };
  const queda = (lado, dx, dy) => (({ x, y, w, h }) => [x, y, w, h])(estirar(v, lado, dx, dy, p));
  assert.deepEqual(queda('e', 50, 99), [300, 200, 730, 440]);
  assert.deepEqual(queda('s', 99, 50), [300, 200, 680, 490]);
  assert.deepEqual(queda('o', 50, 99), [350, 200, 630, 440]);
  assert.deepEqual(queda('n', 99, -50), [300, 150, 680, 490]);
  assert.deepEqual(queda('no', -20, 30), [280, 230, 700, 410]);
  assert.deepEqual(queda('se', -20, 30), [300, 200, 660, 470]);
  // Con el tamaño nuevo se queda al cambiar la pantalla, y ya no vuelve al que tenía antes de ocupar una mitad.
  const nueva = estirar(v, 'se', 100, 60, p);
  assert.deepEqual([nueva.wIdeal, nueva.hIdeal, nueva.suya], [780, 500, null]);
  assert.equal(acomodar(nueva, p), nueva);
  assert.equal(estirar(v, 'se', 0, 0, p), v, 'sin moverse no cambia nada');
});

test('por más que se tire, la ventana no baja de su mínimo ni se mete bajo la barra o el dock', () => {
  for (const p of PANTALLAS.filter(({ ancho }) => ancho >= ANCHO_MOVIL)) {
    const v = ubicar({ w: 680, h: 440 }, 1, p);
    for (const lado of ['n', 's', 'e', 'o', 'ne', 'no', 'se', 'so']) {
      for (const [dx, dy] of [[9999, 9999], [-9999, -9999], [9999, -9999], [-9999, 9999]]) {
        const r = estirar(v, lado, dx, dy, p);
        const donde = `${lado} ${dx} ${dy} en ${p.ancho}×${p.alto}`;
        cabe(r, p, donde);
        assert.ok(r.w >= Math.min(MINIMO.w, v.w) && r.h >= Math.min(MINIMO.h, v.h), `${donde}: ${r.w}×${r.h}`);
        if (!lado.includes('o')) assert.equal(r.x, v.x, donde);
        else assert.equal(r.x + r.w, v.x + v.w, donde);
        if (!lado.includes('n')) assert.equal(r.y, v.y, donde);
        else assert.equal(r.y + r.h, v.y + v.h, donde);
      }
    }
  }
});

test('una ventana que asoma fuera de la pantalla no salta al tomarla de un borde', () => {
  const p = { ancho: 1440, alto: 900 };
  for (const [v, lados] of [[{ x: -200, y: 300, w: 680, h: 440 }, ['o', 'no']], [{ x: 1200, y: 700, w: 680, h: 440 }, ['e', 's', 'se']]]) {
    for (const lado of lados) assert.equal(estirar(v, lado, 0, 0, p), v, lado);
  }
});

test('una ventana más chica que el mínimo, en una pantalla chica, se puede agrandar y no crece sola', () => {
  const p = { ancho: 760, alto: 400 };
  const v = { x: 100, y: 60, w: 300, h: 200 };
  assert.equal(estirar(v, 'se', -50, -50, p), v);
  assert.deepEqual([estirar(v, 'se', 40, 30, p)].map(({ w, h }) => [w, h]), [[340, 230]]);
});

test('con las flechas la ventana se mueve o cambia de tamaño, y nunca queda fuera de alcance', () => {
  const p = { ancho: 1280, alto: 720 };
  const v = { id: 'x', x: 300, y: 150, w: 680, h: 440, suya: { wIdeal: 1, hIdeal: 1 } };
  const queda = (que, flecha) => (({ x, y, w, h }) => [x, y, w, h])(conFlecha(v, que, `Arrow${flecha}`, 10, p));
  assert.deepEqual(['Left', 'Right', 'Up', 'Down'].map((f) => queda('mover', f)), [
    [290, 150, 680, 440], [310, 150, 680, 440], [300, 140, 680, 440], [300, 160, 680, 440],
  ]);
  assert.deepEqual(['Left', 'Right', 'Up', 'Down'].map((f) => queda('tamano', f)), [
    [300, 150, 670, 440], [300, 150, 690, 440], [300, 150, 680, 430], [300, 150, 680, 450],
  ]);
  // Una ventana en una mitad deja de estarlo: al arrastrarla después no vuelve al tamaño viejo.
  assert.equal(conFlecha(v, 'mover', 'ArrowLeft', 10, p).suya, null);
  for (const [flecha, tope] of [['ArrowLeft', { x: ANCHO_DOCK + 150 - v.w }], ['ArrowRight', { x: 1200 }], ['ArrowUp', { y: ALTO_BARRA + 4 }], ['ArrowDown', { y: 660 }]]) {
    const lejos = conFlecha(v, 'mover', flecha, 9999, p);
    assert.deepEqual({ x: lejos.x, y: lejos.y }, { x: v.x, y: v.y, ...tope }, flecha);
    assert.equal(conFlecha(lejos, 'mover', flecha, 10, p), lejos, `${flecha}: en el tope no cambia nada`);
  }
  assert.deepEqual(alAlcance(v, 5, 200, p), { x: 5, y: 200 }, 'dentro, queda donde se pide');
});

test('por mucho que se lleve una ventana, un tramo de su cabecera queda a la vista y fuera del dock', () => {
  for (const p of PANTALLAS.filter(({ ancho }) => ancho >= ANCHO_MOVIL)) {
    for (const [w, h] of TAMANOS) {
      const v = ubicar({ w, h }, 0, p);
      for (const [x, y] of [[-9999, -9999], [9999, 9999], [-9999, 9999], [9999, -9999]]) {
        const queda = alAlcance(v, x, y, p);
        const visible = Math.min(p.ancho, queda.x + v.w) - Math.max(ANCHO_DOCK, queda.x);
        assert.ok(visible >= 80, `${p.ancho} × ${p.alto}, ${w}: asoma ${visible} px`);
        // A la izquierda asoma la punta de los botones: miden unos 110 px y hay que poder tomarla al lado.
        if (x < 0) assert.ok(visible >= 140, `${p.ancho}, ${w}: a la izquierda asoma ${visible} px`);
        assert.ok(queda.y >= ALTO_BARRA && queda.y + 46 <= p.alto, `${p.alto}: la cabecera queda en ${queda.y}`);
      }
    }
  }
});

test('los límites para partir la pantalla en dos: desde 900 px y a 4 px del borde derecho', () => {
  assert.equal(cabenDos({ ancho: 900 }), true);
  assert.equal(cabenDos({ ancho: 899 }), false);
  const p = { ancho: 1440, alto: 900 };
  assert.equal(alBorde(1436, 400, p), 'derecha');
  assert.equal(alBorde(1435, 400, p), null);
});

test('una ventana maximizada deja de estarlo al llevarla a un lado o al centro', () => {
  const p = { ancho: 1440, alto: 900 };
  const maxima = { ...ubicar({ w: 680, h: 440 }, 1, p), max: true };
  for (const lado of ['izquierda', 'derecha', 'centro']) assert.equal(colocar(maxima, lado, p).max, false, lado);
});
