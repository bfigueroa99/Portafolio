import assert from 'node:assert/strict';
import test from 'node:test';
import { reposConFicha } from '../src/datos.js';
import { aProyecto, reposPublicos, resumirEvento } from '../src/github.js';

const evento = (type, repo, extra = {}) => ({ type, repo: { name: `bfigueroa99/${repo}` }, created_at: '2026-12-21T10:00:00Z', ...extra });

test('el aviso de GitHub cuenta el primer evento que sabe decir (GitHub los manda del más nuevo al más viejo)', () => {
  assert.deepEqual(resumirEvento([evento('PushEvent', 'Portafolio')]), {
    texto: 'Benjamin hizo push a Portafolio.',
    cuando: '2026-12-21T10:00:00Z',
  });
  // Un tipo que no sabe contar se salta, y sigue con el siguiente.
  assert.equal(resumirEvento([evento('ForkEvent', 'x'), evento('WatchEvent', 'y')]).texto, 'Benjamin marcó con estrella y.');
});

test('crear un repo y abrir una rama se cuentan distinto, igual que abrir y cerrar un PR', () => {
  assert.equal(resumirEvento([evento('CreateEvent', 'nuevo', { payload: { ref_type: 'repository' } })]).texto, 'Benjamin creó nuevo.');
  assert.equal(resumirEvento([evento('CreateEvent', 'nuevo', { payload: { ref_type: 'branch' } })]).texto, 'Benjamin abrió una rama en nuevo.');
  assert.equal(resumirEvento([evento('PullRequestEvent', 'p', { payload: { action: 'closed' } })]).texto, 'Benjamin cerró un pull request en p.');
  assert.equal(resumirEvento([evento('PullRequestEvent', 'p', { payload: { action: 'opened' } })]).texto, 'Benjamin abrió un pull request en p.');
});

test('un evento sin repo o sin fecha legible no rompe el aviso', () => {
  assert.equal(resumirEvento([]), null);
  assert.equal(resumirEvento([{ type: 'PushEvent' }, { type: 'PushEvent', repo: { name: 'sin-barra' }, created_at: 'x' }]), null);
  assert.equal(resumirEvento([null, evento('PushEvent', 'ok')]).texto, 'Benjamin hizo push a ok.');
});

test('un repo público se vuelve ficha de la carpeta github.com', () => {
  const p = aProyecto({
    name: 'GraphBranch',
    created_at: '2025-03-01T00:00:00Z',
    pushed_at: new Date().toISOString(),
    language: 'JavaScript',
    stargazers_count: 3,
    description: 'Grafo en vivo de las ramas.',
    html_url: 'https://github.com/bfigueroa99/GraphBranch',
    homepage: 'https://graph.example',
  });
  assert.deepEqual(p, {
    slug: 'gh-graphbranch',
    nombre: 'GraphBranch',
    categoria: 'github',
    etiqueta: 'GitHub',
    anio: '2025',
    repo: true,
    lenguaje: 'JavaScript',
    estrellas: 3,
    linea: 'Grafo en vivo de las ramas.',
    // Empujado recién: haceCuanto dice «ahora» por debajo de un minuto.
    descripcion: ['Grafo en vivo de las ramas.', 'Último cambio: ahora.'],
    hechoCon: ['JavaScript'],
    cifras: [],
    codigo: 'https://github.com/bfigueroa99/GraphBranch',
    sitio: 'https://graph.example',
  });
});

test('un repo sin descripción, lenguaje ni sitio lo dice en vez de quedar vacío', () => {
  const p = aProyecto({ name: 'x', html_url: 'https://github.com/x/x' });
  assert.equal(p.linea, 'Sin descripción todavía.');
  assert.equal(p.descripcion[0], 'Este repo todavía no tiene descripción en GitHub.');
  assert.deepEqual(p.hechoCon, []);
  assert.equal(p.sitio, '');
  assert.equal(p.anio, '');
});

test('la carpeta github.com no repite forks ni los repos que ya tienen ficha', () => {
  // Los que tienen ficha salen de datos.js, con otra capitalización: la comparación no la mira.
  const conFicha = [...reposConFicha].map((n) => ({ name: n.toUpperCase(), html_url: 'u' }));
  const repos = [...conFicha, { name: 'mike', fork: true, html_url: 'u' }, { name: 'sin-ficha', html_url: 'u' }];
  assert.ok(conFicha.length > 0);
  assert.deepEqual(reposPublicos(repos).map((p) => p.nombre), ['sin-ficha']);
  // Cada proyecto con código público cuenta, sin que haya que acordarse de anotarlo.
  for (const nombre of ['GraphBranch', 'Poliglota', 'r6-replay-lab', 'Portafolio']) assert.ok(reposConFicha.has(nombre.toLowerCase()), nombre);
});

test('una etiqueta no es una rama, y un pull request que solo se editó no se cuenta como abierto', () => {
  const dice = (type, payload) => resumirEvento([evento(type, 'p', { payload })])?.texto ?? null;
  assert.equal(dice('CreateEvent', { ref_type: 'tag' }), 'Benjamin puso una etiqueta en p.');
  assert.equal(dice('PullRequestEvent', { action: 'reopened' }), 'Benjamin reabrió un pull request en p.');
  assert.equal(dice('PullRequestEvent', { action: 'merged' }), 'Benjamin fusionó un pull request en p.');
  for (const [type, payload] of [['PullRequestEvent', { action: 'labeled' }], ['PullRequestEvent'], ['CreateEvent'], ['CreateEvent', { ref_type: 'constructor' }], ['constructor']]) {
    assert.equal(dice(type, payload), null, `${type} ${JSON.stringify(payload)}`);
  }
});

test('el sitio de un repo se enlaza solo si es una página web, con su protocolo', () => {
  const sitio = (homepage) => aProyecto({ name: 'x', html_url: 'h', homepage }).sitio;
  assert.equal(sitio('https://ejemplo.cl/a'), 'https://ejemplo.cl/a');
  assert.equal(sitio(' ejemplo.cl '), 'https://ejemplo.cl');
  assert.equal(sitio('localhost:3000'), 'https://localhost:3000');
  for (const nada of [null, undefined, '', '  ', 'javascript:alert(1)', 'mailto:a@b.cl', 'no es un sitio']) assert.equal(sitio(nada), '', String(nada));
});
