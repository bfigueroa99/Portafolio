import assert from 'node:assert/strict';
import test from 'node:test';
import { acomodar, ALTO_BARRA, ALTO_DOCK_MOVIL, ANCHO_DOCK, ANCHO_MOVIL, cabenDos, colocar, ubicar } from '../src/lugar.js';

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
