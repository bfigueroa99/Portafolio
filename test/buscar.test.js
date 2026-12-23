import assert from 'node:assert/strict';
import test from 'node:test';
import { buscarApps, buscarEnlaces, buscarProyectos, cuantosHay, textoBuscable } from '../src/buscar.js';

test('pliega mayúsculas y tildes para comparar', () => {
  assert.equal(textoBuscable('Configuración Ñuñoa'), 'configuracion nunoa');
  assert.ok(textoBuscable('Fotografía').includes(textoBuscable('fotografia')));
});

test('una tilde descompuesta (NFD) encuentra lo mismo que la compuesta', () => {
  const descompuesta = 'Mu\u0301sica';
  assert.equal(textoBuscable(descompuesta), textoBuscable('Música'));
});

test('la cuenta de resultados se dice en singular, en plural y cuando no hay', () => {
  assert.deepEqual([0, 1, 2].map(cuantosHay), ['Sin resultados', '1 resultado', '2 resultados']);
});

const proyecto = (nombre, linea, ...hechoCon) => ({ nombre, linea, etiqueta: 'IA · Agentes', hechoCon });
const nombres = (lista) => lista.map((x) => x.nombre || x.titulo);

test('un proyecto se encuentra por con qué está hecho', () => {
  const lista = [proyecto('Uno', 'Un juego.', 'React'), proyecto('Dos', 'Un servidor.', 'Python')];
  assert.deepEqual(nombres(buscarProyectos(lista, 'python')), ['Dos']);
  assert.deepEqual(nombres(buscarProyectos(lista, 'agentes')), ['Uno', 'Dos']);
});

test('las palabras van en cualquier orden y tienen que estar todas', () => {
  const lista = [proyecto('Uno', 'Analítica de video.', 'Python'), proyecto('Dos', 'Un servidor.', 'Python')];
  assert.deepEqual(nombres(buscarProyectos(lista, '  python   ANALITICA ')), ['Uno']);
  assert.deepEqual(buscarProyectos(lista, 'python cobol'), []);
});

test('va primero el proyecto que lo lleva en el nombre', () => {
  const lista = [proyecto('Uno', 'Va con React.'), proyecto('Dos', 'Otro.'), proyecto('React a mano', 'Notas.')];
  assert.deepEqual(nombres(buscarProyectos(lista, 'react')), ['React a mano', 'Uno']);
});

test('sin nada escrito, o solo espacios, salen todos en su orden', () => {
  const lista = [proyecto('Zeta', ''), proyecto('Alfa', '')];
  assert.deepEqual(nombres(buscarProyectos(lista, '')), ['Zeta', 'Alfa']);
  assert.deepEqual(nombres(buscarProyectos(lista, '   ')), ['Zeta', 'Alfa']);
});

test('las apps se encuentran por sus claves, y los enlaces por su título', () => {
  const apps = [{ nombre: 'Acerca de mí', claves: 'cv experiencia' }, { nombre: 'Notas' }];
  assert.deepEqual(nombres(buscarApps(apps, 'experiencia mi')), ['Acerca de mí']);
  assert.deepEqual(nombres(buscarApps(apps, 'undefined')), []);
  assert.deepEqual(nombres(buscarEnlaces([{ titulo: 'GitHub' }, { titulo: 'LinkedIn' }], 'link')), ['LinkedIn']);
});
