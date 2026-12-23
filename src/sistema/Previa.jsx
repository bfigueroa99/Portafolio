import Vista from '../Vistas.jsx';

// Lo que se alcanza a ver de cada ventana en Actividades: su disposición en grande, para reconocerla sin leer el
// título. Los tonos son los de la ventana (styles.css, `.previa`).
const Lineas = ({ x, y, anchos, paso = 11 }) => anchos.map((w, i) => <rect key={i} x={x} y={y + i * paso} width={w} height="5" rx="2.5" />);
const PREVIAS = {
  inicio: (
    <>
      <rect x="14" y="14" width="104" height="14" rx="4" className="previa-titulo" />
      <rect x="14" y="33" width="92" height="14" rx="4" className="previa-titulo" />
      <Lineas x={14} y={62} anchos={[178, 186, 120]} />
      <rect x="14" y="104" width="52" height="16" rx="8" className="previa-boton" />
      <rect x="72" y="104" width="44" height="16" rx="8" />
      <rect x="122" y="104" width="44" height="16" rx="8" />
    </>
  ),
  proyectos: (
    <>
      <rect width="54" height="170" className="previa-lado" />
      <Lineas x={8} y={12} anchos={[38, 32, 36, 28]} paso={13} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <g key={i} transform={`translate(${64 + (i % 3) * 52} ${12 + Math.floor(i / 3) * 52})`}>
          <rect width="44" height="28" rx="3" className="previa-titulo" />
          <rect y="33" width="30" height="5" rx="2.5" />
        </g>
      ))}
    </>
  ),
  notas: (
    <>
      <rect width="66" height="170" className="previa-lado" />
      <rect x="6" y="8" width="54" height="24" rx="4" />
      <Lineas x={12} y={44} anchos={[34, 42]} />
      <rect x="80" y="14" width="80" height="11" rx="4" className="previa-titulo" />
      <Lineas x={80} y={38} anchos={[122, 110, 126, 70, 118, 124, 96, 120]} />
    </>
  ),
  acerca: (
    <>
      <circle cx="32" cy="30" r="17" className="previa-titulo" />
      <rect x="58" y="16" width="96" height="10" rx="4" className="previa-titulo" />
      <rect x="58" y="33" width="42" height="12" rx="6" className="previa-boton" />
      <Lineas x={14} y={62} anchos={[188, 176, 184, 120, 190, 168, 180]} />
    </>
  ),
  contacto: (
    <>
      <Lineas x={12} y={12} anchos={[90, 64]} paso={20} />
      <path d="M0 24h220M0 44h220M0 112h220" fill="none" className="previa-raya" />
      <Lineas x={12} y={54} anchos={[150]} />
      <rect x="144" y="120" width="64" height="15" rx="7.5" className="previa-boton" />
      <Lineas x={12} y={124} anchos={[96]} />
    </>
  ),
};

export default function Previa({ v, todos }) {
  if (v.app === 'proyecto') {
    const p = todos.find((q) => q.slug === v.datos);
    return <span className="previa previa--vista">{p && <Vista proyecto={p} />}</span>;
  }
  if (v.app === 'terminal') {
    return (
      <span className="previa previa--terminal">
        <span />
        <span />
        <span />
      </span>
    );
  }
  return (
    <span className="previa previa--dibujo">
      <svg viewBox="0 0 220 142" preserveAspectRatio="xMinYMin slice">
        {PREVIAS[v.app]}
      </svg>
    </span>
  );
}
