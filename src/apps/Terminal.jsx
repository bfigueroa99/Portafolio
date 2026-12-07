import { useEffect, useRef, useState } from 'react';
import { enlaces, experiencia, perfil, stack } from '../datos.js';
import { fechaSantiago, horaSantiago, NOMBRE_FASE } from '../hora.js';

const PROMPT = 'benjamin@santiago ~ %';

const APPS_ABRIBLES = {
  proyectos: 'proyectos',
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
  ['whoami', 'quién soy'],
  ['ls [github]', 'mis proyectos (o mis repos públicos)'],
  ['open <nombre>', 'abre un proyecto o una app (notas, correo, acerca…)'],
  ['cat <proyecto>', 'la ficha de un proyecto, aquí mismo'],
  ['stack', 'con qué trabajo'],
  ['experiencia', 'dónde he trabajado'],
  ['contacto', 'cómo escribirme'],
  ['escena <fase>', 'amanecer, dia, arrebol, noche o auto'],
  ['date', 'la hora en Santiago'],
  ['clear', 'limpia la pantalla'],
  ['exit', 'cierra la Terminal'],
];

const ALIAS = {
  ayuda: 'help',
  '?': 'help',
  quien: 'whoami',
  quiensoy: 'whoami',
  proyectos: 'ls',
  dir: 'ls',
  abrir: 'open',
  ver: 'cat',
  fecha: 'date',
  hora: 'date',
  limpiar: 'clear',
  cls: 'clear',
  salir: 'exit',
  correo: 'contacto',
  mail: 'contacto',
};

const pad = (s, n) => s + ' '.repeat(Math.max(1, n - s.length));

const FASE_DE = { amanecer: 'amanecer', dia: 'dia', día: 'dia', arrebol: 'atardecer', atardecer: 'atardecer', noche: 'noche', auto: null };

function ejecutar(texto, ctx) {
  const [crudo, ...args] = texto.trim().split(/\s+/);
  const cmd = ALIAS[crudo?.toLowerCase()] || crudo?.toLowerCase();
  const arg = args.join(' ').toLowerCase();
  const buscar = (q) => ctx.proyectos.find((p) => p.slug === q || p.nombre.toLowerCase() === q);

  switch (cmd) {
    case undefined:
    case '':
      return [];
    case 'help':
      return [
        'Lo que sé hacer:',
        ...COMANDOS.map(([c, d]) => `  ${pad(c, 16)}${d}`),
        '',
        'Tab completa, ↑ y ↓ recorren el historial.',
      ];
    case 'whoami':
      return [`${perfil.nombre}`, `${perfil.cargo} · ${perfil.ciudad}`, '', perfil.frase];
    case 'ls': {
      const github = arg === 'github';
      const lista = ctx.proyectos.filter((p) => Boolean(p.repo) === github);
      if (!lista.length) return [github ? 'GitHub no contestó todavía. Prueba en un rato.' : 'Nada por aquí.'];
      const ancho = Math.max(...lista.map((p) => p.slug.length)) + 3;
      return [
        ...lista.map((p) => `${pad(p.slug, ancho)}${p.codigo ? '  ' : '🔒'} ${p.linea}`),
        '',
        github ? 'open <nombre> abre la ficha.' : 'open <nombre> abre la ficha. 🔒: el código no es público. ls github: mis repos públicos.',
      ];
    }
    case 'open':
    case 'cat': {
      if (!arg) return [{ error: `uso: ${cmd} <nombre>. Prueba ls.` }];
      if (cmd === 'open' && APPS_ABRIBLES[arg]) {
        ctx.abrir(APPS_ABRIBLES[arg]);
        return [`Abriendo ${arg}…`];
      }
      const p = buscar(arg);
      if (!p) return [{ error: `no encuentro «${args.join(' ')}». Prueba ls.` }];
      if (cmd === 'open') {
        ctx.abrirProyecto(p.slug);
        return [`Abriendo ${p.nombre}…`];
      }
      return [
        `# ${p.nombre}`,
        `${p.etiqueta} · ${p.anio}`,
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
      return stack.map((g) => `${pad(g.grupo, 14)}${g.items.join(' · ')}`);
    case 'experiencia':
      return experiencia.flatMap((e) => [`${pad(e.periodo, 12)}${e.cargo} en ${e.lugar}`]);
    case 'contacto':
      return [
        `correo    ${perfil.correo}`,
        `github    ${enlaces.github}`,
        `linkedin  ${enlaces.linkedin}`,
        '',
        'open correo te deja escribirme desde aquí.',
      ];
    case 'date':
      return [`${fechaSantiago()} · ${horaSantiago()} en Santiago`];
    case 'escena': {
      if (!(arg in FASE_DE)) {
        return [`Ahora: ${NOMBRE_FASE[ctx.fase].toLowerCase()}${ctx.faseManual ? '' : ' (automática)'}.`, 'uso: escena amanecer | dia | arrebol | noche | auto'];
      }
      ctx.setFase(FASE_DE[arg]);
      return [FASE_DE[arg] ? `Listo: ${NOMBRE_FASE[FASE_DE[arg]].toLowerCase()} sobre la cordillera.` : 'Listo: la escena vuelve a seguir la hora de Santiago.'];
    }
    case 'clear':
      return 'limpiar';
    case 'exit':
      ctx.cerrar();
      return [];
    case 'echo':
      return [args.join(' ')];
    case 'pwd':
      return ['/Users/benjamin'];
    case 'sudo':
      return [
        { error: 'benjamin no está en el archivo sudoers.' },
        'Además, aquí nada que escriba corre sin aprobación. Así trabaja supermcp.',
      ];
    case 'rm':
      return [{ error: 'rm: mejor no. Esta compu no tiene papelera.' }];
    case 'hola':
    case 'hi':
    case 'hello':
      return ['¡Hola! Escribe help para ver qué hay por aquí.'];
    default:
      return [{ error: `no conozco «${crudo}». Prueba help.` }];
  }
}

export default function Terminal({ ctx }) {
  const [lineas, setLineas] = useState(() => [
    `Último ingreso: ${fechaSantiago()} ${horaSantiago()} en la consola`,
    'Escribe help para ver lo que sé hacer.',
  ]);
  const [entrada, setEntrada] = useState('');
  const historial = useRef([]);
  const posicion = useRef(0);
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
    const salida = ejecutar(texto, ctx);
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
        ? [...COMANDOS.map(([c]) => c.split(' ')[0]), 'escena', 'echo']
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
    if (e.key === 'Enter') {
      e.preventDefault();
      enviar();
    } else if (e.key === 'Tab') {
      e.preventDefault();
      completar();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (posicion.current > 0) {
        posicion.current -= 1;
        setEntrada(historial.current[posicion.current]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (posicion.current < historial.current.length) {
        posicion.current += 1;
        setEntrada(historial.current[posicion.current] || '');
      }
    } else if (e.key === 'l' && e.ctrlKey) {
      e.preventDefault();
      setLineas([]);
    } else if (e.key === 'Escape') {
      // Esc cierra la ventana activa; aquí solo si la línea está vacía, para no perder lo escrito.
      if (entrada) {
        e.stopPropagation();
        setEntrada('');
      }
    }
  };

  return (
    // Un clic en cualquier parte devuelve el foco al campo, salvo que uno esté seleccionando texto.
    <div className="terminal" onClick={() => window.getSelection()?.isCollapsed && campo.current?.focus()}>
      <div className="terminal-salida" role="log" aria-live="polite">
        {lineas.map((l, i) => {
          if (typeof l === 'string') return <p key={i}>{l || ' '}</p>;
          if (l.error) return <p key={i} className="terminal-error">{l.error}</p>;
          return (
            <p key={i}>
              <span className="terminal-prompt">{PROMPT}</span> {l.entrada}
            </p>
          );
        })}
        <div className="terminal-linea" ref={fin}>
          <label htmlFor="terminal-entrada" className="terminal-prompt">
            {PROMPT}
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
            aria-label="Comando"
          />
        </div>
      </div>
    </div>
  );
}
