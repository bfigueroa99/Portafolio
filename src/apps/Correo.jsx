import { useState } from 'react';
import { enlaces, perfil } from '../datos.js';
import { Copiar, Externo } from '../Iconos.jsx';

// No hay backend: el botón arma un mailto con el asunto y el mensaje, y lo abre el
// programa de correo de quien escribe. Nada se guarda en este sitio.
export default function Correo() {
  const [asunto, setAsunto] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [copiado, setCopiado] = useState(false);

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(perfil.correo);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1800);
    } catch {
      setCopiado(false);
    }
  };

  const href = `mailto:${perfil.correo}?subject=${encodeURIComponent(asunto || 'Hola, Benjamin')}&body=${encodeURIComponent(mensaje)}`;

  return (
    <div className="correo">
      <div className="correo-campo">
        <span className="correo-rotulo">Para</span>
        <span className="correo-para">{perfil.correo}</span>
        <button type="button" className="boton boton--chico" onClick={copiar} aria-live="polite">
          <Copiar /> {copiado ? 'Copiado' : 'Copiar'}
        </button>
      </div>
      <label className="correo-campo">
        <span className="correo-rotulo">Asunto</span>
        <input value={asunto} onChange={(e) => setAsunto(e.target.value)} placeholder="Hola, Benjamin" data-autofoco />
      </label>
      <label className="correo-mensaje">
        <span className="visualmente-oculto">Mensaje</span>
        <textarea
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          placeholder="Cuéntame qué tienes en mente: un proyecto, una pega, una pregunta…"
        />
      </label>
      <div className="correo-pie">
        <p>El botón abre tu programa de correo con el mensaje listo. Aquí no se guarda nada.</p>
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
