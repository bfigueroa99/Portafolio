import { enlaces, experiencia, formacion, perfil, proyectos, stack } from './datos.js';

// Quién es Benjamin y qué proyectos muestra, en el formato que leen los buscadores (JSON-LD de schema.org, una ProfilePage). La build lo pone
// en el <head> de index.html (vite.config.js) y sale de src/datos.js, así no se queda atrás de lo que se ve. Solo dice
// cosas que el sitio muestra.
export const MARCA_PERSONA = '<!-- persona -->';

// Un proyecto, con la dirección que abre su ficha. No dice quién es el autor: Brunell.io es de la empresa.
const obra = (p) => ({
  '@type': p.codigo ? 'SoftwareSourceCode' : 'CreativeWork',
  name: p.nombre,
  headline: p.linea,
  description: p.descripcion[0],
  url: `${enlaces.sitio}/#${p.slug}`,
  keywords: p.hechoCon.join(', '),
  ...(p.codigo && { codeRepository: p.codigo }),
});

export function persona() {
  const hoy = experiencia.find((e) => /hoy$/.test(e.periodo));
  const universidad = formacion.find((f) => /^Universidad/.test(f.lugar));
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: `${enlaces.sitio}/`,
    inLanguage: 'es-CL',
    mainEntity: {
      '@type': 'Person',
      name: perfil.corto,
      alternateName: perfil.nombre,
      jobTitle: perfil.cargo,
      description: perfil.frase,
      url: `${enlaces.sitio}/`,
      image: `https://github.com/${perfil.github}.png`,
      homeLocation: { '@type': 'City', name: perfil.ciudad },
      sameAs: [enlaces.github, enlaces.linkedin],
      ...(hoy && { worksFor: { '@type': 'Organization', name: hoy.lugar } }),
      ...(universidad && { alumniOf: { '@type': 'CollegeOrUniversity', name: universidad.lugar } }),
      knowsAbout: stack.flatMap((g) => g.items),
    },
    hasPart: proyectos.map(obra),
  };
}

// `<` va escapado: un «</script>» en un texto cerraría el bloque antes de tiempo.
export const personaEnHtml = (datos = persona()) =>
  `<script type="application/ld+json">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>`;
