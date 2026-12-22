import assert from 'node:assert/strict';
import test from 'node:test';
import { textoBuscable } from '../src/buscar.js';

test('pliega mayúsculas y tildes para comparar', () => {
  assert.equal(textoBuscable('Configuración Ñuñoa'), 'configuracion nunoa');
  assert.ok(textoBuscable('Fotografía').includes(textoBuscable('fotografia')));
});

test('una tilde descompuesta (NFD) encuentra lo mismo que la compuesta', () => {
  const descompuesta = 'Mu\u0301sica';
  assert.equal(textoBuscable(descompuesta), textoBuscable('Música'));
});
