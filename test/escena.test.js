import assert from 'node:assert/strict';
import test from 'node:test';
import { escenaCubierta } from '../src/escena.js';

const ventana = (extra = {}) => ({ id: 'notas', app: 'notas', min: false, max: false, ...extra });

test('en el teléfono, una ventana abierta tapa la escena entera', () => {
  assert.equal(escenaCubierta([ventana()], true), true);
});

test('la tarjeta de Bienvenida del teléfono no la tapa', () => {
  assert.equal(escenaCubierta([ventana({ id: 'inicio', app: 'inicio', tarjeta: true })], true), false);
});

test('una ventana minimizada no tapa nada', () => {
  assert.equal(escenaCubierta([ventana({ min: true })], true), false);
  assert.equal(escenaCubierta([ventana({ min: true, max: true })], false), false);
});

test('en el escritorio, solo una ventana maximizada la tapa', () => {
  assert.equal(escenaCubierta([ventana()], false), false);
  assert.equal(escenaCubierta([ventana(), ventana({ id: 'terminal', max: true })], false), true);
});

test('sin ventanas, la escena se ve', () => {
  assert.equal(escenaCubierta([], true), false);
  assert.equal(escenaCubierta([], false), false);
});
