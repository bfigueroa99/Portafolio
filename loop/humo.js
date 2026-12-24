// La prueba de humo de la puerta (#34): abre la build de dist/ en un navegador de verdad y pasa por cada ventana en
// tres teléfonos (uno angosto y uno acostado), una tableta de pie y un escritorio. Falla si hay un error en la consola, si una fila se
// corta de lado sin avisar que sigue (L-2), si un control no tiene nombre o no se alcanza (L-7), si algo tapa el borde de un
// menú (L-9), si el foco llega con Tab a un control que no se ve, si un id se repite o si
// un menú de la barra, abierto y cerrado con el teclado, pierde el foco (L-6). También entra por la dirección de un proyecto (`/#supermcp`) y sin
// JavaScript, que son otras dos formas de llegar. Sale 0 en verde, 1 con fallas y 3 si no hay con qué abrir el sitio,
// que es «no evaluado» y no verde.
//
//   node loop/humo.js              la prueba (necesita la build: npm run build)
//   node loop/humo.js --navegador  solo dice si hay un navegador que sirva
import { existsSync } from 'node:fs';
import { delimiter, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { proyectos } from '../src/datos.js';

const RAIZ = fileURLToPath(new URL('..', import.meta.url));
const telefono = { deviceScaleFactor: 2, isMobile: true, hasTouch: true };
const PANTALLAS = [
  { nombre: '320 × 568', viewport: { width: 320, height: 568 }, ...telefono },
  { nombre: '390 × 844', viewport: { width: 390, height: 844 }, ...telefono },
  // Con el movimiento reducido, el arranque y los menús siguen otro camino: así también se recorre.
  { nombre: '844 × 390', viewport: { width: 844, height: 390 }, ...telefono, reducedMotion: 'reduce' },
  // El menor ancho con el dock al costado: lo que va al centro de la pantalla se mete debajo de él (L-9).
  { nombre: '768 × 1024', viewport: { width: 768, height: 1024 } },
  { nombre: '1440 × 900', viewport: { width: 1440, height: 900 } },
];

const salir = (codigo, texto) => {
  console.log(texto);
  process.exit(codigo);
};

// ---------------------------------------------------------------------------------------
// El navegador: el Chromium de Playwright, el Chrome instalado o uno que esté en el PATH.
async function abrirNavegador() {
  let chromium;
  try {
    ({ chromium } = await import('playwright'));
  } catch {
    salir(3, 'falta Playwright: python3 loop/loop.py entorno --instalar');
  }
  const enPath = ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']
    .flatMap((n) => (process.env.PATH || '').split(delimiter).map((d) => join(d, n)))
    .filter((ruta) => existsSync(ruta));
  for (const opciones of [{}, { channel: 'chrome' }, ...enPath.map((executablePath) => ({ executablePath }))]) {
    try {
      return await chromium.launch(opciones);
    } catch {
      // Este no está o no abre: se prueba el siguiente.
    }
  }
  return salir(3, 'no hay un navegador que abra: npx playwright install chromium, o instala Google Chrome');
}

// ---------------------------------------------------------------------------------------
// Lo que el sitio pide afuera se contesta aquí con datos inventados: la prueba no depende de la red ni de lo que
// GitHub diga hoy. Las fuentes de Google no se cargan: el texto se mide con las que tenga la máquina.
const cuando = '2026-12-12T12:00:00Z';
const REPO = 'un-repositorio-publico-con-un-nombre-bastante-largo';
const json = (datos) => ({ json: datos, headers: { 'access-control-allow-origin': '*' } });
const AFUERA = {
  'fonts.googleapis.com': () => ({ contentType: 'text/css', body: '' }),
  'github.com': () => ({ contentType: 'image/svg+xml', body: '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80"/>' }),
  'api.github.com': (ruta) =>
    ruta.includes('/events')
      ? json([{ type: 'PushEvent', repo: { name: `alguien/${REPO}` }, created_at: cuando }])
      : json([{ name: REPO, fork: false, language: 'JavaScript', stargazers_count: 3, created_at: cuando, pushed_at: cuando, html_url: 'https://github.com/' }]),
};

// Corre en la página. Una fila cortada es un elemento a la vista que recorta o desplaza lo suyo de lado y cuyo
// contenido no cabe. Avisa que sigue si el borde se desvanece (mask) o si el texto termina en «…».
function filasCortadas() {
  return [...document.querySelectorAll('body, body *')].flatMap((el) => {
    const sobra = el.scrollWidth - el.clientWidth;
    const estilo = getComputedStyle(el);
    if (sobra <= 1 || !el.clientWidth || estilo.overflowX === 'visible') return [];
    if (!el.checkVisibility({ visibilityProperty: true }) || el.closest('[aria-hidden="true"], .visualmente-oculto')) return [];
    const puntos = estilo.textOverflow === 'ellipsis' && !/flex|grid/.test(estilo.display);
    if (puntos || estilo.maskImage !== 'none') return [];
    return [`fila cortada sin aviso: ${[el.localName, ...el.classList].join('.')} (${sobra} px de más)`];
  });
}

// Corre en la página. Un control de lo que está adelante (el arranque o el menú abierto; si no hay, la ventana activa y el dock)
// se alcanza si, desplazando lo que la persona puede desplazar, un clic en su centro le llega a él.
function sinAlcance() {
  const menu = document.querySelector('.arranque, .actividades, .popover');
  const raices = menu ? [menu] : [...document.querySelectorAll('.ventana.activa, .dock')];
  return raices.flatMap((raiz) =>
    [...raiz.querySelectorAll('button, a, input, textarea')].flatMap((el) => {
      if (!el.checkVisibility({ visibilityProperty: true })) return [];
      const cajas = [];
      for (let c = el.parentElement; c; c = c.parentElement) cajas.push([c, c.scrollLeft, c.scrollTop]);
      el.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
      const { left, top, width, height } = el.getBoundingClientRect();
      const encima = document.elementFromPoint(left + width / 2, top + height / 2);
      // Lo que recorta sin dejar desplazar se mueve igual con scrollIntoView, pero no con el dedo.
      const recorta = cajas.find(([c, x, y]) => {
        const { overflowX, overflowY } = getComputedStyle(c);
        return (c.scrollLeft !== x && overflowX === 'hidden') || (c.scrollTop !== y && overflowY === 'hidden');
      });
      cajas.forEach(([c, x, y]) => c.scrollTo({ left: x, top: y, behavior: 'instant' }));
      if (!recorta && encima && (el.contains(encima) || encima.contains(el))) return [];
      const nombre = (el.getAttribute('aria-label') || el.textContent || el.id).trim().slice(0, 40);
      const [caja] = recorta || [encima];
      return [`no se alcanza «${nombre}»: ${recorta ? 'lo recorta' : 'encima está'} ${caja ? [caja.localName, ...caja.classList].join('.') : 'el borde de la pantalla'}`];
    }),
  );
}

// Corre en la página. Sin nombre, un lector de pantalla dice solo «botón»; con un id repetido, una etiqueta o un
// `aria-labelledby` lleva al control equivocado.
function sinNombre() {
  const controles = [...document.querySelectorAll('button, a, input, textarea')].filter((el) => el.checkVisibility({ visibilityProperty: true }) && !el.closest('[aria-hidden="true"]'));
  // El texto oculto para el lector no cuenta: un botón que solo trae un ícono con `aria-hidden` no se llama nada.
  const texto = (n) => (n.nodeType === 3 ? n.data : n.nodeType !== 1 || n.getAttribute('aria-hidden') === 'true' ? '' : n.getAttribute('alt') || [...n.childNodes].map(texto).join(''));
  const nombre = (el) => el.getAttribute('aria-label') || [...(el.labels || [])].map(texto).join('') || el.title || texto(el);
  const ids = [...document.querySelectorAll('[id]')].map((el) => el.id);
  return [
    ...controles.filter((el) => !nombre(el).trim()).map((el) => `un control sin nombre: ${[el.localName, ...el.classList].join('.')}`),
    ...new Set(ids.filter((id, i) => ids.indexOf(id) !== i).map((id) => `id repetido: ${id}`)),
  ];
}

// Corre en la página. Un menú tapado en una orilla conserva sus controles al alcance y pierde lo que dice: se pregunta qué
// hay en tres puntos de cada lado, un poco hacia adentro.
function menusTapados() {
  return [...document.querySelectorAll('.popover')].flatMap((el) => {
    const { left, right, top, bottom } = el.getBoundingClientRect();
    const [ancho, alto] = [right - left, bottom - top];
    const puntos = [0.25, 0.5, 0.75].flatMap((t) => [
      [left + 3, top + alto * t],
      [right - 3, top + alto * t],
      [left + ancho * t, top + 3],
      [left + ancho * t, bottom - 3],
    ]);
    const tapa = puntos.map(([x, y]) => document.elementFromPoint(x, y)).find((n) => !el.contains(n));
    if (tapa === undefined) return [];
    return [`un menú tapado: sobre ${[el.localName, ...el.classList].join('.')} está ${tapa ? [tapa.localName, ...tapa.classList].join('.') : 'el borde de la pantalla'}`];
  });
}

// Corre en la página. El control que tiene el foco se ve si al menos uno de nueve puntos suyos es de él (WCAG 2.4.11).
// Un aviso encima no cuenta: se va solo a los segundos, y contarlo haría que el resultado dependa de cuándo sale.
function focoTapado() {
  const el = document.activeElement;
  if (el === document.body) return [];
  const { left, top, width, height } = el.getBoundingClientRect();
  const partes = [0.15, 0.5, 0.85];
  const seVe = partes.some((a) =>
    partes.some((b) => {
      const encima = document.elementFromPoint(left + width * a, top + height * b);
      return encima && (el.contains(encima) || encima.contains(el) || encima.closest('.avisos'));
    }),
  );
  return seVe ? [] : [`el foco queda tapado en «${(el.getAttribute('aria-label') || el.textContent).trim().slice(0, 40)}»`];
}

// Anota las fallas de una página: cada una, una vez, con el lugar donde apareció primero.
function vigilar(pagina, pantalla) {
  const vistas = new Map();
  const v = { lugar: 'el arranque', fallas: () => [...vistas].map(([falla, lugar]) => `${pantalla}, ${lugar}: ${falla}`) };
  v.anotar = (falla) => vistas.has(falla) || vistas.set(falla, v.lugar);
  v.mirar = async (lugar) => {
    v.lugar = lugar;
    for (const mira of [filasCortadas, sinAlcance, sinNombre, menusTapados]) (await pagina.evaluate(mira)).forEach(v.anotar);
  };
  pagina.on('console', (m) => m.type() === 'error' && v.anotar(`error en la consola: ${m.text().split('\n')[0]}`));
  pagina.on('pageerror', (e) => v.anotar(`error en la página: ${e.message}`));
  return v;
}

// ---------------------------------------------------------------------------------------
// Antes del sitio, la prueba se prueba (L-3): en una página con los ocho defectos puestos a propósito tiene que ver
// esos ocho, y ninguno en las filas que avisan o caben ni en el botón que se alcanza desplazando.
async function control(navegador) {
  const pagina = await navegador.newPage({ viewport: { width: 390, height: 844 } });
  const v = vigilar(pagina, 'control');
  await pagina.setContent(`
    <style>div { display: flex; overflow-x: auto } p { flex: none; width: 300px }</style>
    <div class="cortada"><p>a</p><p>b</p></div>
    <div class="avisa" style="mask-image: linear-gradient(to right, #000 90%, transparent)"><p>a</p><p>b</p></div>
    <div class="cabe"><p>a</p></div>
    <div class="ventana activa" style="position: relative; display: block; height: 90px; overflow: hidden">
      <section style="height: 40px; overflow: auto"><p style="height: 200px"></p><button>desplazado</button></section>
      <button style="position: absolute; top: 50px">tapado</button><b style="position: absolute; inset: 48px 0 0; background: red"></b>
      <button style="position: absolute; top: 300px">recortado</button>
    </div>
    <button class="mudo"><i aria-hidden="true">x</i></button>
    <label for="dos">con etiqueta</label><input id="dos"><b id="dos"></b>
    <script>console.error('a propósito')</script>`);
  await v.mirar('la página de control');
  for (const boton of ['desplazado', 'tapado']) {
    await pagina.locator('button', { hasText: boton }).focus();
    (await pagina.evaluate(focoTapado)).forEach(v.anotar);
  }
  // Aparte: con un menú abierto, lo de atrás no se mira. Uno cabe y el otro tiene el dock encima de su orilla izquierda.
  await pagina.setContent(`
    <style>* { position: fixed } .popover { left: 80px; width: 200px; height: 90px }</style>
    <div class="popover" style="top: 0"></div><div class="popover bajo" style="top: 100px; left: 40px"></div>
    <nav class="lado" style="inset: 0 auto 0 0; width: 68px"></nav>`);
  await v.mirar('la página de control, con menús');
  await pagina.close();
  const fallas = v.fallas();
  const ve = (texto) => fallas.filter((f) => f.includes(texto)).length === 1;
  if (fallas.length !== 8 || !['div.cortada', 'button.mudo', 'repetido: dos', 'a propósito', '«tapado»: encima', 'foco queda tapado en «tapado»', '«recortado»: lo recorta', 'div.popover.bajo está nav.lado'].every(ve)) {
    salir(1, `la prueba de humo no ve lo que tiene que ver; en la página de control vio:\n${fallas.join('\n') || 'nada'}`);
  }
}

// Una página vigilada, con lo de afuera contestado aquí.
async function abrirPagina(navegador, url, { nombre, ...opciones }) {
  const contexto = await navegador.newContext(opciones);
  const pagina = await contexto.newPage();
  pagina.setDefaultTimeout(30_000);
  const v = vigilar(pagina, nombre);
  await contexto.route(
    (u) => u.origin !== new URL(url).origin,
    (ruta) => {
      const { hostname, pathname } = new URL(ruta.request().url());
      if (AFUERA[hostname]) return ruta.fulfill(AFUERA[hostname](pathname));
      v.anotar(`pide algo a ${hostname}, que la prueba no conoce (AFUERA en loop/humo.js)`);
      return ruta.abort();
    },
  );
  return { contexto, pagina, v };
}

// Quien llega por la dirección de un proyecto tiene que ver su ficha.
async function porDireccion(navegador, url) {
  const { contexto, pagina, v } = await abrirPagina(navegador, url, { ...PANTALLAS[1], nombre: 'por dirección' });
  const [{ slug }] = proyectos;
  try {
    await pagina.goto(`${url}#${slug}`);
    await pagina.locator(`.ventana.activa[data-ventana="proyecto:${slug}"]`).waitFor();
    await v.mirar(`#${slug}`);
  } catch (e) {
    v.anotar(`#${slug} no abre su ficha: ${e.message.split('\n')[0]}`);
  }
  await contexto.close();
  return v.fallas();
}

// Sin JavaScript no hay escritorio: el <noscript> tiene que decir cada proyecto, a la vista y sin marcas a medio llenar.
async function sinJavaScript(navegador, url) {
  const { contexto, pagina, v } = await abrirPagina(navegador, url, { ...PANTALLAS[0], nombre: 'sin JavaScript', javaScriptEnabled: false });
  v.lugar = 'la página';
  try {
    await pagina.goto(url);
    // La página del escritorio no se desplaza: si este texto tampoco, lo que no cabe se pierde.
    const seVeEntera = await pagina.locator('.sin-js').evaluate((el) => {
      const { top, bottom } = el.getBoundingClientRect();
      const cabe = el.scrollHeight <= el.clientHeight || /auto|scroll/.test(getComputedStyle(el).overflowY);
      const encima = document.elementFromPoint(window.innerWidth / 2, window.innerHeight / 2);
      return cabe && top >= 0 && bottom <= window.innerHeight && el.contains(encima);
    });
    if (!seVeEntera) v.anotar('algo la tapa, o lo que no cabe en la pantalla no se puede ver');
    const texto = await pagina.locator('.sin-js').innerText();
    for (const { nombre } of proyectos) if (!texto.includes(nombre)) v.anotar(`falta ${nombre}`);
    if (/<!--/.test(await pagina.locator('.sin-js').innerHTML())) v.anotar('quedó una marca sin llenar (vite.config.js)');
  } catch (e) {
    v.anotar(`no se pudo leer: ${e.message.split('\n')[0]}`);
  }
  await contexto.close();
  return v.fallas();
}

async function recorrer(navegador, url, pantalla) {
  const { contexto, pagina, v } = await abrirPagina(navegador, url, pantalla);
  const abiertas = new Set();
  const menus = new Set();
  // Abre una ventana, la mira y la cierra con Esc. `dentro` es lo que se hace con ella abierta.
  const ventana = async (id, abrir, dentro) => {
    v.lugar = id;
    const seccion = pagina.locator(`.ventana[data-ventana="${id}"]`);
    await abrir();
    await seccion.waitFor();
    await v.mirar(id);
    abiertas.add(id);
    await dentro?.();
    await pagina.keyboard.press('Escape');
    await seccion.waitFor({ state: 'detached' });
  };
  // Con el teclado: abre un menú de la barra, lo mira y lo cierra con Esc. El foco tiene que entrar al menú y volver
  // al botón. La espera es a ritmo de persona: con menos, una transición a medias escondía que no volvía (L-6).
  const menu = async (boton, panel) => {
    v.lugar = `el menú ${panel}`;
    const enfocado = (selector) =>
      pagina.waitForFunction((s) => document.activeElement?.closest(s), selector, { timeout: 2000 }).then(() => true, () => false);
    await pagina.locator(boton).focus();
    await pagina.keyboard.press('Enter');
    await pagina.locator(panel).waitFor();
    if (!(await enfocado(panel))) v.anotar('al abrirlo con el teclado, el foco no entra');
    await pagina.waitForTimeout(600);
    await v.mirar(`el menú ${panel}`);
    await pagina.keyboard.press('Escape');
    await pagina.locator(panel).waitFor({ state: 'detached' });
    if (!(await enfocado(boton))) v.anotar('al cerrarlo con Esc, el foco no vuelve a su botón');
    menus.add(panel);
  };
  // Con varias ventanas abiertas, Mayús+Tab da la vuelta por todo: el foco no puede quedar detrás de ninguna. La última es
  // la Terminal, donde Tab completa la orden y no avanza.
  const conTab = async (ids) => {
    v.lugar = `${ids.length} ventanas a la vez`;
    for (const id of ids) await pagina.locator(`.dock [data-grupo="${id}"]`).click();
    const controles = await pagina.locator('button, a, input, textarea').count();
    for (let i = 0; i < controles + 10; i += 1) {
      await pagina.keyboard.press('Shift+Tab');
      const [falla] = await pagina.evaluate(focoTapado);
      // Con una basta: detrás de una ventana están todos los suyos.
      if (falla) return v.anotar(falla);
    }
    return undefined;
  };
  const fichas = async (slugs) => {
    const tarjetas = pagina.locator('.tarjeta');
    for (const [i, slug] of slugs.entries()) await ventana(`proyecto:${slug}`, () => tarjetas.nth(i).click());
  };

  try {
    await pagina.clock.setFixedTime(new Date('2026-12-12T15:00:00Z'));
    await pagina.goto(url);
    await v.mirar('el arranque');
    await pagina.locator('.ventana[data-ventana="inicio"]').waitFor();
    await menu('.barra-actividades', '.actividades');
    await menu('.barra-reloj', '.calendario');
    await menu('.barra-estado', '.ajustes');
    const apps = await pagina.locator('.dock [data-grupo]').evaluateAll((bs) => bs.map((b) => b.dataset.grupo));
    if (!apps.includes('proyectos')) throw new Error(`el dock no trae Archivos: ${apps.join(', ') || 'está vacío'}`);
    for (const id of apps) {
      const enArchivos = async () => {
        await fichas(proyectos.map((p) => p.slug));
        await pagina.locator('.finder-cat').last().click();
        await v.mirar('github.com en Archivos');
        await fichas([`gh-${REPO}`]);
      };
      await ventana(id, () => pagina.locator(`.dock [data-grupo="${id}"]`).click(), id === 'proyectos' ? enArchivos : undefined);
    }
    await conTab(['proyectos', 'notas', 'acerca', 'terminal']);
  } catch (e) {
    v.anotar(`no se pudo seguir: ${e.message.split('\n')[0]}`);
  }
  await contexto.close();
  return { fallas: v.fallas(), abiertas: abiertas.size, menus: menus.size };
}

// ---------------------------------------------------------------------------------------
const navegador = await abrirNavegador();
if (process.argv.includes('--navegador')) {
  const version = navegador.version();
  await navegador.close();
  salir(0, `Chromium ${version}`);
}
await control(navegador);
const { preview } = await import('vite');
const servidor = await preview({ root: RAIZ, logLevel: 'error', preview: { host: '127.0.0.1', port: 0 } });
const url = servidor.resolvedUrls.local[0];
// A la vez: cada pantalla es un contexto propio, y de a una la puerta se demora el doble.
const [entradas, ...resultados] = await Promise.all([
  Promise.all([porDireccion(navegador, url), sinJavaScript(navegador, url)]),
  ...PANTALLAS.map((pantalla) => recorrer(navegador, url, pantalla)),
]);
await navegador.close();

const fallas = [...entradas.flat(), ...resultados.flatMap((r) => r.fallas)];
if (fallas.length) salir(1, `${fallas.length} ${fallas.length === 1 ? 'falla' : 'fallas'} al abrir el sitio\n${fallas.join('\n')}`);
salir(0, resultados.map((r, i) => `${r.abiertas} ventanas y ${r.menus} menús en ${PANTALLAS[i].nombre}`).join(', ') + ', por dirección y sin JavaScript; sin errores en la consola, filas cortadas ni controles sin nombre o fuera de alcance');
