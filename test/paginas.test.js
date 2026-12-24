import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { enlaces } from '../src/datos.js';

// Las páginas sueltas de `public/` van al sitio tal cual: Vite no las mira, así que un enlace roto ahí no hace fallar el
// build. Las de PantherIA Videos las revisa Google para dar el permiso de YouTube.
const raiz = new URL('../public/', import.meta.url);
const leer = (ruta) => readFileSync(new URL(ruta, raiz), 'utf8');
const paginas = readdirSync(raiz, { recursive: true })
  .filter((ruta) => ruta.endsWith('.html'))
  .map((ruta) => ({ ruta, html: leer(ruta) }));
const portada = { ruta: 'index.html', html: readFileSync(new URL('../index.html', import.meta.url), 'utf8') };
const unico = ({ ruta, html }, patron) => {
  const hallados = [...html.matchAll(patron)];
  assert.equal(hallados.length, 1, `${ruta}: ${patron} sale ${hallados.length} veces`);
  return hallados[0][1].trim();
};

test('los enlaces entre las páginas sueltas llegan a un archivo y a un lugar que existen', () => {
  let revisados = 0;
  for (const { ruta, html } of paginas) {
    for (const [, destino] of html.matchAll(/\b(?:href|src)="([^"]*)"/g)) {
      if (/^[a-z]+:/i.test(destino)) continue;
      const [camino, ancla] = destino.split('#');
      const url = new URL(camino || ruta.split('/').at(-1), new URL(ruta, raiz));
      const archivo = url.pathname.endsWith('/') ? new URL('index.html', url) : url;
      assert.ok(existsSync(archivo), `${ruta}: ${destino} no existe`);
      if (ancla) assert.ok(readFileSync(archivo, 'utf8').includes(`id="${ancla}"`), `${ruta}: ${destino} no tiene ese lugar`);
      revisados += 1;
    }
  }
  assert.ok(revisados > 5, `solo se revisaron ${revisados}`);
});

test('la página de inicio de PantherIA Videos lleva a su política de privacidad', () => {
  assert.match(leer('pantheria-videos/index.html'), /<main>[\s\S]*href="\.\/privacidad\.html"[\s\S]*<\/main>/);
});

test('cada página dice qué es, y ninguna lo dice igual que otra', () => {
  const todas = [portada, ...paginas];
  assert.ok(todas.length >= 3);
  for (const p of todas) unico(p, /<html lang="(es)"/g);
  for (const p of todas) unico(p, /<h1[^>]*>([^<]+)</g);
  for (const patron of [/<title>([^<]+)</g, /<meta\s+name="description"\s+content="([^"]+)"/g]) {
    const dichos = todas.map((p) => unico(p, patron));
    assert.equal(new Set(dichos).size, todas.length, dichos.join(' | '));
  }
});

test('la portada se comparte y se busca con la misma dirección', () => {
  const sitio = `${enlaces.sitio}/`;
  assert.equal(unico(portada, /<link rel="canonical" href="([^"]+)"/g), sitio);
  assert.equal(unico(portada, /<meta property="og:url" content="([^"]+)"/g), sitio);
  const imagen = unico(portada, /<meta property="og:image" content="([^"]+)"/g);
  assert.ok(imagen.startsWith(sitio) && existsSync(new URL(imagen.slice(sitio.length), raiz)), imagen);
});
