import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';

// Lo que styles.css define y nadie usa se queda para siempre: al sacar un componente, sus reglas no fallan en ninguna
// parte. Y al revés, una variable mal escrita no da error: el navegador la ignora.
const SRC = new URL('../src/', import.meta.url);
const css = readFileSync(new URL('styles.css', SRC), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const codigo = readdirSync(SRC, { recursive: true })
  .filter((f) => /\.jsx?$/.test(f))
  .map((f) => readFileSync(new URL(f, SRC), 'utf8'))
  .concat(readFileSync(new URL('../index.html', import.meta.url), 'utf8'))
  .join('\n')
  .replace(/^\s*\/\/.*$/gm, '');
const unicos = (texto, patron) => [...new Set([...texto.matchAll(patron)].map((m) => m[1]))];
// Una clase armada por partes (`ventana--${tono}`) cuenta como usada si el código trae su comienzo.
const armadas = unicos(codigo, /([\w-]+-)\$\{/g);

test('cada clase de styles.css se usa en alguna parte', () => {
  const selectores = css.replace(/\{[^{}]*\}/g, '{}');
  const clases = unicos(selectores, /\.([a-zA-Z][\w-]*)/g);
  assert.ok(clases.length > 100, 'no se leyeron las clases');
  const usada = (c) => new RegExp(`(?<![\\w-])${c}(?![\\w-])`).test(codigo) || armadas.some((a) => c.startsWith(a));
  assert.deepEqual(clases.filter((c) => !usada(c)), []);
});

test('cada variable de color o medida se define y se usa', () => {
  const todo = css + codigo;
  const definidas = unicos(todo, /(--[\w-]+)'?:/g);
  const usadas = unicos(todo, /var\((--[\w-]+)/g);
  assert.ok(usadas.length > 20, 'no se leyeron las variables');
  assert.deepEqual(usadas.filter((v) => !definidas.includes(v)), [], 'usada sin definir');
  assert.deepEqual(definidas.filter((v) => !usadas.includes(v)), [], 'definida sin usar');
});
