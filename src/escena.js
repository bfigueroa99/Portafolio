// Cuándo las ventanas tapan la escena entera. Mientras la tapan, sus animaciones infinitas
// (estrellas, balizas y nubes, que en SVG corren en el hilo principal) se pausan: nadie las ve.

// En el teléfono, cualquier ventana abierta llena la pantalla, salvo la tarjeta de Bienvenida;
// en el escritorio, solo una maximizada. «Entera» es casi: quedan los bordes de la ventana y
// lo que se ve detrás del dock, que no se nota quieto. Actividades esconde las ventanas y deja
// ver la escena detrás de su desenfoque: con ella abierta, la escena sigue.
export const escenaCubierta = (ventanas, movil, menu = null) =>
  menu !== 'actividades' && ventanas.some((v) => !v.min && (v.max || (movil && !v.tarjeta)));

// Qué titileos se apagan porque su capa no se ve en la fase (opacidad 0 en la paleta): de día,
// las estrellas y la baliza de la antena. Igual que con la escena tapada, se pausan en vez de
// correr invisibles en el hilo principal.
export const titileosApagados = (paleta) => ({
  estrellas: paleta.estrellas === 0,
  luces: paleta.luces === 0,
});
