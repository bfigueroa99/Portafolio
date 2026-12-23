import { reposConFicha } from './datos.js';
import { haceCuanto } from './hora.js';

export const CLAVE_GITHUB = 'gh-v1';
const VIGENCIA_MS = 10 * 60 * 1000;

const esRepo = (repo) => typeof repo?.name === 'string' && repo.name.trim() !== '';
const esEvento = (evento) =>
  evento === null || (typeof evento?.texto === 'string' && typeof evento?.cuando === 'string');

export function leerCacheGithub(texto, ahora = Date.now()) {
  let guardado;
  try {
    guardado = JSON.parse(texto || 'null');
  } catch {
    return null;
  }
  const edad = ahora - guardado?.cuando;
  const datos = guardado?.datos;
  if (
    !Number.isFinite(guardado?.cuando) ||
    edad < 0 ||
    edad >= VIGENCIA_MS ||
    !Array.isArray(datos?.repos) ||
    !datos.repos.every(esRepo) ||
    !esEvento(datos.evento)
  ) {
    return null;
  }
  return datos;
}

export function datosGithub(reposRecibidos, eventosRecibidos) {
  const reposValidos = reposRecibidos.status === 'fulfilled' && Array.isArray(reposRecibidos.value);
  const eventosValidos = eventosRecibidos.status === 'fulfilled' && Array.isArray(eventosRecibidos.value);
  const repos = reposValidos ? reposRecibidos.value.filter(esRepo) : [];
  const eventos = eventosValidos ? eventosRecibidos.value : [];
  return { repos, eventos, guardar: reposValidos && eventosValidos };
}

// Con `__proto__: null`: un tipo que se llame como algo que todo objeto trae (`constructor`) no se encuentra.
const CREO = { __proto__: null, repository: 'creó', branch: 'abrió una rama en', tag: 'puso una etiqueta en' };
const PULL = { __proto__: null, opened: 'abrió', reopened: 'reabrió', closed: 'cerró', merged: 'fusionó' };
const HIZO = {
  __proto__: null,
  PushEvent: () => 'hizo push a',
  CreateEvent: (p) => CREO[p?.ref_type],
  PullRequestEvent: (p) => PULL[p?.action] && `${PULL[p.action]} un pull request en`,
  WatchEvent: () => 'marcó con estrella',
  ReleaseEvent: () => 'publicó una versión de',
  IssuesEvent: () => 'movió un issue en',
};

// El aviso de la última actividad en GitHub: el primer evento que sabe contar, o null.
export function resumirEvento(eventos) {
  for (const ev of eventos) {
    if (typeof ev?.repo?.name !== 'string' || typeof ev.created_at !== 'string') continue;
    const repo = ev.repo.name.split('/')[1];
    if (!repo) continue;
    const hizo = HIZO[ev.type]?.(ev.payload);
    if (hizo) return { texto: `Benjamin ${hizo} ${repo}.`, cuando: ev.created_at };
  }
  return null;
}

// GitHub deja escribir cualquier cosa como sitio de un repo: `ejemplo.cl` sin protocolo llevaría a una página de aquí
// que no existe, y lo que no es web no se enlaza.
function sitioWeb(texto) {
  const crudo = (texto || '').trim();
  if (!crudo) return '';
  const url = /^[a-z][a-z\d+.-]*:(?!\d)/i.test(crudo) ? crudo : `https://${crudo}`;
  try {
    return /^https?:$/.test(new URL(url).protocol) ? url : '';
  } catch {
    return '';
  }
}

// Un repo público como ficha de la carpeta github.com.
export function aProyecto(repo) {
  return {
    slug: `gh-${repo.name.toLowerCase()}`,
    nombre: repo.name,
    categoria: 'github',
    etiqueta: 'GitHub',
    anio: (repo.created_at || '').slice(0, 4),
    repo: true,
    lenguaje: repo.language,
    estrellas: repo.stargazers_count,
    linea: repo.description || 'Sin descripción todavía.',
    descripcion: [
      repo.description || 'Este repo todavía no tiene descripción en GitHub.',
      `Último cambio: ${haceCuanto(repo.pushed_at)}.`,
    ],
    hechoCon: repo.language ? [repo.language] : [],
    cifras: [],
    codigo: repo.html_url,
    sitio: sitioWeb(repo.homepage),
  };
}

// Los repos públicos de la carpeta github.com: sin forks ni los que ya tienen ficha propia.
export const reposPublicos = (repos) =>
  repos.filter((r) => !r.fork && !reposConFicha.has(r.name.toLowerCase())).map(aProyecto);
