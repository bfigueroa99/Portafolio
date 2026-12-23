import { perfil } from './datos.js';

// Lo que abre el programa de correo con el mensaje listo. Un salto de línea va como CRLF: con el salto solo, hay
// programas que juntan los párrafos (RFC 6068, §5).
export const enlaceCorreo = (asunto, mensaje) =>
  `mailto:${perfil.correo}?subject=${encodeURIComponent(asunto.trim() || `Hola, ${perfil.nombrePila}`)}&body=${encodeURIComponent(mensaje.replace(/\r?\n/g, '\r\n'))}`;
