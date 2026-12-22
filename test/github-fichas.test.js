import assert from 'node:assert/strict';
import test from 'node:test';
import { aProyecto, reposPublicos, resumirEvento } from '../src/github.js';

const evento = (type, repo, extra = {}) => ({ type, repo: { name: `bfigueroa99/${repo}` }, created_at: '2026-12-21T10:00:00Z', ...extra });

test('el aviso de GitHub cuenta la actividad más reciente que sabe decir', () => {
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
  assert.equal(p.slug, 'gh-graphbranch');
  assert.equal(p.categoria, 'github');
  assert.equal(p.anio, '2025');
  assert.equal(p.linea, 'Grafo en vivo de las ramas.');
  assert.deepEqual(p.hechoCon, ['JavaScript']);
  assert.equal(p.codigo, 'https://github.com/bfigueroa99/GraphBranch');
  assert.equal(p.sitio, 'https://graph.example');
  assert.match(p.descripcion[1], /^Último cambio: .+\.$/);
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
  const repos = [
    { name: 'Portafolio', html_url: 'u' },
    { name: 'bfigueroa99', html_url: 'u' },
    { name: 'mike', fork: true, html_url: 'u' },
    { name: 'Poliglota', html_url: 'u' },
  ];
  assert.deepEqual(reposPublicos(repos).map((p) => p.nombre), ['Poliglota']);
});
