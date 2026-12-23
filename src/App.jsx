import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import Escena from './Escena.jsx';
import MenuVentana from './MenuVentana.jsx';
import Ventana from './Ventana.jsx';
import Actividades from './sistema/Actividades.jsx';
import AjustesRapidos from './sistema/AjustesRapidos.jsx';
import Arranque from './sistema/Arranque.jsx';
import Avisos from './sistema/Avisos.jsx';
import Calendario from './sistema/Calendario.jsx';
import { enlaces, perfil, proyectos as curados, siguienteProyecto } from './datos.js';
import { enComposicion, enterRepetido, queHaceEsc, superSola } from './teclas.js';
import { CLAVE_VISITA, verArranque } from './arranque.js';
import { direccionDe, loQuePide } from './direccion.js';
import { escenaCubierta } from './escena.js';
import { sumarAviso } from './avisos.js';
import { acomodar, ANCHO_MOVIL, colocar, ubicar } from './lugar.js';
import { CLAVE_GITHUB, datosGithub, leerCacheGithub, reposPublicos, resumirEvento } from './github.js';
import { faseSolar, fechaSantiago, FRASE_FASE, haceCuanto, horaSantiago, NOMBRE_FASE, useReloj } from './hora.js';
import {
  Bateria,
  Carpeta,
  IconoAcerca,
  IconoAplicaciones,
  IconoArchivos,
  IconoCorreo,
  IconoFase,
  IconoGithub,
  IconoInicio,
  IconoLinkedin,
  IconoNotas,
  IconoTerminal,
  Red,
  Volumen,
} from './Iconos.jsx';
import Inicio from './apps/Inicio.jsx';
import Proyectos from './apps/Proyectos.jsx';
import Proyecto from './apps/Proyecto.jsx';
import Terminal from './apps/Terminal.jsx';
import Notas from './apps/Notas.jsx';
import Acerca from './apps/Acerca.jsx';
import Correo from './apps/Correo.jsx';

// `nombre` es el de la app (dock y Actividades); `titulo`, el de su ventana.
const APPS = {
  inicio: { nombre: 'Bienvenida', titulo: 'Bienvenida', icono: IconoInicio, w: 420, h: null, tarjeta: true, claves: 'inicio hola' },
  proyectos: { nombre: 'Archivos', titulo: 'Proyectos', icono: IconoArchivos, w: 920, h: 580, claves: 'proyectos nautilus carpetas' },
  terminal: { nombre: 'Terminal', titulo: 'benjamin@santiago: ~', icono: IconoTerminal, w: 680, h: 440, tono: 'terminal', claves: 'bash consola shell' },
  notas: { nombre: 'Notas', titulo: 'Notas', icono: IconoNotas, w: 760, h: 520, claves: 'texto como trabajo' },
  acerca: { nombre: 'Acerca de mí', titulo: 'Acerca de Benjamin', icono: IconoAcerca, w: 640, h: 620, claves: 'sobre mi cv experiencia' },
  contacto: { nombre: 'Correo', titulo: 'Correo nuevo', icono: IconoCorreo, w: 560, h: 560, claves: 'contacto mail escribir' },
};

const DOCK = ['inicio', 'proyectos', 'terminal', 'notas', 'acerca', 'contacto'];
const DOCK_ENLACES = [
  { id: 'github', titulo: 'GitHub', icono: IconoGithub, href: enlaces.github },
  { id: 'linkedin', titulo: 'LinkedIn', icono: IconoLinkedin, href: enlaces.linkedin },
];
const LISTA_APPS = DOCK.map((id) => ({ id, ...APPS[id] }));
// La ficha de un proyecto es un documento de Archivos: comparte su ícono y su punto en el dock.
const grupoDe = (app) => (app === 'proyecto' ? 'proyectos' : app);
const iconoDe = (app) => APPS[grupoDe(app)]?.icono || IconoArchivos;

// Con la escena fijada a mano, el sol se pone donde se ve bien para esa fase.
const AVANCE_MANUAL = { amanecer: 0.165, dia: 0.24, atardecer: 0.98, noche: 1.3 };

const esMovil = () => window.innerWidth < ANCHO_MOVIL;
const pantalla = () => ({ ancho: window.innerWidth, alto: window.innerHeight });
const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------------------------------------------------------------------------------
// GitHub: los repos públicos y la última actividad, con una caché corta en la sesión para
// no gastar el límite de 60 consultas por hora de la API sin autenticar.
function useGithub() {
  const [estado, setEstado] = useState({ cargando: true, repos: [], evento: null });
  useEffect(() => {
    try {
      const guardado = leerCacheGithub(sessionStorage.getItem(CLAVE_GITHUB));
      if (guardado) {
        setEstado({ ...guardado, cargando: false });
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
      const { repos, eventos, guardar } = datosGithub(r, e);
      const datos = { repos, evento: resumirEvento(eventos) };
      setEstado({ cargando: false, ...datos });
      if (guardar) {
        try {
          sessionStorage.setItem(CLAVE_GITHUB, JSON.stringify({ cuando: Date.now(), datos }));
        } catch {
          // Igual que arriba: sin caché no pasa nada.
        }
      }
    });
    return () => ctrl.abort();
  }, []);
  return estado;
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
      return !verArranque({ sinMovimiento: sinMovimiento(), sesion: sessionStorage, local: localStorage });
    } catch {
      return true;
    }
  });
  const [movil, setMovil] = useState(esMovil);
  const [ventanas, setVentanas] = useState([]);
  const [avisos, setAvisos] = useState([]);
  const [notis, setNotis] = useState([]);
  // Lo que se despliega sobre el escritorio: 'actividades', 'calendario', 'ajustes' o 'ventana' (el de una ventana, y
  // entonces `deVentana` dice cuál y dónde).
  const [menu, setMenu] = useState(null);
  const [deVentana, setDeVentana] = useState(null);
  const zTope = useRef(10);
  const github = useGithub();

  const todos = useMemo(() => {
    return [...curados, ...reposPublicos(github.repos)];
  }, [github.repos]);

  useEffect(() => {
    document.documentElement.dataset.tema = tema;
    document.documentElement.dataset.fase = fase;
  }, [tema, fase]);

  // Con la escena tapada por las ventanas, sus animaciones se pausan (styles.css, data-cubierta).
  const cubierta = escenaCubierta(ventanas, movil, menu);
  useEffect(() => {
    document.documentElement.toggleAttribute('data-cubierta', cubierta);
  }, [cubierta]);

  useEffect(() => {
    const medir = () => {
      setMovil(esMovil());
      setVentanas((vs) => {
        const nuevas = vs.map((v) => acomodar(v, pantalla()));
        return nuevas.every((v, i) => v === vs[i]) ? vs : nuevas;
      });
    };
    window.addEventListener('resize', medir);
    return () => window.removeEventListener('resize', medir);
  }, []);

  // Quién tenía el foco al desplegar algo: al cerrarlo sin elegir nada, el foco vuelve ahí.
  const abridor = useRef(null);
  const alternar = useCallback((m) => {
    // Con otro menú ya desplegado, el que vale es quien abrió el primero o el botón que se usó ahora.
    const quien = document.activeElement;
    const enMenu = Boolean(quien?.closest('.popover, .actividades'));
    if (quien !== document.body && !enMenu) abridor.current = quien;
    else if (!document.querySelector('.popover, .actividades')) abridor.current = null;
    setMenu((actual) => (actual === m ? null : m));
  }, []);
  // Como en GNOME, al desplegar algo los avisos se guardan: siguen en el calendario.
  const conMenu = useRef(false);
  useEffect(() => {
    conMenu.current = Boolean(menu);
    if (menu) setAvisos([]);
  }, [menu]);

  // ----- ventanas ------------------------------------------------------------------------
  const abrir = useCallback((app, extra = {}) => {
    const id = extra.id || app;
    // En el teléfono una ventana llena la pantalla bajo la barra, justo donde sale el aviso:
    // al abrirla, los avisos se guardan en el calendario, como al desplegar un menú (#14).
    if (esMovil() && app !== 'inicio') setAvisos([]);
    setVentanas((vs) => {
      zTope.current += 1;
      const ya = vs.find((v) => v.id === id);
      if (ya) return vs.map((v) => (v.id === id ? { ...v, min: false, z: zTope.current, datos: extra.datos ?? v.datos } : v));
      const base = APPS[app] || {};
      const abiertas = vs.filter((v) => !v.min).length;
      const lugar = ubicar({ w: extra.w || base.w, h: base.h === null ? null : extra.h || base.h, esInicio: app === 'inicio' }, abiertas, pantalla());
      return [
        ...vs,
        {
          id,
          app,
          titulo: extra.titulo || base.titulo,
          tono: base.tono || 'claro',
          tarjeta: base.tarjeta,
          datos: extra.datos,
          ...lugar,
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

  // Archivos con una búsqueda hecha. Un objeto nuevo cada vez: pedir dos veces lo mismo también vuelve a buscar.
  const buscarEnArchivos = (q) => abrir('proyectos', { datos: { q } });

  // La ficha siguiente toma el lugar de esta, para no apilar una ventana por proyecto. Si ya estaba abierta, pasa adelante.
  const cambiarProyecto = (id, slug) => {
    abrirProyecto(slug);
    setVentanas((vs) => {
      const esta = vs.find((v) => v.id === id);
      if (!esta) return vs;
      const { x, y, w, h, wIdeal, hIdeal, suya, max } = esta;
      const estaba = ventanas.some((v) => v.id === `proyecto:${slug}`);
      return vs
        .filter((v) => v.id !== id)
        .map((v) => (v.id === `proyecto:${slug}` && !estaba ? { ...v, x, y, w, h, wIdeal, hIdeal, suya, max } : v));
    });
  };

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
      colocar: (id, lado) => setVentanas((vs) => vs.map((v) => (v.id === id ? colocar(v, lado, pantalla()) : v))),
      pedirMenu: (id, x, y) => {
        setDeVentana({ id, x, y });
        alternar('ventana');
      },
      mover: (id, x, y) => setVentanas((vs) => vs.map((v) => (v.id === id ? { ...v, x, y } : v))),
    }),
    [alternar],
  );

  const ventanaDelMenu = ventanas.find((v) => v.id === deVentana?.id);
  const visibles = ventanas.filter((v) => !v.min);
  const activa = visibles.reduce((a, v) => (!a || v.z > a.z ? v : a), null);

  // Lo que está adelante recibe el foco cuando lo que lo tenía desaparece.
  const activaId = activa?.id;
  const enfocarAdelante = useCallback(() => {
    const ventana = activaId && document.querySelector(`.ventana[data-ventana="${CSS.escape(activaId)}"]`);
    // Con el dedo va a la ventana y no a su campo: enfocarlo abriría el teclado del teléfono.
    const campo = !window.matchMedia('(pointer: coarse)').matches && ventana?.querySelector('[data-autofoco="siempre"]');
    (campo || ventana || document.querySelector('.barra-actividades'))?.focus({ preventScroll: true });
  }, [activaId]);

  // Al cerrar lo desplegado, lo que tenía el foco desaparece y el navegador lo deja en la página: vuelve a
  // quien lo abrió o, si ya no está o se eligió algo en Actividades, a la ventana de adelante.
  const menuAntes = useRef(null);
  useEffect(() => {
    const antes = menuAntes.current;
    menuAntes.current = menu;
    if (!antes || menu || !encendida || document.activeElement !== document.body) return;
    if (abridor.current?.isConnected) abridor.current.focus({ preventScroll: true });
    else enfocarAdelante();
  }, [menu, encendida, enfocarAdelante]);

  // Al cerrar o minimizar la última ventana (con Esc, con sus botones o con `exit`), el foco vuelve a su botón
  // del dock y no se pierde en la página (#16); si queda otra, la toma esa ventana (Ventana.jsx).
  const activaAntes = useRef(null);
  useEffect(() => {
    const antes = activaAntes.current;
    activaAntes.current = activa;
    if (!antes || activa || menu || !encendida) return;
    const foco = document.activeElement;
    if (foco !== document.body && !foco.closest('.ventana')) return;
    const boton = document.querySelector(`.dock [data-grupo="${grupoDe(antes.app)}"]`) || document.querySelector('.dock .dock-grilla');
    boton?.focus({ preventScroll: true });
  }, [activa, menu, encendida]);

  // Esc cierra primero lo desplegado y después la ventana de adelante.
  useEffect(() => {
    const tecla = (e) => {
      // Un Esc durante una composición (IME) es del editor del teclado, no cierra nada.
      if (e.key !== 'Escape' || enComposicion(e)) return;
      // Una ventana con un borrador (Correo nuevo con texto) se marca con data-borrador: Esc no
      // la cierra, esté donde esté el foco, y le avisa para que diga cómo descartarlo.
      const seccion = activa && document.querySelector(`.ventana[data-ventana="${CSS.escape(activa.id)}"]`);
      const accion = queHaceEsc({ menu, activa, borrador: Boolean(seccion?.hasAttribute('data-borrador')) });
      if (accion === 'menu') setMenu(null);
      else if (accion === 'retener') seccion.dispatchEvent(new CustomEvent('esc-retenido'));
      else if (accion === 'cerrar') acciones.cerrar(activa.id);
    };
    window.addEventListener('keydown', tecla);
    return () => window.removeEventListener('keydown', tecla);
  }, [menu, activa, acciones]);

  useEffect(() => {
    const frenar = (e) => enterRepetido(e) && e.preventDefault();
    window.addEventListener('keydown', frenar, true);
    return () => window.removeEventListener('keydown', frenar, true);
  }, []);

  // La tecla Super sola (sin combinarla con otra) abre y cierra Actividades, como en GNOME.
  useEffect(() => {
    if (!encendida) return undefined;
    const escuchas = Object.entries(superSola(() => alternar('actividades')));
    // En la captura: un clic que alguien detiene también cuenta como otra cosa.
    escuchas.forEach(([evento, f]) => window.addEventListener(evento, f, { capture: true, passive: true }));
    return () => escuchas.forEach(([evento, f]) => window.removeEventListener(evento, f, true));
  }, [alternar, encendida]);

  // ----- avisos ------------------------------------------------------------------------
  const cerrarAviso = useCallback((id) => setAvisos((as) => as.filter((a) => a.id !== id)), []);
  // En el teléfono, una ventana abierta (que no sea la tarjeta de Bienvenida) llena la pantalla.
  const ventanaPlena = useRef(false);
  useEffect(() => {
    ventanaPlena.current = ventanas.some((v) => !v.min && v.id !== 'inicio');
  }, [ventanas]);

  const avisar = useCallback((a) => {
    // En el teléfono, uno a la vez y por menos tiempo: tapan lo que uno está leyendo.
    const telefono = esMovil();
    setNotis((ns) => [a, ...ns.filter((x) => x.id !== a.id)]);
    // Sobre una ventana que llena la pantalla, el aviso va directo al calendario (#14).
    if (telefono && ventanaPlena.current) return;
    // Con algo desplegado, también: el aviso taparía el menú que se está usando.
    if (conMenu.current) return;
    setAvisos((as) => sumarAviso(as, a, telefono));
  }, []);

  // Un aviso nunca tapa la ventana de adelante (sus botones, lo que uno escribe): si se cruzan, se guarda en el
  // calendario. Se mide lo que hay en pantalla, sin las animaciones de entrada, que `offset*` no cuenta.
  useLayoutEffect(() => {
    const ventana = activaId && document.querySelector(`.ventana[data-ventana="${CSS.escape(activaId)}"]`);
    const pila = document.querySelector('.avisos');
    if (!ventana || !pila?.childElementCount) return;
    const cruza =
      ventana.offsetLeft < pila.offsetLeft + pila.offsetWidth &&
      pila.offsetLeft < ventana.offsetLeft + ventana.offsetWidth &&
      ventana.offsetTop < pila.offsetTop + pila.offsetHeight &&
      pila.offsetTop < ventana.offsetTop + ventana.offsetHeight;
    if (cruza) setAvisos([]);
  }, [avisos, activaId, ventanas]);

  const terminarArranque = useCallback(() => {
    setEncendida(true);
    try {
      sessionStorage.setItem('encendida', '1');
      localStorage.setItem(CLAVE_VISITA, '1');
    } catch {
      // Sin almacenamiento el arranque se puede ver de nuevo la próxima vez; no es grave.
    }
  }, []);

  const yaSaludo = useRef(false);
  const reiniciar = useCallback(() => {
    setMenu(null);
    setVentanas([]);
    setAvisos([]);
    yaSaludo.current = false;
    setEncendida(false);
  }, []);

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

  // ----- la dirección ------------------------------------------------------------------
  // Lo que pide la dirección con que se entró (`#supermcp`), hasta que se abre o se sabe que no existe.
  const pendiente = useRef(window.location.hash);
  const atender = useCallback(() => {
    const pide = loQuePide(pendiente.current, todos, github.cargando);
    if (pide?.espera) return;
    pendiente.current = '';
    if (pide?.proyecto) abrirProyecto(pide.proyecto);
    else if (pide?.app) abrir(pide.app);
  }, [todos, github.cargando, abrir, abrirProyecto]);
  useEffect(() => {
    if (encendida && pendiente.current) atender();
  }, [encendida, atender]);
  useEffect(() => {
    const cambio = () => {
      pendiente.current = window.location.hash;
      if (encendida) atender();
    };
    window.addEventListener('hashchange', cambio);
    return () => window.removeEventListener('hashchange', cambio);
  }, [encendida, atender]);
  // Y al revés: la dirección sigue a la ventana de adelante, sin llenar el historial del navegador.
  useEffect(() => {
    if (!encendida || pendiente.current) return;
    const nueva = direccionDe(activa);
    if (window.location.hash !== nueva) window.history.replaceState(null, '', nueva || window.location.pathname + window.location.search);
  }, [encendida, activa]);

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
    reiniciar,
    cerrar: () => acciones.cerrar('terminal'),
  };

  const contenido = (v) => {
    switch (v.app) {
      case 'inicio':
        return <Inicio abrir={abrir} hora={horaSantiago(ahora)} />;
      case 'proyectos':
        return <Proyectos todos={todos} cargandoGithub={github.cargando} abrirProyecto={abrirProyecto} pedido={v.datos} />;
      case 'proyecto':
        return (
          <Proyecto
            p={todos.find((p) => p.slug === v.datos)}
            siguiente={siguienteProyecto(v.datos, todos)}
            irA={(slug) => cambiarProyecto(v.id, slug)}
            buscar={buscarEnArchivos}
          />
        );
      case 'terminal':
        return <Terminal ctx={ctxTerminal} />;
      case 'notas':
        return <Notas />;
      case 'acerca':
        return <Acerca abrir={abrir} abrirProyecto={abrirProyecto} buscar={buscarEnArchivos} />;
      case 'contacto':
        return <Correo />;
      default:
        return null;
    }
  };

  const abrirDesdeDock = (id) => {
    setMenu(null);
    abrir(id);
  };

  return (
    <div className="compu" data-movil={movil || undefined} data-menu={menu || undefined}>
      <Escena fase={fase} avance={avance} />

      <header className="barra">
        <button
          type="button"
          className={`barra-boton barra-actividades ${menu === 'actividades' ? 'abierta' : ''}`}
          onClick={() => alternar('actividades')}
          aria-label="Actividades"
          aria-expanded={menu === 'actividades'}
        >
          <span className="barra-espacio activo" />
          <span className="barra-espacio" />
          <span className="barra-espacio" />
        </button>
        <button
          type="button"
          className={`barra-boton barra-reloj ${menu === 'calendario' ? 'abierta' : ''}`}
          onClick={() => alternar('calendario')}
          aria-expanded={menu === 'calendario'}
          aria-label={
            // Empieza con lo que se ve (WCAG 2.5.3): en el teléfono la fecha va oculta y se ve solo la hora.
            movil
              ? `${horaSantiago(ahora)}, ${fechaSantiago(ahora)}, Santiago. Calendario y avisos`
              : `${fechaSantiago(ahora)} ${horaSantiago(ahora)}, Santiago. Calendario y avisos`
          }
        >
          <span className="barra-fecha">{fechaSantiago(ahora)}</span>
          <time dateTime={ahora.toISOString()}>{horaSantiago(ahora)}</time>
          {notis.length > 0 && menu !== 'calendario' && <span className="barra-pendiente" aria-hidden="true" />}
        </button>
        <button
          type="button"
          className={`barra-boton barra-estado ${menu === 'ajustes' ? 'abierta' : ''}`}
          onClick={() => alternar('ajustes')}
          aria-expanded={menu === 'ajustes'}
          aria-label={`Ajustes rápidos. Luz: ${NOMBRE_FASE[fase]}${faseManual ? '' : ', automática'}`}
          title="Luz de la escena y reiniciar"
        >
          <IconoFase fase={fase} />
          <Red />
          <Volumen />
          <Bateria />
        </button>
      </header>

      {!movil && (
        // Un landmark propio, como el dock: así el lector de pantalla los encuentra y no quedan
        // fuera de toda región (axe, `region`). El nav no lleva estilo: la lista se ubica igual.
        <nav className="escritorio-nav" aria-label="Proyectos en el escritorio">
          <ul className="escritorio-iconos">
            {curados.map((p) => (
              <li key={p.slug}>
                <button type="button" className="icono-escritorio" onClick={() => abrirProyecto(p.slug)}>
                  <span className="icono-escritorio-carpeta">
                    <Carpeta emblema={p.codigo ? (p.sitio ? 'red' : undefined) : 'candado'} />
                  </span>
                  <span className="icono-escritorio-nombre">{p.nombre}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
      )}

      <main className="ventanas" aria-label={`La compu de ${perfil.nombrePila}`}>
        {ventanas.map((v) => (
          <Ventana key={v.id} v={v} activa={activa?.id === v.id} movil={movil} acciones={acciones} tono={v.tono}>
            {contenido(v)}
          </Ventana>
        ))}
      </main>

      {menu && menu !== 'actividades' && (
        <div className="velo" onPointerDown={() => setMenu(null)} onContextMenu={(e) => e.preventDefault()} aria-hidden="true" />
      )}
      {menu === 'ventana' && ventanaDelMenu && (
        <MenuVentana v={ventanaDelMenu} x={deVentana.x} y={deVentana.y} pantalla={pantalla()} acciones={acciones} cerrar={() => setMenu(null)} />
      )}
      {menu === 'calendario' && <Calendario ahora={ahora} fase={fase} notis={notis} limpiar={() => setNotis([])} />}
      {menu === 'ajustes' && (
        <AjustesRapidos fase={fase} faseManual={faseManual} setFaseManual={setFaseManual} reiniciar={reiniciar} />
      )}
      {menu === 'actividades' && (
        <Actividades
          apps={LISTA_APPS}
          enlaces={DOCK_ENLACES}
          ventanas={ventanas}
          iconoDe={iconoDe}
          todos={todos}
          abrir={(...que) => {
            abridor.current = null;
            abrir(...que);
          }}
          abrirProyecto={(slug) => {
            abridor.current = null;
            abrirProyecto(slug);
          }}
          cerrarVentana={acciones.cerrar}
          cerrar={() => setMenu(null)}
        />
      )}

      <Avisos avisos={avisos} cerrar={cerrarAviso} enfocarAdelante={enfocarAdelante} />

      <nav className="dock" aria-label="Dock">
        {DOCK.map((id) => {
          const Icono = APPS[id].icono;
          const suyas = ventanas.filter((v) => grupoDe(v.app) === id);
          const alFrente = activa && grupoDe(activa.app) === id && !menu;
          return (
            <button
              key={id}
              type="button"
              className={`dock-app ${alFrente ? 'al-frente' : ''}`}
              onClick={() => abrirDesdeDock(id)}
              aria-label={APPS[id].nombre}
              data-grupo={id}
            >
              <Icono />
              <span className="dock-nombre" aria-hidden="true">
                {APPS[id].nombre}
              </span>
              {suyas.length > 0 && (
                <span className="dock-puntos" aria-hidden="true">
                  {suyas.slice(0, 4).map((v) => (
                    <span key={v.id} />
                  ))}
                </span>
              )}
            </button>
          );
        })}
        <span className="dock-separador" aria-hidden="true" />
        {DOCK_ENLACES.map((d) => {
          const Icono = d.icono;
          return (
            <a key={d.id} className="dock-app dock-enlace" href={d.href} target="_blank" rel="noreferrer" aria-label={`${d.titulo} (se abre en otra pestaña)`}>
              <Icono />
              <span className="dock-nombre" aria-hidden="true">
                {d.titulo}
              </span>
            </a>
          );
        })}
        <button
          type="button"
          className={`dock-app dock-grilla ${menu === 'actividades' ? 'al-frente' : ''}`}
          onClick={() => alternar('actividades')}
          aria-label="Mostrar aplicaciones"
          aria-expanded={menu === 'actividades'}
        >
          <IconoAplicaciones />
          <span className="dock-nombre" aria-hidden="true">
            Mostrar aplicaciones
          </span>
        </button>
      </nav>

      {!encendida && <Arranque alTerminar={terminarArranque} fase={fase} quieto={sinMovimiento()} />}
    </div>
  );
}
