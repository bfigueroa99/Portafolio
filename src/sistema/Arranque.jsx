import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

// El arranque, como el registro de systemd. Una tecla o un clic lo saltan.
export default function Arranque({ alTerminar, fase, quieto }) {
  const lineas = useMemo(
    () => [
      ['ok', 'Montado /home/benjamin/proyectos.'],
      ['ok', 'Iniciado reloj.service: hora de Santiago (America/Santiago).'],
      ['ok', 'Iniciado cordillera.service: nieve en las cumbres.'],
      ['ok', `Iniciado ciudad.service: ${fase === 'noche' ? 'luces prendidas' : fase === 'dia' ? 'día despejado' : 'cielo de colores'}.`],
      ['ok', 'Iniciado github.service: conectado a api.github.com.'],
      ['ok', 'Alcanzado el objetivo graphical.target: escritorio gráfico.'],
      ['', 'Iniciando GNOME Shell en tty1…'],
    ],
    [fase],
  );
  const [n, setN] = useState(quieto ? lineas.length : 0);

  useEffect(() => {
    if (n > lineas.length + 2) {
      alTerminar();
      return undefined;
    }
    const t = setTimeout(() => setN((x) => x + 1), quieto ? 700 : n === 0 ? 260 : 120);
    return () => clearTimeout(t);
  }, [n, lineas.length, alTerminar, quieto]);

  useEffect(() => {
    const saltar = (e) => !['Shift', 'Control', 'Alt', 'Meta'].includes(e.key) && alTerminar();
    // Se escucha un poco después: el Enter de `reboot` todavía va en camino y lo saltaría.
    const t = setTimeout(() => window.addEventListener('keydown', saltar), 300);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', saltar);
    };
  }, [alTerminar]);

  // Mientras dura, el escritorio de atrás no recibe el foco ni lo lee un lector de pantalla: Tab se iba a botones
  // que la consola tapa.
  const raiz = useRef(null);
  useLayoutEffect(() => {
    const detras = [...raiz.current.parentElement.children].filter((el) => el !== raiz.current);
    detras.forEach((el) => {
      el.inert = true;
    });
    raiz.current.focus({ preventScroll: true });
    return () =>
      detras.forEach((el) => {
        el.inert = false;
      });
  }, []);

  return (
    <button ref={raiz} type="button" className="arranque" onClick={alTerminar} aria-label="Saltar el arranque">
      <span className="arranque-cabeza">Cordillera GNU/Linux 6.12.0-andes (tty1)</span>
      {lineas.slice(0, n).map(([estado, texto]) => (
        <span key={texto} className="arranque-linea">
          {estado ? (
            <>
              [<span className="arranque-ok">{'  OK  '}</span>]{' '}
            </>
          ) : (
            '         '
          )}
          {texto}
        </span>
      ))}
      <span className="arranque-cursor" aria-hidden="true" />
      <span className="arranque-saltar">Una tecla o un clic para saltar</span>
    </button>
  );
}
