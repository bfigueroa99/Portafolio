import assert from 'node:assert/strict';
import test from 'node:test';
import { haceCuanto } from '../src/hora.js';

const ahora = Date.parse('2026-12-11T12:30:00Z');
const antes = (segundos) => new Date(ahora - segundos * 1000).toISOString();

test('una fecha ausente o ilegible nunca se muestra como edad', () => {
  for (const fecha of [null, undefined, '', 'ilegible']) {
    assert.equal(haceCuanto(fecha, ahora), 'fecha desconocida');
  }
});

test('no cambia de unidad antes del límite real', () => {
  for (const [segundos, texto] of [
    [59, 'ahora'], [60, 'hace 1 min'], [3599, 'hace 59 min'], [3600, 'hace 1 hora'],
    [86_399, 'hace 23 horas'], [86_400, 'ayer'], [30 * 86_400 - 1, 'hace 29 días'],
    [30 * 86_400, 'hace 1 mes'],
  ]) {
    assert.equal(haceCuanto(antes(segundos), ahora), texto);
  }
});

test('una fecha ligeramente futura se muestra como ahora', () => {
  assert.equal(haceCuanto(antes(-5), ahora), 'ahora');
});
