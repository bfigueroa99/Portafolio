import { useEffect, useRef, useState } from 'react';
import { buscarProyectos, cuantosHay } from '../buscar.js';
import { categorias, perfil } from '../datos.js';
import Vista from '../Vistas.jsx';
import { enComposicion } from '../teclas.js';
import { Adelante, Atras, Candado, CarpetaSimbolica, Estrella, Globo, Inicio, Lupa } from '../Iconos.jsx';

// Archivos, al estilo de Nautilus: lugares a la izquierda, barra de ruta arriba y la grilla.
// Cada categoría es una carpeta de ~/proyectos; los repos públicos viven en github.com.
const RUTA = {
  destacados: ['proyectos', 'destacados'],
  agentes: ['proyectos', 'ia-agentes'],
  fullstack: ['proyectos', 'full-stack'],
  frontend: ['proyectos', 'frontend'],
  github: [`github.com/${perfil.github}`],
};

const ICONO = { destacados: Estrella, github: Globo };

export default function Proyectos({ todos, cargandoGithub, abrirProyecto, pedido }) {
  const [historia, setHistoria] = useState({ pila: ['destacados'], i: 0 });
  const [buscando, setBuscando] = useState(false);
  const [q, setQ] = useState('');
  const cat = historia.pila[historia.i];

  const ir = (id) => {
    if (id === cat) return;
    setHistoria((h) => ({ pila: [...h.pila.slice(0, h.i + 1), id], i: h.i + 1 }));
  };
  // Una búsqueda que llega de otra ventana (una tecnología de «Acerca de mí» o de una ficha).
  useEffect(() => {
    if (!pedido) return;
    setHistoria((h) => (h.pila[h.i] === 'destacados' ? h : { pila: [...h.pila.slice(0, h.i + 1), 'destacados'], i: h.i + 1 }));
    setBuscando('pedida');
    setQ(pedido.q);
  }, [pedido]);

  // En el teléfono las categorías van en una fila que se desplaza: la elegida queda siempre a la vista.
  const lado = useRef(null);
  useEffect(() => {
    lado.current.querySelector('.activa')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [cat]);

  const moverHistoria = (d) => setHistoria((h) => ({ ...h, i: Math.min(Math.max(0, h.i + d), h.pila.length - 1) }));

  const de = (id) => (id === 'destacados' ? todos.filter((p) => !p.repo) : todos.filter((p) => p.categoria === id));
  const filtro = q.trim();
  const visibles = buscarProyectos(de(cat), filtro);
  const local = categorias.filter((c) => c.id !== 'github');

  return (
    <div className="finder">
      <nav ref={lado} className="finder-lado" aria-label="Lugares">
        <p className="finder-rotulo">
          <Inicio /> ~/proyectos
        </p>
        {local.map((c) => {
          const Icono = ICONO[c.id] || CarpetaSimbolica;
          return (
            <button
              key={c.id}
              type="button"
              className={`finder-cat ${cat === c.id ? 'activa' : ''}`}
              aria-pressed={cat === c.id}
              onClick={() => ir(c.id)}
            >
              <Icono />
              <span>{c.nombre}</span>
              <span className="finder-cuenta">{de(c.id).length}</span>
            </button>
          );
        })}
        <p className="finder-rotulo finder-rotulo--otro">Otras ubicaciones</p>
        <button
          type="button"
          className={`finder-cat ${cat === 'github' ? 'activa' : ''}`}
          aria-pressed={cat === 'github'}
          onClick={() => ir('github')}
        >
          <Globo />
          <span>github.com</span>
          <span className="finder-cuenta">{cargandoGithub ? '…' : de('github').length}</span>
        </button>
      </nav>

      <div className="finder-contenido">
        <div className="finder-herramientas">
          <div className="finder-nav">
            <button type="button" className="boton-icono" aria-label="Atrás" disabled={historia.i === 0} onClick={() => moverHistoria(-1)}>
              <Atras />
            </button>
            <button
              type="button"
              className="boton-icono"
              aria-label="Adelante"
              disabled={historia.i === historia.pila.length - 1}
              onClick={() => moverHistoria(1)}
            >
              <Adelante />
            </button>
          </div>
          {buscando ? (
            <input
              className="finder-busqueda"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Buscar en esta carpeta"
              aria-label="Buscar en esta carpeta"
              // Con una búsqueda ya hecha no se toma el foco: en el teléfono abriría el teclado sobre los resultados.
              autoFocus={buscando !== 'pedida'}
              onKeyDown={(e) => {
                if (enComposicion(e)) {
                  e.stopPropagation();
                  return;
                }
                if (e.key === 'Escape') {
                  e.stopPropagation();
                  setBuscando(false);
                  setQ('');
                }
              }}
            />
          ) : (
            <ol className="finder-ruta" aria-label="Ruta">
              {cat !== 'github' && (
                <li>
                  <Inicio />
                </li>
              )}
              {RUTA[cat].map((parte, i, todasLasPartes) => (
                <li key={parte} aria-current={i === todasLasPartes.length - 1 ? 'location' : undefined}>
                  {parte}
                </li>
              ))}
            </ol>
          )}
          <button
            type="button"
            className={`boton-icono ${buscando ? 'activo' : ''}`}
            aria-label="Buscar"
            aria-pressed={Boolean(buscando)}
            onClick={() => {
              setBuscando((b) => !b);
              setQ('');
            }}
          >
            <Lupa />
          </button>
        </div>

        <p className="visualmente-oculto" role="status">
          {filtro && cuantosHay(visibles.length)}
        </p>
        {visibles.length === 0 ? (
          <p className="finder-vacio">
            {filtro
              ? 'Nada coincide con la búsqueda.'
              : cat === 'github' && cargandoGithub
                ? 'Conectando con github.com…'
                : `GitHub no contestó. Mis repos públicos están en github.com/${perfil.github}.`}
          </p>
        ) : (
          <ul className="finder-grilla">
            {visibles.map((p, i) => (
              <li key={p.slug}>
                <button type="button" className="tarjeta" onClick={() => abrirProyecto(p.slug)} data-autofoco={i === 0 || undefined}>
                  <span className="tarjeta-vista">
                    <Vista proyecto={p} />
                  </span>
                  <span className="tarjeta-nombre">
                    {p.nombre}
                    {!p.codigo && (
                      <>
                        <Candado />
                        <span className="visualmente-oculto"> (código no público)</span>
                      </>
                    )}
                  </span>
                  <span className="tarjeta-linea">{p.linea}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        {visibles.some((p) => !p.codigo) && (
          // Qué pasa al abrir una carpeta con candado, antes de abrirla (#17, POR-7).
          <p className="finder-leyenda">
            <Candado /> Con candado: el código no es público. La ficha cuenta de qué se trata.
          </p>
        )}
      </div>
    </div>
  );
}
