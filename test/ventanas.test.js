import assert from 'node:assert/strict';
import test from 'node:test';
import { abrirVentana, cambiarVentana, cerrarVentana, estadoEnDock, laActiva, reemplazarVentana, traerAdelante } from '../src/ventanas.js';

const P = { ancho: 1440, alto: 900 };
const nueva = (id, mas) => ({ id, app: id, titulo: id, w: 600, h: 400, ...mas });
const con = (...ids) => ids.reduce((vs, id) => abrirVentana(vs, nueva(id), P), []);
const ids = (vs) => vs.map((v) => v.id);

test('una ventana nueva queda adelante, con su lugar y su tamaño', () => {
  const vs = con('a', 'b');
  assert.equal(laActiva(vs).id, 'b');
  assert.deepEqual([vs[1].w, vs[1].h, vs[1].min, vs[1].max], [600, 400, false, false]);
  assert.ok(vs[1].x > vs[0].x, 'en cascada');
  assert.equal(laActiva([]), null);
});

test('abrir una que ya estaba la trae adelante y la restaura, sin moverla ni repetirla', () => {
  const antes = cambiarVentana(con('a', 'b'), 'a', { min: true, x: 300, datos: 'suyos' });
  const vs = abrirVentana(antes, nueva('a'), P);
  assert.deepEqual(ids(vs), ['a', 'b']);
  assert.equal(laActiva(vs).id, 'a');
  assert.deepEqual([vs[0].min, vs[0].x, vs[0].datos], [false, 300, 'suyos']);
  assert.equal(abrirVentana(vs, nueva('a', { datos: 'otros' }), P)[0].datos, 'otros');
});

test('las minimizadas no cuentan como la de adelante ni corren la cascada', () => {
  const vs = cambiarVentana(con('a', 'b'), 'b', { min: true });
  assert.equal(laActiva(vs).id, 'a');
  const sin = cambiarVentana(vs, 'a', { min: true });
  assert.equal(laActiva(sin), null);
  assert.equal(abrirVentana(sin, nueva('c'), P)[2].x, con('c')[0].x);
});

test('traer adelante cambia solo el orden; si ya estaba o no existe, devuelve la misma lista', () => {
  const vs = con('a', 'b', 'c');
  assert.equal(laActiva(traerAdelante(vs, 'a')).id, 'a');
  assert.equal(traerAdelante(vs, 'c'), vs);
  assert.equal(traerAdelante(vs, 'no-esta'), vs);
});

test('al cerrar la de adelante, queda adelante la que se usó antes', () => {
  const vs = traerAdelante(con('a', 'b', 'c'), 'a');
  assert.equal(laActiva(cerrarVentana(vs, 'a')).id, 'c');
});

test('una ficha que reemplaza a otra toma su lugar; si ya estaba abierta, conserva el suyo', () => {
  const vs = cambiarVentana(con('a', 'b'), 'b', { x: 111, y: 222, max: true });
  const puesta = reemplazarVentana(vs, 'b', nueva('c', { w: 900 }), P);
  assert.deepEqual(ids(puesta), ['a', 'c']);
  assert.equal(laActiva(puesta).id, 'c');
  assert.deepEqual([puesta[1].x, puesta[1].y, puesta[1].w, puesta[1].max], [111, 222, 600, true]);

  const estaba = reemplazarVentana(vs, 'b', nueva('a'), P);
  assert.deepEqual(ids(estaba), ['a']);
  assert.equal(estaba[0].x, vs[0].x);
  assert.deepEqual(ids(reemplazarVentana(vs, 'no-esta', nueva('c'), P)), ['a', 'b', 'c']);
});

test('el dock dice cuántas ventanas tiene una app y cuáles están minimizadas', () => {
  const vs = con('a', 'b', 'c');
  const con1 = cambiarVentana(vs, 'a', { min: true });
  const con2 = cambiarVentana(con1, 'b', { min: true });
  assert.equal(estadoEnDock([]), '');
  assert.equal(estadoEnDock(vs.slice(0, 1)), 'abierta');
  assert.equal(estadoEnDock(con1.slice(0, 1)), 'minimizada');
  assert.equal(estadoEnDock(vs), '3 abiertas');
  assert.equal(estadoEnDock(con1), '2 abiertas y 1 minimizada');
  assert.equal(estadoEnDock(con2), '1 abierta y 2 minimizadas');
});
