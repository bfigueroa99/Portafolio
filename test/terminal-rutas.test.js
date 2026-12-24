import assert from 'node:assert/strict';
import test from 'node:test';
import { ejecutar } from '../src/terminal.js';

// Las rutas que escribe quien usa una terminal todos los días.

function ctx() {
  const hecho = [];
  return {
    hecho,
    proyectos: [
      { slug: 'secreto', nombre: 'Secreto', anio: '2024', codigo: '', etiqueta: 'x', linea: 'Una línea.', descripcion: [], cifras: [], hechoCon: [], nota: 'Privado' },
      { slug: 'dos-palabras', nombre: 'Dos Palabras', anio: '2025', codigo: '' },
      { slug: 'gh-x', nombre: 'x', repo: true, codigo: 'https://github.com/x/x', anio: '2025' },
    ],
    abrir: (x) => hecho.push(['abrir', x]),
    abrirProyecto: (x) => hecho.push(['proyecto', x]),
  };
}
const primera = (orden, c = ctx()) => {
  const l = ejecutar(orden, c)[0];
  return typeof l === 'string' ? l : l?.error || l?.tenue || l?.partes.map(([t]) => t).join('');
};

test('un proyecto se encuentra con cualquiera de sus rutas', () => {
  for (const ruta of ['secreto', 'secreto/', 'secreto//', './secreto', '~/secreto', '~/proyectos/secreto/', 'proyectos/secreto', '/home/benjamin/proyectos/secreto']) {
    const c = ctx();
    assert.deepEqual(ejecutar(`open ${ruta}`, c), [], ruta);
    assert.deepEqual(c.hecho, [['proyecto', 'secreto']], ruta);
    assert.equal(primera(`cat ${ruta}`), '# Secreto', ruta);
    assert.match(primera(`cd ${ruta}`), /open secreto$/, ruta);
  }
  assert.equal(primera('open ~/proyectos/Dos Palabras/'), undefined);
});

test('ls de la carpeta de proyectos, con cualquiera de sus rutas, los lista', () => {
  for (const ruta of ['', '~', '.', './', '~/', 'proyectos', '~/proyectos', '/home/benjamin/proyectos/']) {
    assert.equal(primera(`ls ${ruta}`), 'secreto  dos-palabras  ', ruta);
  }
  for (const ruta of ['github', '~/github/', 'github.com']) assert.equal(primera(`ls ${ruta}`), 'gh-x  ', ruta);
});

test('ls de algo que no existe lo dice como ls, con lo que se escribió', () => {
  for (const ruta of ['foo', '/etc', '~/Foo/', '..', '/secreto']) {
    assert.equal(primera(`ls ${ruta}`), `ls: no se puede acceder a '${ruta}': No existe el archivo o el directorio`);
  }
});

test('ls de un proyecto dice cómo ver lo de adentro', () => {
  assert.match(primera('ls secreto'), /cat secreto .* open secreto/);
});

test('open de la carpeta de proyectos abre Archivos, y cd a ella no se queja', () => {
  for (const ruta of ['.', '~', '~/proyectos', 'proyectos']) {
    const c = ctx();
    ejecutar(`open ${ruta}`, c);
    assert.deepEqual(c.hecho, [['abrir', 'proyectos']], ruta);
    assert.deepEqual(ejecutar(`cd ${ruta}`, c), [], ruta);
  }
});

test('ls --help no se confunde con ls -l', () => {
  assert.equal(primera('ls --help'), 'secreto  dos-palabras  ');
  assert.equal(primera('ls -la'), 'total 8');
});

test('las comillas juntan un nombre de varias palabras, como en bash', () => {
  for (const nombre of ['"Dos Palabras"', "'dos palabras'", 'Dos" "Palabras', '"~/proyectos/dos-palabras/"']) {
    const c = ctx();
    assert.deepEqual(ejecutar(`open ${nombre}`, c), [], nombre);
    assert.deepEqual(c.hecho, [['proyecto', 'dos-palabras']], nombre);
  }
  assert.equal(primera('echo "a   b"   c \'d "e"\''), 'a   b c d "e"');
  // Sin cerrar, la comilla queda como se escribió.
  assert.equal(primera('echo l\'agua "fría'), 'l\'agua "fría');
});

test('cd .. no dice que falta una carpeta: dice que no hay nada más arriba', () => {
  for (const orden of ['cd ..', 'cd ../..', 'cd ../']) assert.match(primera(orden), /más arriba/, orden);
  assert.match(primera('cd ..x'), /No existe/);
});
