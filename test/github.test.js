import assert from 'node:assert/strict';
import test from 'node:test';
import { datosGithub, leerCacheGithub } from '../src/github.js';

const ahora = 1_000_000;
const ok = (value) => ({ status: 'fulfilled', value });
const error = { status: 'rejected', reason: new Error('429') };
const datos = { repos: [{ name: 'demo' }], evento: null };
const cache = (cuando, payload = datos) => JSON.stringify({ cuando, datos: payload });

test('una caché vigente y válida evita rehacer las consultas', () => {
  assert.deepEqual(leerCacheGithub(cache(ahora - 1), ahora), datos);
});

test('descarta caché futura, vencida o con tipo de fecha incorrecto', () => {
  for (const cuando of [ahora + 1, ahora - 600_000, String(ahora - 1)]) {
    assert.equal(leerCacheGithub(cache(cuando), ahora), null);
  }
});

test('descarta caché con repos o evento inválidos', () => {
  for (const payload of [{ repos: 'error', evento: null }, { repos: [null], evento: null }, { repos: [] }]) {
    assert.equal(leerCacheGithub(cache(ahora, payload), ahora), null);
  }
});

test('un solo fallo no oculta el otro resultado ni se guarda como caché', () => {
  assert.deepEqual(datosGithub(ok(datos.repos), error), { repos: datos.repos, eventos: [], guardar: false });
  assert.deepEqual(datosGithub(error, ok([{ type: 'PushEvent' }])), {
    repos: [], eventos: [{ type: 'PushEvent' }], guardar: false,
  });
});

test('listas legítimamente vacías sí son cacheables; una respuesta no lista no lo es', () => {
  assert.equal(datosGithub(ok([]), ok([])).guardar, true);
  assert.equal(datosGithub(ok({ message: 'error' }), ok([])).guardar, false);
});

test('una caché que no es JSON se descarta sin lanzar', () => {
  assert.equal(leerCacheGithub('{roto', ahora), null);
});

test('descarta cachés que no tienen la forma esperada, sin lanzar', () => {
  for (const texto of ['', 'null', '7', '[]', '{}', `{"cuando":${ahora}}`, `{"cuando":${ahora},"datos":null}`]) {
    assert.equal(leerCacheGithub(texto, ahora), null, texto);
  }
  for (const evento of [{}, 'x', { texto: 'hizo push' }, { cuando: '2026-12-12' }, { texto: 1, cuando: 2 }]) {
    assert.equal(leerCacheGithub(cache(ahora, { ...datos, evento }), ahora), null, JSON.stringify(evento));
  }
  assert.equal(leerCacheGithub(cache(ahora, { repos: [{ name: '  ' }], evento: null }), ahora), null);
});

test('una caché recién guardada sirve, con su último evento', () => {
  const conEvento = { ...datos, evento: { texto: 'hizo push a demo', cuando: '2026-12-12T15:00:00Z' } };
  assert.deepEqual(leerCacheGithub(cache(ahora, conEvento), ahora), conEvento);
});

test('si los eventos no son una lista, quedan vacíos y no se guardan', () => {
  assert.deepEqual(datosGithub(ok(datos.repos), ok({ message: 'error' })), { repos: datos.repos, eventos: [], guardar: false });
});
