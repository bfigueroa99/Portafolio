// Las órdenes de la Terminal, sin React: cada una recibe el texto y el contexto (los proyectos,
// la fase de la luz y lo que la ventana sabe hacer) y devuelve las líneas que se muestran.
// Los mensajes de error copian los de bash, sudo y apt en español, para que quien usa Linux
// los reconozca. Las pruebas están en test/terminal.test.js.
import { enlaces, experiencia, perfil, stack } from './datos.js';
import { fechaSantiago, horaSantiago, NOMBRE_FASE } from './hora.js';

// Las tablas donde se busca lo que escribe la persona no heredan nada (`__proto__: null`): si no, `open constructor`
// encontraba lo que todo objeto trae y abría una ventana vacía.
export const APPS_ABRIBLES = {
  __proto__: null,
  proyectos: 'proyectos',
  archivos: 'proyectos',
  notas: 'notas',
  correo: 'contacto',
  contacto: 'contacto',
  acerca: 'acerca',
  'sobre-mi': 'acerca',
  bienvenida: 'inicio',
  inicio: 'inicio',
};

// Lo que `open` abre en otra pestaña.
const ENLACES_ABRIBLES = { __proto__: null, github: enlaces.github, linkedin: enlaces.linkedin };

const COMANDOS = [
  ['help', 'esta ayuda'],
  ['fastfetch', 'el resumen, como en todo escritorio Linux que se respete'],
  ['ls [-l] [github]', 'mis proyectos (o mis repos públicos)'],
  ['open <nombre>', 'abre un proyecto, una app (notas, correo…) o github y linkedin'],
  ['cat <proyecto>', 'la ficha de un proyecto, aquí mismo'],
  ['whoami', 'quién soy'],
  ['stack', 'con qué trabajo'],
  ['experiencia', 'dónde he trabajado'],
  ['contacto', 'cómo escribirme'],
  ['escena <fase>', 'amanecer, dia, arrebol, noche o auto'],
  ['date', 'la hora en Santiago'],
  ['man <orden>', 'el manual de una orden'],
  ['reboot', 'reinicia la compu'],
  ['clear', 'limpia la pantalla (o Ctrl+L)'],
  ['exit', 'cierra la Terminal'],
];

const ALIAS = {
  __proto__: null,
  ayuda: 'help',
  '?': 'help',
  neofetch: 'fastfetch',
  screenfetch: 'fastfetch',
  dir: 'ls',
  ll: 'ls',
  proyectos: 'ls',
  abrir: 'open',
  'xdg-open': 'open',
  ver: 'cat',
  less: 'cat',
  fecha: 'date',
  hora: 'date',
  limpiar: 'clear',
  salir: 'exit',
  logout: 'exit',
  correo: 'contacto',
  mail: 'contacto',
  'apt-get': 'apt',
  dnf: 'apt',
  pacman: 'apt',
  shutdown: 'reboot',
  poweroff: 'reboot',
  nano: 'vim',
  vi: 'vim',
  nvim: 'vim',
  emacs: 'vim',
};

// La tercera parte de un trozo de línea es lo que corre al tocarlo. Si termina en espacio, solo se escribe: falta decir
// sobre qué (`open <nombre>`).
export const SALUDO = {
  partes: [
    ['Escribe ', ''],
    ['help', 't-dir', 'help'],
    [' para ver lo que sé hacer, o ', ''],
    ['fastfetch', 't-dir', 'fastfetch'],
    [' para el resumen.', ''],
  ],
};

const ordenDe = (sinopsis) => sinopsis.split(' ')[0] + (sinopsis.includes('<') ? ' ' : '');

// Las direcciones de una respuesta se pueden tocar, como en una terminal de verdad: la parte en trozos [texto, destino].
export const conEnlaces = (texto) =>
  texto
    .split(/(https:\/\/\S+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+)/)
    .map((t, i) => (i % 2 ? [t, t.startsWith('https:') ? t : `mailto:${t}`] : [t]))
    .filter(([t]) => t);

const pad = (s, n) => s + ' '.repeat(Math.max(1, n - [...s].length));

const FASE_DE = { __proto__: null, amanecer: 'amanecer', dia: 'dia', día: 'dia', arrebol: 'atardecer', atardecer: 'atardecer', noche: 'noche', auto: null };

// La cordillera en ASCII, para fastfetch. Todas las filas miden lo mismo.
const ARTE = [
  '             /\\                 ',
  '            /^^\\       /\\       ',
  '     /\\    /    \\     /^^\\      ',
  '    /^^\\  /      \\   /    \\     ',
  '   /    \\/        \\ /      \\    ',
  '  /      \\    /\\   V        \\   ',
  ' /        \\  /  \\            \\  ',
  '/__________\\/____\\____________\\ ',
  '                                ',
  '          · Santiago ·          ',
  '                                ',
  '                                ',
];

// La paleta Tango, la de siempre en las terminales de GNOME.
export const COLORES = ['#2e3436', '#cc0000', '#4e9a06', '#c4a000', '#3465a4', '#75507b', '#06989a', '#d3d7cf'];

function fastfetch(ctx) {
  const minutos = Math.max(1, Math.round(performance.now() / 60000));
  const repos = ctx.proyectos.filter((p) => p.repo).length;
  const destacados = ctx.proyectos.length - repos;
  const dato = (clave, valor) => [[clave, 't-clave'], [`: ${valor}`, '']];
  const info = [
    [['benjamin', 't-clave'], ['@', ''], ['santiago', 't-clave']],
    [['─────────────────', '']],
    dato('SO', 'Cordillera GNU/Linux x86_64'),
    dato('Kernel', '6.12.0-andes'),
    dato('Uptime', `${minutos} min`),
    dato('Shell', 'bash 5.2'),
    dato('Escritorio', 'GNOME, hecho a mano en React'),
    dato('Luz', `${NOMBRE_FASE[ctx.fase].toLowerCase()}${ctx.faseManual ? '' : ' (automática)'}`),
    dato('Proyectos', `${destacados} destacados${repos ? `, ${repos} en github.com` : ''}`),
    dato('Correo', perfil.correo),
    null,
    'colores',
  ];
  // En una pantalla angosta no cabe la cordillera al lado: va solo el texto.
  const arte = ctx.angosta ? info.map(() => '') : ARTE;
  return arte.map((dibujo, i) => {
    const fila = info[i];
    const base = ctx.angosta ? [] : [[dibujo, 't-arte'], ['  ', '']];
    if (fila === 'colores') return { partes: base, colores: true };
    return { partes: [...base, ...(fila || [])] };
  });
}

// Una ruta de esta compu, sin lo que da lo mismo: `~/proyectos/supermcp/`, `./supermcp` y `supermcp` son la misma
// carpeta. Vacía es ~/proyectos, donde está todo. Una ruta absoluta de otro lado (`/etc`) queda como vino.
const ruta = (q) =>
  q
    .replace(/\/+$/, '')
    .replace(/^(~|\.|\/home\/benjamin)(\/|$)/, '')
    .replace(/^proyectos(\/|$)/, '');

// La página de manual de una orden de la ayuda, con las otras formas de escribirla.
function manual(orden) {
  const nombre = ALIAS[orden] || orden;
  const entrada = COMANDOS.find(([c]) => c.split(' ')[0] === nombre);
  if (!entrada) return null;
  const otras = Object.keys(ALIAS).filter((a) => ALIAS[a] === nombre);
  return [
    { partes: [['NOMBRE', 't-clave']] },
    `  ${nombre} - ${entrada[1]}`,
    { partes: [['SINOPSIS', 't-clave']] },
    `  ${entrada[0]}`,
    ...(otras.length ? [{ partes: [['TAMBIÉN', 't-clave']] }, `  ${otras.join(', ')}`] : []),
  ];
}

// Las palabras de una línea, como las parte bash: lo que va entre comillas es una sola, y las comillas no se ven.
const palabras = (texto) =>
  [...texto.matchAll(/(?:"[^"]*"|'[^']*'|\S)+/g)].map(([p]) => p.replace(/"([^"]*)"|'([^']*)'/g, (_, doble, simple) => doble ?? simple));

const NO_EXISTE = 'No existe el archivo o el directorio';

export function ejecutar(texto, ctx) {
  const [crudo, ...args] = palabras(texto);
  const cmd = ALIAS[crudo?.toLowerCase()] || crudo?.toLowerCase();
  const banderas = args.filter((a) => a.startsWith('-'));
  const resto = args.filter((a) => !a.startsWith('-'));
  const arg = resto.join(' ').toLowerCase().replace(/\/$/, '');
  const buscar = (q) => ctx.proyectos.find((p) => p.slug === ruta(q) || p.nombre.toLowerCase() === ruta(q));

  switch (cmd) {
    case undefined:
    case '':
      return [];
    case 'help':
      return [
        'GNU bash, versión 5.2. Lo que sé hacer:',
        '',
        ...COMANDOS.map(([c, d]) => ({
          sangrada: true,
          partes: [
            ['  ', ''],
            [c, 't-dir', ordenDe(c)],
            [`${' '.repeat(20 - c.length)}${d}`, ''],
          ],
        })),
        '',
        { tenue: 'Tab completa y Mayús+Tab sale de la Terminal. ↑ y ↓ recorren el historial; Ctrl+C corta la línea.' },
      ];
    case 'fastfetch':
      return fastfetch(ctx);
    case 'whoami':
      return ['benjamin', { tenue: `${perfil.nombre}, ${perfil.cargo.toLowerCase()} en ${perfil.ciudad}. Prueba fastfetch.` }];
    case 'ls': {
      const github = ['github', 'github.com'].includes(ruta(arg));
      if (ruta(arg) && !github) {
        const p = buscar(arg);
        return p
          ? [{ tenue: `Lo de adentro está en su ficha: cat ${p.slug} la muestra aquí y open ${p.slug} la abre.` }]
          : [{ error: `ls: no se puede acceder a '${resto.join(' ')}': ${NO_EXISTE}` }];
      }
      const largo = banderas.some((b) => /^-[^-]*l/.test(b)) || crudo === 'll';
      const lista = ctx.proyectos.filter((p) => Boolean(p.repo) === github);
      if (!lista.length) {
        return [github ? { tenue: 'github.com no contestó todavía. Prueba en un rato.' } : 'Nada por aquí.'];
      }
      if (largo) {
        return [
          `total ${lista.length * 4}`,
          ...lista.map((p) => ({
            partes: [
              // Sin permiso de lectura para otros: así se ve un repo privado. La fecha va como
              // con --time-style=+%Y, que es lo que se sabe de cada proyecto. En una pantalla angosta, sin dueño ni
              // tamaño, que son iguales en todos: con ellos el nombre caía en otra línea.
              [`${p.codigo ? 'drwxr-xr-x' : 'drwx------'} ${ctx.angosta ? '' : '2 benjamin benjamin 4096 '}${String(p.anio || '').slice(0, 4).padEnd(4)} `, ''],
              [p.slug, 't-dir', `open ${p.slug}`],
            ],
          })),
        ];
      }
      return [
        { partes: lista.flatMap((p) => [[p.slug, 't-dir', `open ${p.slug}`], ['  ', '']]) },
        {
          tenue: github
            ? 'open <nombre> abre la ficha.'
            : 'open <nombre> abre la ficha. ls -l dice cuáles son privados; ls github, mis repos públicos.',
        },
      ];
    }
    case 'cd': {
      if (!ruta(arg)) return [];
      if (/^\.\.(\/|$)/.test(arg)) return [{ tenue: 'Todo lo que hay está en ~: más arriba no hay nada que ver.' }];
      const p = buscar(arg);
      return p
        ? [{ tenue: `Aquí las carpetas se abren: open ${p.slug}` }]
        : [{ error: `bash: cd: ${resto.join(' ')}: ${NO_EXISTE}` }];
    }
    case 'pwd':
      return ['/home/benjamin'];
    case 'open':
    case 'cat': {
      if (!arg) return [{ error: `${crudo}: falta un operando. Prueba ls.` }];
      const app = ruta(arg) ? APPS_ABRIBLES[arg] : 'proyectos';
      if (cmd === 'open' && app) {
        ctx.abrir(app);
        return [];
      }
      if (cmd === 'open' && ENLACES_ABRIBLES[arg]) {
        ctx.abrirEnlace(ENLACES_ABRIBLES[arg]);
        return [];
      }
      const p = buscar(arg);
      if (!p) return [{ error: `${crudo}: ${resto.join(' ')}: ${NO_EXISTE}` }];
      if (cmd === 'open') {
        ctx.abrirProyecto(p.slug);
        return [];
      }
      return [
        { partes: [[`# ${p.nombre}`, 't-clave']] },
        { tenue: `${p.etiqueta} · ${p.anio}` },
        '',
        p.linea,
        '',
        ...p.descripcion,
        '',
        ...p.cifras.map(([n, que]) => ({ partes: [[n, 't-clave'], [` ${que}`, '']] })),
        '',
        p.hechoCon.length ? `Hecho con: ${p.hechoCon.join(', ')}` : '',
        p.codigo ? `Código: ${p.codigo}` : `🔒 ${p.nota}`,
      ].filter((l, i, a) => l !== '' || a[i - 1] !== '');
    }
    case 'stack':
      return stack.map((g) => ({ partes: [[pad(g.grupo, 14), 't-clave'], [g.items.join(' · '), '']] }));
    case 'experiencia':
      return experiencia.map((e) => ({ partes: [[pad(e.periodo, 12), 't-tenue'], [`${e.cargo} en ${e.lugar}`, '']] }));
    case 'contacto':
      return [
        `correo    ${perfil.correo}`,
        `github    ${enlaces.github}`,
        `linkedin  ${enlaces.linkedin}`,
        '',
        { tenue: 'open correo te deja escribirme desde aquí; open github y open linkedin los abren en otra pestaña.' },
      ];
    case 'date':
      return [`${fechaSantiago()} ${horaSantiago()} (hora de Santiago)`];
    case 'uname':
      return [banderas.length ? 'Linux santiago 6.12.0-andes #1 SMP PREEMPT_DYNAMIC x86_64 GNU/Linux' : 'Linux'];
    case 'escena': {
      if (!(arg in FASE_DE)) {
        return [
          `Ahora: ${NOMBRE_FASE[ctx.fase].toLowerCase()}${ctx.faseManual ? '' : ' (automática)'}.`,
          'uso: escena amanecer | dia | arrebol | noche | auto',
        ];
      }
      ctx.setFase(FASE_DE[arg]);
      return [
        FASE_DE[arg]
          ? `Listo: ${NOMBRE_FASE[FASE_DE[arg]].toLowerCase()} sobre la cordillera.`
          : 'Listo: la luz vuelve a seguir la hora de Santiago.',
      ];
    }
    case 'clear':
      return 'limpiar';
    case 'exit':
      ctx.cerrar();
      return [];
    case 'reboot':
      ctx.reiniciar();
      return [];
    case 'history':
      return ctx.historial.map((h, i) => `  ${String(i + 1).padStart(3)}  ${h}`);
    case 'echo':
      return [args.join(' ')];
    case 'sudo':
      return [
        '[sudo] contraseña para benjamin:',
        { error: 'benjamin no está en el archivo sudoers. Se informará de este incidente.' },
        { tenue: 'Además, aquí nada que escriba corre sin aprobación. Así trabaja supermcp.' },
      ];
    case 'apt':
      return [
        { error: 'E: No se pudo abrir el fichero de bloqueo «/var/lib/dpkg/lock-frontend» - open (13: Permiso denegado)' },
        { error: 'E: No se pudo obtener el bloqueo de la interfaz de dpkg, ¿es usted superusuario?' },
      ];
    case 'rm':
      return [{ error: 'rm: mejor no. Esta compu no tiene papelera.' }];
    case 'man':
      return arg
        ? manual(arg) || [{ error: `No hay ninguna entrada de manual para ${resto.join(' ')}. Prueba help.` }]
        : ['¿Qué página del manual desea? Por ejemplo, «man help».'];
    case 'vim':
      return [{ tenue: 'Aquí no hay nada que editar. (Y para salir de vim: Esc, :q y Enter.)' }];
    case 'hola':
    case 'hi':
    case 'hello':
      return ['¡Hola! Escribe help para ver qué hay por aquí.'];
    default:
      return [{ error: `bash: ${crudo}: orden no encontrada` }];
  }
}

// Lo que Tab puede completar en la última palabra: órdenes al principio y después de man, fases después de
// escena y, después de cualquier otra orden, los proyectos (y las apps después de open, github después de ls).
export function opcionesCompletar(entrada, proyectos) {
  const partes = entrada.trimStart().split(' ');
  const ultima = partes[partes.length - 1].toLowerCase();
  const orden = partes[0].toLowerCase();
  const cmd = ALIAS[orden] || orden;
  const ayuda = COMANDOS.map(([c]) => c.split(' ')[0]);
  const slugs = proyectos.map((p) => p.slug);
  const segun = { __proto__: null, man: ayuda, escena: Object.keys(FASE_DE), open: [...slugs, ...Object.keys(APPS_ABRIBLES), ...Object.keys(ENLACES_ABRIBLES)], ls: ['github', ...slugs] };
  const opciones = partes.length === 1 ? [...ayuda, 'uname', 'history', 'cd', 'echo', 'sudo'] : segun[cmd] || slugs;
  return [...new Set(opciones)].filter((o) => o.startsWith(ultima));
}

// Qué hace Tab con la línea: completa la palabra; si hay varias, llega hasta donde coinciden y, si no avanza nada, las
// muestra en `opciones`. Como bash.
export function completarLinea(entrada, proyectos) {
  const hallados = opcionesCompletar(entrada, proyectos);
  if (!hallados.length) return { entrada, opciones: [] };
  const [corte, ultima] = [entrada.lastIndexOf(' ') + 1, entrada.slice(entrada.lastIndexOf(' ') + 1)];
  if (hallados.length === 1) return { entrada: `${entrada.slice(0, corte)}${hallados[0]} `, opciones: [] };
  let comun = hallados[0];
  while (!hallados.every((h) => h.startsWith(comun))) comun = comun.slice(0, -1);
  return comun.length > ultima.length ? { entrada: entrada.slice(0, corte) + comun, opciones: [] } : { entrada, opciones: hallados };
}
