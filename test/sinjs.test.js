import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { enlaces, experiencia, formacion, perfil, proyectos, stack } from '../src/datos.js';
import { MARCA_PROYECTOS, MARCA_RECORRIDO, proyectosEnHtml, recorridoEnHtml } from '../src/sinjs.js';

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

test('index.html tiene cada marca una vez, dentro del noscript, y el contacto coincide con datos.js', () => {
  for (const marca of [MARCA_PROYECTOS, MARCA_RECORRIDO]) {
    assert.equal(html.split(marca).length, 2, marca);
    assert.ok(sinJs.includes(marca), marca);
  }
  for (const dato of [enlaces.correo, enlaces.github, enlaces.linkedin]) assert.ok(sinJs.includes(`href="${dato}"`), dato);
  assert.ok(sinJs.includes(perfil.nombre));
});

test('el recorrido dice la experiencia, la formación y las tecnologías, con los textos escapados', () => {
  const texto = recorridoEnHtml({
    trabajos: [{ cargo: 'A&B', lugar: 'Uno', periodo: '2025', detalle: 'Hice <esto>.' }],
    estudios: [{ titulo: 'Curso', lugar: 'Dos', periodo: '2024' }],
    saberes: [{ grupo: 'Lenguajes', items: ['C', 'C++'] }],
  });
  assert.deepEqual(texto.match(/<li>.*<\/li>/g), [
    '<li><strong>A&amp;B</strong>, Uno (2025). Hice &lt;esto&gt;.</li>',
    '<li><strong>Curso</strong>, Dos (2024).</li>',
    '<li><strong>Lenguajes</strong>: C, C++.</li>',
  ]);
  assert.equal(recorridoEnHtml().match(/<li>/g).length, experiencia.length + formacion.length + stack.length);
});

test('la consola que se ve antes del JavaScript es la misma que pinta el arranque', () => {
  const arranque = readFileSync(new URL('../src/sistema/Arranque.jsx', import.meta.url), 'utf8');
  const [, linea] = html.match(/<div id="root">[\s\S]*?class="arranque-cabeza">([^<]+)</);
  assert.ok(arranque.includes(`<span className="arranque-cabeza">${linea}</span>`), linea);
});
