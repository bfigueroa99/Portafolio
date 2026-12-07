import { perfil } from '../datos.js';

export default function Inicio({ abrir, hora }) {
  return (
    <div className="inicio">
      <h1 className="inicio-nombre">
        {perfil.nombrePila}
        <br />
        Figueroa
      </h1>
      <p className="inicio-cargo">{perfil.cargo}</p>
      <p className="inicio-frase">{perfil.frase}</p>
      <div className="inicio-acciones">
        <button type="button" className="boton boton--primario" data-autofoco onClick={() => abrir('proyectos')}>
          Proyectos
        </button>
        <button type="button" className="boton" onClick={() => abrir('acerca')}>
          Sobre mí
        </button>
        <button type="button" className="boton" onClick={() => abrir('contacto')}>
          Contacto
        </button>
      </div>
      <button type="button" className="inicio-pista" onClick={() => abrir('terminal')}>
        <span>
          {perfil.ciudad.split(',')[0]} · {hora}
        </span>
        <span>
          escribe <kbd>help</kbd> en la Terminal ›
        </span>
      </button>
    </div>
  );
}
