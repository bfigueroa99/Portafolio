// La presentación conserva sus tildes; solo se pliegan para comparar.
export const textoBuscable = (texto) => texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');

// Lo que un lector de pantalla dice mientras se escribe una búsqueda: los resultados cambian lejos del campo.
export const cuantosHay = (n) => (n === 0 ? 'Sin resultados' : n === 1 ? '1 resultado' : `${n} resultados`);
