import { hechosCon } from '../datos.js';

// Una fila de tecnologías. Las que tienen proyectos dicen cuántos y llevan a ellos; `desde` es cuántos hacen falta (en
// una ficha, uno es ella misma).
export default function Chips({ items, buscar, desde = 1 }) {
  return (
    <ul className="chips">
      {items.map((t) => {
        const n = hechosCon(t).length;
        return (
          <li key={t}>
            {n >= desde ? (
              <button type="button" onClick={() => buscar(t)} aria-label={`${t}: ver ${n === 1 ? 'su proyecto' : `sus ${n} proyectos`}`}>
                {t} <span className="chips-cuenta">{n}</span>
              </button>
            ) : (
              t
            )}
          </li>
        );
      })}
    </ul>
  );
}
