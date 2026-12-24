import { useEffect, useRef } from 'react';
import { alAlcance, alBorde, ALTO_BARRA, despegar, estirar } from './lugar.js';

const pantalla = () => ({ ancho: window.innerWidth, alto: window.innerHeight });

// Si la última interacción fue con el teclado, el foco entra al primer control de la ventana;
// con mouse o dedo se queda en la ventana misma, sin anillo de foco que nadie pidió.
let conTeclado = false;
if (typeof window !== 'undefined') {
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') conTeclado = true;
    },
    true,
  );
  window.addEventListener(
    'pointerdown',
    () => {
      conTeclado = false;
    },
    true,
  );
}

const Minimizar = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d="M4.5 10.5h7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);
const Maximizar = ({ max }) => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    {max ? (
      <>
          <rect x="4" y="6" width="6" height="6" rx="1" fill="none" stroke="currentColor" strokeWidth="1.4" />
          <path d="M6.5 4H12v5.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
      </>
    ) : (
      <rect x="4.5" y="4.5" width="7" height="7" rx="1" fill="none" stroke="currentColor" strokeWidth="1.5" />
    )}
  </svg>
);
const Cerrar = () => (
  <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
    <path d="m5 5 6 6M11 5l-6 6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

const LADOS = ['n', 's', 'e', 'o', 'ne', 'no', 'se', 'so'];

// Los bordes de donde se tira para cambiar el tamaño. Quedan por fuera de la ventana, como en GNOME: así no tapan su
// barra de desplazamiento ni sus botones. Bienvenida mide lo que su contenido y no lleva.
function Bordes({ v, ventana, estirada }) {
  const marco = useRef(null);
  const tiro = useRef(null);
  const poner = ({ x, y, w, h }) => {
    for (const el of [ventana.current, marco.current]) Object.assign(el.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px` });
  };
  const empezar = (e) => {
    if (e.button !== 0) return;
    tiro.current = { x: e.clientX, y: e.clientY, lado: e.target.dataset.lado, queda: v };
    e.target.setPointerCapture(e.pointerId);
  };
  // Como al arrastrar: se escribe el estilo directo y se guarda al soltar.
  const mover = (e) => {
    const t = tiro.current;
    if (!t) return;
    t.queda = estirar(v, t.lado, e.clientX - t.x, e.clientY - t.y, pantalla());
    poner(t.queda);
  };
  const soltar = () => {
    const t = tiro.current;
    tiro.current = null;
    if (t && t.queda !== v) estirada(v.id, t.queda);
  };
  const cancelar = () => {
    if (tiro.current) poner(v);
    tiro.current = null;
  };
  return (
    <div
      ref={marco}
      className="bordes"
      style={{ zIndex: v.z, left: v.x, top: v.y, width: v.w, height: v.h }}
      aria-hidden="true"
      onPointerDown={empezar}
      onPointerMove={mover}
      onPointerUp={soltar}
      onPointerCancel={cancelar}
    >
      {LADOS.map((lado) => (
        <div key={lado} data-lado={lado} />
      ))}
    </div>
  );
}

// Una ventana con barra de cabecera al estilo libadwaita: el título al centro y los botones
// a la derecha. Se arrastra por la cabecera; mientras se arrastra se mueve escribiendo el
// estilo directo y la posición se guarda al soltar, para no re-renderizar el escritorio entero.
export default function Ventana({ v, activa, movil, acciones, tono = 'claro', children }) {
  const ref = useRef(null);
  const arrastre = useRef(null);

  useEffect(() => {
    // En Actividades las ventanas están escondidas: el foco se queda ahí aunque cambie la de adelante.
    if (ref.current?.closest('[data-menu="actividades"]')) return;
    if (activa && !v.min && ref.current && !ref.current.contains(document.activeElement)) {
      const auto = ref.current.querySelector(conTeclado ? '[data-autofoco]' : '[data-autofoco="siempre"]');
      (auto || ref.current).focus({ preventScroll: true });
    }
  }, [activa, v.min]);

  const empezar = (e) => {
    if (movil || e.button !== 0 || e.target.closest('button')) return;
    // Una maximizada o en una mitad se despega recién al moverla: un clic en la cabecera no la cambia.
    const pegada = v.max || v.suya ? [e.clientX, e.clientY] : null;
    arrastre.current = { dx: e.clientX - v.x, dy: e.clientY - v.y, x: v.x, y: v.y, desde: e.timeStamp, pegada, lado: null };
    e.currentTarget.setPointerCapture(e.pointerId);
    ref.current.classList.add('arrastrando');
  };

  // Dónde quedaría si se suelta ahora: el recuadro `.mosaico` de App.jsx, justo debajo de esta ventana.
  const marcar = (lado) => {
    const a = arrastre.current;
    if (a.lado === lado) return;
    a.lado = lado;
    const recuadro = ref.current.parentElement.querySelector('.mosaico');
    recuadro.style.zIndex = v.z;
    recuadro.dataset.lado = lado || '';
  };

  const mover = (e) => {
    const a = arrastre.current;
    if (!a) return;
    if (a.pegada) {
      if (Math.hypot(e.clientX - a.pegada[0], e.clientY - a.pegada[1]) < 8) return;
      const { x, y } = despegar(v, e.clientX, e.clientY, pantalla());
      Object.assign(a, { x, y, dx: e.clientX - x, dy: e.clientY - y, pegada: null });
      acciones.despegar(v.id, e.clientX, e.clientY);
      return;
    }
    marcar(alBorde(e.clientX, e.clientY, pantalla()));
    Object.assign(a, alAlcance(v, e.clientX - a.dx, e.clientY - a.dy, pantalla()));
    // Con `translate` y no con left y top: se corre la ventana ya pintada, sin volver a medir ni pintar.
    ref.current.style.translate = `${a.x - v.x}px ${a.y - v.y}px`;
  };

  const soltar = () => {
    const a = arrastre.current;
    if (!a) return;
    const { lado } = a;
    marcar(null);
    arrastre.current = null;
    ref.current.classList.remove('arrastrando');
    ref.current.style.translate = '';
    if (a.pegada) return;
    if (lado === 'entera') acciones.maximizar(v.id);
    else if (lado) acciones.colocar(v.id, lado);
    else {
      ref.current.style.left = `${a.x}px`;
      ref.current.style.top = `${a.y}px`;
      acciones.mover(v.id, a.x, a.y);
    }
  };

  const cancelar = () => {
    if (arrastre.current) marcar(null);
    soltar();
  };

  // El navegador lo dispara igual con el botón secundario, con Mayús+F10 o la tecla de menú, y al mantener el dedo.
  const pedirMenu = (e) => {
    if (movil) return;
    e.preventDefault();
    cancelar();
    acciones.pedirMenu(v.id, e.clientX, e.clientY);
  };

  // En un Mac no hay tecla de menú y Mayús+F10 no hace nada por su cuenta: se atiende aquí, igual en todos.
  const teclaMenu = (e) => {
    if (movil || e.key !== 'F10' || !e.shiftKey) return;
    e.preventDefault();
    const { left, bottom } = e.target.getBoundingClientRect();
    acciones.pedirMenu(v.id, left, bottom);
  };

  // En un iPad, Safari no avisa que el dedo se quedó en un lugar: se mira al levantarlo. Donde sí avisa, el menú ya se
  // abrió y aquí no queda arrastre.
  const levantar = (e) => {
    const a = arrastre.current;
    const quieto = a && Math.hypot(a.x - v.x, a.y - v.y) < 6 && e.timeStamp - a.desde > 500;
    if (quieto && e.pointerType === 'touch') pedirMenu(e);
    else soltar();
  };

  const estilo = movil || v.max ? { zIndex: v.z } : { zIndex: v.z, left: v.x, top: v.y, width: v.w, height: v.h || undefined, maxHeight: v.h ? undefined : `calc(100% - ${ALTO_BARRA + 16}px)` };

  const clases = [
    'ventana',
    `ventana--${tono}`,
    activa ? 'activa' : '',
    v.min ? 'minimizada' : '',
    v.max ? 'maximizada' : '',
    v.tarjeta ? 'ventana--tarjeta' : '',
    v.h ? '' : 'ventana--auto',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
    <section
      ref={ref}
      className={clases}
      style={estilo}
      role="dialog"
      aria-label={v.titulo}
      data-ventana={v.id}
      aria-hidden={v.min || undefined}
      tabIndex={-1}
      onPointerDownCapture={() => acciones.enfocar(v.id)}
      // Con Tab se llega también a las ventanas de atrás: la que recibe el foco pasa adelante, o el foco no se ve (WCAG 2.4.11).
      onFocus={() => acciones.enfocar(v.id)}
    >
      <header
        className="ventana-barra"
        onPointerDown={empezar}
        onPointerMove={mover}
        onPointerUp={levantar}
        onPointerCancel={cancelar}
        onContextMenu={pedirMenu}
        onKeyDown={teclaMenu}
        onDoubleClick={(e) => !movil && !e.target.closest('button') && acciones.maximizar(v.id)}
      >
        <h2 className="ventana-titulo">{v.titulo}</h2>
        <div className="ventana-controles">
          <button type="button" aria-label={`Minimizar ${v.titulo}`} onClick={() => acciones.minimizar(v.id)}>
            <Minimizar />
          </button>
          {!movil && (
            <button type="button" aria-label={v.max ? `Restaurar ${v.titulo}` : `Maximizar ${v.titulo}`} onClick={() => acciones.maximizar(v.id)}>
              <Maximizar max={v.max} />
            </button>
          )}
          <button type="button" aria-label={`Cerrar ${v.titulo}`} onClick={() => acciones.cerrar(v.id)}>
            <Cerrar />
          </button>
        </div>
      </header>
      <div className="ventana-cuerpo">{children}</div>
    </section>
    {!movil && !v.max && !v.min && v.h && <Bordes v={v} ventana={ref} estirada={acciones.medir} />}
    </>
  );
}
