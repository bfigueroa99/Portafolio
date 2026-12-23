import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { MARCA_PERSONA, personaEnHtml } from './src/persona.js';
import { MARCA_PROYECTOS, MARCA_RECORRIDO, proyectosEnHtml, recorridoEnHtml } from './src/sinjs.js';

// Lo que index.html dice de Benjamin y de sus proyectos sale de src/datos.js.
const desdeDatos = {
  name: 'html-desde-datos',
  transformIndexHtml(html) {
    // Con una función: en un texto de reemplazo, «$&» y parecidos no son literales.
    return html
      .replace(MARCA_PROYECTOS, () => proyectosEnHtml())
      .replace(MARCA_RECORRIDO, () => recorridoEnHtml())
      .replace(MARCA_PERSONA, () => personaEnHtml());
  },
};

export default defineConfig({
  plugins: [react(), desdeDatos],
  server: {
    port: 4173,
  },
});
