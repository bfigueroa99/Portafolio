import assert from 'node:assert/strict';
import test from 'node:test';
import { borradorConTexto, enComposicion, enVuelta, queHaceEsc, enterRepetido, superSola } from '../src/teclas.js';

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

// Pasa una seguidilla de eventos y cuenta cuántas veces se abrió Actividades.
const conSuper = (...eventos) => {
  let veces = 0;
  const escucha = superSola(() => {
    veces += 1;
  });
  for (const [tipo, e = {}] of eventos) escucha[tipo](e);
  return veces;
};
const baja = (key, mas) => ['keydown', { key, ...mas }];
const sube = (key) => ['keyup', { key }];

test('la tecla Super sola abre Actividades, una vez por pulsación', () => {
  for (const key of ['Meta', 'OS']) assert.equal(conSuper(baja(key), sube(key)), 1);
  assert.equal(conSuper(baja('Meta'), baja('Meta', { repeat: true }), sube('Meta'), sube('Meta')), 1);
  assert.equal(conSuper(baja('a'), sube('a')), 0);
});

test('la tecla Super combinada con otra cosa no abre nada', () => {
  assert.equal(conSuper(baja('Meta'), baja('k'), sube('k'), sube('Meta')), 0, 'Super+K');
  assert.equal(conSuper(baja('Shift'), baja('Meta', { shiftKey: true }), sube('Meta')), 0, 'Mayús+Super');
  assert.equal(conSuper(baja('Meta'), ['pointerdown'], sube('Meta')), 0, 'Comando+clic en un enlace');
  assert.equal(conSuper(baja('Meta'), ['wheel'], sube('Meta')), 0, 'Super+rueda');
  assert.equal(conSuper(baja('Meta'), ['blur'], sube('Meta')), 0, 'Comando+Tab a otro programa');
});

test('Tab da la vuelta por los controles de un menú abierto, en los dos sentidos', () => {
  const recorrer = (desde, n, atras) => Array.from({ length: n + 1 }).reduce((pasos) => [...pasos, enVuelta(pasos.at(-1), n, atras)], [desde]);
  assert.deepEqual(recorrer(-1, 3, false), [-1, 0, 1, 2, 0]);
  assert.deepEqual(recorrer(-1, 3, true), [-1, 2, 1, 0, 2]);
  assert.equal(enVuelta(-1, 0, false), -1, 'sin controles se queda en la caja');
});
