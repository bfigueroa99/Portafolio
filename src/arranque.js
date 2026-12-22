// Si se ve el arranque de consola al entrar. Lo ve la primera visita; quien ya vino entra directo
// en cada sesión nueva (#15). `reboot` en la Terminal lo vuelve a mostrar sin pasar por aquí.
export const CLAVE_VISITA = 'arranque-visto';

export function verArranque({ sinMovimiento = false, sesion, local }) {
  if (sinMovimiento) return false;
  try {
    return sesion.getItem('encendida') !== '1' && local.getItem(CLAVE_VISITA) !== '1';
  } catch {
    return false;
  }
}
