import { useId } from 'react';

// Miniaturas de los proyectos, dibujadas en SVG. Dos de los proyectos son privados, uno es un
// trabajo para un cliente (Brunell.io) y otro, la tesis (Media Master), así que no hay capturas que
// mostrar: cada dibujo resume qué hace. Los de código público siguen el mismo estilo y no pesan como una captura.

const Marco = ({ fondo, children, etiqueta }) => (
  <svg viewBox="0 0 320 200" role="img" aria-label={etiqueta} preserveAspectRatio="xMidYMid slice">
    <rect width="320" height="200" fill={fondo} />
    {children}
  </svg>
);

const mono = 'JetBrains Mono, ui-monospace, monospace';
const sans = 'Inter, system-ui, sans-serif';

// La cabecera de una ventana de GNOME: el título al centro y los botones a la derecha.
const Cabecera = ({ titulo, fondo = '#1d1d20', tinta = '#ffffff' }) => (
  <g>
    <rect x="0" y="0" width="320" height="24" fill={fondo} />
    <text x="160" y="15.5" textAnchor="middle" fontFamily={sans} fontSize="9" fontWeight="700" fill={tinta}>
      {titulo}
    </text>
    {[276, 292, 308].map((x) => (
      <circle key={x} cx={x} cy="12" r="5.5" fill={tinta} opacity=".14" />
    ))}
    <path d="M273.5 13.5h5M289.5 9.5h5v5h-5ZM305.8 9.8l4.4 4.4M310.2 9.8l-4.4 4.4" stroke={tinta} strokeWidth="1.1" fill="none" opacity=".8" />
  </g>
);

// El prompt de bash en Ubuntu, con el azul del acento en vez del verde.
const Prompt = ({ y, orden }) => (
  <text x="16" y={y}>
    <tspan fill="#62a0ea" fontWeight="700">benjamin@santiago</tspan>
    <tspan fill="#ffffff">:</tspan>
    <tspan fill="#99c1f1" fontWeight="700">~</tspan>
    <tspan fill="#ffffff">$ {orden}</tspan>
  </text>
);

function Supermcp() {
  const filas = [
    ['✓', 'fs', 'stdio', '16 herramientas'],
    ['✓', 'git', 'stdio', '14 herramientas'],
    ['✓', 'web', 'stdio', '25 herramientas'],
    ['✓', 'skillsf99', 'local', '700+ skills'],
    ['✓', 'gimp', 'stdio', '40 herramientas'],
  ];
  return (
    <Marco fondo="#1d1d20" etiqueta="supermcp status: cinco conectores en verde">
      <Cabecera titulo="benjamin@santiago: ~" />
      <g fontFamily={mono} fontSize="10.5">
        <Prompt y={46} orden="supermcp status" />
        {filas.map(([ok, n, t, h], i) => (
          <g key={n} transform={`translate(0 ${66 + i * 17})`}>
            <text x="16" fill="#62a0ea">{ok}</text>
            <text x="30" fill="#e9ebee">{n}</text>
            <text x="92" fill="#9a9996">{t}</text>
            <text x="148" fill="#d3d7cf">{h}</text>
          </g>
        ))}
        <text x="16" y="166" fill="#9a9996">guardia: nada escribe sin aprobación</text>
        <Prompt y={186} />
        <rect x="148" y="177" width="7" height="12" fill="#ffffff" className="cursor" />
      </g>
    </Marco>
  );
}

function Skillsf99({ proyecto }) {
  const areas = ['pruebas', 'revisión', 'seguridad', 'frontend', 'agentes'];
  const filas = [
    ['elegir-skills', 'claude-code'],
    ['elegir-modelo', 'claude-code'],
    ['crear-loop', 'agentes'],
    ['test-driven-development', 'pruebas'],
    ['accessibility-review', 'diseño'],
  ];
  return (
    <Marco fondo="#f6f5f0" etiqueta="El catálogo de skillsf99, ordenado por áreas">
      <text x="16" y="28" fontFamily={mono} fontSize="11" fill="#1b1d21" fontWeight="600">
        CATALOGO.md
      </text>
      <text x="304" y="28" textAnchor="end" fontFamily={mono} fontSize="10" fill="#8a8d93">
        {`${proyecto.cifras[0][0]} skills`}
      </text>
      {areas.map((a, i) => (
        <g key={a} transform={`translate(${16 + i * 58.5} 40)`}>
          <rect width="54" height="17" rx="8.5" fill={i === 0 ? '#1b1d21' : '#e6e4dc'} />
          <text x="27" y="12" textAnchor="middle" fontFamily={sans} fontSize="9" fill={i === 0 ? '#62a0ea' : '#4b4e55'}>
            {a}
          </text>
        </g>
      ))}
      {filas.map(([n, a], i) => (
        <g key={n} transform={`translate(16 ${76 + i * 24})`}>
          <rect width="288" height="20" rx="5" fill="#fff" stroke="#e6e4dc" />
          <text x="9" y="13.5" fontFamily={mono} fontSize="9.5" fill="#1b1d21">
            {n}
          </text>
          <text x="226" y="13.5" textAnchor="end" fontFamily={sans} fontSize="9" fill="#8a8d93">
            {a}
          </text>
          <text x="279" y="13.5" textAnchor="end" fontFamily={mono} fontSize="9" fill="#1f9d6b">
            sha256 ✓
          </text>
        </g>
      ))}
    </Marco>
  );
}

function Brunell() {
  return (
    <Marco fondo="#101418" etiqueta="Un cuadro de video con detecciones y un panel de reportes">
      <rect x="10" y="10" width="196" height="180" rx="6" fill="#1b232b" />
      {/* Piso en perspectiva, como una cámara de seguridad. En su propio svg: recorta lo que se sale del cuadro. */}
      <svg x="10" y="109" width="196" height="75" viewBox="10 109 196 75" stroke="#2c3843" strokeWidth="1">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={`h${i}`} x1="10" x2="206" y1={110 + i * 16} y2={110 + i * 16} />
        ))}
        {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <line key={`v${i}`} x1={108 + (i - 4) * 10} y1="110" x2={108 + (i - 4) * 46} y2="190" />
        ))}
      </svg>
      <rect x="40" y="70" width="34" height="80" rx="3" fill="#3b4a58" />
      <rect x="124" y="96" width="62" height="40" rx="5" fill="#3b4a58" />
      <g fill="none" stroke="#62a0ea" strokeWidth="1.6">
        <rect x="36" y="64" width="42" height="90" />
        <rect x="120" y="90" width="70" height="50" />
      </g>
      <g fontFamily={mono} fontSize="8.5">
        <rect x="36" y="54" width="67" height="11" fill="#62a0ea" />
        <text x="39" y="62" fill="#101418">persona 0.94</text>
        <rect x="120" y="80" width="50" height="11" fill="#62a0ea" />
        <text x="123" y="88" fill="#101418">auto 0.88</text>
        <circle cx="22" cy="22" r="3.5" fill="#ff5f57" className="titila" />
        <text x="30" y="25" fill="#e9ebee">EN VIVO</text>
      </g>
      <rect x="214" y="10" width="96" height="180" rx="6" fill="#1b232b" />
      <text x="224" y="30" fontFamily={sans} fontSize="9.5" fill="#b9c0ca">
        Eventos por hora
      </text>
      {[38, 62, 48, 80, 104, 72, 90].map((h, i) => (
        <rect key={i} x={224 + i * 11} y={150 - h} width="7" height={h} rx="2" fill={i === 4 ? '#62a0ea' : '#4f6170'} />
      ))}
      <text x="224" y="172" fontFamily={mono} fontSize="9" fill="#7d8590">
        FastAPI · YOLO
      </text>
    </Marco>
  );
}

function MediaMaster() {
  return (
    <Marco fondo="#f3efe6" etiqueta="Una noticia y dos botones: real o falsa">
      <rect x="54" y="18" width="212" height="164" rx="12" fill="#fff" stroke="#e3ddd0" />
      <text x="70" y="40" fontFamily={sans} fontSize="9" fill="#8a7f6a" letterSpacing="1">
        NOTICIA 3 DE 5
      </text>
      <rect x="70" y="50" width="180" height="56" rx="6" fill="#e9e3d6" />
      <rect x="78" y="58" width="40" height="40" rx="4" fill="#cfc4ad" />
      <rect x="126" y="60" width="112" height="7" rx="3.5" fill="#7d7260" />
      <rect x="126" y="73" width="96" height="7" rx="3.5" fill="#7d7260" />
      <rect x="126" y="86" width="66" height="5" rx="2.5" fill="#b3a88f" />
      <text x="160" y="128" textAnchor="middle" fontFamily={sans} fontWeight="700" fontSize="15" fill="#1f1c17">
        ¿Real o falsa?
      </text>
      <rect x="70" y="142" width="86" height="26" rx="13" fill="#1f9d6b" />
      <text x="113" y="159" textAnchor="middle" fontFamily={sans} fontWeight="600" fontSize="11" fill="#fff">
        Real
      </text>
      <rect x="164" y="142" width="86" height="26" rx="13" fill="#e2574c" />
      <text x="207" y="159" textAnchor="middle" fontFamily={sans} fontWeight="600" fontSize="11" fill="#fff">
        Falsa
      </text>
    </Marco>
  );
}

// Ramas que salen del tronco y vuelven a él, con la cabeza de cada una y su nombre.
function GraphBranch() {
  const ramas = [
    { nombre: 'feature/login', color: '#ff8a4c', trazo: 'M84 112C112 112 112 60 142 60H214', commits: [150, 182], x: 214, y: 60 },
    { nombre: 'fix/rate-limit', color: '#2fe0a5', trazo: 'M54 112C82 112 82 158 112 158H200', commits: [120, 148, 174], x: 200, y: 158 },
    { nombre: 'main', color: '#62a0ea', trazo: 'M16 112H254', commits: [26, 54, 84, 128, 166, 206], x: 254, y: 112 },
  ];
  return (
    <Marco fondo="#0d1112" etiqueta="Tres ramas de un repositorio con sus commits; main es el tronco">
      <g fill="none" stroke="#fff" opacity=".07">
        <circle cx="236" cy="104" r="62" />
        <circle cx="236" cy="104" r="104" />
        <circle cx="236" cy="104" r="150" />
      </g>
      {ramas.map((r) => (
        <g key={r.nombre}>
          <path d={r.trazo} fill="none" stroke={r.color} strokeWidth="2.6" strokeLinecap="round" />
          {r.commits.map((x) => (
            <circle key={x} cx={x} cy={r.y} r="4.2" fill={r.color} />
          ))}
          <circle cx={r.x} cy={r.y} r="14" fill={r.color} opacity=".2" />
          <circle cx={r.x} cy={r.y} r="8" fill={r.color} />
          <text x={r.x} y={r.y - 20} textAnchor="middle" fontFamily={mono} fontSize="10" fill="#e9ebee">
            {r.nombre}
          </text>
        </g>
      ))}
      <text x="16" y="24" fontFamily={mono} fontSize="10" fill="#9a9996">
        en vivo
      </text>
      <circle cx="66" cy="20.5" r="3" fill="#2fe0a5" />
    </Marco>
  );
}

function Poliglota() {
  return (
    <Marco fondo="#2a1f5c" etiqueta="El camino de un mundo: tres niveles pasados, uno abierto y el jefe al final">
      <text x="20" y="34" fontFamily={sans} fontSize="17" fontWeight="800" fill="#fff">
        Aprende jugando
      </text>
      <text x="20" y="51" fontFamily={sans} fontSize="10" fill="#cfc6f5">
        Python · mundo 1
      </text>
      <path d="M44 122C70 82 88 82 106 108S146 146 168 116 208 82 230 106 262 126 278 112" fill="none" stroke="#5b4aa8" strokeWidth="5" strokeLinecap="round" />
      {[[44, 122], [106, 108], [168, 116]].map(([x, y]) => (
        <g key={x}>
          <circle cx={x} cy={y} r="15" fill="#dcf58f" />
          <path d={`M${x - 6} ${y}l4 4.5 8-9`} fill="none" stroke="#2a1f5c" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      ))}
      <circle cx="226" cy="103" r="19" fill="none" stroke="#dcf58f" strokeWidth="2" opacity=".6" />
      <circle cx="226" cy="103" r="15" fill="#fff" />
      <text x="226" y="107.5" textAnchor="middle" fontFamily={mono} fontSize="13" fontWeight="700" fill="#2a1f5c">
        4
      </text>
      <circle cx="280" cy="112" r="18" fill="#ff7a6b" />
      <text x="280" y="115.5" textAnchor="middle" fontFamily={sans} fontSize="10" fontWeight="700" fill="#2a1f5c">
        Jefe
      </text>
      <rect x="20" y="158" width="280" height="24" rx="7" fill="#1d1545" />
      <text x="32" y="174" fontFamily={mono} fontSize="10.5" fill="#cfc6f5">
        print(len(
        <tspan fill="#dcf58f">____</tspan>
        ))
      </text>
    </Marco>
  );
}

// Rondas inventadas: el dibujo muestra la idea, no las cifras de nadie.
function R6() {
  const rondas = [1, 0, 1, 1, 0, 0, 1, 0, 1];
  return (
    <Marco fondo="#161b26" etiqueta="Las rondas de una partida, ganadas y perdidas, y un consejo">
      <text x="16" y="28" fontFamily={sans} fontSize="11" fontWeight="700" fill="#aab3c2">
        Partida, ronda por ronda
      </text>
      {rondas.map((gano, i) => (
        <g key={i}>
          <rect x={16 + i * 32.5} y="40" width="28" height="28" rx="5" fill={gano ? '#2b6cb0' : '#2a3140'} />
          <text x={30 + i * 32.5} y="58.5" textAnchor="middle" fontFamily={mono} fontSize="11" fontWeight="700" fill={gano ? '#fff' : '#aab3c2'}>
            {i + 1}
          </text>
        </g>
      ))}
      <rect x="16" y="84" width="288" height="98" rx="8" fill="#1f2734" />
      <rect x="16" y="84" width="4" height="98" rx="2" fill="#f0605d" />
      <text x="32" y="106" fontFamily={sans} fontSize="12" fontWeight="700" fill="#fff">
        Mueres lejos de tu equipo
      </text>
      <rect x="32" y="118" width="256" height="8" rx="4" fill="#0f131c" />
      <rect x="32" y="118" width="174" height="8" rx="4" fill="#f0605d" />
      <path d="M150 114v16" stroke="#fff" strokeWidth="1.6" />
      <text x="32" y="146" fontFamily={sans} fontSize="10" fill="#aab3c2">
        Muertes sin venganza, contra tu promedio
      </text>
      <text x="32" y="168" fontFamily={sans} fontSize="10.5" fill="#e9ebee">
        <tspan fill="#ffa24c" fontWeight="700">Qué hacer: </tspan>
        juega cerca de un compañero
      </text>
    </Marco>
  );
}

function Portafolio() {
  const cielo = useId();
  return (
    <Marco fondo="#2f3b72" etiqueta="Este escritorio sobre la cordillera">
      <defs>
        <linearGradient id={cielo} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#28336a" />
          <stop offset="1" stopColor="#ee987b" />
        </linearGradient>
      </defs>
      <rect width="320" height="200" fill={`url(#${cielo})`} />
      <path d="M0 132 40 104 70 116 112 78 140 98 176 84 214 60 250 96 286 88 320 110V200H0Z" fill="#a86f8a" />
      <path d="M104 86 112 78 120 88ZM206 68 214 60 224 72ZM170 90 176 84 182 92Z" fill="#ffc7b6" />
      <path d="M0 150 60 138 130 146 200 136 260 144 320 138V200H0Z" fill="#584262" />
      <path d="M150 170V96l4-6 4 6v74Z" fill="#33293f" />
      {/* La barra negra de GNOME arriba y el dock de Ubuntu a la izquierda. */}
      <rect x="0" y="0" width="320" height="9" fill="#000" />
      <rect x="4" y="3.2" width="9" height="2.6" rx="1.3" fill="#fff" />
      <rect x="152" y="3.2" width="16" height="2.6" rx="1.3" fill="#fff" opacity=".85" />
      <rect x="0" y="9" width="22" height="191" fill="rgba(18,18,22,.78)" />
      {['#2d2d33', '#3584e4', '#5e5c64', '#ffffff', '#3584e4', '#f6f5f4'].map((c, i) => (
        <rect key={i} x="5" y={16 + i * 17} width="12" height="12" rx={i === 0 || i === 4 ? 6 : 3} fill={c} />
      ))}
      <rect x="36" y="34" width="116" height="80" rx="6" fill="#fafafb" />
      <rect x="36" y="34" width="116" height="12" rx="6" fill="#ebebed" />
      <rect x="36" y="40" width="116" height="6" fill="#ebebed" />
      {[132, 140, 148].map((x) => (
        <circle key={x} cx={x - 6} cy="40" r="2.6" fill="#d5d5d8" />
      ))}
      <rect x="46" y="56" width="80" height="9" rx="2" fill="#1e1e22" />
      <rect x="46" y="70" width="50" height="5" rx="2" fill="#8a8d93" />
      <rect x="46" y="90" width="34" height="12" rx="6" fill="#1c71d8" />
      <rect x="180" y="50" width="112" height="74" rx="6" fill="#1d1d20" />
      {[266, 274, 282].map((x) => (
        <circle key={x} cx={x} cy="57" r="2.4" fill="rgba(255,255,255,.18)" />
      ))}
      <text x="188" y="78" fontFamily={mono} fontSize="8.5" fill="#62a0ea" fontWeight="700">
        benjamin
        <tspan fill="#fff" fontWeight="400">:~$ help</tspan>
      </text>
      {[290, 290, 290].map((x, i) => (
        <rect key={i} x={x} y={18 + i * 26} width="20" height="16" rx="2" fill="#62a0ea" opacity=".95" />
      ))}
    </Marco>
  );
}

const COLOR_LENGUAJE = {
  Python: '#3572A5',
  JavaScript: '#f1e05a',
  TypeScript: '#3178c6',
  HTML: '#e34c26',
  CSS: '#563d7c',
  Ruby: '#701516',
  C: '#555555',
  'C++': '#f34b7d',
  Java: '#b07219',
  'Jupyter Notebook': '#DA5B0B',
};

export function VistaRepo({ nombre, lenguaje }) {
  const color = COLOR_LENGUAJE[lenguaje] || '#8a8d93';
  return (
    <Marco fondo="#14161a" etiqueta={`Repositorio ${nombre}`}>
      <rect x="16" y="16" width="288" height="168" rx="10" fill="#1b1e23" stroke="#2a2e35" />
      <path
        transform="translate(32 34) scale(.9)"
        fill="#7d8590"
        d="M2 2.5A2.5 2.5 0 0 1 4.5 0h8.75a.75.75 0 0 1 .75.75v12.5a.75.75 0 0 1-.75.75h-2.5a.75.75 0 0 1 0-1.5h1.75v-2h-8a1 1 0 0 0-.71 1.71.75.75 0 0 1-1.07 1.05A2.5 2.5 0 0 1 2 11.5Zm10.5-1h-8a1 1 0 0 0-1 1v6.71A2.5 2.5 0 0 1 4.5 9h8ZM5 12.25a.25.25 0 0 1 .25-.25h3.5a.25.25 0 0 1 .25.25v3.25a.25.25 0 0 1-.4.2l-1.45-1.09a.25.25 0 0 0-.3 0L5.4 15.7a.25.25 0 0 1-.4-.2Z"
      />
      <text x="52" y="46" fontFamily={mono} fontSize="13" fill="#e9ebee">
        {nombre.length > 26 ? `${nombre.slice(0, 25)}…` : nombre}
      </text>
      {[0, 1, 2].map((i) => (
        <rect key={i} x="32" y={74 + i * 18} width={[220, 180, 120][i]} height="7" rx="3.5" fill="#2a2e35" />
      ))}
      <circle cx="38" cy="160" r="5" fill={color} />
      <text x="50" y="164" fontFamily={sans} fontSize="11" fill="#b9c0ca">
        {lenguaje || 'Sin lenguaje'}
      </text>
    </Marco>
  );
}

const VISTAS = {
  supermcp: Supermcp,
  skillsf99: Skillsf99,
  brunell: Brunell,
  mediamaster: MediaMaster,
  graphbranch: GraphBranch,
  poliglota: Poliglota,
  r6: R6,
  portafolio: Portafolio,
};

export default function Vista({ proyecto }) {
  if (proyecto.repo) return <VistaRepo nombre={proyecto.nombre} lenguaje={proyecto.lenguaje} />;
  const V = VISTAS[proyecto.vista];
  return V ? <V proyecto={proyecto} /> : <VistaRepo nombre={proyecto.nombre} />;
}
