// Íconos de las apps del dock, dibujados para este sitio. Cada uno es un cuadrado con
// esquinas suaves y su propio degradado, para que el dock se lea de un vistazo.

const Base = ({ id, de, a, children }) => (
  <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id={`g-${id}`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor={de} />
        <stop offset="1" stopColor={a} />
      </linearGradient>
    </defs>
    <rect x="2" y="2" width="60" height="60" rx="15" fill={`url(#g-${id})`} />
    <rect x="2.5" y="2.5" width="59" height="59" rx="14.5" fill="none" stroke="rgba(255,255,255,.18)" />
    {children}
  </svg>
);

export const IconoInicio = () => (
  <Base id="inicio" de="#23262c" a="#0c0d10">
    <text x="32" y="44" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontWeight="700" fontSize="32" fill="#d8ff3e">
      B
    </text>
  </Base>
);

export const IconoProyectos = () => (
  <Base id="proy" de="#6cc1ff" a="#2b7de0">
    <path d="M13 21a4 4 0 0 1 4-4h10l4 4h16a4 4 0 0 1 4 4v3H13Z" fill="#cfe9ff" />
    <path d="M13 27h38v16a4 4 0 0 1-4 4H17a4 4 0 0 1-4-4Z" fill="#fff" />
    <path d="M13 27h38v3H13Z" fill="#9fd2ff" />
  </Base>
);

export const IconoTerminal = () => (
  <Base id="term" de="#3a3d44" a="#121317">
    <rect x="11" y="14" width="42" height="36" rx="5" fill="#0b0c0e" stroke="#4b4f58" />
    <path d="M18 27l7 5-7 5" fill="none" stroke="#d8ff3e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M29 39h12" stroke="#e8e8e8" strokeWidth="3" strokeLinecap="round" />
  </Base>
);

export const IconoNotas = () => (
  <Base id="notas" de="#fff3b8" a="#f7d35c">
    <rect x="14" y="12" width="36" height="42" rx="4" fill="#fffdf4" />
    <path d="M14 16a4 4 0 0 1 4-4h28a4 4 0 0 1 4 4v6H14Z" fill="#f0b429" />
    <path d="M20 31h24M20 38h24M20 45h15" stroke="#c9b98a" strokeWidth="2.4" strokeLinecap="round" />
  </Base>
);

export const IconoAcerca = () => (
  <Base id="acerca" de="#8ee0b5" a="#1f9d6b">
    <rect x="12" y="16" width="40" height="32" rx="5" fill="#f5fff9" />
    <circle cx="25" cy="29" r="5.5" fill="#1f9d6b" />
    <path d="M16.5 42c1.4-5 4.6-7 8.5-7s7.1 2 8.5 7Z" fill="#1f9d6b" />
    <path d="M37 27h10M37 33h10M37 39h7" stroke="#9cc9b3" strokeWidth="2.4" strokeLinecap="round" />
  </Base>
);

export const IconoCorreo = () => (
  <Base id="correo" de="#7cc6ff" a="#2f6fe4">
    <rect x="11" y="18" width="42" height="29" rx="4" fill="#fff" />
    <path d="M12.5 20.5 32 35l19.5-14.5" fill="none" stroke="#2f6fe4" strokeWidth="2.6" strokeLinejoin="round" />
  </Base>
);

export const IconoGithub = () => (
  <Base id="gh" de="#2d3139" a="#101216">
    <path
      transform="translate(14 13) scale(1.5)"
      fill="#fff"
      d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1.1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-5.9 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.6 1.7.2 2.9.1 3.2.8.8 1.2 1.9 1.2 3.2 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z"
    />
  </Base>
);

export const IconoLinkedin = () => (
  <Base id="li" de="#2a8ad6" a="#0a5fb0">
    <text x="32" y="44" textAnchor="middle" fontFamily="Inter, system-ui, sans-serif" fontWeight="800" fontSize="30" fill="#fff">
      in
    </text>
  </Base>
);

// Íconos de línea para botones y la barra de menú.
export const Externo = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <path d="M9 3h4v4M13 3 7.5 8.5M12 9.5V13H3V4h3.5" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const Candado = () => (
  <svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true">
    <rect x="3" y="7" width="10" height="7" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const Copiar = () => (
  <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
    <rect x="5" y="5" width="8.5" height="8.5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
    <path d="M10.5 3.5V3A1.5 1.5 0 0 0 9 1.5H3A1.5 1.5 0 0 0 1.5 3v6A1.5 1.5 0 0 0 3 10.5h.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
  </svg>
);

export const IconoFase = ({ fase }) => {
  if (fase === 'noche') {
    return (
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <path d="M12.5 10.2A5.5 5.5 0 0 1 5.8 3.5a5.5 5.5 0 1 0 6.7 6.7Z" fill="currentColor" />
      </svg>
    );
  }
  if (fase === 'dia') {
    return (
      <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
        <circle cx="8" cy="8" r="3" fill="currentColor" />
        <path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6 13 13M3 13l1.4-1.4M11.6 4.4 13 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }
  // Amanecer y arrebol: el sol a medias sobre la cordillera.
  return (
    <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
      <path d="M4 11a4 4 0 0 1 8 0Z" fill="currentColor" />
      <path d="M1 13.5 5 9l2 2 2.5-3 5.5 5.5Z" fill="currentColor" opacity=".55" />
      <path d="M8 2.5v2M3.2 5l1.2 1.2M12.8 5l-1.2 1.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
};
