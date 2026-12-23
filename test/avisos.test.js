import assert from 'node:assert/strict';
import test from 'node:test';
import { sumarAviso } from '../src/avisos.js';

const ids = (avisos) => avisos.map((a) => a.id);

test('en el escritorio se ven dos avisos, y se va el más viejo', () => {
  const tres = ['a', 'b', 'c'].reduce((as, id) => sumarAviso(as, { id }, false), []);
  assert.deepEqual(ids(tres), ['b', 'c']);
  assert.ok(tres.every((a) => a.dura === undefined));
});

test('un aviso que vuelve a salir reemplaza al suyo y pasa al final', () => {
  const dos = [{ id: 'a', texto: 'viejo' }, { id: 'b' }];
  assert.deepEqual(sumarAviso(dos, { id: 'a', texto: 'nuevo' }, false), [{ id: 'b' }, { id: 'a', texto: 'nuevo' }]);
  // Solo en pantalla: sin quitar el anterior, el mismo aviso se vería dos veces.
  assert.deepEqual(sumarAviso([{ id: 'a', texto: 'viejo' }], { id: 'a', texto: 'nuevo' }, false), [{ id: 'a', texto: 'nuevo' }]);
});

test('en el teléfono se ve uno, y dura menos', () => {
  assert.deepEqual(sumarAviso([{ id: 'a' }, { id: 'b' }], { id: 'c' }, true), [{ id: 'c', dura: 6000 }]);
});
