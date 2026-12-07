import { useState } from 'react';
import { notas } from '../datos.js';

export default function Notas() {
  const [id, setId] = useState(notas[0].id);
  const nota = notas.find((n) => n.id === id);
  return (
    <div className="notas">
      <nav className="notas-lista" aria-label="Notas">
        {notas.map((n) => (
          <button
            key={n.id}
            type="button"
            className={`notas-item ${n.id === id ? 'activa' : ''}`}
            aria-pressed={n.id === id}
            onClick={() => setId(n.id)}
          >
            <strong>{n.titulo}</strong>
            <span>
              {n.fecha} · {n.puntos[0][0]}
            </span>
          </button>
        ))}
      </nav>
      <article className="notas-hoja">
        <p className="notas-fecha">{nota.fecha}</p>
        <h3>{nota.titulo}</h3>
        <ol>
          {nota.puntos.map(([titulo, texto]) => (
            <li key={titulo}>
              <strong>{titulo}</strong> {texto}
            </li>
          ))}
        </ol>
      </article>
    </div>
  );
}
