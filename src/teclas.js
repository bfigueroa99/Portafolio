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
