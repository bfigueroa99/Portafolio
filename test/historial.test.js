import assert from 'node:assert/strict';
import test from 'node:test';
import { enlaceCorreo } from '../src/correo.js';
import { perfil } from '../src/datos.js';
import { irA, moverse, recordar, recorrer, SIN_ORDENES } from '../src/historial.js';
import { completarLinea } from '../src/terminal.js';

const con = (...ordenes) => ordenes.reduce(recordar, SIN_ORDENES);

test('↑ y ↓ recorren las órdenes y devuelven lo que se estaba escribiendo', () => {
  let paso = { h: con('ls', 'help'), escrito: 'op' };
  const vistos = [-1, -1, -1, 1, 1, 1, -1].map((d) => (paso = recorrer(paso.h, d, paso.escrito)).escrito);
  assert.deepEqual(vistos, ['help', 'ls', 'ls', 'help', 'op', 'op', 'help']);
  assert.deepEqual(recorrer(SIN_ORDENES, -1, 'x'), { h: SIN_ORDENES, escrito: 'x' });
});

test('el historial no guarda lo vacío, lo repetido seguido ni lo que empieza con un espacio', () => {
  assert.deepEqual(con('ls', 'ls', '', '   ', ' secreto', 'help', 'ls').ordenes, ['ls', 'help', 'ls']);
  // Lo que no se guarda igual vuelve al final: la próxima ↑ trae la última orden y olvida el borrador.
  const arriba = recorrer(con('ls', 'help'), -1, 'a medias').h;
  assert.deepEqual(recordar(arriba, ''), { ordenes: ['ls', 'help'], i: 2, borrador: '' });
});

test('atrás y adelante recorren las carpetas, y entrar a otra corta lo que había adelante', () => {
  const inicio = { pila: ['destacados'], i: 0 };
  const dos = irA(irA(inicio, 'agentes'), 'github');
  assert.deepEqual(dos, { pila: ['destacados', 'agentes', 'github'], i: 2 });
  assert.deepEqual(irA(moverse(dos, -1), 'frontend'), { pila: ['destacados', 'agentes', 'frontend'], i: 2 });
  assert.equal(irA(dos, 'github'), dos, 'la misma carpeta no se apila');
  assert.equal(moverse(dos, 1), dos);
  assert.equal(moverse(inicio, -1), inicio);
});

test('Tab llega hasta donde coinciden las opciones y recién ahí las muestra', () => {
  const proyectos = [{ slug: 'poliglota' }, { slug: 'portafolio' }, { slug: 'supermcp' }];
  const tab = (e) => completarLinea(e, proyectos);
  assert.deepEqual(tab('cat p'), { entrada: 'cat po', opciones: [] });
  assert.deepEqual(tab('cat po'), { entrada: 'cat po', opciones: ['poliglota', 'portafolio'] });
  assert.deepEqual(tab('cat por'), { entrada: 'cat portafolio ', opciones: [] });
  assert.deepEqual(tab('  cat SU'), { entrada: '  cat supermcp ', opciones: [] });
  assert.deepEqual(tab('cat zzz'), { entrada: 'cat zzz', opciones: [] });
  assert.equal(tab('cat ').opciones.length, 3);
});

test('el correo sale con asunto, tildes y párrafos', () => {
  const partes = (a, m) => Object.fromEntries(new URL(enlaceCorreo(a, m)).searchParams);
  assert.ok(enlaceCorreo('', '').startsWith(`mailto:${perfil.correo}?`));
  assert.deepEqual(partes('  ', ''), { subject: 'Hola, Benjamin', body: '' });
  assert.deepEqual(partes('¿50 % & más?', 'Uno\n\nDos + tres'), { subject: '¿50 % & más?', body: 'Uno\r\n\r\nDos + tres' });
  assert.ok(!enlaceCorreo('', 'a b').includes('+'), 'un espacio va como %20: hay programas que dejan el + a la vista');
});
