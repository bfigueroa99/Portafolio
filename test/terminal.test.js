import assert from 'node:assert/strict';
import test from 'node:test';
import { enlaces, perfil, proyectos } from '../src/datos.js';
import { conEnlaces, ejecutar, opcionesCompletar } from '../src/terminal.js';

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
    abrirEnlace: (href) => pedido.push(['abrirEnlace', href]),
    setFase: (f) => pedido.push(['setFase', f]),
    cerrar: () => pedido.push(['cerrar']),
    reiniciar: () => pedido.push(['reiniciar']),
    ...extra,
  };
  return { ctx, pedido };
}

// Proyectos inventados: las pruebas de formato no dependen de lo que diga datos.js hoy.
const PRIVADO = { slug: 'secreto', nombre: 'Secreto', etiqueta: 'IA', anio: '2024', linea: 'Uno privado.', descripcion: ['Qué hace.'], cifras: [], hechoCon: [], codigo: '', nota: 'Repositorio privado' };
const PUBLICO = { slug: 'abierto', nombre: 'Abierto', etiqueta: 'Web', anio: '2023', linea: 'Uno público.', descripcion: ['Qué hace.'], hechoCon: ['React'], codigo: 'https://github.com/x/abierto' };
const REPO = { slug: 'gh-x', nombre: 'x', repo: true, codigo: 'https://github.com/x/x', anio: '2025' };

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
  const { ctx } = contexto({ proyectos: [PRIVADO, PUBLICO, REPO], angosta: false });
  for (const orden of ['ls -l', 'll']) {
    const salida = texto(ejecutar(orden, ctx));
    assert.equal(salida, ['total 8', 'drwx------ 2 benjamin benjamin 4096 2024 secreto', 'drwxr-xr-x 2 benjamin benjamin 4096 2023 abierto'].join('\n'));
  }
  // En un teléfono de 320 px caben 38 letras: el permiso, el año y el nombre van en una sola línea.
  const angosta = texto(ejecutar('ls -l', { ...ctx, angosta: true })).split('\n');
  assert.deepEqual(angosta, ['total 8', 'drwx------ 2024 secreto', 'drwxr-xr-x 2023 abierto']);
  assert.equal(texto(ejecutar('ls -l github', ctx)), 'total 4\ndrwxr-xr-x 2 benjamin benjamin 4096 2025 gh-x');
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

test('open lleva a GitHub y a LinkedIn, y Tab los completa', () => {
  const { ctx, pedido } = contexto();
  assert.deepEqual([...ejecutar('open GitHub', ctx), ...ejecutar('abrir linkedin', ctx)], []);
  assert.deepEqual(pedido, [['abrirEnlace', enlaces.github], ['abrirEnlace', enlaces.linkedin]]);
  assert.deepEqual(opcionesCompletar('open lin', proyectos), ['linkedin']);
  assert.match(ejecutar('cat github', ctx)[0].error, /No existe/);
});

test('las direcciones de una respuesta se pueden abrir, y lo demás queda como texto', () => {
  const [correo, github] = ejecutar('contacto', contexto().ctx);
  assert.deepEqual(conEnlaces(correo), [['correo    '], [perfil.correo, `mailto:${perfil.correo}`]]);
  assert.deepEqual(conEnlaces(github).at(-1), [enlaces.github, enlaces.github]);
  assert.deepEqual(conEnlaces('de https://a.cl/b a x@y.cl fin').map(([, destino]) => destino), [undefined, 'https://a.cl/b', undefined, 'mailto:x@y.cl', undefined]);
  for (const t of ['benjamin@santiago', 'javascript:alert(1)', 'http://sin-s.cl', 'uv 0.9']) assert.deepEqual(conEnlaces(t), [[t]]);
});

test('cat muestra la ficha sin abrir nada, con el candado si el código no es público', () => {
  const { ctx, pedido } = contexto();
  const salida = ejecutar('cat supermcp/', ctx);
  assert.equal(pedido.length, 0);
  assert.equal(texto(salida.slice(0, 1)), '# supermcp');
  assert.ok(texto(salida).includes('🔒 Repositorio privado'));
  assert.ok(texto(ejecutar('cat portafolio', ctx)).includes('Código: https://github.com/bfigueroa99/Portafolio'));
});

test('cat dice también las cifras de la ficha', () => {
  const { ctx } = contexto();
  const { cifras } = proyectos.find((p) => p.slug === 'supermcp');
  const salida = ejecutar('cat supermcp', ctx).map((l) => texto([l]));
  assert.ok(cifras.length > 1);
  assert.deepEqual(salida.slice(salida.findIndex((l) => l.startsWith(`${cifras[0][0]} `)), -3), cifras.map(([n, que]) => `${n} ${que}`));
});

test('cat no deja dos líneas en blanco seguidas cuando falta «Hecho con»', () => {
  const { ctx } = contexto({ proyectos: [PRIVADO] });
  const salida = ejecutar('cat secreto', ctx);
  assert.ok(!salida.some((l, i) => l === '' && salida[i - 1] === ''), JSON.stringify(salida));
  assert.equal(texto(salida.slice(-2)), '\n🔒 Repositorio privado');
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
  const { ctx } = contexto({ proyectos: [PRIVADO, PUBLICO, REPO] });
  assert.ok(texto(ejecutar('neofetch', ctx)).includes('Proyectos: 2 destacados, 1 en github.com'));
  const { ctx: sinRepos } = contexto({ proyectos: [PRIVADO] });
  assert.ok(texto(ejecutar('fastfetch', sinRepos)).includes('Proyectos: 1 destacados\n'));
});

test('fastfetch en pantalla ancha dibuja la cordillera al lado y la fila de colores', () => {
  const { ctx } = contexto({ angosta: false });
  const salida = ejecutar('fastfetch', ctx);
  assert.equal(salida.filter((l) => l.colores).length, 1);
  assert.ok(salida.every((l) => l.partes[0]?.[1] === 't-arte'));
  // La cordillera tiene dibujo, no solo la columna vacía.
  assert.equal(salida.filter((l) => l.partes[0][0].trim()).length, 9);
  const { ctx: angosta } = contexto({ angosta: true });
  assert.ok(ejecutar('fastfetch', angosta).every((l) => !l.partes.some(([, c]) => c === 't-arte')));
});

test('las demás órdenes responden como en Linux', () => {
  const { ctx } = contexto();
  assert.deepEqual(ejecutar('pwd', ctx), ['/home/benjamin']);
  assert.deepEqual(ejecutar('echo hola  mundo', ctx), ['hola mundo']);
  assert.deepEqual(ejecutar('uname', ctx), ['Linux']);
  assert.match(ejecutar('uname -a', ctx)[0], /^Linux santiago .* GNU\/Linux$/);
  assert.equal(ejecutar('sudo rm -rf /', ctx)[1].error, 'benjamin no está en el archivo sudoers. Se informará de este incidente.');
  assert.deepEqual(ejecutar('rm x', ctx), [{ error: 'rm: mejor no. Esta compu no tiene papelera.' }]);
  assert.deepEqual(ejecutar('man sudo', ctx), [{ error: 'No hay ninguna entrada de manual para sudo. Prueba help.' }]);
  assert.equal(ejecutar('whoami', ctx)[0], 'benjamin');
  assert.ok(texto(ejecutar('contacto', ctx)).includes('correo    '));
  assert.equal(ejecutar('stack', ctx).length > 0, true);
});

test('Tab completa órdenes, fases y nombres según lo que va antes', () => {
  assert.deepEqual(opcionesCompletar('fastf', proyectos), ['fastfetch']);
  assert.deepEqual(opcionesCompletar('escena no', proyectos), ['noche']);
  assert.deepEqual(opcionesCompletar('open co', proyectos), ['correo', 'contacto']);
  assert.deepEqual(opcionesCompletar('cat co', proyectos), []);
  assert.deepEqual(opcionesCompletar('cat sk', proyectos), ['skillsf99']);
});
