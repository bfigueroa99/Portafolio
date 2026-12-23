import { useEffect, useRef } from 'react';
import { cabenDos } from './lugar.js';

const ANCHO = 210;
const ALTO_FILA = 34;

// El menú de una ventana, como en GNOME: botón secundario en su cabecera, o Mayús+F10 en sus botones. Es la forma de
// moverla sin arrastrar (WCAG 2.5.7).
export default function MenuVentana({ v, x, y, pantalla, acciones, cerrar }) {
  const lista = useRef(null);
  const opciones = [
    ['Minimizar', () => acciones.minimizar(v.id)],
    [v.max ? 'Restaurar' : 'Maximizar', () => acciones.maximizar(v.id)],
    ...(cabenDos(pantalla)
      ? [
          ['Poner a la izquierda', () => acciones.colocar(v.id, 'izquierda')],
          ['Poner a la derecha', () => acciones.colocar(v.id, 'derecha')],
        ]
      : []),
    ['Poner al centro', () => acciones.colocar(v.id, 'centro')],
    ...(v.max ? [] : [['Mover con las flechas', () => acciones.conFlechas(v.id, 'mover')]]),
    // Bienvenida mide lo que su contenido.
    ...(v.max || !v.h ? [] : [['Cambiar el tamaño', () => acciones.conFlechas(v.id, 'tamano')]]),
    ['Cerrar', () => acciones.cerrar(v.id)],
  ];

  useEffect(() => {
    lista.current.querySelector('button').focus({ preventScroll: true });
  }, []);

  const tecla = (e) => {
    const botones = [...lista.current.querySelectorAll('button')];
    const i = botones.indexOf(document.activeElement);
    const destino = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: -1 }[e.key];
    if (destino !== undefined) {
      e.preventDefault();
      botones.at(destino % botones.length).focus();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      cerrar();
    }
  };

  return (
    <div
      ref={lista}
      className="popover menu-ventana"
      role="menu"
      tabIndex={-1}
      aria-label={`Ventana ${v.titulo}`}
      style={{
        width: ANCHO,
        left: Math.min(x, pantalla.ancho - ANCHO - 8),
        top: Math.min(y, pantalla.alto - opciones.length * ALTO_FILA - 20),
      }}
      onKeyDown={tecla}
      onContextMenu={(e) => e.preventDefault()}
    >
      {opciones.map(([nombre, hacer]) => (
        <button
          key={nombre}
          type="button"
          role="menuitem"
          tabIndex={-1}
          onClick={() => {
            hacer();
            cerrar();
          }}
        >
          {nombre}
        </button>
      ))}
    </div>
  );
}
