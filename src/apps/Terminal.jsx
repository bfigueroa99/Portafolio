import { useEffect, useRef, useState } from 'react';
import { enlaces, experiencia, perfil, stack } from '../datos.js';
import { fechaSantiago, horaSantiago, NOMBRE_FASE } from '../hora.js';
import { enComposicion } from '../teclas.js';

// Una terminal de Linux con bash. Los mensajes de error copian los de bash, sudo y apt en
// español, para que quien usa Linux los reconozca.

const Prompt = () => (
  <span className="t-prompt">
    <span className="t-usuario">benjamin@santiago</span>:<span className="t-ruta">~</span>$
  </span>
);

const APPS_ABRIBLES = {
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

const COMANDOS = [
  ['help', 'esta ayuda'],
  ['fastfetch', 'el resumen, como en todo escritorio Linux que se respete'],
  ['ls [-l] [github]', 'mis proyectos (o mis repos públicos)'],
  ['open <nombre>', 'abre un proyecto o una app (notas, correo, acerca…)'],
  ['cat <proyecto>', 'la ficha de un proyecto, aquí mismo'],
  ['whoami', 'quién soy'],
  ['stack', 'con qué trabajo'],
  ['experiencia', 'dónde he trabajado'],
  ['contacto', 'cómo escribirme'],
  ['escena <fase>', 'amanecer, dia, arrebol, noche o auto'],
  ['date', 'la hora en Santiago'],
  ['reboot', 'reinicia la compu'],
  ['clear', 'limpia la pantalla (o Ctrl+L)'],
  ['exit', 'cierra la Terminal'],
];

const ALIAS = {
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

const pad = (s, n) => s + ' '.repeat(Math.max(1, n - [...s].length));

const FASE_DE = { amanecer: 'amanecer', dia: 'dia', día: 'dia', arrebol: 'atardecer', atardecer: 'atardecer', noche: 'noche', auto: null };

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
const COLORES = ['#2e3436', '#cc0000', '#4e9a06', '#c4a000', '#3465a4', '#75507b', '#06989a', '#d3d7cf'];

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

function ejecutar(texto, ctx) {
  const [crudo, ...args] = texto.trim().split(/\s+/);
  const cmd = ALIAS[crudo?.toLowerCase()] || crudo?.toLowerCase();
  const banderas = args.filter((a) => a.startsWith('-'));
  const resto = args.filter((a) => !a.startsWith('-'));
  const arg = resto.join(' ').toLowerCase().replace(/\/$/, '');
  const buscar = (q) => ctx.proyectos.find((p) => p.slug === q || p.nombre.toLowerCase() === q);

  switch (cmd) {
    case undefined:
    case '':
      return [];
    case 'help':
      return [
        'GNU bash, versión 5.2. Lo que sé hacer:',
        '',
        ...COMANDOS.map(([c, d]) => `  ${pad(c, 20)}${d}`),
        '',
        { tenue: 'Tab completa, ↑ y ↓ recorren el historial, Ctrl+C corta la línea.' },
      ];
    case 'fastfetch':
      return fastfetch(ctx);
    case 'whoami':
      return ['benjamin', { tenue: `${perfil.nombre}, ${perfil.cargo.toLowerCase()} en ${perfil.ciudad}. Prueba fastfetch.` }];
    case 'ls': {
      const github = arg === 'github';
      const largo = banderas.some((b) => b.includes('l')) || crudo === 'll';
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
              // con --time-style=+%Y, que es lo que se sabe de cada proyecto.
              [`${p.codigo ? 'drwxr-xr-x' : 'drwx------'} 2 benjamin benjamin 4096 ${String(p.anio || '').slice(0, 4).padEnd(4)} `, ''],
              [p.slug, 't-dir'],
            ],
          })),
        ];
      }
      return [
        { partes: lista.flatMap((p) => [[p.slug, 't-dir'], ['  ', '']]) },
        {
          tenue: github
            ? 'open <nombre> abre la ficha.'
            : 'open <nombre> abre la ficha. ls -l dice cuáles son privados; ls github, mis repos públicos.',
        },
      ];
    }
    case 'cd':
      if (!arg || arg === '~') return [];
      return buscar(arg)
        ? [{ tenue: `Aquí las carpetas se abren: open ${buscar(arg).slug}` }]
        : [{ error: `bash: cd: ${resto.join(' ')}: No existe el archivo o el directorio` }];
    case 'pwd':
      return ['/home/benjamin'];
    case 'open':
    case 'cat': {
      if (!arg) return [{ error: `${crudo}: falta un operando. Prueba ls.` }];
      if (cmd === 'open' && APPS_ABRIBLES[arg]) {
        ctx.abrir(APPS_ABRIBLES[arg]);
        return [];
      }
      const p = buscar(arg);
      if (!p) return [{ error: `${crudo}: ${resto.join(' ')}: No existe el archivo o el directorio` }];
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
        { tenue: 'open correo te deja escribirme desde aquí.' },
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
        ? [{ error: `No hay ninguna entrada de manual para ${arg}. Prueba help.` }]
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

function Linea({ l }) {
  if (typeof l === 'string') return <p>{l || '\u00a0'}</p>;
  if (l.error) return <p className="t-error">{l.error}</p>;
  if (l.tenue) return <p className="t-tenue">{l.tenue}</p>;
  if (l.entrada !== undefined) {
    return (
      <p>
        <Prompt /> {l.entrada}
      </p>
    );
  }
  return (
    <p>
      {l.partes.map(([t, c], i) => (
        <span key={i} className={c || undefined}>
          {t}
        </span>
      ))}
      {l.colores &&
        COLORES.map((c) => (
          <span key={c} className="t-color" style={{ background: c }}>
            {'   '}
          </span>
        ))}
    </p>
  );
}

export default function Terminal({ ctx }) {
  const [lineas, setLineas] = useState(() => [
    { tenue: `Último inicio de sesión: ${fechaSantiago()} ${horaSantiago()} en tty1` },
    'Escribe help para ver lo que sé hacer, o fastfetch para el resumen.',
  ]);
  const [entrada, setEntrada] = useState('');
  const historial = useRef([]);
  const posicion = useRef(0);
  const borrador = useRef('');
  const fin = useRef(null);
  const campo = useRef(null);

  useEffect(() => {
    fin.current?.scrollIntoView({ block: 'end' });
  }, [lineas]);

  const enviar = () => {
    const texto = entrada;
    setEntrada('');
    if (texto.trim()) historial.current.push(texto);
    posicion.current = historial.current.length;
    borrador.current = '';
    const angosta = (campo.current?.closest('.terminal')?.clientWidth || 800) < 560;
    const salida = ejecutar(texto, { ...ctx, historial: historial.current, angosta });
    if (salida === 'limpiar') {
      setLineas([]);
      return;
    }
    setLineas((l) => [...l, { entrada: texto }, ...salida]);
  };

  const completar = () => {
    const partes = entrada.split(' ');
    const ultima = partes[partes.length - 1].toLowerCase();
    const opciones =
      partes.length === 1
        ? [...COMANDOS.map(([c]) => c.split(' ')[0]), 'uname', 'history', 'cd', 'echo', 'sudo']
        : partes[0] === 'escena'
          ? Object.keys(FASE_DE)
          : [...ctx.proyectos.map((p) => p.slug), ...(partes[0] === 'open' ? Object.keys(APPS_ABRIBLES) : [])];
    const hallados = [...new Set(opciones)].filter((o) => o.startsWith(ultima));
    if (hallados.length === 1) {
      partes[partes.length - 1] = hallados[0];
      setEntrada(`${partes.join(' ')} `);
    } else if (hallados.length > 1) {
      setLineas((l) => [...l, { entrada }, hallados.join('   ')]);
    }
  };

  const tecla = (e) => {
    // Safari cierra la composición antes del keydown: ese Enter llega con keyCode 229.
    if (enComposicion(e)) {
      e.stopPropagation();
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      enviar();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      completar();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (posicion.current > 0) {
        if (posicion.current === historial.current.length) borrador.current = entrada;
        posicion.current -= 1;
        setEntrada(historial.current[posicion.current]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (posicion.current < historial.current.length) {
        posicion.current += 1;
        setEntrada(historial.current[posicion.current] ?? borrador.current);
      }
    } else if (e.key.toLowerCase() === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLineas([]);
    } else if (e.key.toLowerCase() === 'c' && e.ctrlKey && window.getSelection()?.isCollapsed !== false) {
      // Window.getSelection() no incluye lo seleccionado dentro de un input.
      const { selectionStart, selectionEnd } = e.currentTarget;
      if (selectionStart !== selectionEnd) return;
      e.preventDefault();
      setLineas((l) => [...l, { entrada: `${entrada}^C` }]);
      setEntrada('');
      borrador.current = '';
      posicion.current = historial.current.length;
    } else if (e.key === 'Escape' && entrada) {
      // Esc cierra la ventana activa; aquí solo si la línea está vacía, para no perder lo escrito.
      e.stopPropagation();
      setEntrada('');
      borrador.current = '';
      posicion.current = historial.current.length;
    }
  };

  return (
    // Un clic en cualquier parte devuelve el foco al campo, salvo que uno esté seleccionando texto.
    <div className="terminal" onClick={() => window.getSelection()?.isCollapsed && campo.current?.focus()}>
      <div className="terminal-salida" role="log" aria-live="polite">
        {lineas.map((l, i) => (
          <Linea key={i} l={l} />
        ))}
        <div className="terminal-linea" ref={fin}>
          <label htmlFor="terminal-entrada">
            <Prompt />
          </label>
          <input
            id="terminal-entrada"
            ref={campo}
            data-autofoco="siempre"
            value={entrada}
            onChange={(e) => setEntrada(e.target.value)}
            onKeyDown={tecla}
            autoComplete="off"
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck="false"
            aria-label="Orden"
          />
        </div>
      </div>
    </div>
  );
}
