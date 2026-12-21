// La presentación conserva sus tildes; solo se pliegan para comparar.
export const textoBuscable = (texto) => texto.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '');
