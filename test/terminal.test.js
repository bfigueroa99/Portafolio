import assert from 'node:assert/strict';
import test from 'node:test';
import { proyectos } from '../src/datos.js';
import { ejecutar, opcionesCompletar } from '../src/terminal.js';

// Un contexto como el que arma Terminal.jsx, que anota lo que la orden pidió hacer.
function contexto(extra = {}) {
  const pedido = [];
  const ctx = {
    proyectos,
    fase: 'noche',
    faseManual: null,
    historial: [],
    angosta: true,
    abrir: (app) => pedido.push(['abrir', app]),
    abrirProyecto: (slug) => pedido.push(['abrirProyecto', slug]),
    setFase: (f) => pedido.push(['setFase', f]),
    cerrar: () => pedido.push(['cerrar']),
    reiniciar: () => pedido.push(['reiniciar']),
    ...extra,
  };
  return { ctx, pedido };
}

const texto = (lineas) =>
  lineas
    .map((l) => (typeof l === 'string' ? l : l.error || l.tenue || (l.partes || []).map(([t]) => t).join('')))
    .join('\n');

test('help lista las órdenes y una orden desconocida responde como bash', () => {
  const { ctx } = contexto();
  const ayuda = texto(ejecutar('help', ctx));
  for (const orden of ['fastfetch', 'ls [-l] [github]', 'open <nombre>', 'escena <fase>', 'reboot']) {
    assert.ok(ayuda.includes(orden), `falta ${orden}`);
  }
  assert.deepEqual(ejecutar('xyzzy', ctx), [{ error: 'bash: xyzzy: orden no encontrada' }]);
  assert.deepEqual(ejecutar('   ', ctx), []);
});

test('ls -l (y su alias ll) muestra privados sin permiso de lectura para otros', () => {
  const { ctx } = contexto();
  for (const orden of ['ls -l', 'll']) {
    const salida = texto(ejecutar(orden, ctx));
    assert.match(salida, /^total 20$/m);
    assert.match(salida, /^drwx------ 2 benjamin benjamin 4096 2026 supermcp$/m);
    assert.match(salida, /^drwxr-xr-x 2 benjamin benjamin 4096 2026 portafolio$/m);
  }
});

test('ls github sin respuesta de GitHub lo dice en vez de quedar vacío', () => {
  const { ctx } = contexto();
  assert.deepEqual(ejecutar('ls github', ctx), [{ tenue: 'github.com no contestó todavía. Prueba en un rato.' }]);
});

test('open abre apps por su nombre o alias y proyectos por su slug o nombre', () => {
  const { ctx, pedido } = contexto();
  assert.deepEqual(ejecutar('open correo', ctx), []);
  assert.deepEqual(ejecutar('xdg-open sobre-mi', ctx), []);
  assert.deepEqual(ejecutar('open Media Master', ctx), []);
  assert.deepEqual(pedido, [
    ['abrir', 'contacto'],
    ['abrir', 'acerca'],
    ['abrirProyecto', 'media-master'],
  ]);
  assert.deepEqual(ejecutar('open nada', ctx), [{ error: 'open: nada: No existe el archivo o el directorio' }]);
  assert.deepEqual(ejecutar('open', ctx), [{ error: 'open: falta un operando. Prueba ls.' }]);
});

test('cat muestra la ficha sin abrir nada, con el candado si el código no es público', () => {
  const { ctx, pedido } = contexto();
  const salida = ejecutar('cat supermcp/', ctx);
  assert.equal(pedido.length, 0);
  assert.equal(texto(salida.slice(0, 1)), '# supermcp');
  assert.ok(texto(salida).includes('🔒 Repositorio privado'));
  // Nunca dos líneas en blanco seguidas.
  assert.ok(!salida.some((l, i) => l === '' && salida[i - 1] === ''));
  assert.ok(texto(ejecutar('cat portafolio', ctx)).includes('Código: https://github.com/bfigueroa99/Portafolio'));
});

test('cd no entra a las carpetas: dice cómo abrirlas', () => {
  const { ctx } = contexto();
  assert.deepEqual(ejecutar('cd', ctx), []);
  assert.deepEqual(ejecutar('cd ~', ctx), []);
  assert.deepEqual(ejecutar('cd skillsf99', ctx), [{ tenue: 'Aquí las carpetas se abren: open skillsf99' }]);
  assert.deepEqual(ejecutar('cd Otra', ctx), [{ error: 'bash: cd: Otra: No existe el archivo o el directorio' }]);
});

test('escena cambia la luz, acepta arrebol y día, y sin fase válida dice cómo usarla', () => {
  const { ctx, pedido } = contexto();
  ejecutar('escena arrebol', ctx);
  ejecutar('escena día', ctx);
  ejecutar('escena auto', ctx);
  assert.deepEqual(pedido, [
    ['setFase', 'atardecer'],
    ['setFase', 'dia'],
    ['setFase', null],
  ]);
  assert.deepEqual(ejecutar('escena', ctx), ['Ahora: noche (automática).', 'uso: escena amanecer | dia | arrebol | noche | auto']);
});

test('clear, exit, reboot y history hacen lo que dicen', () => {
  const { ctx, pedido } = contexto({ historial: ['ls', 'help'] });
  assert.equal(ejecutar('clear', ctx), 'limpiar');
  assert.deepEqual(ejecutar('history', ctx), ['    1  ls', '    2  help']);
  ejecutar('exit', ctx);
  ejecutar('reboot', ctx);
  assert.deepEqual(pedido, [['cerrar'], ['reiniciar']]);
});

test('fastfetch cuenta los destacados y los repos de github.com', () => {
  const repo = { slug: 'gh-x', nombre: 'x', repo: true, codigo: 'https://github.com/x/x', anio: '2025' };
  const { ctx } = contexto({ proyectos: [...proyectos, repo] });
  assert.ok(texto(ejecutar('neofetch', ctx)).includes('Proyectos: 5 destacados, 1 en github.com'));
});

test('Tab completa órdenes, fases y nombres según lo que va antes', () => {
  assert.deepEqual(opcionesCompletar('fastf', proyectos), ['fastfetch']);
  assert.deepEqual(opcionesCompletar('escena no', proyectos), ['noche']);
  assert.deepEqual(opcionesCompletar('open co', proyectos), ['correo', 'contacto']);
  assert.deepEqual(opcionesCompletar('cat co', proyectos), []);
  assert.deepEqual(opcionesCompletar('cat sk', proyectos), ['skillsf99']);
});
