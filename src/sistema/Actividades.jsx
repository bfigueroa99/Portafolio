import { useEffect, useRef, useState } from 'react';
import { buscarApps, buscarEnlaces, buscarProyectos, cuantosHay } from '../buscar.js';
import { enComposicion } from '../teclas.js';
import { Carpeta, EnOtraPestana, Lupa } from '../Iconos.jsx';
import Previa from './Previa.jsx';

// Actividades: las ventanas abiertas, la grilla de apps y la búsqueda, como en GNOME.
export default function Actividades({ apps, enlaces, ventanas, iconoDe, todos, abrir, abrirProyecto, cerrarVentana, cerrar }) {
  const [q, setQ] = useState('');
  const campo = useRef(null);
  const filtro = q.trim();

  useEffect(() => {
    campo.current?.focus({ preventScroll: true });
  }, []);

  const appsVisibles = buscarApps(apps, filtro);
  const enlacesVisibles = buscarEnlaces(enlaces, filtro);
  const proyectos = filtro ? buscarProyectos(todos, filtro).slice(0, 6) : [];

  const elegirApp = (id) => {
    abrir(id);
    cerrar();
  };
  const elegirProyecto = (slug) => {
    abrirProyecto(slug);
    cerrar();
  };

  const tecla = (e) => {
    // Durante una composición, Enter y Escape pertenecen al editor del teclado
    // (Safari la cierra antes del keydown: ese Enter llega con keyCode 229).
    if (enComposicion(e)) {
      e.stopPropagation();
      return;
    }
    if (e.key === 'Escape' && q) {
      // Primero se borra la búsqueda; el siguiente Esc cierra Actividades.
      e.stopPropagation();
      setQ('');
    } else if (e.key === 'Enter' && filtro) {
      e.preventDefault();
      if (appsVisibles[0]) elegirApp(appsVisibles[0].id);
      else if (proyectos[0]) elegirProyecto(proyectos[0].slug);
      else if (enlacesVisibles[0]) {
        window.open(enlacesVisibles[0].href, '_blank', 'noopener');
        cerrar();
      }
    }
  };

  // La miniatura se va con su botón: el foco pasa al de al lado o, si no queda ninguna, a Actividades.
  const raiz = useRef(null);
  const alCerrar = (e, id) => {
    const fila = e.currentTarget.closest('li');
    const vecina = (fila.nextElementSibling || fila.previousElementSibling)?.querySelector('.miniatura-cerrar');
    (vecina || raiz.current).focus({ preventScroll: !vecina });
    cerrarVentana(id);
  };

  // Como en GNOME, las minimizadas no salen aquí: vuelven desde el dock.
  const abiertas = ventanas.filter((v) => !v.min);
  const nada = filtro && !appsVisibles.length && !proyectos.length && !enlacesVisibles.length;

  return (
    <div ref={raiz} tabIndex={-1} className="actividades" role="dialog" aria-label="Actividades" onClick={(e) => e.target === e.currentTarget && cerrar()}>
      <label className="actividades-buscar">
        <Lupa />
        <input
          ref={campo}
          value={q}
          onChange={(e) => setQ(e.target.value)}
          onKeyDown={tecla}
          placeholder="Escribe para buscar"
          aria-label="Buscar apps y proyectos"
          autoComplete="off"
          spellCheck="false"
        />
      </label>

      {!filtro && abiertas.length > 0 && (
        <ul className={`actividades-ventanas ${abiertas.length > 4 ? 'muchas' : ''}`} aria-label="Ventanas abiertas">
          {abiertas.map((v) => {
            const Icono = iconoDe(v.app);
            return (
              <li key={v.id}>
                <button
                  type="button"
                  className="miniatura"
                  onClick={() => {
                    abrir(v.app, { id: v.id });
                    cerrar();
                  }}
                >
                  <span
                    className={`miniatura-ventana ${v.app === 'terminal' ? 'miniatura-ventana--oscura' : ''}`}
                    style={{ aspectRatio: `${v.w} / ${Math.min(Math.max(v.h || 360, v.w * 0.5), v.w * 0.8)}` }}
                    aria-hidden="true"
                  >
                    <span className="miniatura-barra">
                      <span />
                    </span>
                    <Previa v={v} todos={todos} />
                  </span>
                  <span className="miniatura-icono">
                    <Icono />
                  </span>
                  <span className="miniatura-titulo">{v.titulo}</span>
                </button>
                <button type="button" className="miniatura-cerrar" onClick={(e) => alCerrar(e, v.id)} aria-label={`Cerrar ${v.titulo}`}>
                  ×
                </button>
              </li>
            );
          })}
        </ul>
      )}

      <p className="visualmente-oculto" role="status">
        {filtro && cuantosHay(appsVisibles.length + enlacesVisibles.length + proyectos.length)}
      </p>

      {nada ? (
        <p className="actividades-vacio">No hay resultados para «{q.trim()}».</p>
      ) : (
        <div className="actividades-resultados">
          {(appsVisibles.length > 0 || enlacesVisibles.length > 0) && (
            <ul className="actividades-apps" aria-label="Aplicaciones">
              {appsVisibles.map((a) => {
                const Icono = a.icono;
                return (
                  <li key={a.id}>
                    <button type="button" className="app-grilla" onClick={() => elegirApp(a.id)}>
                      <Icono />
                      <span>{a.nombre}</span>
                    </button>
                  </li>
                );
              })}
              {enlacesVisibles.map((e) => {
                const Icono = e.icono;
                return (
                  <li key={e.id}>
                    <a className="app-grilla" href={e.href} target="_blank" rel="noreferrer" onClick={cerrar}>
                      <Icono />
                      <span>{e.titulo}</span>
                      <EnOtraPestana />
                    </a>
                  </li>
                );
              })}
            </ul>
          )}
          {proyectos.length > 0 && (
            <section className="actividades-proyectos" aria-label="Proyectos">
              <p className="actividades-rotulo">Archivos · ~/proyectos</p>
              <ul>
                {proyectos.map((p) => (
                  <li key={p.slug}>
                    <button type="button" onClick={() => elegirProyecto(p.slug)}>
                      <span className="actividades-carpeta">
                        <Carpeta emblema={p.codigo ? undefined : 'candado'} />
                      </span>
                      <span>
                        <strong>{p.nombre}</strong>
                        <span>{p.linea}</span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
