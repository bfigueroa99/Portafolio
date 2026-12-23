import { useId } from 'react';

// Íconos al estilo de GNOME (Adwaita): formas libres con volumen suave, no cuadrados iguales
// como en macOS. Los de GitHub y LinkedIn son "apps web" y conservan su marca.

const Svg = ({ children }) => (
  <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

export const IconoInicio = () => (
  <Svg>
    <circle cx="32" cy="33" r="27" fill="#1e1e22" />
    <circle cx="32" cy="31" r="27" fill="#2d2d33" />
    <circle cx="32" cy="31" r="26.5" fill="none" stroke="rgba(255,255,255,.12)" />
    <text x="32" y="43" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize="32" fill="#62a0ea">
      B
    </text>
  </Svg>
);

export const IconoArchivos = () => (
  <Svg>
    <path d="M6 15a5 5 0 0 1 5-5h13.5a4 4 0 0 1 2.8 1.2L31 15h22a5 5 0 0 1 5 5v6H6Z" fill="#1c71d8" />
    <path d="M6 23a3 3 0 0 1 3-3h46a3 3 0 0 1 3 3v26a6 6 0 0 1-6 6H12a6 6 0 0 1-6-6Z" fill="#3584e4" />
    <path d="M6 23a3 3 0 0 1 3-3h46a3 3 0 0 1 3 3v22H6Z" fill="#62a0ea" />
    <path d="M9 20h46a3 3 0 0 1 3 3v1H6v-1a3 3 0 0 1 3-3Z" fill="#99c1f1" />
  </Svg>
);

export const IconoTerminal = () => (
  <Svg>
    <rect x="5" y="10" width="54" height="46" rx="8" fill="#3d3846" />
    <rect x="5" y="8" width="54" height="44" rx="8" fill="#5e5c64" />
    <rect x="8" y="11" width="48" height="38" rx="5.5" fill="#1e1e22" />
    <path d="M16 23l7 5.5-7 5.5" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M27 36h11" stroke="#62a0ea" strokeWidth="3.2" strokeLinecap="round" />
  </Svg>
);

export const IconoNotas = () => (
  <Svg>
    <path d="M15 9h23l13 13v32a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V13a4 4 0 0 1 4-4Z" fill="#deddda" transform="translate(0 2)" />
    <path d="M15 8h23l13 13v32a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V12a4 4 0 0 1 4-4Z" fill="#fff" />
    <path d="M38 8v9a4 4 0 0 0 4 4h9Z" fill="#c0bfbc" />
    <path d="M18 29h22M18 36h22M18 43h13" stroke="#9a9996" strokeWidth="2.6" strokeLinecap="round" />
    <g transform="rotate(40 46 42)">
      <rect x="42" y="22" width="8" height="26" rx="1.5" fill="#f6d32d" />
      <rect x="42" y="22" width="8" height="5" rx="1.5" fill="#e66100" />
      <path d="M42 48h8l-4 7Z" fill="#f9f06b" />
      <path d="M45 53h2l-1 2Z" fill="#241f31" />
    </g>
  </Svg>
);

// El recorte lleva un id propio en cada copia: el ícono sale a la vez en el dock, en Actividades y en su ventana.
export const IconoAcerca = () => {
  const recorte = useId();
  return (
    <Svg>
      <defs>
        <clipPath id={recorte}>
          <circle cx="32" cy="31" r="26" />
        </clipPath>
      </defs>
      <circle cx="32" cy="33" r="26" fill="#1a5fb4" />
      <circle cx="32" cy="31" r="26" fill="#3584e4" />
      <g clipPath={`url(#${recorte})`}>
        <circle cx="32" cy="25" r="9.5" fill="#fff" />
        <path d="M12 58c0-12 9-20 20-20s20 8 20 20Z" fill="#fff" />
      </g>
    </Svg>
  );
};

export const IconoCorreo = () => (
  <Svg>
    <rect x="7" y="16" width="50" height="36" rx="5" fill="#c0bfbc" />
    <rect x="7" y="14" width="50" height="36" rx="5" fill="#fff" />
    <path d="M8.5 17.5 32 34l23.5-16.5" fill="none" stroke="#3584e4" strokeWidth="3" strokeLinejoin="round" />
    <path d="M8.5 47 25 31M55.5 47 39 31" stroke="#deddda" strokeWidth="2" />
  </Svg>
);

export const IconoGithub = () => (
  <Svg>
    <circle cx="32" cy="33" r="26" fill="#0d1117" />
    <circle cx="32" cy="31" r="26" fill="#24292f" />
    <path
      transform="translate(14 13) scale(1.5)"
      fill="#fff"
      d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z"
    />
  </Svg>
);

export const IconoLinkedin = () => (
  <Svg>
    <rect x="7" y="9" width="50" height="50" rx="10" fill="#004182" />
    <rect x="7" y="7" width="50" height="50" rx="10" fill="#0a66c2" />
    <path
      fill="#fff"
      transform="translate(15 13) scale(1.42)"
      d="M4 9h3.5v11H4zM5.75 3.5a2 2 0 1 1 0 4 2 2 0 0 1 0-4zM9.5 9H13v1.6c.5-.9 1.7-1.85 3.5-1.85 3.7 0 4.5 2.4 4.5 5.6V20h-3.5v-5c0-1.2 0-2.8-1.75-2.8S13 13.5 13 14.9V20H9.5z"
    />
  </Svg>
);

// "Mostrar aplicaciones": la grilla de puntos del dock de Ubuntu.
export const IconoAplicaciones = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    {[0, 1, 2].flatMap((f) =>
      [0, 1, 2].map((c) => <rect key={`${f}${c}`} x={17 + c * 12} y={17 + f * 12} width="6" height="6" rx="1.5" fill="currentColor" />),
    )}
  </svg>
);

// Una carpeta pequeña para el escritorio y Archivos: así se ve un proyecto en Linux.
export const Carpeta = ({ emblema }) => (
  <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <path d="M4 14a5 5 0 0 1 5-5h14a4 4 0 0 1 2.8 1.2L30 14h25a5 5 0 0 1 5 5v5H4Z" fill="#1c71d8" />
    <path d="M4 22a3 3 0 0 1 3-3h50a3 3 0 0 1 3 3v28a6 6 0 0 1-6 6H10a6 6 0 0 1-6-6Z" fill="#3584e4" />
    <path d="M4 22a3 3 0 0 1 3-3h50a3 3 0 0 1 3 3v24H4Z" fill="#62a0ea" />
    {emblema === 'candado' && (
      <g transform="translate(40 37)">
        <circle cx="9" cy="9" r="10" fill="#241f31" />
        <rect x="4.5" y="8" width="9" height="6.5" rx="1.2" fill="#fff" />
        <path d="M6.5 8V6.5a2.5 2.5 0 0 1 5 0V8" fill="none" stroke="#fff" strokeWidth="1.6" />
      </g>
    )}
    {emblema === 'red' && (
      <g transform="translate(40 37)">
        <circle cx="9" cy="9" r="10" fill="#241f31" />
        <circle cx="9" cy="9" r="5.5" fill="none" stroke="#fff" strokeWidth="1.5" />
        <path d="M3.5 9h11M9 3.5c-2.5 3-2.5 8 0 11M9 3.5c2.5 3 2.5 8 0 11" fill="none" stroke="#fff" strokeWidth="1.3" />
      </g>
    )}
  </svg>
);

// Íconos simbólicos (monocromos, como los de la barra de GNOME).
const Simbolico = ({ children, size = 16 }) => (
  <svg viewBox="0 0 16 16" width={size} height={size} aria-hidden="true" focusable="false">
    {children}
  </svg>
);

// La flecha de los enlaces que salen del sitio. Quien no la ve la escucha.
export const EnOtraPestana = () => <span className="visualmente-oculto"> (se abre en otra pestaña)</span>;

export const Externo = () => (
  <>
    <Simbolico size={14}>
      <path d="M9 3h4v4M13 3 7.5 8.5M12 9.5V13H3V4h3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </Simbolico>
    <EnOtraPestana />
  </>
);

export const Candado = () => (
  <Simbolico size={13}>
    <rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </Simbolico>
);

export const Copiar = () => (
  <Simbolico size={14}>
    <rect x="5" y="5" width="8.5" height="8.5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10.5 3.5V3A1.5 1.5 0 0 0 9 1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </Simbolico>
);

export const Red = () => (
  <Simbolico>
    <path d="M8 13.5 1 6.2a10 10 0 0 1 14 0Z" fill="currentColor" />
  </Simbolico>
);

export const Volumen = () => (
  <Simbolico>
    <path d="M2 6h3l4-3.5v11L5 10H2Z" fill="currentColor" />
    <path d="M11 5.2a4 4 0 0 1 0 5.6M12.8 3.4a6.5 6.5 0 0 1 0 9.2" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
  </Simbolico>
);

export const Bateria = () => (
  <Simbolico>
    <rect x="5" y="1.5" width="6" height="1.5" rx=".5" fill="currentColor" />
    <rect x="4" y="3" width="8" height="11.5" rx="1.6" fill="currentColor" />
  </Simbolico>
);

export const Apagar = () => (
  <Simbolico>
    <path d="M8 1.5v6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M4.6 3.6a5.5 5.5 0 1 0 6.8 0" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </Simbolico>
);

export const Lupa = () => (
  <Simbolico>
    <circle cx="6.8" cy="6.8" r="4.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
    <path d="m10.2 10.2 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </Simbolico>
);

export const Atras = () => (
  <Simbolico>
    <path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </Simbolico>
);

export const Adelante = () => (
  <Simbolico>
    <path d="m6 3 5 5-5 5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </Simbolico>
);

export const Inicio = () => (
  <Simbolico>
    <path d="M2 7.5 8 2.5l6 5V14H9.8v-4H6.2v4H2Z" fill="currentColor" />
  </Simbolico>
);

export const Estrella = () => (
  <Simbolico>
    <path d="m8 1.8 1.9 3.9 4.3.6-3.1 3 .7 4.3L8 11.6l-3.8 2 .7-4.3-3.1-3 4.3-.6Z" fill="currentColor" />
  </Simbolico>
);

export const Globo = () => (
  <Simbolico>
    <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.4" />
    <path d="M2 8h12M8 2c-2.6 3.3-2.6 8.7 0 12M8 2c2.6 3.3 2.6 8.7 0 12" fill="none" stroke="currentColor" strokeWidth="1.2" />
  </Simbolico>
);

export const CarpetaSimbolica = () => (
  <Simbolico>
    <path d="M1.5 3.5A1.5 1.5 0 0 1 3 2h3.4l1.6 1.6H13A1.5 1.5 0 0 1 14.5 5v7.5A1.5 1.5 0 0 1 13 14H3a1.5 1.5 0 0 1-1.5-1.5Z" fill="currentColor" />
  </Simbolico>
);

export const IconoFase = ({ fase }) => {
  if (fase === 'noche') {
    return (
      <Simbolico>
        <path d="M12.5 10.2A5.5 5.5 0 0 1 5.8 3.5a5.5 5.5 0 1 0 6.7 6.7Z" fill="currentColor" />
      </Simbolico>
    );
  }
  if (fase === 'dia') {
    return (
      <Simbolico>
        <circle cx="8" cy="8" r="3" fill="currentColor" />
        <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6 13 13M3 13l1.4-1.4M11.6 4.4 13 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </Simbolico>
    );
  }
  // Amanecer y arrebol: el sol a medias sobre la cordillera.
  return (
    <Simbolico>
      <path d="M4 11a4 4 0 0 1 8 0Z" fill="currentColor" />
      <path d="M1 13.5 5 9l2 2 2.5-3 5.5 5.5Z" fill="currentColor" opacity=".55" />
      <path d="M8 2.5v2M3.2 5l1.2 1.2M12.8 5l-1.2 1.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </Simbolico>
  );
};

export const Campana = () => (
  <Simbolico size={40}>
    <path d="M8 1.8a4 4 0 0 0-4 4v3.4L2.6 11.4v.8h10.8v-.8L12 9.2V5.8a4 4 0 0 0-4-4Z" fill="currentColor" />
    <path d="M6.3 13.2a1.8 1.8 0 0 0 3.4 0Z" fill="currentColor" />
  </Simbolico>
);
