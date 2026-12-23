import { useEffect, useRef } from 'react';
import { conFlecha } from './lugar.js';

// Mover una ventana o cambiar su tamaño con el teclado, como en GNOME: se elige en su menú, las flechas la llevan de a
// 10 px (de a 50 con Mayús), Enter la deja ahí y Esc la devuelve. Es el camino sin arrastrar (WCAG 2.1.1 y 2.5.7).
export default function ConFlechas({ v, que, pantalla, poner, cerrar }) {
  const listo = useRef(null);
  const antes = useRef(v);

  useEffect(() => {
    listo.current.focus({ preventScroll: true });
  }, []);

  // El foco vuelve a la cabecera de la ventana, de donde salió el menú; al irse el foco, esto se cierra (`onBlur`).
  const terminar = () => listo.current.closest('.ventana').querySelector('.ventana-controles button').focus({ preventScroll: true });

  const tecla = (e) => {
    if (e.key === 'Escape') {
      // Que el Esc del escritorio no cierre además la ventana.
      e.stopPropagation();
      poner(v.id, antes.current);
      terminar();
    } else if (e.key.startsWith('Arrow')) {
      e.preventDefault();
      poner(v.id, conFlecha(v, que, e.key, e.shiftKey ? 50 : 10, pantalla()));
    }
  };

  return (
    <div className="con-flechas" role="group" aria-label={que === 'mover' ? `Mover ${v.titulo}` : `Cambiar el tamaño de ${v.titulo}`}>
      <p id="con-flechas-ayuda">
        Usa las flechas. <kbd>Enter</kbd> la deja así y <kbd>Esc</kbd> la devuelve.
      </p>
      <p className="con-flechas-medida" role="status">
        {que === 'mover' ? `A ${v.x} del borde izquierdo y ${v.y} de arriba` : `${v.w} de ancho por ${v.h} de alto`}
      </p>
      <button ref={listo} type="button" className="boton boton--primario boton--chico" aria-describedby="con-flechas-ayuda" onKeyDown={tecla} onClick={terminar} onBlur={cerrar}>
        Listo
      </button>
    </div>
  );
}
