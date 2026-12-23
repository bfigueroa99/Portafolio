import Vista from '../Vistas.jsx';
import { perfil } from '../datos.js';
import { Candado, Externo } from '../Iconos.jsx';

export default function Proyecto({ p, siguiente, irA }) {
  if (!p) return <p className="vacio">Este proyecto ya no está.</p>;
  return (
    <article className="ficha">
      <div className="ficha-vista">
        <div className="ficha-vista-marco">
          <Vista proyecto={p} />
        </div>
      </div>
      <div className="ficha-cabeza">
        <div>
          <p className="meta">
            {p.etiqueta} · {p.anio}
            {p.estrellas ? ` · ★ ${p.estrellas}` : ''}
          </p>
          <h3 className="ficha-nombre">{p.nombre}</h3>
          <p className="ficha-linea">{p.linea}</p>
        </div>
        <div className="ficha-acciones">
          {p.sitio && (
            <a className="boton boton--primario" href={p.sitio} target="_blank" rel="noreferrer">
              Ver sitio <Externo />
            </a>
          )}
          {p.codigo ? (
            <a className="boton" href={p.codigo} target="_blank" rel="noreferrer" data-autofoco>
              Código <Externo />
            </a>
          ) : (
            <span className="ficha-nota">
              <Candado /> {p.nota}
            </span>
          )}
          {!p.codigo && p.demo && (
            <a className="boton" href={`mailto:${perfil.correo}?subject=${encodeURIComponent(`Demo de ${p.nombre}`)}`} data-autofoco>
              Pedir una demo
            </a>
          )}
        </div>
      </div>
      <div className="ficha-columnas">
        <section>
          <h4 className="rotulo">De qué se trata</h4>
          {p.descripcion.map((t) => (
            <p key={t}>{t}</p>
          ))}
        </section>
        <div>
          {p.hechoCon.length > 0 && (
            <>
              <h4 className="rotulo">Hecho con</h4>
              <ul className="chips">
                {p.hechoCon.map((h) => (
                  <li key={h}>{h}</li>
                ))}
              </ul>
            </>
          )}
          {p.cifras.length > 0 && (
            <>
              <h4 className="rotulo">En cifras</h4>
              <dl className="cifras">
                {p.cifras.map(([n, t]) => (
                  <div key={t}>
                    <dt>{n}</dt>
                    <dd>{t}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
        </div>
      </div>
      {siguiente && (
        <footer className="ficha-pie">
          <button type="button" onClick={() => irA(siguiente.slug)}>
            <span className="ficha-pie-rotulo">Siguiente proyecto</span>
            <span className="ficha-pie-nombre">{siguiente.nombre}</span>
            <span className="ficha-pie-linea">{siguiente.linea}</span>
          </button>
        </footer>
      )}
    </article>
  );
}
