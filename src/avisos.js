// Los avisos que se ven a la vez, sin React, para probarlos con node --test. Uno que vuelve a salir reemplaza al suyo y
// queda al final. En el teléfono va uno solo y por menos tiempo: tapan lo que uno está leyendo.
export function sumarAviso(avisos, nuevo, telefono) {
  const este = telefono ? { ...nuevo, dura: 6000 } : nuevo;
  return [...avisos.filter((a) => a.id !== nuevo.id), este].slice(telefono ? -1 : -2);
}
