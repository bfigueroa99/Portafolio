import { useEffect, useRef } from 'react';

// Lo que se despliega de la barra recibe el foco al abrirse: el lector de pantalla dice qué es y Tab sigue
// por sus controles, no por lo que quedó debajo.
export function useFocoAlAbrir() {
  const ref = useRef(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
  }, []);
  return ref;
}
