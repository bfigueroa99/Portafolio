import { FASES, FRASE_FASE, NOMBRE_FASE } from '../hora.js';
import { Apagar, Bateria, IconoFase, Red } from '../Iconos.jsx';
import { useFocoDentro } from './foco.js';

// Los ajustes rápidos: la luz de la escena y reiniciar.
export default function AjustesRapidos({ fase, faseManual, setFaseManual, reiniciar }) {
  const raiz = useFocoDentro();
  return (
    <div ref={raiz} tabIndex={-1} className="popover ajustes" role="dialog" aria-modal="true" aria-label="Ajustes rápidos">
      <div className="ajustes-cabeza">
        <span className="ajustes-bateria">
          <Bateria /> 100 %
        </span>
        <button type="button" className="boton-redondo" onClick={reiniciar} aria-label="Reiniciar" title="Reiniciar">
          <Apagar />
        </button>
      </div>
      <div className="ajustes-pastillas">
        <span className="pastilla activa">
          <Red />
          <span>
            <strong>Cableada</strong>
            <small>Conectada</small>
          </span>
        </span>
        <button
          type="button"
          className={`pastilla ${faseManual ? '' : 'activa'}`}
          aria-pressed={!faseManual}
          onClick={() => setFaseManual(faseManual ? null : fase)}
        >
          <IconoFase fase={fase} />
          <span>
            <strong>Luz automática</strong>
            <small>{faseManual ? 'Fijada a mano' : 'Sigue a Santiago'}</small>
          </span>
        </button>
      </div>
      <p className="ajustes-rotulo" id="ajustes-luz">
        Luz de la escena
      </p>
      <div className="ajustes-fases" role="group" aria-labelledby="ajustes-luz">
        {FASES.map((f) => (
          <button key={f} type="button" className={fase === f ? 'activa' : ''} aria-pressed={fase === f} onClick={() => setFaseManual(f)}>
            <IconoFase fase={f} />
            {NOMBRE_FASE[f]}
          </button>
        ))}
      </div>
      <p className="ajustes-nota">{faseManual ? 'La luz quedó fija. Luz automática la devuelve a la hora real.' : FRASE_FASE[fase]}</p>
    </div>
  );
}
