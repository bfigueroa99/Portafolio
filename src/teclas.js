// Reglas de teclado que comparten las ventanas, sin React, para probarlas con node --test.

// Durante una composición (IME o teclas muertas), Enter y Escape pertenecen al editor del teclado.
// Safari cierra la composición antes del keydown: ese evento llega con keyCode 229.
export const enComposicion = (e) => Boolean(e?.isComposing || e?.nativeEvent?.isComposing || e?.keyCode === 229);

// Esc cierra la ventana de adelante, salvo un correo a medio escribir: se perdería lo escrito.
export const borradorConTexto = (asunto, mensaje) => `${asunto}${mensaje}`.trim() !== '';
