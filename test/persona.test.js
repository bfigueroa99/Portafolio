import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { enlaces, experiencia, perfil, proyectos } from '../src/datos.js';
import { loQuePide } from '../src/direccion.js';
import { MARCA_PERSONA, persona, personaEnHtml } from '../src/persona.js';

// Lo que leen los buscadores sobre Benjamin.
const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');

test('la persona sale de datos.js, con su trabajo de hoy y sin datos vacíos', () => {
  const { mainEntity: p, ...pagina } = persona();
  assert.equal(pagina['@type'], 'ProfilePage');
  assert.equal(p.name, perfil.corto);
  assert.equal(p.jobTitle, perfil.cargo);
  assert.equal(p.worksFor.name, experiencia[0].lugar);
  assert.equal(p.alumniOf.name, 'Universidad de los Andes');
  assert.deepEqual(p.sameAs, [enlaces.github, enlaces.linkedin]);
  for (const v of [p.url, p.image, ...p.sameAs]) assert.match(v, /^https:\/\//);
  assert.ok(!/undefined|null|""/.test(JSON.stringify(persona())));
});

test('cada proyecto va con la dirección que abre su ficha, y con su código solo si es público', () => {
  const obras = persona().hasPart;
  assert.deepEqual(obras.map((o) => o.name), proyectos.map((p) => p.nombre));
  proyectos.forEach((p, i) => {
    const o = obras[i];
    assert.ok(o.url.startsWith(persona().url), o.url);
    assert.deepEqual(loQuePide(new URL(o.url).hash, proyectos), { proyecto: p.slug });
    assert.equal(o['@type'], p.codigo ? 'SoftwareSourceCode' : 'CreativeWork');
    assert.equal(o.codeRepository, p.codigo || undefined, p.slug);
  });
});

test('la dirección es la misma que declara index.html como canónica', () => {
  assert.equal(html.match(/rel="canonical" href="([^"]+)"/)[1], persona().url);
});

test('un texto no puede cerrar el bloque antes de tiempo, y se lee igual', () => {
  const datos = { name: '</script><b>' };
  const bloque = personaEnHtml(datos);
  assert.equal(bloque.match(/<\/script>/g).length, 1);
  assert.deepEqual(JSON.parse(bloque.slice(bloque.indexOf('>') + 1, bloque.lastIndexOf('<'))), datos);
});

test('index.html tiene la marca una vez, en el head', () => {
  assert.equal(html.split(MARCA_PERSONA).length, 2);
  assert.ok(html.indexOf(MARCA_PERSONA) < html.indexOf('</head>'));
});
