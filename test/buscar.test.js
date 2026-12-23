import assert from 'node:assert/strict';
import test from 'node:test';
import { cuantosHay, textoBuscable } from '../src/buscar.js';

test('pliega mayúsculas y tildes para comparar', () => {
  assert.equal(textoBuscable('Configuración Ñuñoa'), 'configuracion nunoa');
  assert.ok(textoBuscable('Fotografía').includes(textoBuscable('fotografia')));
});

test('una tilde descompuesta (NFD) encuentra lo mismo que la compuesta', () => {
  const descompuesta = 'Mu\u0301sica';
  assert.equal(textoBuscable(descompuesta), textoBuscable('Música'));
});

test('la cuenta de resultados se dice en singular, en plural y cuando no hay', () => {
  assert.deepEqual([0, 1, 2].map(cuantosHay), ['Sin resultados', '1 resultado', '2 resultados']);
});
