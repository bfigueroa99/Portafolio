import assert from 'node:assert/strict';
import test from 'node:test';
import { borradorConTexto, enComposicion } from '../src/teclas.js';

test('un Escape durante una composición es del editor del teclado', () => {
  assert.equal(enComposicion({ key: 'Escape', isComposing: true }), true);
  assert.equal(enComposicion({ key: 'Escape', nativeEvent: { isComposing: true } }), true);
  // Safari cierra la composición antes del keydown: ese evento llega con keyCode 229.
  assert.equal(enComposicion({ key: 'Escape', keyCode: 229 }), true);
});

test('un Escape normal no es composición', () => {
  assert.equal(enComposicion({ key: 'Escape', isComposing: false, keyCode: 27 }), false);
  assert.equal(enComposicion({ key: 'Escape', nativeEvent: { isComposing: false }, keyCode: 27 }), false);
  assert.equal(enComposicion(undefined), false);
});

test('un correo con asunto o mensaje es un borrador que Esc no tira', () => {
  assert.equal(borradorConTexto('Hola', ''), true);
  assert.equal(borradorConTexto('', 'Quería preguntarte'), true);
});

test('un correo vacío o con solo espacios se puede cerrar con Esc', () => {
  assert.equal(borradorConTexto('', ''), false);
  assert.equal(borradorConTexto('  ', '\n\t'), false);
});
