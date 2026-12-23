import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { MARCA_PROYECTOS, proyectosEnHtml } from './src/sinjs.js';

const sinJs = {
  name: 'proyectos-sin-js',
  transformIndexHtml(html) {
    // Con una función: en un texto de reemplazo, «$&» y parecidos no son literales.
    return html.replace(MARCA_PROYECTOS, () => proyectosEnHtml());
  },
};

export default defineConfig({
  plugins: [react(), sinJs],
  server: {
    port: 4173,
  },
});
