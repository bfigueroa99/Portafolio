// La presentación conserva sus tildes; solo se pliegan para comparar.
export const textoBuscable = (texto) => texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

// Lo que un lector de pantalla dice mientras se escribe una búsqueda: los resultados cambian lejos del campo.
export const cuantosHay = (n) => (n === 0 ? 'Sin resultados' : n === 1 ? '1 resultado' : `${n} resultados`);

const palabrasDe = (q) => textoBuscable(q).split(/\s+/).filter(Boolean);

// Está todo lo que se escribió, en cualquier orden: «agentes python» encuentra lo mismo que «python agentes».
const estanTodas = (palabras, texto) => {
  const donde = textoBuscable(texto);
  return palabras.every((palabra) => donde.includes(palabra));
};

// Lo que se busca de un proyecto: también con qué está hecho, que es por lo que suele preguntar quien contrata.
const textoDeProyecto = (p) => [p.nombre, p.linea, p.etiqueta, ...p.hechoCon].join(' ');

// Los que lo llevan en el nombre van primero; el resto conserva su orden. Sin búsqueda, la lista entera.
export function buscarProyectos(proyectos, q) {
  const palabras = palabrasDe(q);
  const hallados = proyectos.filter((p) => estanTodas(palabras, textoDeProyecto(p)));
  const enNombre = (p) => estanTodas(palabras, p.nombre);
  return [...hallados.filter(enNombre), ...hallados.filter((p) => !enNombre(p))];
}

export const buscarApps = (apps, q) => apps.filter((a) => estanTodas(palabrasDe(q), `${a.nombre} ${a.claves || ''}`));

export const buscarEnlaces = (enlaces, q) => enlaces.filter((e) => estanTodas(palabrasDe(q), e.titulo));
