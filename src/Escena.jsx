import { memo, useEffect, useMemo, useRef } from 'react';
import { titileosApagados } from './escena.js';

// El fondo del escritorio: Santiago mirando al oriente, hacia la cordillera de los Andes.
// Todo es SVG generado con una semilla fija, así la escena es la misma en cada visita y no
// necesita WebGL: corre igual en un teléfono viejo que en un navegador con el 3D apagado.
// La profundidad sale de la perspectiva aérea: cada capa más lejana es más clara y se funde con
// el cielo, y las caras de los cerros que no miran al sol van en sombra.

const ANCHO = 1600;
const ALTO = 1000;

// La escena se recorta con `slice`: una pantalla ancha pierde el cielo de arriba (en 1600×780 se
// ve desde y≈220) y un teléfono pierde los costados (se ve x≈570–1030). La luna, los pájaros y
// las nubes van donde se ven en los dos.
const LUNA = { x: 655, y: 305 };

// Cada fase es una paleta corta: el color del cielo, el de la luz y el de la sombra, y lo demás
// sale de mezclarlos con la bruma. Entre un plano y el siguiente tiene que haber un salto de
// valor; si no, se pegan y la escena se aplana. `borde` es el contraluz del amanecer: el sol
// está detrás de la cordillera y le enciende la cresta. `cerroSol` y `volumen` le dan vuelta al
// cerro: un lado al sol y otro a la sombra.
const PALETAS = {
  amanecer: {
    cieloA: '#2b3672', cieloB: '#9283b9', cieloC: '#ffbe94', resplandor: 1, halo: 0,
    fondo: '#8a80ad', fondoB: '#b59bb5', fondoNieve: '#dccbe8',
    lejos: '#4a4677', lejosB: '#7a6995', nieve: '#e8d2ea', sombra: '#1d1840', sombraO: 0.36,
    borde: '#ffd6a0', bordeO: 1,
    medio: '#383659', medioB: '#6c5c82', bruma: '#f5b99d', brumaO: 0.42,
    ciudad: '#2c2a46', ciudadB: '#45405f', ciudadLejos: '#4b4567', lado: 0.2,
    cerro: '#272540', cerroLuz: '#37344f', cerroCopa: '#1f1d34', cerroBrillo: '#46405f',
    cerroSol: '#ffb98f', volumen: 0.55,
    frente: '#1b1a2d', frenteAtras: '#2a2843', frenteBrillo: '#3d3757',
    nube: '#ffd2bc', nubeSombra: '#c08fab', nubeO: 0.85,
    luces: 0.45, estrellas: 0.2, luna: 0, brillo: 0.08, aves: 0.55,
  },
  dia: {
    cieloA: '#1d5cb6', cieloB: '#5c9ae0', cieloC: '#d6e9f6', resplandor: 0, halo: 0.55,
    fondo: '#a3b7da', fondoB: '#c9d8ec', fondoNieve: '#f2f7fc',
    lejos: '#566ea6', lejosB: '#95a9cd', nieve: '#ffffff', sombra: '#1b2c6a', sombraO: 0.34,
    borde: '#ffffff', bordeO: 0,
    medio: '#6c7459', medioB: '#a6ab8f', bruma: '#d8e7f2', brumaO: 0.42,
    ciudad: '#4b576f', ciudadB: '#76839c', ciudadLejos: '#7d8aa4', lado: 0.16,
    cerro: '#3d5836', cerroLuz: '#668a4b', cerroCopa: '#32482b', cerroBrillo: '#78995a',
    cerroSol: '#f6f9c8', volumen: 1,
    frente: '#29422a', frenteAtras: '#476841', frenteBrillo: '#5f8248',
    nube: '#ffffff', nubeSombra: '#cfdeee', nubeO: 0.95,
    luces: 0, estrellas: 0, luna: 0, brillo: 0, aves: 0.7,
  },
  atardecer: {
    cieloA: '#26326b', cieloB: '#7a69a6', cieloC: '#f39d7f', resplandor: 0.35, halo: 0,
    fondo: '#b08aab', fondoB: '#d39f9f', fondoNieve: '#ffd9cb',
    lejos: '#9d6a8e', lejosB: '#c98c99', nieve: '#ffcdb9', sombra: '#46285c', sombraO: 0.36,
    borde: '#ffe6d6', bordeO: 0,
    medio: '#56415f', medioB: '#8a6478', bruma: '#f1a68c', brumaO: 0.36,
    ciudad: '#32283f', ciudadB: '#4c3a52', ciudadLejos: '#524058', lado: 0.2,
    cerro: '#2d2439', cerroLuz: '#433450', cerroCopa: '#241d2f', cerroBrillo: '#58415e',
    cerroSol: '#ffae86', volumen: 0.8,
    frente: '#1e1828', frenteAtras: '#2e2539', frenteBrillo: '#4a3752',
    nube: '#ffc3a8', nubeSombra: '#b47894', nubeO: 0.9,
    luces: 0.6, estrellas: 0.12, luna: 0.3, brillo: 0.12, aves: 0.5,
  },
  noche: {
    cieloA: '#050a1c', cieloB: '#0d1736', cieloC: '#223058', resplandor: 0, halo: 0,
    fondo: '#1c2546', fondoB: '#212c50', fondoNieve: '#4d5a86',
    lejos: '#17203e', lejosB: '#1d2849', nieve: '#7f8eba', sombra: '#03061a', sombraO: 0.5,
    borde: '#b4c2ee', bordeO: 0,
    medio: '#101830', medioB: '#17213c', bruma: '#3a4a7a', brumaO: 0.3,
    ciudad: '#0c1224', ciudadB: '#121a30', ciudadLejos: '#141c33', lado: 0.25,
    cerro: '#0a0f1e', cerroLuz: '#101729', cerroCopa: '#070b16', cerroBrillo: '#151d33',
    cerroSol: '#7d8fc4', volumen: 0.45,
    frente: '#060a14', frenteAtras: '#0b1120', frenteBrillo: '#111a2e',
    nube: '#2c3860', nubeSombra: '#1c2547', nubeO: 0.6,
    luces: 1, estrellas: 1, luna: 1, brillo: 0.22, aves: 0,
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

const f = (n) => n.toFixed(1);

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

const linea = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${f(p.x)} ${f(p.y)}`).join('');
// Los rellenos bajan más allá del borde: con el paralaje cada capa se corre unos píxeles, y no
// puede quedar una franja vacía abajo ni a los lados.
const BAJO = ALTO + 40;
const relleno = (pts) => `${linea(pts)}L${ANCHO + 40} ${BAJO}L-40 ${BAJO}Z`;

// La nieve: la misma cresta, y de vuelta por un borde más bajo solo donde el cerro pasa la
// línea de nieve. El borde se suaviza con sus vecinos; si no, copia cada quebrada de la cresta
// y queda como una peineta. Después bajan las lenguas: la nieve que se junta en las quebradas y
// dura más abajo que el manto. Son una V ancha arriba y con punta, parte del mismo borde, y salen
// de su propia semilla (`lenguas`) para no mover nada de lo demás.
function nieve(rand, pts, lineaNieve, factor, lenguas) {
  const hondo = pts.map((p) => {
    const sobre = Math.max(0, lineaNieve - p.y);
    return sobre ? sobre * factor + 4 : 0;
  });
  const extra = pts.map(() => 0);
  if (lenguas) {
    for (let i = 4; i < pts.length - 4; i += 5 + Math.floor(lenguas() * 9)) {
      if (hondo[i] < 10 || lenguas() < 0.45) continue;
      const medio = 2 + Math.floor(lenguas() * 2);
      const largo = 6 + hondo[i] * (0.2 + lenguas() * 0.45);
      for (let k = -medio; k <= medio; k += 1) {
        const t = 1 - Math.abs(k) / (medio + 1);
        extra[i + k] = Math.max(extra[i + k], largo * t);
      }
    }
  }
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
    return { x: p.x, y: p.y + Math.max(2, suma / n + (rand() - 0.5) * 5) + extra[i] };
  });
  return `${linea(pts)}${abajo
    .reverse()
    .map((p) => `L${f(p.x)} ${f(p.y)}`)
    .join('')}Z`;
}

// Un espolón: la arista que baja de una cumbre, quebrada en resaltes como la cresta misma. Una
// arista recta se lee como una regla puesta encima del cerro.
function espolon(rand, a, b, amplitud, niveles) {
  let pts = [a, b];
  let amp = amplitud;
  for (let n = 0; n < niveles; n += 1) {
    const sig = [];
    for (let i = 0; i < pts.length - 1; i += 1) {
      const p = pts[i];
      const q = pts[i + 1];
      sig.push(p, { x: (p.x + q.x) / 2 + (rand() - 0.5) * amp, y: (p.y + q.y) / 2 });
    }
    sig.push(pts[pts.length - 1]);
    pts = sig;
    amp *= 0.55;
  }
  return pts;
}

// Las caras en sombra. Desde cada cumbre baja un espolón hasta el pie, y lo que queda entre él y
// la ladera de la derecha va oscuro: de día la luz entra desde el norte, a la izquierda de quien
// mira, y esas laderas le dan la espalda. Como la sombra se pinta encima de la nieve, la nieve en
// sombra queda azulada en vez de blanca. Se pinta con un degradado que se apaga hacia abajo,
// donde la bruma ya se come el contraste.
function sombras(rand, pts, pie, ventana, caidaMinima) {
  const cumbres = [];
  for (let i = 1; i < pts.length - 1; i += 1) {
    let es = true;
    for (let k = Math.max(0, i - ventana); k <= Math.min(pts.length - 1, i + ventana); k += 1) {
      if (pts[k].y < pts[i].y) {
        es = false;
        break;
      }
    }
    if (es) cumbres.push(i);
  }
  let caras = '';
  cumbres.forEach((i, n) => {
    const fin = n + 1 < cumbres.length ? cumbres[n + 1] : pts.length - 1;
    let j = i + 1;
    for (let k = i + 1; k < fin; k += 1) if (pts[k].y > pts[j].y) j = k;
    if (pts[j].y - pts[i].y < caidaMinima) return;
    const cima = pts[i];
    const valle = pts[j];
    // La cara es una cuña: baja de la cumbre y de la quebrada hasta juntarse más abajo, a una
    // hondura que depende de cuánto relieve tiene el cerro. Si bajaran derecho hasta el pie,
    // cada cara sería una franja vertical, como un rayo de luz.
    const relieve = valle.y - cima.y;
    const punta = {
      x: cima.x + (valle.x - cima.x) * (0.3 + rand() * 0.3),
      y: Math.min(pie, valle.y + relieve * (0.9 + rand() * 0.7) + 30),
    };
    const arista = espolon(rand, cima, punta, Math.max(10, relieve * 0.3), 3).slice(1, -1);
    // Lo mismo el borde que sube desde la quebrada: es otro espolón, el de la cumbre vecina.
    const quebrada = espolon(rand, valle, punta, Math.max(8, relieve * 0.22), 3).slice(1, -1);
    caras += `M${f(cima.x)} ${f(cima.y)}`;
    for (let k = i + 1; k <= j; k += 1) caras += `L${f(pts[k].x)} ${f(pts[k].y)}`;
    for (const q of quebrada) caras += `L${f(q.x)} ${f(q.y)}`;
    caras += `L${f(punta.x)} ${f(punta.y)}`;
    for (let s = arista.length - 1; s >= 0; s -= 1) caras += `L${f(arista[s].x)} ${f(arista[s].y)}`;
    caras += 'Z';
  });
  return caras;
}

// Los círculos van en el mismo sentido que los rectángulos (horario): con la regla nonzero,
// dos figuras en sentidos opuestos que se tocan dejan un hueco donde se cruzan.
const circulo = (cx, cy, r) =>
  `M${f(cx - r)} ${f(cy)}a${f(r)} ${f(r)} 0 1 1 ${f(2 * r)} 0a${f(r)} ${f(r)} 0 1 1 ${f(-2 * r)} 0`;

// Un cúmulo de base plana: una fila de lomos sobre una línea recta, más alta al medio. La parte
// iluminada es la misma silueta con la base más arriba y ondulada; abajo asoma la sombra.
function cumulo(rand, cx, cy, ancho, alto) {
  const n = 5 + Math.floor(rand() * 3);
  const arriba = [];
  for (let k = 0; k <= n; k += 1) {
    const t = k / n;
    const borde = k === 0 || k === n;
    arriba.push({
      x: cx - ancho / 2 + ancho * t + (borde ? 0 : (rand() - 0.5) * (ancho / n) * 0.4),
      y: borde ? cy : cy - Math.sin(t * Math.PI) ** 0.75 * alto * (0.7 + rand() * 0.3),
    });
  }
  const radios = arriba.map((b, i) => (i ? Math.hypot(b.x - arriba[i - 1].x, b.y - arriba[i - 1].y) * (0.56 + rand() * 0.14) : 0));
  const lomos = (pts) =>
    pts
      .slice(1)
      .map((b, i) => `A${f(radios[i + 1])} ${f(radios[i + 1])} 0 0 1 ${f(b.x)} ${f(b.y)}`)
      .join('');

  const sombra = `M${f(arriba[0].x)} ${f(cy)}${lomos(arriba)}Z`;

  const baseLuz = cy - alto * 0.3;
  const luz = arriba.map((p, k) => (k === 0 || k === n ? { x: p.x + (k ? -1 : 1) * ancho * 0.04, y: baseLuz } : p));
  let d = `M${f(luz[0].x)} ${f(baseLuz)}${lomos(luz)}`;
  const tramos = 3;
  const paso = (luz[n].x - luz[0].x) / tramos;
  for (let k = 1; k <= tramos; k += 1) {
    const x = luz[n].x - paso * k;
    const r = paso * (0.7 + rand() * 0.15);
    d += `A${f(r)} ${f(r)} 0 0 1 ${f(x)} ${f(baseLuz)}`;
  }
  return { sombra, luz: `${d}Z` };
}

// El San Cristóbal, en tramos de Bézier: con ellos se dibuja y se sabe a qué altura está la
// ladera en cada x para sembrarle árboles. Baja hasta detrás de los árboles del frente para no
// terminar en un corte vertical.
const TRAMOS_CERRO = [
  [[-40, 770], [110, 700], [220, 640], [330, 646]],
  [[330, 646], [440, 652], [540, 712], [640, 790]],
  [[640, 790], [700, 836], [770, 900], [860, 968]],
];
const CERRO = `M-40 ${BAJO}L-40 770${TRAMOS_CERRO.map(([, a, b, c]) => `C${a.join(' ')} ${b.join(' ')} ${c.join(' ')}`).join('')}L860 ${BAJO}Z`;

function laderaCerro() {
  const pts = [];
  TRAMOS_CERRO.forEach(([p0, p1, p2, p3]) => {
    for (let s = 0; s <= 40; s += 1) {
      const t = s / 40;
      const u = 1 - t;
      const c = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];
      pts.push({
        x: c[0] * p0[0] + c[1] * p1[0] + c[2] * p2[0] + c[3] * p3[0],
        y: c[0] * p0[1] + c[1] * p1[1] + c[2] * p2[1] + c[3] * p3[1],
      });
    }
  });
  return (x) => {
    for (let i = 1; i < pts.length; i += 1) {
      if (pts[i].x >= x) {
        const a = pts[i - 1];
        const b = pts[i];
        return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x || 1);
      }
    }
    return pts[pts.length - 1].y;
  };
}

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
  // recorte vertical del teléfono la siga mostrando. Cada uno tiene un costado en sombra.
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
  // Los edificios siguen hacia abajo detrás de los árboles: donde las copas se abren se ve
  // pared, no la bruma del suelo.
  const pie = base + 40;
  let cuerpos = '';
  let lados = '';
  let ventanas = '';
  edificios.forEach(({ x: bx, w, h, remate, antena }) => {
    cuerpos += `M${bx} ${pie}V${base - h}h${w}V${pie}Z`;
    const ancho = Math.round(w * 0.34);
    lados += `M${bx + w - ancho} ${pie}V${base - h}h${ancho}V${pie}Z`;
    if (remate) {
      const rw = Math.round(w * 0.6);
      const rx = bx + Math.round((w - rw) / 2);
      cuerpos += `M${rx} ${base - h + 1}V${base - h - 14}h${rw}V${base - h + 1}Z`;
      const rl = Math.round(rw * 0.34);
      lados += `M${rx + rw - rl} ${base - h + 1}V${base - h - 14}h${rl}V${base - h + 1}Z`;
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
  const torre = `M${tx - 26} ${pie}L${tx - 20} 430L${tx - 12} 404L${tx - 12} 386L${tx - 8} 404L${tx + 8} 404L${tx + 12} 386L${tx + 12} 404L${tx + 20} 430L${tx + 26} ${pie}Z`;
  lados += `M${tx + 4} 404L${tx + 8} 404L${tx + 12} 386L${tx + 12} 404L${tx + 20} 430L${tx + 26} ${pie}L${tx + 6} ${pie}Z`;
  for (let wy = 446; wy < base - 10; wy += 9) {
    const ancho = 18 + ((wy - 430) / (base - 430)) * 12;
    for (let wx = tx - ancho; wx < tx + ancho - 3; wx += 7) {
      if (rand() < 0.42) ventanas += `M${f(wx)} ${wy}h3v3.6h-3Z`;
    }
  }

  // Desde aquí, todo lo nuevo sale de otra semilla: así la cordillera y la ciudad de arriba
  // quedan iguales a las de antes.
  const r2 = semilla(2026);

  // Una fila de cumbres más lejana, pálida, que asoma por las quebradas de la principal.
  const fondo = cresta(
    r2,
    [[-40, 470], [140, 376], [300, 420], [500, 344], [640, 410], [860, 326], [990, 396], [1160, 378], [1430, 314], [1640, 384]],
    50,
    5,
  );

  // Dos filas de árboles al frente: la de atrás más clara por la distancia; la de adelante,
  // oscura. El borde que les da el sol es la misma silueta corrida arriba a la izquierda,
  // pintada antes y más clara: asoma solo por el contorno. La de atrás tapa el pie de los
  // edificios: la ciudad nace entre los árboles, como se ve desde un cerro.
  let atras = '';
  for (let ax = -30; ax < ANCHO + 40; ax += 16 + r2() * 20) {
    const r = 14 + r2() * 22;
    atras += circulo(ax, 870 + r2() * 20 - r * 0.2, r);
  }
  let copas = '';
  for (let ax = -30; ax < ANCHO + 40; ax += 20 + r2() * 26) {
    const r = 18 + r2() * 34;
    copas += circulo(ax, 930 + r2() * 36 - r * 0.25, r);
  }

  // El cerro: la ladera de arriba con lomos de árboles, y por dentro filas de copas que siguen
  // la ladera, de arriba hacia abajo. Cada fila tapa la parte baja de la anterior, así de cada
  // una se ve solo el borde de arriba, con su luz, como un bosque visto de lejos.
  const altura = laderaCerro();
  let lomos = '';
  for (let cx = -30; cx < 850; cx += 9 + r2() * 8) {
    if (cx > 306 && cx < 354) continue; // la Virgen queda despejada
    const r = 6 + r2() * 6;
    lomos += circulo(cx, altura(cx) + r * 0.55, r);
  }
  const filasCerro = [];
  for (let k = 0; k < 14; k += 1) {
    let d = '';
    for (let cx = -30 + r2() * 10; cx < 860; cx += 11 + r2() * 7) {
      const r = 10 + r2() * 5;
      const cy = altura(cx) + 14 + k * 20 + (r2() - 0.5) * 8;
      if (cy - r < 940) d += circulo(cx, cy, r);
    }
    filasCerro.push(d);
  }

  const estrellas = Array.from({ length: 120 }, () => ({
    x: r2() * ANCHO,
    y: r2() * 540,
    r: 0.5 + r2() * 1.3,
    o: 0.35 + r2() * 0.65,
    titila: r2() < 0.18,
  }));

  // Cada nube cruza el cielo entero: sale por la izquierda y vuelve a entrar sin aparecer de golpe.
  const viaje = (cx, ancho, dur) => ({
    desde: -(cx + ancho / 2 + 30),
    hasta: ANCHO - cx + ancho / 2 + 30,
    dur,
    retraso: -r2() * dur,
  });
  const nubes = [
    [230, 352, 240, 62],
    [640, 318, 170, 46],
    [1050, 344, 290, 74],
    [1420, 330, 200, 54],
    [880, 214, 150, 40],
  ].map(([cx, cy, ancho, alto]) => ({ ...cumulo(r2, cx, cy, ancho, alto), ...viaje(cx, ancho, 190 + r2() * 110) }));
  // Unos pájaros lejos, sobre el cerro: se ven en la pantalla ancha y no estorban en el teléfono.
  const aves = [[432, 300, 1], [458, 290, 0.8], [478, 308, 0.9], [404, 318, 0.7], [520, 284, 0.6]]
    .map(([ax, ay, s]) => `M${f(ax - 8 * s)} ${f(ay - 2 * s)}q${f(4 * s)} ${f(-4 * s)} ${f(8 * s)} ${f(2 * s)}q${f(4 * s)} ${f(-6 * s)} ${f(8 * s)} ${f(-2 * s)}`)
    .join('');

  // Una fila de edificios más atrás, más pálida por la bruma: asoma entre los de adelante y le da
  // fondo a la ciudad. Tiene su propia semilla, para no mover nada de lo que ya estaba.
  const r3 = semilla(7);
  let trasCuerpos = '';
  let trasVentanas = '';
  let trasLados = '';
  for (let bx = 560; bx < 1580; ) {
    const w = 16 + Math.floor(r3() * 24);
    const centro = bx > 720 && bx < 1300;
    const h = 50 + Math.floor(r3() * (centro ? 120 : 60));
    trasCuerpos += `M${bx} ${pie}V${base - h}h${w}V${pie}Z`;
    const ancho = Math.round(w * 0.34);
    trasLados += `M${bx + w - ancho} ${pie}V${base - h}h${ancho}V${pie}Z`;
    for (let wy = base - h + 7; wy < base - 30; wy += 11) {
      for (let wx = bx + 4; wx < bx + w - 5; wx += 8) {
        if (r3() < 0.16) trasVentanas += `M${wx} ${wy}h2.6v3.6h-2.6Z`;
      }
    }
    bx += w + Math.floor(r3() * 22) - 4;
  }

  const r4 = semilla(31);
  const nieveFondo = nieve(r2, fondo, 380, 0.5, r4);
  const sombraFondo = sombras(r2, fondo, 640, 12, 24);
  const nieveLejos = nieve(r2, lejos, 410, 0.42, r4);
  const sombraLejos = sombras(r2, lejos, 720, 12, 30);
  const sombraMedio = sombras(r2, medio, 820, 16, 10);

  return {
    fondo: relleno(fondo),
    nieveFondo,
    sombraFondo,
    lejos: relleno(lejos),
    crestaLejos: linea(lejos),
    sobreLejos: `${linea(lejos)}L${ANCHO + 40} -40L-40 -40Z`,
    nieveLejos,
    sombraLejos,
    medio: relleno(medio),
    sombraMedio,
    trasCuerpos,
    trasLados,
    trasVentanas,
    cuerpos,
    lados,
    torre,
    ventanas,
    atras,
    copas,
    // El suelo va aparte: si fuera con las copas, su copia clara asomaría como una raya. El de la
    // fila de atrás queda bajo sus copas y tapa la bruma que asomaba entre ellas y las de adelante.
    suelo: `M-40 944H${ANCHO + 40}V${BAJO}H-40Z`,
    sueloAtras: `M-40 884H${ANCHO + 40}V${BAJO}H-40Z`,
    lomos,
    filasCerro,
    estrellas,
    nubes,
    aves,
  };
}

const Degradado = ({ id, y1, y2, a, b }) => (
  <linearGradient id={id} x1="0" y1={y1} x2="0" y2={y2} gradientUnits="userSpaceOnUse">
    <stop offset="0" style={{ stopColor: a }} />
    <stop offset="1" style={{ stopColor: b }} />
  </linearGradient>
);

// La sombra entera arriba y apagada hacia el pie, donde la bruma ya se come el contraste.
const Sombra = ({ id, y1, y2, color }) => (
  <linearGradient id={id} x1="0" y1={y1} x2="0" y2={y2} gradientUnits="userSpaceOnUse">
    <stop offset="0" style={{ stopColor: color }} stopOpacity="1" />
    <stop offset="0.55" style={{ stopColor: color }} stopOpacity="0.55" />
    <stop offset="1" style={{ stopColor: color }} stopOpacity="0" />
  </linearGradient>
);

// Cada capa es su propio SVG, todos con el mismo encuadre. Así el navegador las pinta por
// separado: el paralaje las corre como imágenes ya pintadas, sin volver a pintar las 2.500
// copas del cerro en cada cuadro.
function Capa({ children, alMontar, clase = '' }) {
  return (
    <svg
      ref={alMontar}
      className={`escena-capa ${clase}`}
      viewBox={`0 0 ${ANCHO} ${ALTO}`}
      preserveAspectRatio="xMidYMax slice"
    >
      {children}
    </svg>
  );
}

// Con memo: la escena tiene cientos de trazos y solo cambia con la luz. Sin él, cada menú, ventana o
// aviso del escritorio la volvía a recorrer entera.
export default memo(function Escena({ fase, avance }) {
  const g = useMemo(construir, []);
  const p = PALETAS[fase] || PALETAS.dia;
  const apagados = titileosApagados(p);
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
      // Mientras se arrastra una ventana, o si una maximizada tapa la escena, se queda quieta: el trabajo de correr
      // cuatro capas competía con el arrastre. Al soltar, alcanza al puntero de a poco, como siempre.
      if (e.buttons || document.documentElement.hasAttribute('data-cubierta')) return;
      tx = e.clientX / window.innerWidth - 0.5;
      ty = e.clientY / window.innerHeight - 0.5;
      if (!raf) raf = requestAnimationFrame(paso);
    };
    const paso = () => {
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      capas.current.forEach((el, i) => {
        if (el) el.style.transform = `translate3d(${(-x * (i + 1) * 7).toFixed(2)}px, ${(-y * (i + 1) * 3).toFixed(2)}px, 0)`;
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
  const moviendo = (n) => ({
    '--desde': `${n.desde.toFixed(0)}px`,
    '--hasta': `${n.hasta.toFixed(0)}px`,
    animationDuration: `${n.dur.toFixed(0)}s`,
    animationDelay: `${n.retraso.toFixed(0)}s`,
  });

  return (
    <div
      className="escena"
      aria-hidden="true"
      data-fase={fase}
      data-sin-estrellas={apagados.estrellas || undefined}
      data-sin-luces={apagados.luces || undefined}
    >
      <Capa>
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
          {/* De día el sol anda fuera del cuadro, arriba: aclara esa esquina del cielo. */}
          <radialGradient id="halo-sol" cx="1300" cy="150" r="760" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#fffbea" stopOpacity="0.9" />
            <stop offset="0.35" stopColor="#fff6dc" stopOpacity="0.35" />
            <stop offset="1" stopColor="#fff6dc" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="halo-luna" cx="0.5" cy="0.5" r="0.5">
            <stop offset="0" stopColor="#dfe6ff" stopOpacity="0.35" />
            <stop offset="1" stopColor="#dfe6ff" stopOpacity="0" />
          </radialGradient>
          <mask id="menguante">
            <rect x="0" y="0" width={ANCHO} height={ALTO} fill="#fff" />
            <circle cx={LUNA.x + 20} cy={LUNA.y - 10} r="30" fill="#000" />
          </mask>
        </defs>

        <rect x="-40" y="-40" width={ANCHO + 80} height={ALTO + 80} fill="url(#cielo)" />
        <rect width={ANCHO} height={ALTO} fill="url(#halo-sol)" style={{ opacity: p.halo }} />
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
          <circle cx={LUNA.x} cy={LUNA.y} r="90" fill="url(#halo-luna)" />
          <circle cx={LUNA.x} cy={LUNA.y} r="30" fill="#eef1ff" mask="url(#menguante)" />
        </g>

        <circle cx="1180" cy={solY} r="46" className="escena-sol" style={{ opacity: solVisible ? 1 : 0 }} />
      </Capa>

      <Capa>
        <g className="escena-nubes" style={{ opacity: p.nubeO }}>
          {g.nubes.map((n, i) => (
            <g key={i} className="escena-nube" style={moviendo(n)}>
              <path d={n.sombra} style={{ fill: p.nubeSombra }} />
              <path d={n.luz} style={{ fill: p.nube }} />
            </g>
          ))}
        </g>
        <path
          d={g.aves}
          fill="none"
          stroke="#1f2a44"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
          style={{ opacity: p.aves }}
        />
      </Capa>

      <Capa alMontar={capa(0)} clase="escena-capa--paralaje">
        <defs>
          <Degradado id="g-fondo" y1="300" y2="560" a={p.fondo} b={p.fondoB} />
          <Degradado id="g-lejos" y1="270" y2="640" a={p.lejos} b={p.lejosB} />
          <Sombra id="s-fondo" y1="300" y2="560" color={p.sombra} />
          <Sombra id="s-lejos" y1="270" y2="640" color={p.sombra} />
          <clipPath id="sobre-lejos">
            <path d={g.sobreLejos} />
          </clipPath>
          <radialGradient id="c-borde" cx="1180" cy="360" r="620" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: p.borde }} stopOpacity="1" />
            <stop offset="0.5" style={{ stopColor: p.borde }} stopOpacity="0.45" />
            <stop offset="1" style={{ stopColor: p.borde }} stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={g.fondo} fill="url(#g-fondo)" />
        <path d={g.nieveFondo} style={{ fill: p.fondoNieve }} />
        <path d={g.sombraFondo} fill="url(#s-fondo)" style={{ opacity: p.sombraO * 0.55 }} />
        <path d={g.lejos} fill="url(#g-lejos)" />
        <path d={g.nieveLejos} style={{ fill: p.nieve }} />
        <path d={g.sombraLejos} fill="url(#s-lejos)" style={{ opacity: p.sombraO }} />
        {/* El contraluz: un brillo que nace en la cresta y se apaga hacia el cielo, y también a
            medida que se aleja del sol. Va recortado al cielo para que no pinte la ladera, que
            está en sombra. */}
        <g clipPath="url(#sobre-lejos)" style={{ opacity: p.bordeO }}>
          <path d={g.crestaLejos} fill="none" stroke="url(#c-borde)" strokeWidth="8" strokeLinejoin="round" opacity="0.3" />
          <path d={g.crestaLejos} fill="none" stroke="url(#c-borde)" strokeWidth="2.6" strokeLinejoin="round" opacity="0.75" />
        </g>
      </Capa>

      <Capa alMontar={capa(1)} clase="escena-capa--paralaje">
        <defs>
          <Degradado id="g-medio" y1="590" y2="820" a={p.medio} b={p.medioB} />
          <Sombra id="s-medio" y1="580" y2="760" color={p.sombra} />
          <linearGradient id="bruma" x1="0" y1="560" x2="0" y2="880" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: p.bruma }} stopOpacity="0" />
            <stop offset="0.55" style={{ stopColor: p.bruma }} stopOpacity="1" />
            <stop offset="1" style={{ stopColor: p.bruma }} stopOpacity="0" />
          </linearGradient>
          {/* El resplandor de las luces de la ciudad sobre la bruma, de noche. */}
          <radialGradient id="brillo-ciudad" cx="960" cy="860" r="680" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffb070" stopOpacity="1" />
            <stop offset="0.5" stopColor="#ff9a6a" stopOpacity="0.35" />
            <stop offset="1" stopColor="#ff9a6a" stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d={g.medio} fill="url(#g-medio)" />
        <path d={g.sombraMedio} fill="url(#s-medio)" style={{ opacity: p.sombraO * 0.5 }} />
        <rect x="-40" y="560" width={ANCHO + 80} height="320" fill="url(#bruma)" style={{ opacity: p.brumaO }} />
        <rect x="-40" y="300" width={ANCHO + 80} height="740" fill="url(#brillo-ciudad)" style={{ opacity: p.brillo }} />
      </Capa>

      <Capa alMontar={capa(2)} clase="escena-capa--paralaje">
        <defs>
          <Degradado id="g-ciudad" y1="390" y2="860" a={p.ciudad} b={p.ciudadB} />
        </defs>
        <path d={g.trasCuerpos} style={{ fill: p.ciudadLejos }} />
        <path d={g.trasLados} style={{ fill: '#000', opacity: p.lado * 0.6 }} />
        <path d={g.trasVentanas} className="escena-ventanas" style={{ opacity: p.luces * 0.5 }} />
        <path d={g.cuerpos} fill="url(#g-ciudad)" />
        <path d={g.torre} fill="url(#g-ciudad)" />
        <path d={g.lados} style={{ fill: '#000', opacity: p.lado }} />
        <path d={g.ventanas} className="escena-reflejos" style={{ opacity: 1 - p.luces }} />
        <path d={g.ventanas} className="escena-ventanas" style={{ opacity: p.luces }} />
        {/* La opacidad de la fase va en el grupo: la animación del titileo le ganaría al estilo
            del círculo, y de día la baliza seguiría prendiéndose. */}
        <g style={{ opacity: p.luces }}>
          <circle cx="930" cy="382" r="3" className="escena-baliza" />
        </g>
      </Capa>

      <Capa alMontar={capa(3)} clase="escena-capa--paralaje">
        <defs>
          <Degradado id="g-cerro" y1="640" y2="930" a={p.cerroLuz} b={p.cerro} />
          <clipPath id="forma-cerro">
            <path d={CERRO} />
          </clipPath>
          {/* La luz cruza el cerro de la izquierda alta a la derecha baja: primero es un volumen,
              y después un bosque. La sombra también le baja el contraste a las copas. */}
          <linearGradient id="vol-cerro" x1="120" y1="600" x2="760" y2="980" gradientUnits="userSpaceOnUse">
            <stop offset="0" style={{ stopColor: p.cerroSol }} stopOpacity="0.34" />
            <stop offset="0.38" style={{ stopColor: p.cerroSol }} stopOpacity="0" />
            <stop offset="0.5" style={{ stopColor: p.sombra }} stopOpacity="0" />
            <stop offset="1" style={{ stopColor: p.sombra }} stopOpacity="0.55" />
          </linearGradient>
        </defs>
        <path d={g.lomos} fill="url(#g-cerro)" />
        <path d={CERRO} fill="url(#g-cerro)" />
        <g clipPath="url(#forma-cerro)">
          {g.filasCerro.map((d, k) => (
            <g key={k}>
              <path d={d} transform="translate(-1.8 -2.4)" style={{ fill: p.cerroBrillo }} />
              <path d={d} transform="translate(1.9 0.7)" style={{ fill: p.cerroCopa }} />
              <path d={d} fill="url(#g-cerro)" />
            </g>
          ))}
        </g>
        <path d={`${g.lomos}${CERRO}`} fill="url(#vol-cerro)" style={{ opacity: p.volumen }} />
        {/* La Virgen del San Cristóbal, chiquita, arriba del cerro. */}
        <g style={{ fill: fase === 'noche' ? '#f3f0e6' : p.frente }}>
          <path d="M326 646v-12h8v12ZM328.5 634v-11.5h3v11.5Z" />
          <circle cx="330" cy="620" r="2.2" />
        </g>
        <path d={g.atras} transform="translate(-2 -2.6)" style={{ fill: p.frenteBrillo, opacity: 0.7 }} />
        <path d={`${g.atras}${g.sueloAtras}`} style={{ fill: p.frenteAtras }} />
        <path d={g.copas} transform="translate(-2.6 -3.4)" style={{ fill: p.frenteBrillo }} />
        <path d={`${g.copas}${g.suelo}`} style={{ fill: p.frente }} />
      </Capa>
    </div>
  );
});
