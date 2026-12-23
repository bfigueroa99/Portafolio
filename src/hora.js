import { useEffect, useState } from 'react';

// La escena sigue la luz real de Santiago, no la del visitante. El amanecer y la puesta se
// calculan en UTC (mediodía solar ≈ 16:43 UTC en la longitud de Santiago) para no depender
// del horario de verano chileno, que ha cambiado de fecha más de una vez.
const MEDIODIA_SOLAR_UTC = 16 + 43 / 60;
const ZONA = 'America/Santiago';

export const FASES = ['amanecer', 'dia', 'atardecer', 'noche'];

export const NOMBRE_FASE = {
  amanecer: 'Amanecer',
  dia: 'Día',
  atardecer: 'Arrebol',
  noche: 'Noche',
};

export const FRASE_FASE = {
  amanecer: 'El sol está saliendo por detrás de la cordillera.',
  dia: 'Día despejado: se ve la cordillera, que no es poco.',
  atardecer: 'Arrebol: la nieve de la cordillera se puso rosada.',
  noche: 'Las luces de Santiago ya están prendidas.',
};

function horasDeLuz(fecha) {
  // Santiago (33,4° S): unas 14,4 h de luz en el solsticio de diciembre y 9,9 h en el de junio.
  const inicio = Date.UTC(fecha.getUTCFullYear(), 0, 0);
  const dia = (fecha.getTime() - inicio) / 86400000;
  return 12.15 + 2.25 * Math.cos((2 * Math.PI * (dia - 355)) / 365);
}

export function faseSolar(fecha = new Date()) {
  const ahora = fecha.getUTCHours() + fecha.getUTCMinutes() / 60;
  const luz = horasDeLuz(fecha);
  const sale = MEDIODIA_SOLAR_UTC - luz / 2;
  const pone = MEDIODIA_SOLAR_UTC + luz / 2;
  // Las horas en UTC dan la vuelta a medianoche: se lleva todo a un día que empieza al salir el sol.
  const h = (ahora - sale + 48) % 24;
  const duracion = pone - sale;
  // `avance` va de 0 (sale el sol) a 1 (se pone); lo usa la escena para mover el sol.
  const avance = h / duracion;
  let fase = 'noche';
  if (h >= 24 - 0.6 || h < 0.9) fase = 'amanecer';
  else if (h < duracion - 1) fase = 'dia';
  else if (h < duracion + 0.6) fase = 'atardecer';
  return { fase, avance };
}

const fmtHora = new Intl.DateTimeFormat('es-CL', {
  timeZone: ZONA,
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

const fmtFecha = new Intl.DateTimeFormat('es-CL', {
  timeZone: ZONA,
  weekday: 'short',
  day: 'numeric',
  month: 'short',
});

export function horaSantiago(fecha = new Date()) {
  return fmtHora.format(fecha);
}

export function fechaSantiago(fecha = new Date()) {
  return fmtFecha.format(fecha).replace(/\./g, '').replace(',', '');
}

// Un reloj que se actualiza al cambiar el minuto, no cada segundo.
export function useReloj() {
  const [ahora, setAhora] = useState(() => new Date());
  useEffect(() => {
    let t;
    const tic = () => {
      setAhora(new Date());
      t = setTimeout(tic, 60000 - (Date.now() % 60000) + 50);
    };
    t = setTimeout(tic, 60000 - (Date.now() % 60000) + 50);
    return () => clearTimeout(t);
  }, []);
  return ahora;
}

export function haceCuanto(iso, ahora = Date.now()) {
  const fecha = typeof iso === 'string' ? Date.parse(iso) : NaN;
  if (!Number.isFinite(fecha)) return 'fecha desconocida';
  const seg = Math.max(0, (ahora - fecha) / 1000);
  if (seg < 60) return 'ahora';
  const min = Math.floor(seg / 60);
  if (min < 60) return `hace ${min} min`;
  const h = Math.floor(min / 60);
  if (h < 24) return h === 1 ? 'hace 1 hora' : `hace ${h} horas`;
  const d = Math.floor(h / 24);
  if (d === 1) {
    // «Ayer» es del calendario de Santiago y no un tramo de 24 horas: 47 horas atrás puede ser anteayer.
    return numeroDeDia(new Date(ahora)) - numeroDeDia(new Date(fecha)) > 1 ? 'hace 2 días' : 'ayer';
  }
  if (d < 30) return `hace ${d} días`;
  if (d < 365) return d < 60 ? 'hace 1 mes' : `hace ${Math.floor(d / 30)} meses`;
  const a = Math.floor(d / 365);
  return a === 1 ? 'hace 1 año' : `hace ${a} años`;
}

// El día de hoy en Santiago, en números, para el calendario de la barra.
const fmtPartes = new Intl.DateTimeFormat('en-US', { timeZone: ZONA, year: 'numeric', month: 'numeric', day: 'numeric' });
const fmtDiaSemana = new Intl.DateTimeFormat('es-CL', { timeZone: ZONA, weekday: 'long' });
const fmtFechaLarga = new Intl.DateTimeFormat('es-CL', { timeZone: ZONA, day: 'numeric', month: 'long', year: 'numeric' });

export function diaSantiago(fecha = new Date()) {
  const p = Object.fromEntries(fmtPartes.formatToParts(fecha).map((x) => [x.type, x.value]));
  return { anio: Number(p.year), mes: Number(p.month) - 1, dia: Number(p.day) };
}

function numeroDeDia(fecha) {
  const { anio, mes, dia } = diaSantiago(fecha);
  return Date.UTC(anio, mes, dia) / 86400000;
}

export function fechaLargaSantiago(fecha = new Date()) {
  return { diaSemana: fmtDiaSemana.format(fecha), fecha: fmtFechaLarga.format(fecha) };
}
