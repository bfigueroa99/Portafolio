// Cuándo las ventanas tapan la escena entera. Mientras la tapan, sus animaciones infinitas
// (estrellas, balizas y nubes, que en SVG corren en el hilo principal) se pausan: nadie las ve.

// En el teléfono, cualquier ventana abierta llena la pantalla, salvo la tarjeta de Bienvenida;
// en el escritorio, solo una maximizada.
export const escenaCubierta = (ventanas, movil) =>
  ventanas.some((v) => !v.min && (v.max || (movil && !v.tarjeta)));
