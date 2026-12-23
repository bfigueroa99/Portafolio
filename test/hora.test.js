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

test('«ayer» es el día anterior en Santiago, y no cualquier cosa de hace menos de 48 horas', () => {
  const noche = Date.parse('2026-12-24T01:00:00Z'); // 23 de diciembre, 22:00 en Santiago
  assert.equal(haceCuanto('2026-12-22T03:30:00Z', noche), 'ayer', '22 de diciembre a las 0:30: 45 horas y media');
  assert.equal(haceCuanto('2026-12-22T02:30:00Z', noche), 'hace 2 días', '21 de diciembre a las 23:30: 46 horas y media');
});

test('desde los doce meses se cuenta en años', () => {
  const dias = (n) => haceCuanto(antes(n * 86_400), ahora);
  assert.deepEqual([59, 60, 364, 365, 729, 730].map(dias), ['hace 1 mes', 'hace 2 meses', 'hace 12 meses', 'hace 1 año', 'hace 1 año', 'hace 2 años']);
});
