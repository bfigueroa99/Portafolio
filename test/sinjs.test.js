import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { enlaces, experiencia, formacion, perfil, proyectos, stack } from '../src/datos.js';
import { MARCA_PROYECTOS, MARCA_RECORRIDO, proyectosEnHtml, recorridoEnHtml } from '../src/sinjs.js';

// Lo que ve quien abre el sitio sin JavaScript.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
const sinJs = html.slice(html.indexOf('<noscript>'), html.indexOf('</noscript>'));

const PRIVADO = { nombre: 'Privado', linea: 'Dos.', codigo: '', nota: 'Repositorio privado', descripcion: [], cifras: [], hechoCon: [] };

test('cada proyecto sale con lo que dice su ficha, y enlaza a su código solo si es público', () => {
  const lista = [
    { nombre: 'Abierto', linea: 'Uno.', codigo: 'https://github.com/x/abierto', descripcion: ['A.', 'B.'], cifras: [['7', 'cosas']], hechoCon: ['C', 'C++'] },
    PRIVADO,
  ];
  assert.deepEqual(proyectosEnHtml(lista).split('\n').map((l) => l.trim()), [
    '<h3><a href="https://github.com/x/abierto">Abierto</a></h3>',
    '<p><strong>Uno.</strong></p>',
    '<p>A.</p>',
    '<p>B.</p>',
    '<ul>',
    '<li>7 cosas</li>',
    '</ul>',
    '<p>Hecho con C, C++.</p>',
    '<h3>Privado</h3>',
    '<p><strong>Dos.</strong></p>',
    '<p>Repositorio privado.</p>',
  ]);
  assert.equal(proyectosEnHtml().match(/<h3>/g).length, proyectos.length);
});

test('los textos se escapan', () => {
  const raro = { ...PRIVADO, nombre: '<b>&', linea: '"a"', nota: '<i>', descripcion: ['<p>'], cifras: [['<1', '&']], hechoCon: ['<x>'] };
  const texto = proyectosEnHtml([raro]);
  for (const t of ['<h3>&lt;b&gt;&amp;</h3>', '&quot;a&quot;', '<p>&lt;i&gt;.</p>', '<p>&lt;p&gt;</p>', '&lt;1 &amp;', 'Hecho con &lt;x&gt;.']) assert.ok(texto.includes(t), t);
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
