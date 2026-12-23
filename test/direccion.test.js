import assert from 'node:assert/strict';
import test from 'node:test';
import { proyectos } from '../src/datos.js';
import { direccionDe, loQuePide } from '../src/direccion.js';

const lista = [{ slug: 'supermcp' }, { slug: 'gh-un.repo' }];

test('una dirección abre un proyecto o una app; lo demás no abre nada', () => {
  assert.deepEqual(loQuePide('#supermcp', lista), { proyecto: 'supermcp' });
  assert.deepEqual(loQuePide('#SuperMCP', lista), { proyecto: 'supermcp' });
  assert.deepEqual(loQuePide('#correo', lista), { app: 'contacto' });
  for (const nada of ['', '#', '#no-existe', '#constructor', '#__proto__', '#%', '#%E0%A4%A']) assert.equal(loQuePide(nada, lista), null, nada);
});

test('un repo público espera a GitHub, y si GitHub ya contestó y no está, no abre nada', () => {
  assert.deepEqual(loQuePide('#gh-otro', lista, true), { espera: true });
  assert.equal(loQuePide('#gh-otro', lista, false), null);
  assert.deepEqual(loQuePide('#gh-un.repo', lista, true), { proyecto: 'gh-un.repo' });
  assert.equal(loQuePide('#no-existe', lista, true), null);
});

test('la dirección de cada ventana vuelve a abrir la misma', () => {
  for (const app of ['proyectos', 'notas', 'contacto', 'acerca']) assert.deepEqual(loQuePide(direccionDe({ app }), lista), { app });
  for (const { slug } of proyectos) assert.deepEqual(loQuePide(direccionDe({ app: 'proyecto', datos: slug }), proyectos), { proyecto: slug });
});

test('sin ventanas, o con Bienvenida o la Terminal adelante, la dirección queda limpia', () => {
  for (const v of [null, undefined, { app: 'inicio' }, { app: 'terminal' }]) assert.equal(direccionDe(v), '');
});

test('ningún proyecto se llama como una app: su dirección abriría la otra cosa', () => {
  for (const { slug } of proyectos) assert.deepEqual(loQuePide(`#${slug}`, []), null, slug);
});
