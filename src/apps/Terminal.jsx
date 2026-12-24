import { useEffect, useMemo, useRef, useState } from 'react';
import { fechaSantiago, horaSantiago } from '../hora.js';
import { recordar, recorrer, SIN_ORDENES } from '../historial.js';
import { enComposicion } from '../teclas.js';
import { COLORES, completarLinea, conEnlaces, ejecutar, SALUDO } from '../terminal.js';

// Una terminal de Linux con bash: la ventana, el historial y el teclado. Las órdenes y lo que
// responden viven en src/terminal.js.

const Prompt = () => (
  <span className="t-prompt">
    <span className="t-usuario">benjamin@santiago</span>:<span className="t-ruta">~</span>$
  </span>
);

// Los enlaces quedan fuera del recorrido con Tab, como las órdenes: con el teclado se abren con `open`.
const Texto = ({ children }) =>
  conEnlaces(children).map(([t, destino], i) =>
    destino ? (
      <a
        key={i}
        className="t-enlace"
        href={destino}
        tabIndex={-1}
        onClick={(e) => e.stopPropagation()}
        {...(destino.startsWith('https:') && { target: '_blank', rel: 'noreferrer' })}
      >
        {t}
      </a>
    ) : (
      t
    ),
  );

function Linea({ l, tocar }) {
  if (typeof l === 'string') return <p>{l ? <Texto>{l}</Texto> : '\u00a0'}</p>;
  if (l.error) return <p className="t-error">{l.error}</p>;
  if (l.tenue) return <p className="t-tenue">{l.tenue}</p>;
  if (l.entrada !== undefined) {
    return (
      <p>
        <Prompt /> {l.entrada}
      </p>
    );
  }
  return (
    <p className={l.sangrada ? 't-sangrada' : undefined}>
      {l.partes.map(([t, c, orden], i) =>
        orden ? (
          // Fuera del recorrido con Tab: con el teclado la orden se escribe, y Shift+Tab sale de la Terminal de una vez.
          <button key={i} type="button" tabIndex={-1} className={`t-orden ${c}`} onClick={(e) => tocar(e, orden)}>
            {t}
          </button>
        ) : (
          <span key={i} className={c || undefined}>
            <Texto>{t}</Texto>
          </span>
        ),
      )}
      {l.colores &&
        COLORES.map((c) => (
          <span key={c} className="t-color" style={{ background: c }}>
            {'   '}
          </span>
        ))}
    </p>
  );
}

export default function Terminal({ ctx }) {
  const [lineas, setLineas] = useState(() => [
    { tenue: `Último inicio de sesión: ${fechaSantiago()} ${horaSantiago()} en tty1` },
    SALUDO,
  ]);
  const [entrada, setEntrada] = useState('');
  const historial = useRef(SIN_ORDENES);
  const fin = useRef(null);
  const campo = useRef(null);

  useEffect(() => {
    fin.current?.scrollIntoView({ block: 'end' });
  }, [lineas]);

  const enviar = (texto = entrada) => {
    setEntrada('');
    historial.current = recordar(historial.current, texto);
    const angosta = (campo.current?.closest('.terminal')?.clientWidth || 800) < 560;
    const salida = ejecutar(texto, { ...ctx, historial: historial.current.ordenes, angosta });
    if (salida === 'limpiar') {
      setLineas([]);
      return;
    }
    setLineas((l) => [...l, { entrada: texto }, ...salida]);
  };

  const tocar = (e, orden) => {
    e.stopPropagation();
    const falta = orden.endsWith(' ');
    if (falta) setEntrada(orden);
    else enviar(orden);
    // En un teléfono, el foco en el campo abre el teclado, que tapa lo que se acaba de pedir.
    if (falta || !window.matchMedia('(pointer: coarse)').matches) campo.current?.focus();
  };

  // Lo que ya salió no cambia al escribir: se arma solo cuando llega algo nuevo. Después de varias órdenes largas, volver a
  // armarlo en cada letra atrasaba la escritura en un teléfono. `alTocar` lleva a la función de ahora, no a la de entonces.
  const alTocar = useRef(tocar);
  useEffect(() => {
    alTocar.current = tocar;
  });
  const yaDichas = useMemo(() => lineas.map((l, i) => <Linea key={i} l={l} tocar={(e, orden) => alTocar.current(e, orden)} />), [lineas]);

  const completar = () => {
    const { entrada: nueva, opciones } = completarLinea(entrada, ctx.proyectos);
    setEntrada(nueva);
    if (opciones.length) setLineas((l) => [...l, { entrada }, opciones.join('   ')]);
  };

  const moverEnHistorial = (d) => {
    const { h, escrito } = recorrer(historial.current, d, entrada);
    historial.current = h;
    setEntrada(escrito);
  };

  // La línea queda en blanco y ↑ vuelve a partir de la última orden.
  const borrarLinea = () => {
    setEntrada('');
    historial.current = recordar(historial.current, '');
  };

  const tecla = (e) => {
    // Safari cierra la composición antes del keydown: ese Enter llega con keyCode 229.
    if (enComposicion(e)) {
      e.stopPropagation();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      enviar();
    } else if (e.key === 'Tab' && !e.shiftKey) {
      // Shift+Tab sale del campo: sin él, quien navega con teclado quedaba encerrado en la Terminal.
      e.preventDefault();
      completar();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      moverEnHistorial(e.key === 'ArrowUp' ? -1 : 1);
    } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLineas([]);
    } else if (e.key.toLowerCase() === 'c' && e.ctrlKey && window.getSelection()?.isCollapsed !== false) {
      // Window.getSelection() no incluye lo seleccionado dentro de un input.
      const { selectionStart, selectionEnd } = e.currentTarget;
      if (selectionStart !== selectionEnd) return;
      e.preventDefault();
      setLineas((l) => [...l, { entrada: `${entrada}^C` }]);
      borrarLinea();
    } else if (e.key === 'Escape' && entrada) {
      // Esc cierra la ventana activa; aquí solo si la línea está vacía, para no perder lo escrito.
      e.stopPropagation();
      borrarLinea();
    }
  };

  return (
    // Un clic en cualquier parte devuelve el foco al campo, salvo que uno esté seleccionando texto.
    <div className="terminal" onClick={() => window.getSelection()?.isCollapsed && campo.current?.focus()}>
      <div className="terminal-salida" role="log" aria-live="polite">
        {yaDichas}
        <div className="terminal-linea" ref={fin}>
          <label htmlFor="terminal-entrada">
            <Prompt />
          </label>
          <input
            id="terminal-entrada"
            ref={campo}
            data-autofoco="siempre"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            onKeyDown={tecla}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck="false"
            aria-label="Orden"
            aria-describedby="terminal-teclas"
          />
        </div>
      </div>
      {/* Tab no avanza aquí: quien llega con teclado tiene que saber cómo se sale (WCAG 2.1.2). A la vista lo dice help. */}
      <p id="terminal-teclas" hidden>
        Tab completa la orden. Con Mayús y Tab se sale de la Terminal.
      </p>
    </div>
  );
}
