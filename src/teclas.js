// Reglas de teclado que comparten las ventanas, sin React, para probarlas con node --test.

// Durante una composición (IME o teclas muertas), Enter y Escape pertenecen al editor del teclado.
// Safari cierra la composición antes del keydown: ese evento llega con keyCode 229.
export const enComposicion = (e) => Boolean(e?.isComposing || e?.nativeEvent?.isComposing || e?.keyCode === 229);

// Esc cierra la ventana de adelante, salvo un correo a medio escribir: se perdería lo escrito.
export const borradorConTexto = (asunto, mensaje) => `${asunto}${mensaje}`.trim() !== '';

// Qué hace Esc, en orden: cierra lo desplegado; si no, retiene la ventana de adelante cuando
// tiene un borrador (Correo nuevo con texto); si no, la cierra. Sin nada abierto, no hace nada.
export function queHaceEsc({ menu, activa, borrador }) {
  if (menu) return 'menu';
  if (!activa) return 'nada';
  return borrador ? 'retener' : 'cerrar';
}

// Enter sostenido sobre un botón o un enlace lo activa una y otra vez. Aquí el foco pasa a otro botón al cerrar
// algo, así que la misma pulsación seguiría cerrando o abriendo cosas: solo vale la primera.
export const enterRepetido = (e) => Boolean(e?.repeat && e.key === 'Enter' && e.target?.closest?.('button, a'));

// La tecla Super (Windows o Comando) abre Actividades si se aprieta y se suelta sola. Con otra tecla, con un clic
// (Comando+clic abre un enlace en otra pestaña) o si se pierde el foco entremedio (Comando+Tab cambia de programa), es
// parte de otra cosa. Devuelve lo que hay que escuchar en `window`.
export function superSola(alSoltar) {
  const esSuper = (e) => e.key === 'Meta' || e.key === 'OS';
  let sola = false;
  const otraCosa = () => {
    sola = false;
  };
  return {
    keydown: (e) => {
      sola = esSuper(e) && !e.ctrlKey && !e.altKey && !e.shiftKey;
    },
    keyup: (e) => {
      if (esSuper(e) && sola) alSoltar();
      sola = false;
    },
    pointerdown: otraCosa,
    wheel: otraCosa,
    blur: otraCosa,
  };
}

// A cuál de `n` controles va Tab (o Mayús+Tab) dentro de algo que lo encierra: del último se pasa al primero y al revés.
// `i` es -1 si el foco está en la caja misma. Sin controles, -1: se queda ahí.
export function enVuelta(i, n, atras) {
  if (!n) return -1;
  return atras ? (i <= 0 ? n : i) - 1 : (i + 1) % n;
}
