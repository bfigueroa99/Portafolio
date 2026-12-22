import assert from 'node:assert/strict';
import test from 'node:test';
import { CLAVE_VISITA, verArranque } from '../src/arranque.js';

const almacen = (datos = {}) => ({ getItem: (k) => (k in datos ? datos[k] : null) });

test('la primera visita ve el arranque', () => {
  assert.equal(verArranque({ sesion: almacen(), local: almacen() }), true);
});

test('una sesión nueva de quien ya vino entra directo (#15)', () => {
  assert.equal(verArranque({ sesion: almacen(), local: almacen({ [CLAVE_VISITA]: '1' }) }), false);
});

test('en la misma sesión, o con movimiento reducido, no se repite', () => {
  assert.equal(verArranque({ sesion: almacen({ encendida: '1' }), local: almacen() }), false);
  assert.equal(verArranque({ sinMovimiento: true, sesion: almacen(), local: almacen() }), false);
});

test('si el almacenamiento falla, se entra directo', () => {
  const roto = { getItem: () => { throw new Error('bloqueado'); } };
  assert.equal(verArranque({ sesion: roto, local: roto }), false);
});
