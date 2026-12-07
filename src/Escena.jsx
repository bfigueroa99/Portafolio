import { useEffect, useMemo, useRef } from 'react';

// El fondo del escritorio: Santiago mirando al oriente, hacia la cordillera de los Andes.
// Todo es SVG generado con una semilla fija, así la escena es la misma en cada visita y no
// necesita WebGL: corre igual en un teléfono viejo que en un navegador con el 3D apagado.

const ANCHO = 1600;
const ALTO = 1000;

const PALETAS = {
  amanecer: {
    cieloA: '#2f3b72', cieloB: '#8d7fb3', cieloC: '#f6b088', resplandor: 0.95,
    lejos: '#4a4772', nieve: '#d3c6e4', medio: '#37355a', bruma: '#f2b598', brumaO: 0.4,
    ciudad: '#2b2944', cerro: '#27253c', frente: '#1b1a2c', nube: '#f3b39f', nubeO: 0.8,
    luces: 0.45, estrellas: 0.2, luna: 0,
  },
  dia: {
    cieloA: '#3a78bf', cieloB: '#80b2de', cieloC: '#dbe7ee', resplandor: 0,
    lejos: '#7a87a1', nieve: '#f6f9fc', medio: '#66736d', bruma: '#ddd5c4', brumaO: 0.5,
    ciudad: '#576070', cerro: '#53664a', frente: '#394a35', nube: '#ffffff', nubeO: 0.92,
    luces: 0, estrellas: 0, luna: 0,
  },
  atardecer: {
    cieloA: '#28336a', cieloB: '#76659f', cieloC: '#ee987b', resplandor: 0.35,
    lejos: '#a86f8a', nieve: '#ffc7b6', medio: '#584262', bruma: '#ef9f88', brumaO: 0.38,
    ciudad: '#33293f', cerro: '#2e2539', frente: '#1f1929', nube: '#f4a892', nubeO: 0.85,
    luces: 0.6, estrellas: 0.12, luna: 0.3,
  },
  noche: {
    cieloA: '#060b1e', cieloB: '#0f1a3a', cieloC: '#243259', resplandor: 0,
    lejos: '#1a2341', nieve: '#7f8db9', medio: '#121931', bruma: '#3a4a7a', brumaO: 0.3,
    ciudad: '#0d1325', cerro: '#0b101f', frente: '#070b15', nube: '#2b375e', nubeO: 0.55,
    luces: 1, estrellas: 1, luna: 1,
  },
};

function semilla(s) {
  // mulberry32: pequeño y suficiente para que la cordillera salga igual siempre.
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Desplazamiento del punto medio entre puntos de control: picos grandes donde uno los pone y
// quebradas chicas entre medio, que es como se ve la cordillera desde el valle.
function cresta(rand, control, amplitud, niveles) {
  let pts = control.map(([x, y]) => ({ x, y }));
  let a = amplitud;
  for (let n = 0; n < niveles; n += 1) {
    const sig = [];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p = pts[i];
      const q = pts[i + 1];
      sig.push(p, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 + (rand() - 0.5) * a });
    }
    sig.push(pts[pts.length - 1]);
    pts = sig;
    a *= 0.52;
  }
  return pts;
}

const linea = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join('');
const relleno = (pts) => `${linea(pts)}L${ANCHO + 40} ${ALTO}L-40 ${ALTO}Z`;

// La nieve: la misma cresta, y de vuelta por un borde más bajo solo donde el cerro pasa la
// línea de nieve. El borde se suaviza con sus vecinos; si no, copia cada quebrada de la cresta
// y queda como una peineta.
function nieve(rand, pts, lineaNieve, factor) {
  const hondo = pts.map((p) => {
    const sobre = Math.max(0, lineaNieve - p.y);
    return sobre ? sobre * factor + 4 : 0;
  });
  const abajo = pts.map((p, i) => {
    if (!hondo[i]) return { x: p.x, y: p.y };
    let suma = 0;
    let n = 0;
    for (let k = -4; k <= 4; k += 1) {
      if (hondo[i + k] !== undefined) {
        suma += hondo[i + k];
        n += 1;
      }
    }
    return { x: p.x, y: p.y + Math.max(2, suma / n + (rand() - 0.5) * 5) };
  });
  return `${linea(pts)}${abajo
    .reverse()
    .map((p) => `L${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join('')}Z`;
}

// Los círculos van en el mismo sentido que los rectángulos (horario): con la regla nonzero,
// dos figuras en sentidos opuestos que se tocan dejan un hueco donde se cruzan.
const circulo = (cx, cy, r) =>
  `M${(cx - r).toFixed(1)} ${cy.toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 1 ${(-2 * r).toFixed(1)} 0`;

function construir() {
  const rand = semilla(1973);

  const lejos = cresta(
    rand,
    [[-40, 520], [140, 440], [320, 372], [500, 420], [690, 312], [860, 392], [1040, 338], [1240, 262], [1430, 372], [1640, 430]],
    70,
    5,
  );
  const medio = cresta(
    rand,
    [[-40, 650], [200, 600], [430, 622], [660, 582], [900, 628], [1150, 592], [1400, 618], [1640, 590]],
    28,
    5,
  );

  // Edificios: un barrio bajo a lo ancho y una torre alta casi al centro, para que el
  // recorte vertical del teléfono la siga mostrando.
  const edificios = [];
  let x = 360;
  while (x < 1560) {
    const w = 24 + Math.floor(rand() * 40);
    const centro = x > 760 && x < 1220;
    const h = 34 + Math.floor(rand() * (centro ? 150 : 90));
    edificios.push({ x, w, h, remate: h > 90 && rand() < 0.55, antena: h > 120 && rand() < 0.45 });
    x += w + 2 + Math.floor(rand() * 8);
  }
  const base = 852;
  let cuerpos = '';
  let ventanas = '';
  edificios.forEach(({ x: bx, w, h, remate, antena }) => {
    cuerpos += `M${bx} ${base}V${base - h}h${w}V${base}Z`;
    if (remate) {
      const rw = Math.round(w * 0.6);
      const rx = bx + Math.round((w - rw) / 2);
      cuerpos += `M${rx} ${base - h + 1}V${base - h - 14}h${rw}V${base - h + 1}Z`;
    }
    if (antena) cuerpos += `M${bx + Math.round(w / 2) - 1} ${base - h - (remate ? 13 : 0)}v-20h2v20Z`;
    for (let wy = base - h + 8; wy < base - 8; wy += 12) {
      for (let wx = bx + 5; wx < bx + w - 6; wx += 9) {
        if (rand() < 0.32) ventanas += `M${wx} ${wy}h3.2v4.4h-3.2Z`;
      }
    }
  });
  // La torre: angosta arriba, con su corona abierta.
  const tx = 930;
  const torre = `M${tx - 26} ${base}L${tx - 20} 430L${tx - 12} 404L${tx - 12} 386L${tx - 8} 404L${tx + 8} 404L${tx + 12} 386L${tx + 12} 404L${tx + 20} 430L${tx + 26} ${base}Z`;
  for (let wy = 446; wy < base - 10; wy += 9) {
    const ancho = 18 + ((wy - 430) / (base - 430)) * 12;
    for (let wx = tx - ancho; wx < tx + ancho - 3; wx += 7) {
      if (rand() < 0.42) ventanas += `M${wx.toFixed(1)} ${wy}h3v3.6h-3Z`;
    }
  }

  let arboles = '';
  for (let ax = -30; ax < ANCHO + 40; ax += 18 + rand() * 26) {
    const r = 18 + rand() * 34;
    arboles += circulo(ax, 920 + rand() * 40 - r * 0.25, r);
  }
  let arbolesCerro = '';
  for (let ax = 20; ax < 600; ax += 14 + rand() * 18) {
    const altura = ax < 330 ? 760 - (ax / 330) * 100 : 660 + ((ax - 330) / 270) * 140;
    arbolesCerro += circulo(ax, altura + 22 + rand() * 30, 8 + rand() * 12);
  }

  const estrellas = Array.from({ length: 110 }, () => ({
    x: rand() * ANCHO,
    y: rand() * 520,
    r: 0.5 + rand() * 1.3,
    o: 0.35 + rand() * 0.65,
    titila: rand() < 0.18,
  }));

  const nubes = [0, 1, 2, 3].map((i) => {
    const cx = 120 + i * 420 + rand() * 160;
    const cy = 120 + rand() * 200;
    const s = 0.7 + rand() * 0.7;
    let d = '';
    for (let k = 0; k < 5; k += 1) {
      d += circulo(cx + (k - 2) * 34 * s, cy - Math.sin((k / 4) * Math.PI) * 22 * s, (26 + rand() * 18) * s);
    }
    d += `M${cx - 90 * s} ${cy}h${180 * s}v${22 * s}h${-180 * s}Z`;
    // Cada nube cruza el cielo entero: sale por la izquierda y vuelve a entrar sin aparecer de golpe.
    return { d, desde: -(cx + 140 * s), hasta: ANCHO - cx + 140 * s, dur: 170 + rand() * 120, retraso: -rand() * 260 };
  });

  return {
    lejos: relleno(lejos),
    nieveLejos: nieve(rand, lejos, 410, 0.42),
    medio: relleno(medio),
    cuerpos,
    torre,
    ventanas,
    arboles: `${arboles}M-40 960H${ANCHO + 40}V${ALTO}H-40Z`,
    arbolesCerro,
    estrellas,
    nubes,
  };
}

export default function Escena({ fase, avance }) {
  const g = useMemo(construir, []);
  const p = PALETAS[fase] || PALETAS.dia;
  const capas = useRef([]);

  // Paralaje suave con el puntero, escrito directo al DOM: re-renderizar la escena entera
  // en cada movimiento sería tirar trabajo.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (window.matchMedia('(pointer: coarse)').matches) return undefined;
    let raf = 0;
    let tx = 0;
    let ty = 0;
    let x = 0;
    let y = 0;
    const mover = (e) => {
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(paso);
    };
    const paso = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      capas.current.forEach((el, i) => {
        if (el) el.setAttribute('transform', `translate(${(-x * (i + 1) * 7).toFixed(2)} ${(-y * (i + 1) * 3).toFixed(2)})`);
      });
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.001 ? requestAnimationFrame(paso) : 0;
    };
    window.addEventListener('pointermove', mover);
    return () => {
      window.removeEventListener('pointermove', mover);
      cancelAnimationFrame(raf);
    };
  }, []);

  // El sol sale por detrás de la cordillera (al oriente) y sube fuera del cuadro; en la
  // tarde queda a la espalda de quien mira, por eso no se ve ponerse.
  const solY = 600 - avance * 1900;
  const solVisible = (fase === 'amanecer' || fase === 'dia') && solY > -120;
  const capa = (i) => (el) => {
    capas.current[i] = el;
  };

  return (
    <svg
      className="escena"
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      data-fase={fase}
    >
      <defs>
        <linearGradient id="cielo" x1="0" y1="0" x2="0" y2="700" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: p.cieloA }} />
          <stop offset="0.55" style={{ stopColor: p.cieloB }} />
          <stop offset="1" style={{ stopColor: p.cieloC }} />
        </linearGradient>
        <radialGradient id="resplandor" cx="1180" cy="520" r="520" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffd9a6" stopOpacity="0.9" />
          <stop offset="0.45" stopColor="#f7a982" stopOpacity="0.35" />
          <stop offset="1" stopColor="#f7a982" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="bruma" x1="0" y1="560" x2="0" y2="880" gradientUnits="userSpaceOnUse">
          <stop offset="0" style={{ stopColor: p.bruma }} stopOpacity="0" />
          <stop offset="0.55" style={{ stopColor: p.bruma }} stopOpacity="1" />
          <stop offset="1" style={{ stopColor: p.bruma }} stopOpacity="0" />
        </linearGradient>
        <radialGradient id="halo-luna" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#dfe6ff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#dfe6ff" stopOpacity="0" />
        </radialGradient>
        <mask id="menguante">
          <rect x="0" y="0" width={ANCHO} height={ALTO} fill="#fff" />
          <circle cx="1062" cy="138" r="30" fill="#000" />
        </mask>
      </defs>

      <rect width={ANCHO} height={ALTO} fill="url(#cielo)" />
      <rect width={ANCHO} height={ALTO} fill="url(#resplandor)" style={{ opacity: p.resplandor }} />

      <g className="escena-estrellas" style={{ opacity: p.estrellas }}>
        {g.estrellas.map((s, i) => (
          <circle
            key={i}
            cx={s.x}
            cy={s.y}
            r={s.r}
            fill="#fff"
            opacity={s.o}
            className={s.titila ? 'titila' : undefined}
            style={s.titila ? { animationDelay: `${(i % 7) * 0.6}s` } : undefined}
          />
        ))}
      </g>

      <g style={{ opacity: p.luna }}>
        <circle cx="1042" cy="148" r="90" fill="url(#halo-luna)" />
        <circle cx="1042" cy="148" r="30" fill="#eef1ff" mask="url(#menguante)" />
      </g>

      <circle
        cx="1180"
        cy={solY}
        r="46"
        className="escena-sol"
        style={{ opacity: solVisible ? 1 : 0 }}
      />

      <g className="escena-nubes" style={{ opacity: p.nubeO }}>
        {g.nubes.map((n, i) => (
          <path
            key={i}
            d={n.d}
            style={{
              fill: p.nube,
              '--desde': `${n.desde.toFixed(0)}px`,
              '--hasta': `${n.hasta.toFixed(0)}px`,
              animationDuration: `${n.dur.toFixed(0)}s`,
              animationDelay: `${n.retraso.toFixed(0)}s`,
            }}
          />
        ))}
      </g>

      <g ref={capa(0)}>
        <path d={g.lejos} style={{ fill: p.lejos }} />
        <path d={g.nieveLejos} style={{ fill: p.nieve }} />
      </g>
      <g ref={capa(1)}>
        <path d={g.medio} style={{ fill: p.medio }} />
      </g>

      <rect x="0" y="560" width={ANCHO} height="320" fill="url(#bruma)" style={{ opacity: p.brumaO }} />

      <g ref={capa(2)}>
        <path d={g.cuerpos} style={{ fill: p.ciudad }} />
        <path d={g.torre} style={{ fill: p.ciudad }} />
        <path d={g.ventanas} className="escena-reflejos" style={{ opacity: 1 - p.luces }} />
        <path d={g.ventanas} className="escena-ventanas" style={{ opacity: p.luces }} />
        <circle cx="930" cy="382" r="3" className="escena-baliza" style={{ opacity: p.luces }} />
      </g>

      <g ref={capa(3)}>
        <path
          d="M-40 1000L-40 770C110 700 220 640 330 646C440 652 530 708 660 800L660 1000Z"
          style={{ fill: p.cerro }}
        />
        <path d={g.arbolesCerro} style={{ fill: p.frente }} opacity="0.55" />
        {/* La Virgen del San Cristóbal, chiquita, arriba del cerro. */}
        <g style={{ fill: fase === 'noche' ? '#f3f0e6' : p.frente }}>
          <path d="M326 646v-12h8v12ZM328.5 634v-11.5h3v11.5Z" />
          <circle cx="330" cy="620" r="2.2" />
        </g>
        <path d={g.arboles} style={{ fill: p.frente }} />
      </g>
    </svg>
  );
}
