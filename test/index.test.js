import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8').replace(/<!--[\s\S]*?-->/g, '');
const etiquetas = (nombre) => html.match(new RegExp(`<${nombre}\\b[^>]*>`, 'g')) || [];

// Una hoja de otro servidor que se espera deja la página en blanco lo que ese servidor tarde: el navegador no
// dibuja ni corre los módulos hasta tenerla.
test('nada de otro servidor frena el primer dibujo', () => {
  const hojas = etiquetas('link').filter((l) => /rel="stylesheet"/.test(l) && /href="https?:/.test(l));
  assert.ok(hojas.length, 'la hoja de fuentes está');
  for (const l of hojas) {
    assert.match(l, /media="print"/, l);
    assert.match(l, /onload="this\.media = 'all'"/, l);
  }
  for (const s of etiquetas('script').filter((x) => /src="https?:/.test(x))) assert.match(s, /\b(async|defer|type="module")/, s);
});
