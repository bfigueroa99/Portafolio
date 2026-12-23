import assert from 'node:assert/strict';
import test from 'node:test';
import { ejecutar } from '../src/terminal.js';

// Entradas raras: lo que alguien prueba para ver si la Terminal se rompe.

// Nombres que todo objeto hereda. En minúsculas, porque así los compara la Terminal.
const HEREDADOS = ['constructor', '__proto__', '__definegetter__', 'valueof', 'tostring'];

function ctx() {
  const hecho = [];
  return {
    hecho,
    proyectos: [{ slug: 'secreto', nombre: 'Secreto', codigo: '' }],
    fase: 'noche',
    faseManual: null,
    historial: [],
    abrir: (x) => hecho.push(['abrir', x]),
    abrirProyecto: (x) => hecho.push(['proyecto', x]),
    setFase: (x) => hecho.push(['fase', x]),
  };
}

test('open con un nombre que hereda todo objeto dice que no existe y no abre nada', () => {
  for (const nombre of HEREDADOS) {
    const c = ctx();
    assert.deepEqual(ejecutar(`open ${nombre}`, c), [{ error: `open: ${nombre}: No existe el archivo o el directorio` }], nombre);
    assert.deepEqual(c.hecho, [], nombre);
  }
});

test('escena con un nombre heredado explica el uso y no toca la luz', () => {
  for (const nombre of HEREDADOS) {
    const c = ctx();
    assert.match(ejecutar(`escena ${nombre}`, c)[1], /^uso: escena/, nombre);
    assert.deepEqual(c.hecho, [], nombre);
  }
});

test('un nombre heredado como orden es una orden no encontrada', () => {
  for (const nombre of HEREDADOS) {
    assert.deepEqual(ejecutar(nombre, ctx()), [{ error: `bash: ${nombre}: orden no encontrada` }], nombre);
  }
});

test('lo que sí está en las tablas sigue funcionando: alias, apps y fases', () => {
  const c = ctx();
  ejecutar('abrir notas', c);
  ejecutar('escena arrebol', c);
  ejecutar('escena auto', c);
  assert.deepEqual(c.hecho, [['abrir', 'notas'], ['fase', 'atardecer'], ['fase', null]]);
});
