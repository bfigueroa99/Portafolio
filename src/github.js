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

// El aviso de la última actividad en GitHub: el primer evento que sabe contar, o null.
export function resumirEvento(eventos) {
  for (const ev of eventos) {
    if (typeof ev?.repo?.name !== 'string' || typeof ev.created_at !== 'string') continue;
    const repo = ev.repo.name.split('/')[1];
    if (!repo) continue;
    const texto = {
      PushEvent: `Benjamin hizo push a ${repo}.`,
      CreateEvent: ev.payload?.ref_type === 'repository' ? `Benjamin creó ${repo}.` : `Benjamin abrió una rama en ${repo}.`,
      PullRequestEvent: `Benjamin ${ev.payload?.action === 'closed' ? 'cerró' : 'abrió'} un pull request en ${repo}.`,
      WatchEvent: `Benjamin marcó con estrella ${repo}.`,
      ReleaseEvent: `Benjamin publicó una versión de ${repo}.`,
      IssuesEvent: `Benjamin movió un issue en ${repo}.`,
    }[ev.type];
    if (texto) return { texto, cuando: ev.created_at };
  }
  return null;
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
    sitio: repo.homepage || '',
  };
}

// Los repos públicos de la carpeta github.com: sin forks ni los que ya tienen ficha propia.
export const reposPublicos = (repos) =>
  repos.filter((r) => !r.fork && !reposConFicha.has(r.name.toLowerCase())).map(aProyecto);
