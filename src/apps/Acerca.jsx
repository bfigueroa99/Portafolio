import { useState } from 'react';
import { enlaces, experiencia, formacion, perfil, stack } from '../datos.js';
import { Externo } from '../Iconos.jsx';

export default function Acerca({ abrir, abrirProyecto }) {
  const [sinFoto, setSinFoto] = useState(false);
  return (
    <div className="acerca">
      <header className="acerca-cabeza">
        {/* La inicial queda debajo: se ve mientras la foto llega de GitHub, y si no llega. */}
        <span className="acerca-foto acerca-foto--letra">
          <span aria-hidden="true">B</span>
          {!sinFoto && (
            <img src={`https://github.com/${perfil.github}.png?size=160`} alt="" width="80" height="80" onError={() => setSinFoto(true)} />
          )}
        </span>
        <div>
          <h3>{perfil.nombre}</h3>
          <p className="meta">
            {`${perfil.cargo}\u00a0· ${perfil.ciudad}`}
          </p>
          <div className="acerca-enlaces">
            <button type="button" className="boton boton--primario boton--chico" data-autofoco onClick={() => abrir('contacto')}>
              Escribirme
            </button>
            <a className="boton boton--chico" href={enlaces.github} target="_blank" rel="noreferrer">
              GitHub <Externo />
            </a>
            <a className="boton boton--chico" href={enlaces.linkedin} target="_blank" rel="noreferrer">
              LinkedIn <Externo />
            </a>
          </div>
        </div>
      </header>

      <section className="acerca-bio">
        {perfil.bio.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </section>

      <section>
        <h4 className="rotulo">Experiencia</h4>
        <ol className="linea-tiempo">
          {experiencia.map((e) => (
            <li key={e.lugar + e.periodo}>
              <span className="lt-periodo">{e.periodo}</span>
              <div>
                <p className="lt-titulo">
                  {e.cargo} <span>en</span>{' '}
                  {e.proyecto ? (
                    <button type="button" className="enlace" onClick={() => abrirProyecto(e.proyecto)}>
                      {e.lugar}
                    </button>
                  ) : (
                    e.lugar
                  )}
                </p>
                <p className="lt-detalle">{e.detalle}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h4 className="rotulo">Formación</h4>
        <ol className="linea-tiempo">
          {formacion.map((f) => (
            <li key={f.titulo}>
              <span className="lt-periodo">{f.periodo}</span>
              <div>
                <p className="lt-titulo">{f.titulo}</p>
                <p className="lt-detalle">{f.lugar}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section>
        <h4 className="rotulo">Con qué trabajo</h4>
        <div className="acerca-stack">
          {stack.map((g) => (
            <div key={g.grupo}>
              <p className="acerca-grupo">{g.grupo}</p>
              <ul className="chips">
                {g.items.map((i) => (
                  <li key={i}>{i}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
