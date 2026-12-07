import { useState } from 'react';
import { categorias } from '../datos.js';
import Vista from '../Vistas.jsx';
import { Candado } from '../Iconos.jsx';

export default function Proyectos({ todos, cargandoGithub, abrirProyecto }) {
  const [cat, setCat] = useState('destacados');
  const de = (id) => (id === 'destacados' ? todos.filter((p) => !p.repo) : todos.filter((p) => p.categoria === id));
  const cuenta = (id) => de(id).length;
  const visibles = de(cat);
  const actual = categorias.find((c) => c.id === cat);

  return (
    <div className="finder">
      <nav className="finder-lado" aria-label="Tipos de proyecto">
        <p className="finder-rotulo">Proyectos</p>
        {categorias.map((c) => (
          <button
            key={c.id}
            type="button"
            className={`finder-cat ${cat === c.id ? 'activa' : ''}`}
            aria-pressed={cat === c.id}
            onClick={() => setCat(c.id)}
          >
            <span>{c.nombre}</span>
            <span className="finder-cuenta">{c.id === 'github' && cargandoGithub ? '…' : cuenta(c.id)}</span>
          </button>
        ))}
      </nav>
      <div className="finder-contenido">
        <div className="finder-cabecera">
          <h3>{actual?.nombre}</h3>
          <span>{visibles.length === 1 ? '1 proyecto' : `${visibles.length} proyectos`}</span>
        </div>
        {visibles.length === 0 ? (
          <p className="finder-vacio">
            {cat === 'github' && cargandoGithub
              ? 'Preguntándole a GitHub…'
              : 'GitHub no contestó. Mis repos públicos están en github.com/bfigueroa99.'}
          </p>
        ) : (
          <ul className="finder-grilla">
            {visibles.map((p, i) => (
              <li key={p.slug}>
                <button
                  type="button"
                  className="tarjeta"
                  onClick={() => abrirProyecto(p.slug)}
                  data-autofoco={i === 0 || undefined}
                >
                  <span className="tarjeta-vista">
                    <Vista proyecto={p} />
                  </span>
                  <span className="tarjeta-nombre">
                    {p.nombre}
                    {!p.codigo && <Candado />}
                  </span>
                  <span className="tarjeta-linea">{p.linea}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
