import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { buscarProyectos } from '../src/buscar.js';
import { categorias, enlaces, experiencia, formacion, hechosCon, notas, proyectos, reposConFicha, siguienteProyecto, stack } from '../src/datos.js';

// Lo que las ventanas dan por hecho de src/datos.js: un error aquí se ve como una carpeta vacía o un enlace roto.
const vistas = readFileSync(new URL('../src/Vistas.jsx', import.meta.url), 'utf8');

test('cada proyecto tiene lo que su ficha muestra, y un nombre corto que sirve en la Terminal', () => {
  const slugs = proyectos.map((p) => p.slug);
  assert.equal(new Set(slugs).size, slugs.length, 'hay un slug repetido');
  for (const p of proyectos) {
    assert.match(p.slug, /^[a-z0-9-]+$/);
    assert.doesNotMatch(p.slug, /^gh-/, 'gh- es de los repos públicos');
    for (const campo of ['nombre', 'etiqueta', 'linea', 'vista']) assert.ok(p[campo]?.trim(), `${p.slug}: ${campo}`);
    assert.match(p.anio, /^20\d\d$/, p.slug);
    assert.ok(p.descripcion.length && p.descripcion.every((d) => d.trim()), `${p.slug}: descripcion`);
    assert.ok(p.hechoCon.length, `${p.slug}: hechoCon`);
    assert.ok(p.cifras.every((c) => c.length === 2), `${p.slug}: cifras`);
    assert.ok(categorias.some((c) => c.id === p.categoria && !['destacados', 'github'].includes(c.id)), `${p.slug}: categoría ${p.categoria}`);
    assert.match(vistas, new RegExp(`^  ${p.vista}: `, 'm'), `${p.slug}: no hay miniatura ${p.vista}`);
  }
});

test('sin código público va una nota que lo dice; con código, el enlace es https', () => {
  for (const p of proyectos) {
    if (p.codigo) assert.match(p.codigo, /^https:\/\/github\.com\//, p.slug);
    else assert.ok(p.nota, `${p.slug}: sin código y sin nota`);
    if (p.sitio) assert.match(p.sitio, /^https:\/\//, p.slug);
  }
});

test('ninguna categoría de Archivos queda vacía, y el repo de una ficha no se repite en GitHub', () => {
  for (const c of categorias) {
    if (!['destacados', 'github'].includes(c.id)) assert.ok(proyectos.some((p) => p.categoria === c.id), c.id);
  }
  for (const p of proyectos.filter((x) => x.codigo.includes(`/${enlaces.github.split('/').at(-1)}/`))) {
    assert.ok(reposConFicha.has(p.codigo.split('/').at(-1).toLowerCase()), p.slug);
  }
});

test('experiencia, formación, stack y notas no traen campos vacíos', () => {
  for (const e of experiencia) for (const c of ['periodo', 'cargo', 'lugar', 'detalle']) assert.ok(e[c]?.trim(), `${e.lugar}: ${c}`);
  for (const f of formacion) for (const c of ['periodo', 'titulo', 'lugar']) assert.ok(f[c]?.trim(), `${f.titulo}: ${c}`);
  for (const g of stack) assert.equal(new Set(g.items).size, g.items.length, g.grupo);
  assert.equal(new Set(notas.map((n) => n.id)).size, notas.length);
  for (const n of notas) assert.ok(n.puntos.every(([t, d]) => t?.trim() && d?.trim()), n.id);
});

test('cada experiencia que dice tener ficha la tiene', () => {
  const conFicha = experiencia.filter((e) => e.proyecto);
  assert.ok(conFicha.length > 0);
  for (const e of conFicha) assert.equal(proyectos.find((p) => p.slug === e.proyecto)?.nombre, e.lugar);
});

test('de ficha en ficha se pasa por todos los destacados y se vuelve al primero, sin entrar a los repos', () => {
  const todos = [...proyectos, { slug: 'gh-uno', repo: true }, { slug: 'gh-dos', repo: true }];
  const vistos = [proyectos[0].slug];
  while (vistos.length <= proyectos.length) vistos.push(siguienteProyecto(vistos.at(-1), todos).slug);
  assert.deepEqual(vistos, [...proyectos.map((p) => p.slug), proyectos[0].slug]);
  assert.equal(siguienteProyecto('gh-dos', todos).slug, 'gh-uno');
  assert.equal(siguienteProyecto('gh-uno', [...proyectos, { slug: 'gh-uno', repo: true }]), null);
  assert.equal(siguienteProyecto('no-esta', todos), null);
});

test('una tecnología lleva a sus proyectos por la palabra entera, y la búsqueda de Archivos los encuentra', () => {
  const slugs = (t) => hechosCon(t).map((p) => p.slug);
  assert.deepEqual(slugs('React'), ['media-master', 'poliglota', 'r6-replay-lab', 'portafolio']);
  assert.deepEqual(slugs('MCP'), ['supermcp'], 'también con versiones detrás');
  assert.deepEqual(slugs('C'), [], 'C no es CSS ni Claude Code');
  for (const t of stack.flatMap((g) => g.items)) {
    const hallados = buscarProyectos(proyectos, t);
    for (const p of hechosCon(t)) assert.ok(hallados.includes(p), `${t}: ${p.slug}`);
  }
});
