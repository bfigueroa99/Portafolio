import { useEffect, useRef, useState } from 'react';
import { enlaces, perfil } from '../datos.js';
import { Copiar, Externo } from '../Iconos.jsx';
import { borradorConTexto, enComposicion } from '../teclas.js';

// No hay backend: el botón arma un mailto con el asunto y el mensaje, y lo abre el
// programa de correo de quien escribe. Nada se guarda en este sitio.
export default function Correo() {
  const [asunto, setAsunto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [copia, setCopia] = useState(null);
  // Esc cierra la ventana de adelante, pero no un correo a medio escribir: lo escrito se perdería.
  // Se queda abierta y el pie dice cómo descartarlo.
  const [retenida, setRetenida] = useState(false);
  const direccion = useRef(null);
  const ultimoIntento = useRef(0);
  const temporizador = useRef(null);

  useEffect(() => () => {
    ultimoIntento.current += 1;
    clearTimeout(temporizador.current);
  }, []);

  const copiar = async () => {
    const intento = ++ultimoIntento.current;
    clearTimeout(temporizador.current);
    try {
      await navigator.clipboard.writeText(perfil.correo);
      if (intento !== ultimoIntento.current) return;
      setCopia('ok');
      temporizador.current = setTimeout(() => setCopia(null), 1800);
    } catch {
      if (intento !== ultimoIntento.current) return;
      setCopia('manual');
      direccion.current?.focus();
      // En iOS select() no marca nada en un campo de solo lectura; setSelectionRange sí.
      direccion.current?.setSelectionRange(0, perfil.correo.length);
    }
  };

  const tecla = (e) => {
    if (e.key !== 'Escape' || enComposicion(e)) return;
    if (borradorConTexto(asunto, mensaje)) {
      e.stopPropagation();
      setRetenida(true);
    }
  };

  const href = `mailto:${perfil.correo}?subject=${encodeURIComponent(asunto || 'Hola, Benjamin')}&body=${encodeURIComponent(mensaje)}`;

  return (
    <div className="correo" onKeyDown={tecla}>
      <div className="correo-campo">
        <label className="correo-rotulo" htmlFor="correo-para">Para</label>
        <input
          id="correo-para"
          className="correo-para"
          ref={direccion}
          value={perfil.correo}
          readOnly
          onBlur={() => setCopia((c) => (c === 'manual' ? null : c))}
        />
        <button type="button" className="boton boton--chico" onClick={copiar} aria-live="polite">
          <Copiar /> {copia === 'ok' ? 'Copiado' : 'Copiar'}
        </button>
      </div>
      <label className="correo-campo">
        <span className="correo-rotulo">Asunto</span>
        <input
          value={asunto}
          onChange={(e) => {
            setAsunto(e.target.value);
            setRetenida(false);
          }}
          placeholder="Hola, Benjamin"
          data-autofoco
        />
      </label>
      <label className="correo-mensaje">
        <span className="visualmente-oculto">Mensaje</span>
        <textarea
          value={mensaje}
          onChange={(e) => {
            setMensaje(e.target.value);
            setRetenida(false);
          }}
          placeholder="Cuéntame qué tienes en mente: un proyecto, una pega, una pregunta…"
        />
      </label>
      <div className="correo-pie">
        <p role="status">
          {copia === 'manual'
            ? 'Copia la dirección seleccionada con Ctrl+C, ⌘+C o manteniéndola presionada.'
            : retenida
              ? 'Esc no cierra un correo a medio escribir: para descartarlo, usa Cerrar (×).'
              : 'El botón abre tu programa de correo con el mensaje listo. Aquí no se guarda nada.'}
        </p>
        <a className="boton boton--primario" href={href}>
          Escribir el correo
        </a>
      </div>
      <ul className="correo-otros">
        <li>
          <a href={enlaces.github} target="_blank" rel="noreferrer">
            <strong>GitHub</strong>
            <span>github.com/{perfil.github}</span>
            <Externo />
          </a>
        </li>
        <li>
          <a href={enlaces.linkedin} target="_blank" rel="noreferrer">
            <strong>LinkedIn</strong>
            <span>linkedin.com/in/{perfil.linkedin}</span>
            <Externo />
          </a>
        </li>
      </ul>
    </div>
  );
}
