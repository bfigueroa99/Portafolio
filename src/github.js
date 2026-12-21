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
