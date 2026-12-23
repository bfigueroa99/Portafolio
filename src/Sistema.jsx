import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { diaSantiago, fechaLargaSantiago, FASES, FRASE_FASE, horaSantiago, NOMBRE_FASE } from './hora.js';
import { cuantosHay, textoBuscable } from './buscar.js';
import { enComposicion } from './teclas.js';
import { Apagar, Bateria, Campana, Carpeta, EnOtraPestana, IconoFase, Lupa, Red } from './Iconos.jsx';
import Vista from './Vistas.jsx';

// Las piezas de GNOME que rodean a las ventanas: el arranque, los avisos, el calendario,
// los ajustes rápidos y la vista de Actividades.

// ---------------------------------------------------------------------------------------
// El arranque, como el registro de systemd. Una tecla o un clic lo saltan.
export function Arranque({ alTerminar, fase, quieto }) {
  const lineas = useMemo(
    () => [
      ['ok', 'Montado /home/benjamin/proyectos.'],
      ['ok', 'Iniciado reloj.service: hora de Santiago (America/Santiago).'],
      ['ok', 'Iniciado cordillera.service: nieve en las cumbres.'],
      ['ok', `Iniciado ciudad.service: ${fase === 'noche' ? 'luces prendidas' : fase === 'dia' ? 'día despejado' : 'cielo de colores'}.`],
      ['ok', 'Iniciado github.service: conectado a api.github.com.'],
      ['ok', 'Alcanzado el objetivo graphical.target: escritorio gráfico.'],
      ['', 'Iniciando GNOME Shell en tty1…'],
    ],
    [fase],
  );
  const [n, setN] = useState(quieto ? lineas.length : 0);

  useEffect(() => {
    if (n > lineas.length + 2) {
      alTerminar();
      return undefined;
    }
    const t = setTimeout(() => setN((x) => x + 1), quieto ? 700 : n === 0 ? 260 : 120);
    return () => clearTimeout(t);
  }, [n, lineas.length, alTerminar, quieto]);

  useEffect(() => {
    const saltar = (e) => !['Shift', 'Control', 'Alt', 'Meta'].includes(e.key) && alTerminar();
    // Se escucha un poco después: el Enter de `reboot` todavía va en camino y lo saltaría.
    const t = setTimeout(() => window.addEventListener('keydown', saltar), 300);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', saltar);
    };
  }, [alTerminar]);

  // Mientras dura, el escritorio de atrás no recibe el foco ni lo lee un lector de pantalla: Tab se iba a botones
  // que la consola tapa.
  const raiz = useRef(null);
  useLayoutEffect(() => {
    const detras = [...raiz.current.parentElement.children].filter((el) => el !== raiz.current);
    detras.forEach((el) => {
      el.inert = true;
    });
    raiz.current.focus({ preventScroll: true });
    return () =>
      detras.forEach((el) => {
        el.inert = false;
      });
  }, []);

  return (
    <button ref={raiz} type="button" className="arranque" onClick={alTerminar} aria-label="Saltar el arranque">
      <span className="arranque-cabeza">Cordillera GNU/Linux 6.12.0-andes (tty1)</span>
      {lineas.slice(0, n).map(([estado, texto]) => (
        <span key={texto} className="arranque-linea">
          {estado ? (
            <>
              [<span className="arranque-ok">{'  OK  '}</span>]{' '}
            </>
          ) : (
            '         '
          )}
          {texto}
        </span>
      ))}
      <span className="arranque-cursor" aria-hidden="true" />
      <span className="arranque-saltar">Una tecla o un clic para saltar</span>
    </button>
  );
}

// ---------------------------------------------------------------------------------------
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

export function Avisos({ avisos, cerrar, enfocarAdelante }) {
  return (
    <div className="avisos" aria-live="polite">
      {avisos.map((a) => (
        <Aviso key={a.id} a={a} cerrar={cerrar} enfocarAdelante={enfocarAdelante} />
      ))}
    </div>
  );
}

// Lo que se despliega de la barra recibe el foco al abrirse: el lector de pantalla dice qué es y Tab sigue
// por sus controles, no por lo que quedó debajo.
function useFocoAlAbrir() {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return ref;
}

// ---------------------------------------------------------------------------------------
// El calendario de la barra: avisos a la izquierda, el mes a la derecha.
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const fmtMes = new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', month: 'long', year: 'numeric' });

export function Calendario({ ahora, fase, notis, limpiar }) {
  const raiz = useFocoAlAbrir();
  const { anio, mes, dia } = diaSantiago(ahora);
  const larga = fechaLargaSantiago(ahora);
  const semanas = useMemo(() => {
    const desfase = (new Date(Date.UTC(anio, mes, 1)).getUTCDay() + 6) % 7;
    const total = new Date(Date.UTC(anio, mes + 1, 0)).getUTCDate();
    const celdas = [...Array(desfase).fill(null), ...Array.from({ length: total }, (_, i) => i + 1)];
    while (celdas.length % 7) celdas.push(null);
    return Array.from({ length: celdas.length / 7 }, (_, i) => celdas.slice(i * 7, i * 7 + 7));
  }, [anio, mes]);

  return (
    <div ref={raiz} tabIndex={-1} className="popover calendario" role="dialog" aria-label="Calendario y avisos">
      <section className="cal-avisos" aria-label="Avisos">
        {notis.length ? (
          <>
            <ul>
              {notis.map((a) => {
                const Icono = a.icono;
                return (
                  <li key={a.id} className="cal-aviso">
                    <span className="aviso-icono">
                      <Icono />
                    </span>
                    <span>
                      <strong>{a.titulo}</strong>
                      <span>{a.texto}</span>
                    </span>
                  </li>
                );
              })}
            </ul>
            <button
              type="button"
              className="boton boton--chico"
              onClick={() => {
                limpiar();
                // El botón se va con los avisos: el foco se queda en el calendario.
                raiz.current?.focus({ preventScroll: true });
              }}
            >
              Limpiar
            </button>
          </>
        ) : (
          <p className="cal-vacio">
            <Campana />
            No hay avisos
          </p>
        )}
      </section>
      <section className="cal-lado">
        <p className="cal-dia">{larga.diaSemana}</p>
        <p className="cal-fecha">{larga.fecha}</p>
        <table className="cal-mes">
          <caption>{mayuscula(fmtMes.format(new Date(Date.UTC(anio, mes, 1))))}</caption>
          <thead>
            <tr>
              {DIAS.map((d) => (
                // A la vista, la inicial; martes y miércoles se escuchan distinto.
                <th key={d} scope="col">
                  <span aria-hidden="true">{d[0].toUpperCase()}</span>
                  <span className="visualmente-oculto">{d}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {semanas.map((s, i) => (
              <tr key={i}>
                {s.map((d, j) => (
                  <td key={j} className={d === dia ? 'hoy' : j > 4 ? 'finde' : undefined} aria-current={d === dia ? 'date' : undefined}>
                    {d || ''}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="cal-tarjeta">
          <p>
            <strong>Santiago</strong>
            <span>{horaSantiago(ahora)}</span>
          </p>
          <p>
            <IconoFase fase={fase} /> {NOMBRE_FASE[fase]}. {FRASE_FASE[fase]}
          </p>
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------------------
// Los ajustes rápidos: la luz de la escena y reiniciar.
export function AjustesRapidos({ fase, faseManual, setFaseManual, reiniciar }) {
  const raiz = useFocoAlAbrir();
  return (
    <div ref={raiz} tabIndex={-1} className="popover ajustes" role="dialog" aria-label="Ajustes rápidos">
      <div className="ajustes-cabeza">
        <span className="ajustes-bateria">
          <Bateria /> 100 %
        </span>
        <button type="button" className="boton-redondo" onClick={reiniciar} aria-label="Reiniciar" title="Reiniciar">
          <Apagar />
        </button>
      </div>
      <div className="ajustes-pastillas">
        <span className="pastilla activa">
          <Red />
          <span>
            <strong>Cableada</strong>
            <small>Conectada</small>
          </span>
        </span>
        <button
          type="button"
          className={`pastilla ${faseManual ? '' : 'activa'}`}
          aria-pressed={!faseManual}
          onClick={() => setFaseManual(faseManual ? null : fase)}
        >
          <IconoFase fase={fase} />
          <span>
            <strong>Luz automática</strong>
            <small>{faseManual ? 'Fijada a mano' : 'Sigue a Santiago'}</small>
          </span>
        </button>
      </div>
      <p className="ajustes-rotulo" id="ajustes-luz">
        Luz de la escena
      </p>
      <div className="ajustes-fases" role="group" aria-labelledby="ajustes-luz">
        {FASES.map((f) => (
          <button key={f} type="button" className={fase === f ? 'activa' : ''} aria-pressed={fase === f} onClick={() => setFaseManual(f)}>
            <IconoFase fase={f} />
            {NOMBRE_FASE[f]}
          </button>
        ))}
      </div>
      <p className="ajustes-nota">{faseManual ? 'La luz quedó fija. Luz automática la devuelve a la hora real.' : FRASE_FASE[fase]}</p>
    </div>
  );
}

// ---------------------------------------------------------------------------------------
// Lo que se alcanza a ver de cada ventana en Actividades: su disposición en grande, para reconocerla sin leer el
// título. Los tonos son los de la ventana (styles.css, `.previa`).
const Lineas = ({ x, y, anchos, paso = 11 }) => anchos.map((w, i) => <rect key={i} x={x} y={y + i * paso} width={w} height="5" rx="2.5" />);
const PREVIAS = {
  inicio: (
    <>
      <rect x="14" y="14" width="104" height="14" rx="4" className="previa-titulo" />
      <rect x="14" y="33" width="92" height="14" rx="4" className="previa-titulo" />
      <Lineas x={14} y={62} anchos={[178, 186, 120]} />
      <rect x="14" y="104" width="52" height="16" rx="8" className="previa-boton" />
      <rect x="72" y="104" width="44" height="16" rx="8" />
      <rect x="122" y="104" width="44" height="16" rx="8" />
    </>
  ),
  proyectos: (
    <>
      <rect width="54" height="170" className="previa-lado" />
      <Lineas x={8} y={12} anchos={[38, 32, 36, 28]} paso={13} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} transform={`translate(${64 + (i % 3) * 52} ${12 + Math.floor(i / 3) * 52})`}>
          <rect width="44" height="28" rx="3" className="previa-titulo" />
          <rect y="33" width="30" height="5" rx="2.5" />
        </g>
      ))}
    </>
  ),
  notas: (
    <>
      <rect width="66" height="170" className="previa-lado" />
      <rect x="6" y="8" width="54" height="24" rx="4" />
      <Lineas x={12} y={44} anchos={[34, 42]} />
      <rect x="80" y="14" width="80" height="11" rx="4" className="previa-titulo" />
      <Lineas x={80} y={38} anchos={[122, 110, 126, 70, 118, 124, 96, 120]} />
    </>
  ),
  acerca: (
    <>
      <circle cx="32" cy="30" r="17" className="previa-titulo" />
      <rect x="58" y="16" width="96" height="10" rx="4" className="previa-titulo" />
      <rect x="58" y="33" width="42" height="12" rx="6" className="previa-boton" />
      <Lineas x={14} y={62} anchos={[188, 176, 184, 120, 190, 168, 180]} />
    </>
  ),
  contacto: (
    <>
      <Lineas x={12} y={12} anchos={[90, 64]} paso={20} />
      <path d="M0 24h220M0 44h220M0 112h220" fill="none" className="previa-raya" />
      <Lineas x={12} y={54} anchos={[150]} />
      <rect x="144" y="120" width="64" height="15" rx="7.5" className="previa-boton" />
      <Lineas x={12} y={124} anchos={[96]} />
    </>
  ),
};

function Previa({ v, todos }) {
  if (v.app === 'proyecto') {
    const p = todos.find((q) => q.slug === v.datos);
    return <span className="previa previa--vista">{p && <Vista proyecto={p} />}</span>;
  }
  if (v.app === 'terminal') {
    return (
      <span className="previa previa--terminal">
        <span />
        <span />
        <span />
      </span>
    );
  }
  return (
    <span className="previa previa--dibujo">
      <svg viewBox="0 0 220 142" preserveAspectRatio="xMinYMin slice">
        {PREVIAS[v.app]}
      </svg>
    </span>
  );
}

// ---------------------------------------------------------------------------------------
// Actividades: las ventanas abiertas, la grilla de apps y la búsqueda, como en GNOME.
export function Actividades({ apps, enlaces, ventanas, iconoDe, todos, abrir, abrirProyecto, cerrarVentana, cerrar }) {
  const [q, setQ] = useState('');
  const campo = useRef(null);
  const filtro = textoBuscable(q.trim());

  useEffect(() => {
    campo.current?.focus({ preventScroll: true });
  }, []);

  const coincide = (texto) => textoBuscable(texto).includes(filtro);
  const appsVisibles = apps.filter((a) => !filtro || coincide(`${a.nombre} ${a.claves || ''}`));
  const enlacesVisibles = enlaces.filter((e) => !filtro || coincide(e.titulo));
  const proyectos = filtro ? todos.filter((p) => coincide(`${p.nombre} ${p.linea} ${p.etiqueta}`)).slice(0, 6) : [];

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
