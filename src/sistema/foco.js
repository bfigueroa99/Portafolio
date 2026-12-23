import { useEffect, useRef } from 'react';
import { enVuelta } from '../teclas.js';

// Lo que se despliega de la barra recibe el foco al abrirse y lo retiene mientras está abierto: el lector de pantalla
// dice qué es y Tab da la vuelta por sus controles. Lo de atrás no se puede usar hasta cerrarlo (lo cubre `.velo`), así
// que Tab tampoco va para allá. Esc lo cierra (App.jsx).
export function useFocoDentro() {
  const ref = useRef(null);
  useEffect(() => {
    const caja = ref.current;
    caja.focus({ preventScroll: true });
    const tecla = (e) => {
      if (e.key !== 'Tab') return;
      e.preventDefault();
      const controles = [...caja.querySelectorAll('button:enabled, a[href]')];
      const i = enVuelta(controles.indexOf(document.activeElement), controles.length, e.shiftKey);
      (controles[i] || caja).focus();
    };
    // En `window`: un clic en una parte sin controles deja el foco en la página, y Tab tiene que volver a entrar.
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, []);
  return ref;
}
