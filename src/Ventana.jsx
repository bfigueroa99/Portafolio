import { useEffect, useRef } from 'react';

export const ALTO_BARRA = 28;
export const ALTO_DOCK = 88;

// Si la última interacción fue con el teclado, el foco entra al primer control de la ventana;
// con mouse o dedo se queda en la ventana misma, sin anillo de foco que nadie pidió.
let conTeclado = false;
if (typeof window !== 'undefined') {
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') conTeclado = true;
  }, true);
  window.addEventListener('pointerdown', () => {
    conTeclado = false;
  }, true);
}

// Una ventana del escritorio. Se arrastra por la barra de título; mientras se arrastra se
// mueve escribiendo el estilo directo y la posición se guarda al soltar, para no
// re-renderizar el escritorio entero en cada píxel.
export default function Ventana({ v, activa, movil, acciones, tono = 'claro', children }) {
  const ref = useRef(null);
  const arrastre = useRef(null);

  useEffect(() => {
    // Al quedar al frente, el foco entra a la ventana (si no estaba ya adentro): así el
    // teclado sigue a lo que uno está mirando.
    if (activa && !v.min && ref.current && !ref.current.contains(document.activeElement)) {
      const auto = ref.current.querySelector(conTeclado ? '[data-autofoco]' : '[data-autofoco="siempre"]');
      (auto || ref.current).focus({ preventScroll: true });
    }
  }, [activa, v.min]);

  const empezar = (e) => {
    if (movil || v.max || e.button !== 0 || e.target.closest('button')) return;
    const el = ref.current;
    arrastre.current = { dx: e.clientX - v.x, dy: e.clientY - v.y, x: v.x, y: v.y };
    e.currentTarget.setPointerCapture(e.pointerId);
    el.classList.add('arrastrando');
  };

  const mover = (e) => {
    const a = arrastre.current;
    if (!a) return;
    const ancho = window.innerWidth;
    const alto = window.innerHeight;
    // La barra de título nunca queda fuera de alcance.
    a.x = Math.min(Math.max(e.clientX - a.dx, 80 - v.w), ancho - 80);
    a.y = Math.min(Math.max(e.clientY - a.dy, ALTO_BARRA + 4), alto - ALTO_DOCK - 30);
    ref.current.style.left = `${a.x}px`;
    ref.current.style.top = `${a.y}px`;
  };

  const soltar = () => {
    const a = arrastre.current;
    if (!a) return;
    arrastre.current = null;
    ref.current.classList.remove('arrastrando');
    acciones.mover(v.id, a.x, a.y);
  };

  const estilo = movil || v.max ? { zIndex: v.z } : { zIndex: v.z, left: v.x, top: v.y, width: v.w, height: v.h || undefined };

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
    <section
      ref={ref}
      className={clases}
      style={estilo}
      role="dialog"
      aria-label={v.titulo}
      aria-hidden={v.min || undefined}
      tabIndex={-1}
      onPointerDownCapture={() => acciones.enfocar(v.id)}
    >
      <header
        className="ventana-barra"
        onPointerDown={empezar}
        onPointerMove={mover}
        onPointerUp={soltar}
        onPointerCancel={soltar}
        onDoubleClick={(e) => !movil && !e.target.closest('button') && acciones.maximizar(v.id)}
      >
        <div className="semaforo">
          <button type="button" className="sem sem--cerrar" aria-label={`Cerrar ${v.titulo}`} onClick={() => acciones.cerrar(v.id)} />
          <button type="button" className="sem sem--min" aria-label={`Minimizar ${v.titulo}`} onClick={() => acciones.minimizar(v.id)} />
          <button
            type="button"
            className="sem sem--max"
            aria-label={v.max ? `Restaurar ${v.titulo}` : `Maximizar ${v.titulo}`}
            onClick={() => acciones.maximizar(v.id)}
            disabled={movil}
          />
        </div>
        <h2 className="ventana-titulo">{v.titulo}</h2>
      </header>
      <div className="ventana-cuerpo">{children}</div>
    </section>
  );
}
