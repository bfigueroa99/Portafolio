import { useEffect, useLayoutEffect, useRef } from 'react';

// Alguien lo lee: el puntero encima o el foco del teclado en una ×. Se mira en el momento y no se guarda: un
// aviso que desaparece debajo del puntero no avisa que salió, y los demás quedarían pegados. El dedo no cuenta:
// después de un toque, el teléfono sigue diciendo que está encima.
const leyendo = (avisos) =>
  (window.matchMedia('(hover: hover)').matches && avisos.matches(':hover')) || Boolean(avisos.querySelector(':focus-visible'));

function Aviso({ a, cerrar, enfocarAdelante }) {
  const raiz = useRef(null);
  // Como en GNOME, no se va mientras alguien lee; se mira toda la pila, porque el que llega empuja al otro
  // hacia arriba y lo saca de debajo del puntero.
  useEffect(() => {
    const vence = () => {
      if (leyendo(raiz.current.parentElement)) t = setTimeout(vence, 1500);
      else cerrar(a.id);
    };
    let t = setTimeout(vence, a.dura || 7000);
    return () => clearTimeout(t);
  }, [a, cerrar]);
  // Se vaya como se vaya, si tenía el foco pasa a la × del otro o, si no queda, a lo que está adelante. Es la
  // limpieza de un efecto de disposición: corre justo antes de que el aviso salga de la página.
  const adelante = useRef(enfocarAdelante);
  adelante.current = enfocarAdelante;
  useLayoutEffect(() => {
    const aviso = raiz.current;
    return () => {
      if (!aviso.contains(document.activeElement)) return;
      const vecino = (aviso.nextElementSibling || aviso.previousElementSibling)?.querySelector('.aviso-cerrar');
      if (vecino) vecino.focus({ preventScroll: true });
      else adelante.current();
    };
  }, []);
  const Icono = a.icono;
  return (
    // Solo la × lo cierra: tocar el cuerpo para leerlo no lo hace desaparecer (#17).
    <div ref={raiz} className="aviso">
      <span className="aviso-icono">
        <Icono />
      </span>
      <div className="aviso-texto">
        <p className="aviso-cabeza">
          <strong>{a.titulo}</strong>
          <span>{a.cuando}</span>
        </p>
        <p>{a.texto}</p>
      </div>
      <button type="button" className="aviso-cerrar" onClick={() => cerrar(a.id)} aria-label={`Cerrar el aviso de ${a.titulo}`}>
        ×
      </button>
    </div>
  );
}

export default function Avisos({ avisos, cerrar, enfocarAdelante }) {
  return (
    <div className="avisos" aria-live="polite">
      {avisos.map((a) => (
        <Aviso key={a.id} a={a} cerrar={cerrar} enfocarAdelante={enfocarAdelante} />
      ))}
    </div>
  );
}
