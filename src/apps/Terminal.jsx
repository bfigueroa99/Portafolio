import { useEffect, useRef, useState } from 'react';
import { fechaSantiago, horaSantiago } from '../hora.js';
import { enComposicion } from '../teclas.js';
import { COLORES, ejecutar, opcionesCompletar, SALUDO } from '../terminal.js';

// Una terminal de Linux con bash: la ventana, el historial y el teclado. Las órdenes y lo que
// responden viven en src/terminal.js.

const Prompt = () => (
  <span className="t-prompt">
    <span className="t-usuario">benjamin@santiago</span>:<span className="t-ruta">~</span>$
  </span>
);

function Linea({ l, tocar }) {
  if (typeof l === 'string') return <p>{l || '\u00a0'}</p>;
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
            {t}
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
  const historial = useRef([]);
  const posicion = useRef(0);
  const borrador = useRef('');
  const fin = useRef(null);
  const campo = useRef(null);

  useEffect(() => {
    fin.current?.scrollIntoView({ block: 'end' });
  }, [lineas]);

  const enviar = (texto = entrada) => {
    setEntrada('');
    if (texto.trim()) historial.current.push(texto);
    posicion.current = historial.current.length;
    borrador.current = '';
    const angosta = (campo.current?.closest('.terminal')?.clientWidth || 800) < 560;
    const salida = ejecutar(texto, { ...ctx, historial: historial.current, angosta });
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

  const completar = () => {
    const partes = entrada.split(' ');
    const hallados = opcionesCompletar(entrada, ctx.proyectos);
    if (hallados.length === 1) {
      partes[partes.length - 1] = hallados[0];
      setEntrada(`${partes.join(' ')} `);
    } else if (hallados.length > 1) {
      setLineas((l) => [...l, { entrada }, hallados.join('   ')]);
    }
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
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (posicion.current > 0) {
        if (posicion.current === historial.current.length) borrador.current = entrada;
        posicion.current -= 1;
        setEntrada(historial.current[posicion.current]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (posicion.current < historial.current.length) {
        posicion.current += 1;
        setEntrada(historial.current[posicion.current] ?? borrador.current);
      }
    } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLineas([]);
    } else if (e.key.toLowerCase() === 'c' && e.ctrlKey && window.getSelection()?.isCollapsed !== false) {
      // Window.getSelection() no incluye lo seleccionado dentro de un input.
      const { selectionStart, selectionEnd } = e.currentTarget;
      if (selectionStart !== selectionEnd) return;
      e.preventDefault();
      setLineas((l) => [...l, { entrada: `${entrada}^C` }]);
      setEntrada('');
      borrador.current = '';
      posicion.current = historial.current.length;
    } else if (e.key === 'Escape' && entrada) {
      // Esc cierra la ventana activa; aquí solo si la línea está vacía, para no perder lo escrito.
      e.stopPropagation();
      setEntrada('');
      borrador.current = '';
      posicion.current = historial.current.length;
    }
  };

  return (
    // Un clic en cualquier parte devuelve el foco al campo, salvo que uno esté seleccionando texto.
    <div className="terminal" onClick={() => window.getSelection()?.isCollapsed && campo.current?.focus()}>
      <div className="terminal-salida" role="log" aria-live="polite">
        {lineas.map((l, i) => (
          <Linea key={i} l={l} tocar={tocar} />
        ))}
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
          />
        </div>
      </div>
    </div>
  );
}
