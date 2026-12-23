import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { enlaces, perfil, proyectos } from '../src/datos.js';
import { MARCA_PROYECTOS, proyectosEnHtml } from '../src/sinjs.js';

// Lo que ve quien abre el sitio sin JavaScript.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sinJs = html.slice(html.indexOf('<noscript>'), html.indexOf('</noscript>'));

test('cada proyecto sale una vez, con su línea, y enlaza a su código solo si es público', () => {
  const lista = [
    { nombre: 'Abierto', linea: 'Uno.', codigo: 'https://github.com/x/abierto' },
    { nombre: 'Privado', linea: 'Dos.', codigo: '' },
  ];
  assert.deepEqual(proyectosEnHtml(lista).split('\n').map((l) => l.trim()), [
    '<li><a href="https://github.com/x/abierto">Abierto</a>. Uno.</li>',
    '<li><strong>Privado</strong>. Dos.</li>',
  ]);
  assert.equal(proyectosEnHtml().match(/<li>/g).length, proyectos.length);
});

test('los textos se escapan', () => {
  assert.equal(proyectosEnHtml([{ nombre: '<b>&', linea: '"a"', codigo: '' }]), '<li><strong>&lt;b&gt;&amp;</strong>. &quot;a&quot;</li>');
});

test('index.html tiene la marca una vez, dentro del noscript, y el contacto coincide con datos.js', () => {
  assert.equal(html.split(MARCA_PROYECTOS).length, 2);
  assert.ok(sinJs.includes(MARCA_PROYECTOS));
  for (const dato of [enlaces.correo, enlaces.github, enlaces.linkedin]) assert.ok(sinJs.includes(`href="${dato}"`), dato);
  assert.ok(sinJs.includes(perfil.nombre));
});
