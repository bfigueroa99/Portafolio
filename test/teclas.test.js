import assert from 'node:assert/strict';
import test from 'node:test';
import { borradorConTexto, enComposicion, queHaceEsc, enterRepetido } from '../src/teclas.js';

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

test('Esc cierra primero lo desplegado, aunque haya un borrador', () => {
  assert.equal(queHaceEsc({ menu: 'actividades', activa: { id: 'contacto' }, borrador: true }), 'menu');
});

test('Esc retiene la ventana de adelante si tiene un borrador, y si no la cierra', () => {
  assert.equal(queHaceEsc({ menu: null, activa: { id: 'contacto' }, borrador: true }), 'retener');
  assert.equal(queHaceEsc({ menu: null, activa: { id: 'contacto' }, borrador: false }), 'cerrar');
});

test('sin menú ni ventanas, Esc no hace nada', () => {
  assert.equal(queHaceEsc({ menu: null, activa: null, borrador: false }), 'nada');
});

test('Enter sostenido no vuelve a activar un botón o un enlace, pero sí sirve en un campo', () => {
  const en = (selector) => ({ closest: (s) => (s.split(', ').includes(selector) ? {} : null) });
  const tecla = (mas) => ({ key: 'Enter', repeat: true, target: en('button'), ...mas });
  assert.equal(enterRepetido(tecla()), true);
  assert.equal(enterRepetido(tecla({ target: en('a') })), true);
  assert.equal(enterRepetido(tecla({ repeat: false })), false);
  assert.equal(enterRepetido(tecla({ key: 'Tab' })), false);
  assert.equal(enterRepetido(tecla({ target: en('textarea') })), false);
  assert.equal(enterRepetido(tecla({ target: {} })), false);
});
