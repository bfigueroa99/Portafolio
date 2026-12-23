import { useMemo } from 'react';
import { diaSantiago, fechaLargaSantiago, FRASE_FASE, horaSantiago, NOMBRE_FASE } from '../hora.js';
import { Campana, IconoFase } from '../Iconos.jsx';
import { useFocoDentro } from './foco.js';

// El calendario de la barra: avisos a la izquierda, el mes a la derecha.
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const mayuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const fmtMes = new Intl.DateTimeFormat('es-CL', { timeZone: 'UTC', month: 'long', year: 'numeric' });

export default function Calendario({ ahora, fase, notis, limpiar }) {
  const raiz = useFocoDentro();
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
    <div ref={raiz} tabIndex={-1} className="popover calendario" role="dialog" aria-modal="true" aria-label="Calendario y avisos">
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
