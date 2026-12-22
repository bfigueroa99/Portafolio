import assert from 'node:assert/strict';
import test, { mock } from 'node:test';
import { experiencia } from '../src/datos.js';
import { ejecutar } from '../src/terminal.js';

// Lo que la Terminal ya hacía y no tenía prueba: ls sin -l, experiencia, date y los alias de órdenes conocidas.

const PRIVADO = { slug: 'secreto', nombre: 'Secreto', anio: '2024', codigo: '' };
const PUBLICO = { slug: 'abierto', nombre: 'Abierto', anio: '2023', codigo: 'https://github.com/x/abierto' };
const REPO = { slug: 'gh-x', nombre: 'x', repo: true, codigo: 'https://github.com/x/x', anio: '2025' };

const ctx = (proyectos = [PRIVADO, PUBLICO, REPO]) => ({ proyectos, fase: 'noche', faseManual: null, historial: [] });
const texto = (lineas) =>
  lineas.map((l) => (typeof l === 'string' ? l : l.error || l.tenue || (l.partes || []).map(([t]) => t).join(''))).join('\n');

test('ls lista los proyectos propios en una fila, sin los repos de GitHub, y dice cómo seguir', () => {
  for (const orden of ['ls', 'dir', 'proyectos', 'ls ~/proyectos/']) {
    assert.equal(
      texto(ejecutar(orden, ctx())),
      'secreto  abierto  \nopen <nombre> abre la ficha. ls -l dice cuáles son privados; ls github, mis repos públicos.',
      orden,
    );
  }
});

test('ls github lista solo los repos, con una pista más corta', () => {
  assert.equal(texto(ejecutar('ls github', ctx())), 'gh-x  \nopen <nombre> abre la ficha.');
  assert.equal(texto(ejecutar('ls github/', ctx())), 'gh-x  \nopen <nombre> abre la ficha.');
});

test('ls sin proyectos propios no deja la pantalla vacía', () => {
  assert.deepEqual(ejecutar('ls', ctx([REPO])), ['Nada por aquí.']);
});

test('experiencia da una línea por trabajo, con el período en una columna de 12', () => {
  const salida = ejecutar('experiencia', ctx());
  assert.equal(salida.length, experiencia.length);
  salida.forEach((l, i) => {
    const e = experiencia[i];
    assert.deepEqual(l.partes, [[e.periodo.padEnd(12), 't-tenue'], [`${e.cargo} en ${e.lugar}`, '']]);
  });
});

test('date dice la fecha y la hora de Santiago, no las de la máquina', () => {
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-22T11:00:00Z') });
  try {
    assert.deepEqual(ejecutar('date', ctx()), ['mar 22 dic 08:00 (hora de Santiago)']);
    assert.deepEqual(ejecutar('hora', ctx()), ['mar 22 dic 08:00 (hora de Santiago)']);
  } finally {
    mock.timers.reset();
  }
});

test('los gestores de paquetes de otras distros responden como apt sin permiso', () => {
  const apt = ejecutar('apt install cowsay', ctx());
  assert.equal(apt.length, 2);
  assert.match(apt[0].error, /^E: No se pudo abrir el fichero de bloqueo/);
  for (const orden of ['apt-get install x', 'dnf install x', 'pacman -S x']) {
    assert.deepEqual(ejecutar(orden, ctx()), apt, orden);
  }
});

test('cualquier editor responde como vim, y el saludo, en mayúsculas o minúsculas', () => {
  const vim = [{ tenue: 'Aquí no hay nada que editar. (Y para salir de vim: Esc, :q y Enter.)' }];
  for (const orden of ['vim x', 'vi', 'nvim', 'nano notas.txt', 'emacs']) {
    assert.deepEqual(ejecutar(orden, ctx()), vim, orden);
  }
  for (const orden of ['hola', 'Hola', 'hi', 'HELLO']) {
    assert.deepEqual(ejecutar(orden, ctx()), ['¡Hola! Escribe help para ver qué hay por aquí.'], orden);
  }
});
