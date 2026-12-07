import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Escena from './Escena.jsx';
import Ventana, { ALTO_BARRA, ALTO_DOCK } from './Ventana.jsx';
import Vista from './Vistas.jsx';
import { enlaces, perfil, proyectos as curados, reposConFicha } from './datos.js';
import {
  faseSolar,
  fechaSantiago,
  FRASE_FASE,
  haceCuanto,
  horaSantiago,
  NOMBRE_FASE,
  useReloj,
} from './hora.js';
import {
  IconoAcerca,
  IconoCorreo,
  IconoFase,
  IconoGithub,
  IconoInicio,
  IconoLinkedin,
  IconoNotas,
  IconoProyectos,
  IconoTerminal,
} from './Iconos.jsx';
import Inicio from './apps/Inicio.jsx';
import Proyectos from './apps/Proyectos.jsx';
import Proyecto from './apps/Proyecto.jsx';
import Terminal from './apps/Terminal.jsx';
import Notas from './apps/Notas.jsx';
import Acerca from './apps/Acerca.jsx';
import Correo from './apps/Correo.jsx';

const APPS = {
  inicio: { titulo: 'Bienvenida', icono: IconoInicio, w: 420, h: null, tarjeta: true },
  proyectos: { titulo: 'Proyectos', icono: IconoProyectos, w: 900, h: 580 },
  terminal: { titulo: 'Terminal', icono: IconoTerminal, w: 660, h: 420, tono: 'terminal' },
  notas: { titulo: 'Notas', icono: IconoNotas, w: 760, h: 520 },
  acerca: { titulo: 'Acerca de Benjamin', icono: IconoAcerca, w: 640, h: 620 },
  contacto: { titulo: 'Correo', icono: IconoCorreo, w: 560, h: 560 },
};

const DOCK = ['inicio', 'proyectos', 'terminal', 'notas', 'acerca', 'contacto'];
const DOCK_ENLACES = [
  { id: 'github', titulo: 'GitHub', icono: IconoGithub, href: enlaces.github },
  { id: 'linkedin', titulo: 'LinkedIn', icono: IconoLinkedin, href: enlaces.linkedin },
];

const CICLO_FASES = [null, 'amanecer', 'dia', 'atardecer', 'noche'];
// Con la escena fijada a mano, el sol se pone donde se ve bien para esa fase.
const AVANCE_MANUAL = { amanecer: 0.165, dia: 0.24, atardecer: 0.98, noche: 1.3 };

const esMovil = () => window.innerWidth < 760;
const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------------------------------
// GitHub: los repos públicos y la última actividad, con una caché corta en la sesión para
// no gastar el límite de 60 consultas por hora de la API sin autenticar.
function useGithub() {
  const [estado, setEstado] = useState({ cargando: true, repos: [], evento: null });
  useEffect(() => {
    const CLAVE = 'gh-v1';
    try {
      const guardado = JSON.parse(sessionStorage.getItem(CLAVE) || 'null');
      if (guardado && Date.now() - guardado.cuando < 10 * 60 * 1000) {
        setEstado({ cargando: false, ...guardado.datos });
        return undefined;
      }
    } catch {
      // Sin sessionStorage (modo privado estricto): se pide de nuevo y listo.
    }
    const ctrl = new AbortController();
    const pedir = (ruta) =>
      fetch(`https://api.github.com/${ruta}`, { signal: ctrl.signal, headers: { Accept: 'application/vnd.github+json' } }).then((r) =>
        r.ok ? r.json() : Promise.reject(new Error(String(r.status))),
      );
    Promise.allSettled([
      pedir(`users/${perfil.github}/repos?sort=pushed&per_page=40`),
      pedir(`users/${perfil.github}/events/public?per_page=20`),
    ]).then(([r, e]) => {
      if (ctrl.signal.aborted) return;
      const repos = r.status === 'fulfilled' && Array.isArray(r.value) ? r.value : [];
      const eventos = e.status === 'fulfilled' && Array.isArray(e.value) ? e.value : [];
      const datos = { repos, evento: resumirEvento(eventos) };
      setEstado({ cargando: false, ...datos });
      try {
        sessionStorage.setItem(CLAVE, JSON.stringify({ cuando: Date.now(), datos }));
      } catch {
        // Igual que arriba: sin caché no pasa nada.
      }
    });
    return () => ctrl.abort();
  }, []);
  return estado;
}

function resumirEvento(eventos) {
  for (const ev of eventos) {
    const repo = ev.repo?.name?.split('/')[1];
    if (!repo) continue;
    const texto = {
      PushEvent: `Benjamin hizo push a ${repo}.`,
      CreateEvent: ev.payload?.ref_type === 'repository' ? `Benjamin creó ${repo}.` : `Benjamin abrió una rama en ${repo}.`,
      PullRequestEvent: `Benjamin ${ev.payload?.action === 'closed' ? 'cerró' : 'abrió'} un pull request en ${repo}.`,
      WatchEvent: `Benjamin marcó con estrella ${repo}.`,
      ReleaseEvent: `Benjamin publicó una versión de ${repo}.`,
      IssuesEvent: `Benjamin movió un issue en ${repo}.`,
    }[ev.type];
    if (texto) return { texto, cuando: ev.created_at };
  }
  return null;
}

function aProyecto(repo) {
  return {
    slug: `gh-${repo.name.toLowerCase()}`,
    nombre: repo.name,
    categoria: 'github',
    etiqueta: 'GitHub',
    anio: (repo.created_at || '').slice(0, 4),
    repo: true,
    lenguaje: repo.language,
    estrellas: repo.stargazers_count,
    linea: repo.description || 'Sin descripción todavía.',
    descripcion: [
      repo.description || 'Este repo todavía no tiene descripción en GitHub.',
      `Último cambio: ${haceCuanto(repo.pushed_at)}.`,
    ],
    hechoCon: repo.language ? [repo.language] : [],
    cifras: [],
    codigo: repo.html_url,
    sitio: repo.homepage || '',
  };
}

// ---------------------------------------------------------------------------------------
function Arranque({ alTerminar }) {
  const pasos = ['Mirando la hora en Santiago', 'Despejando la cordillera', 'Prendiendo la ciudad', 'Ordenando el escritorio'];
  const [paso, setPaso] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setPaso((p) => p + 1), 340);
    return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (paso >= pasos.length) alTerminar();
  }, [paso, pasos.length, alTerminar]);
  return (
    <button type="button" className="arranque" onClick={alTerminar} aria-label="Saltar el arranque">
      <span className="arranque-logo">B</span>
      <span className="arranque-texto">Encendiendo la compu de {perfil.nombrePila}</span>
      <span className="arranque-barra">
        <span style={{ width: `${Math.min(100, (paso / pasos.length) * 100)}%` }} />
      </span>
      <span className="arranque-paso">{pasos[Math.min(paso, pasos.length - 1)]}</span>
    </button>
  );
}

function Aviso({ a, cerrar }) {
  useEffect(() => {
    const t = setTimeout(() => cerrar(a.id), a.dura || 11000);
    return () => clearTimeout(t);
  }, [a, cerrar]);
  const Icono = a.icono;
  return (
    <div className="aviso" role="status" onClick={(e) => e.target === e.currentTarget && cerrar(a.id)}>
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

// ---------------------------------------------------------------------------------------
export default function App() {
  const ahora = useReloj();
  const [faseManual, setFaseManual] = useState(null);
  const solar = faseSolar(ahora);
  const fase = faseManual || solar.fase;
  const avance = faseManual ? AVANCE_MANUAL[faseManual] : solar.avance;
  const tema = fase === 'dia' || fase === 'amanecer' ? 'claro' : 'oscuro';

  const [encendida, setEncendida] = useState(() => {
    try {
      return sinMovimiento() || sessionStorage.getItem('encendida') === '1';
    } catch {
      return true;
    }
  });
  const [movil, setMovil] = useState(esMovil);
  const [ventanas, setVentanas] = useState([]);
  const [avisos, setAvisos] = useState([]);
  const zTope = useRef(10);
  const github = useGithub();

  const todos = useMemo(() => {
    const repos = github.repos
      .filter((r) => !r.fork && !reposConFicha.has(r.name.toLowerCase()))
      .map(aProyecto);
    return [...curados, ...repos];
  }, [github.repos]);

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    document.documentElement.dataset.fase = fase;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', tema === 'claro' ? '#dbe7ee' : '#0b1020');
  }, [tema, fase]);

  useEffect(() => {
    const medir = () => setMovil(esMovil());
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, []);

  // ----- ventanas ------------------------------------------------------------------------
  const abrir = useCallback((app, extra = {}) => {
    const id = extra.id || app;
    setVentanas((vs) => {
      zTope.current += 1;
      const ya = vs.find((v) => v.id === id);
      if (ya) return vs.map((v) => (v.id === id ? { ...v, min: false, z: zTope.current } : v));
      const base = APPS[app] || {};
      const ancho = window.innerWidth;
      const alto = window.innerHeight;
      const w = Math.min(extra.w || base.w, ancho - 32);
      const hMax = alto - ALTO_BARRA - ALTO_DOCK - 24;
      const h = base.h === null ? null : Math.min(extra.h || base.h, hMax);
      const abiertas = vs.filter((v) => !v.min).length;
      const desfase = (abiertas % 6) * 26;
      let x = Math.round((ancho - w) / 2 + desfase - 60);
      let y = Math.round(ALTO_BARRA + Math.max(16, (hMax - (h || 380)) / 2) + desfase - 20);
      if (app === 'inicio') {
        x = Math.round(Math.max(24, ancho * 0.07));
        y = ALTO_BARRA + Math.round(Math.max(24, alto * 0.1));
      }
      x = Math.min(Math.max(8, x), Math.max(8, ancho - w - 8));
      y = Math.max(ALTO_BARRA + 8, Math.min(y, alto - ALTO_DOCK - (h || 420) - 12));
      return [
        ...vs,
        {
          id,
          app,
          titulo: extra.titulo || base.titulo,
          tono: base.tono || 'claro',
          tarjeta: base.tarjeta,
          datos: extra.datos,
          x,
          y,
          w,
          h,
          z: zTope.current,
          min: false,
          max: false,
        },
      ];
    });
  }, []);

  const abrirProyecto = useCallback(
    (slug) => {
      const p = todos.find((q) => q.slug === slug);
      if (!p) return;
      abrir('proyecto', { id: `proyecto:${slug}`, titulo: p.nombre, datos: slug, w: 880, h: 640 });
    },
    [abrir, todos],
  );

  const acciones = useMemo(
    () => ({
      enfocar: (id) =>
        setVentanas((vs) => {
          const v = vs.find((x) => x.id === id);
          if (!v || v.z === zTope.current) return vs;
          zTope.current += 1;
          return vs.map((x) => (x.id === id ? { ...x, z: zTope.current } : x));
        }),
      cerrar: (id) => setVentanas((vs) => vs.filter((v) => v.id !== id)),
      minimizar: (id) => setVentanas((vs) => vs.map((v) => (v.id === id ? { ...v, min: true } : v))),
      maximizar: (id) => setVentanas((vs) => vs.map((v) => (v.id === id ? { ...v, max: !v.max } : v))),
      mover: (id, x, y) => setVentanas((vs) => vs.map((v) => (v.id === id ? { ...v, x, y } : v))),
    }),
    [],
  );

  const visibles = ventanas.filter((v) => !v.min);
  const activa = visibles.reduce((a, v) => (!a || v.z > a.z ? v : a), null);

  // Esc cierra la ventana de adelante.
  useEffect(() => {
    const tecla = (e) => {
      if (e.key !== 'Escape' || !activa) return;
      acciones.cerrar(activa.id);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [activa, acciones]);

  // ----- avisos ------------------------------------------------------------------------
  const cerrarAviso = useCallback((id) => setAvisos((as) => as.filter((a) => a.id !== id)), []);
  const avisar = useCallback(
    (a) => setAvisos((as) => [...as.filter((x) => x.id !== a.id), esMovil() ? { ...a, dura: 6000 } : a].slice(esMovil() ? -1 : -3)),
    [],
  );

  const terminarArranque = useCallback(() => {
    setEncendida(true);
    try {
      sessionStorage.setItem('encendida', '1');
    } catch {
      // Sin sessionStorage el arranque se ve de nuevo la próxima vez; no es grave.
    }
  }, []);

  const yaSaludo = useRef(false);
  useEffect(() => {
    if (!encendida || yaSaludo.current) return undefined;
    yaSaludo.current = true;
    abrir('inicio');
    const t = setTimeout(() => {
      avisar({
        id: 'santiago',
        titulo: 'Santiago',
        cuando: 'ahora',
        icono: IconoInicio,
        texto: `Son las ${horaSantiago()}. ${FRASE_FASE[solar.fase]} Prueba la Terminal: escribe help.`,
      });
    }, 900);
    return () => clearTimeout(t);
  }, [encendida, abrir, avisar, solar.fase]);

  const yaGithub = useRef(false);
  useEffect(() => {
    if (!encendida || yaGithub.current || !github.evento) return undefined;
    yaGithub.current = true;
    const t = setTimeout(
      () =>
        avisar({
          id: 'github',
          titulo: 'GitHub',
          cuando: haceCuanto(github.evento.cuando),
          icono: IconoGithub,
          texto: github.evento.texto,
        }),
      2600,
    );
    return () => clearTimeout(t);
  }, [encendida, github.evento, avisar]);

  // ----- contenido de cada ventana ---------------------------------------------------------
  const ctxTerminal = {
    proyectos: todos,
    fase,
    faseManual,
    abrir,
    abrirProyecto,
    setFase: setFaseManual,
    cerrar: () => acciones.cerrar('terminal'),
  };

  const contenido = (v) => {
    switch (v.app) {
      case 'inicio':
        return <Inicio abrir={abrir} hora={horaSantiago(ahora)} />;
      case 'proyectos':
        return <Proyectos todos={todos} cargandoGithub={github.cargando} abrirProyecto={abrirProyecto} />;
      case 'proyecto':
        return <Proyecto p={todos.find((p) => p.slug === v.datos)} />;
      case 'terminal':
        return <Terminal ctx={ctxTerminal} />;
      case 'notas':
        return <Notas />;
      case 'acerca':
        return <Acerca abrir={abrir} />;
      case 'contacto':
        return <Correo />;
      default:
        return null;
    }
  };

  const siguienteFase = () => {
    const i = CICLO_FASES.indexOf(faseManual);
    setFaseManual(CICLO_FASES[(i + 1) % CICLO_FASES.length]);
  };

  const nombreActiva = activa ? activa.titulo : 'Escritorio';

  return (
    <div className="compu" data-movil={movil || undefined}>
      <Escena fase={fase} avance={avance} />

      <header className="barra">
        <button type="button" className="barra-logo" onClick={() => abrir('inicio')} aria-label="Abrir la bienvenida">
          B
        </button>
        <strong className="barra-app">{nombreActiva}</strong>
        <nav className="barra-menu" aria-label="Principal">
          <button type="button" onClick={() => abrir('proyectos')}>
            Proyectos
          </button>
          <button type="button" onClick={() => abrir('acerca')}>
            Sobre mí
          </button>
          <button type="button" onClick={() => abrir('contacto')}>
            Contacto
          </button>
        </nav>
        <div className="barra-derecha">
          <button
            type="button"
            className="barra-fase"
            onClick={siguienteFase}
            title="Cambiar la luz de la escena"
            aria-label={`Escena: ${NOMBRE_FASE[fase]}${faseManual ? '' : ', automática'}. Cambiar`}
          >
            <IconoFase fase={fase} />
            <span>
              {NOMBRE_FASE[fase]}
              {faseManual ? '' : ' · auto'}
            </span>
          </button>
          <time className="barra-hora" dateTime={ahora.toISOString()}>
            <span className="barra-fecha">{fechaSantiago(ahora)}</span> {horaSantiago(ahora)}
          </time>
        </div>
      </header>

      {!movil && (
        <ul className="escritorio-iconos" aria-label="Proyectos en el escritorio">
          {curados.map((p) => (
            <li key={p.slug}>
              <button type="button" className="icono-escritorio" onClick={() => abrirProyecto(p.slug)}>
                <span className="icono-escritorio-vista">
                  <Vista proyecto={p} />
                </span>
                <span className="icono-escritorio-nombre">{p.nombre}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      <main className="ventanas" aria-label={`La compu de ${perfil.nombrePila}`}>
        {ventanas.map((v) => (
          <Ventana key={v.id} v={v} activa={activa?.id === v.id} movil={movil} acciones={acciones} tono={v.tono}>
            {contenido(v)}
          </Ventana>
        ))}
      </main>

      <div className={`avisos ${movil ? '' : 'avisos--con-iconos'}`} aria-live="polite">
        {avisos.map((a) => (
          <Aviso key={a.id} a={a} cerrar={cerrarAviso} />
        ))}
      </div>

      <nav className="dock" aria-label="Apps">
        {DOCK.map((id) => {
          const Icono = APPS[id].icono;
          const abierta = ventanas.some((v) => v.app === id);
          return (
            <button key={id} type="button" className="dock-app" onClick={() => abrir(id)} aria-label={APPS[id].titulo}>
              <Icono />
              <span className="dock-nombre" aria-hidden="true">
                {APPS[id].titulo}
              </span>
              {abierta && <span className="dock-punto" aria-hidden="true" />}
            </button>
          );
        })}
        <span className="dock-separador" aria-hidden="true" />
        {DOCK_ENLACES.map((d) => {
          const Icono = d.icono;
          return (
            <a key={d.id} className="dock-app" href={d.href} target="_blank" rel="noreferrer" aria-label={`${d.titulo} (se abre en otra pestaña)`}>
              <Icono />
              <span className="dock-nombre" aria-hidden="true">
                {d.titulo}
              </span>
            </a>
          );
        })}
      </nav>

      {!encendida && <Arranque alTerminar={terminarArranque} />}
    </div>
  );
}
