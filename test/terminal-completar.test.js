import assert from 'node:assert/strict';
import test from 'node:test';
import { ejecutar, opcionesCompletar } from '../src/terminal.js';

const proyectos = [{ slug: 'supermcp' }, { slug: 'gato' }];
const tab = (entrada) => opcionesCompletar(entrada, proyectos);
const texto = (orden) => ejecutar(orden, { proyectos: [] }).map((l) => (typeof l === 'string' ? l : l.error || l.tenue || l.partes.map(([t]) => t).join('')));

test('Tab completa igual después de un alias que después de la orden', () => {
  for (const [alias, orden] of [['abrir', 'open'], ['xdg-open', 'open'], ['ver', 'cat'], ['dir', 'ls'], ['OPEN', 'open']]) {
    for (const algo of ['n', 'g', 's', '']) assert.deepEqual(tab(`${alias} ${algo}`), tab(`${orden} ${algo}`), `${alias} ${algo}`);
  }
  assert.deepEqual(tab('abrir not'), ['notas']);
});

test('Tab ofrece github solo a ls, apps solo a open y órdenes a man', () => {
  assert.deepEqual(tab('ls g'), ['github', 'gato']);
  assert.deepEqual(tab('cat g'), ['gato']);
  assert.deepEqual(tab('cat not'), []);
  assert.deepEqual(tab('man fa'), ['fastfetch']);
  assert.deepEqual(tab('escena ama'), ['amanecer']);
});

test('Tab no se confunde con espacios al principio ni con nombres que todo objeto trae', () => {
  assert.deepEqual(tab('  fast'), ['fastfetch']);
  assert.deepEqual(tab('constructor s'), ['supermcp']);
});

test('man explica cada orden de help, con sus otros nombres', () => {
  const ordenes = opcionesCompletar('man ', []);
  assert.ok(ordenes.length > 10);
  for (const o of ordenes) {
    const pagina = texto(`man ${o}`);
    assert.equal(pagina[0], 'NOMBRE', o);
    assert.ok(pagina[1].startsWith(`  ${o} - `), o);
  }
  assert.deepEqual(texto('man abrir'), texto('man open'));
  assert.match(texto('man open').at(-1), /abrir, xdg-open/);
});

test('man dice cuándo no hay página, y la que sugiere existe', () => {
  assert.deepEqual(texto('man Foo'), ['No hay ninguna entrada de manual para Foo. Prueba help.']);
  const sugerida = texto('man')[0].match(/«(man \w+)»/)[1];
  assert.equal(texto(sugerida)[0], 'NOMBRE');
});
