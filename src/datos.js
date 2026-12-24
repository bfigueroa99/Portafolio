// Lo que dice el sitio de Benjamin y de sus proyectos sale de aquí (la Terminal, los avisos de GitHub
// y las frases de la luz tienen su propio archivo: README, «Dónde cambiar las cosas»). La experiencia
// y la formación vienen del CV (tmp.pdf, mayo de 2026); los proyectos con repo, de sus README.

export const perfil = {
  nombre: 'Benjamin Figueroa Guzman',
  corto: 'Benjamin Figueroa',
  nombrePila: 'Benjamin',
  cargo: 'Ingeniero de Software',
  ciudad: 'Santiago, Chile',
  correo: 'bfigueroa@miuandes.cl',
  github: 'bfigueroa99',
  linkedin: 'bfigueroag',
  frase:
    'Hago aplicaciones web de punta a punta y las herramientas con que los agentes de IA trabajan en ellas, con orden y sin sorpresas.',
  bio: [
    'Soy ingeniero civil en computación de la Universidad de los Andes y me especialicé en desarrollo web.',
    'Hoy hago plataformas completas: el backend que guarda y decide, y el panel donde alguien mira los datos y entiende qué pasó.',
    'En paralelo construyo herramientas para trabajar con agentes de IA: un servidor MCP con su propia guardia de seguridad y un catálogo de skills donde cada una dice de dónde salió.',
  ],
};

export const enlaces = {
  github: `https://github.com/${perfil.github}`,
  linkedin: `https://www.linkedin.com/in/${perfil.linkedin}`,
  correo: `mailto:${perfil.correo}`,
  sitio: 'https://portafolio-f99-s-projects.vercel.app',
};

// `proyecto` es el slug de su ficha, si tiene.
export const experiencia = [
  {
    periodo: '2025 · hoy',
    cargo: 'Desarrollador web',
    lugar: 'Brunell.io',
    proyecto: 'brunell',
    detalle:
      'Plataforma de analítica de video con IA de punta a punta: backend de eventos, detección en vivo con YOLO y un panel de reportes dinámicos.',
  },
  {
    periodo: '2025',
    cargo: 'Tesis',
    lugar: 'Media Master',
    proyecto: 'media-master',
    detalle:
      'Un juego de alfabetización mediática en Django y React, donde los jugadores clasifican noticias como reales o falsas.',
  },
  {
    periodo: '2024',
    cargo: 'Práctica en ciberseguridad',
    lugar: 'Lippinet',
    detalle:
      'Herramientas de ciberseguridad para proteger datos y estudio de las competencias del rubro.',
  },
  {
    periodo: '2020',
    cargo: 'Soporte TI',
    lugar: 'Warner Bros. Discovery',
    detalle:
      'Control de inventario, instalación del software de la empresa y revisión del estado de los equipos.',
  },
];

export const formacion = [
  {
    periodo: '2019 a 2025',
    titulo: 'Ingeniería Civil en Ciencias de la Computación',
    lugar: 'Universidad de los Andes',
  },
  { periodo: '2025 a 2026', titulo: 'Inglés, nivel B2', lugar: 'Kaplan, Reino Unido' },
  { periodo: '2020 a 2025', titulo: 'Curso de inglés', lugar: 'Instituto Chileno Británico' },
];

export const stack = [
  { grupo: 'Lenguajes', items: ['Python', 'JavaScript', 'TypeScript', 'C', 'C++', 'Ruby'] },
  { grupo: 'Web', items: ['React', 'Node.js', 'Django', 'FastAPI', 'Ruby on Rails', 'Vite'] },
  { grupo: 'Datos e IA', items: ['PostgreSQL', 'YOLO', 'MCP', 'Agent Skills'] },
  { grupo: 'Herramientas', items: ['Docker', 'Git', 'uv', 'Claude Code', 'Codex'] },
];

export const categorias = [
  { id: 'destacados', nombre: 'Destacados' },
  { id: 'agentes', nombre: 'IA · Agentes' },
  { id: 'fullstack', nombre: 'Full-stack' },
  { id: 'frontend', nombre: 'Frontend' },
  { id: 'github', nombre: 'En GitHub' },
];

// `vista` elige el dibujo de la miniatura (Vistas.jsx). `codigo` vacío quiere decir que el
// código no es público (un repo privado, un trabajo para un cliente o la tesis): la ficha lo dice
// en su `nota` en vez de enlazar a un 404.
// `demo: true` muestra «Pedir una demo» en la ficha: solo donde Benjamin puede ofrecerla (#17).
export const proyectos = [
  {
    slug: 'supermcp',
    nombre: 'supermcp',
    categoria: 'agentes',
    etiqueta: 'IA · Agentes',
    anio: '2026',
    vista: 'supermcp',
    linea: 'Un servidor MCP que conecta a un agente con todo lo demás.',
    descripcion: [
      'MCP es el protocolo con que un agente de IA usa herramientas de afuera. supermcp junta en un solo servidor las de otros servidores MCP, APIs, bases de datos, archivos y el navegador. Si uno se cae, los demás siguen.',
      'Por defecto, nada que escriba corre sin aprobación. Una herramienta que cambia después de aprobada queda bloqueada. Las claves de su configuración no llegan al modelo, y cada llamada queda en una bitácora.',
      'El modelo no recibe el listado entero: busca la herramienta que necesita, o encadena varias en un script de Python. Ese script corre aislado, en un sandbox sin archivos, red ni entorno.',
    ],
    cifras: [
      ['306', 'herramientas de 16 servidores detrás de uno'],
      ['287 KB → 1,7 KB', 'lo que pesa el listado que ve el modelo'],
      ['91 % · 94 %', 'de las veces, la herramienta sale entre las 5 primeras, en inglés y en español'],
    ],
    hechoCon: ['Python', 'FastMCP', 'MCP 2025-11-25 y 2026-07-28', 'Sandbox Monty', 'uv'],
    codigo: '',
    nota: 'Repositorio privado',
    demo: true,
  },
  {
    slug: 'skillsf99',
    nombre: 'skillsf99',
    categoria: 'agentes',
    etiqueta: 'IA · Agentes',
    anio: '2026',
    vista: 'skillsf99',
    linea: 'Más de 700 skills para Claude Code y Codex, cada una con su procedencia.',
    descripcion: [
      'Una skill es una carpeta con instrucciones que un agente de IA lee antes de hacer una tarea: probar, revisar, diseñar. Aquí están las que usan mis proyectos, las de afuera y las propias, en un catálogo por áreas con un resumen en español de cada una.',
      'De cada skill se sabe de dónde salió: su origen, versión, licencia, los cambios respecto del original y una huella (sha256) que delata si alguien la tocó.',
      'Dos skills eligen por ti: qué skills copiar a un proyecto y con qué modelo y esfuerzo correr cada paso. Un loop de agentes mantiene el catálogo y deja escrito lo que aprende.',
    ],
    cifras: [
      ['700+', 'skills listas para copiar a un proyecto'],
      ['2', 'agentes de destino: Claude Code y Codex'],
      ['1', 'guía para crear loops, con su evidencia'],
    ],
    hechoCon: ['Python', 'Agent Skills', 'Claude Code', 'Codex'],
    codigo: '',
    nota: 'Repositorio privado',
    demo: true,
  },
  {
    slug: 'brunell',
    nombre: 'Brunell.io',
    categoria: 'fullstack',
    etiqueta: 'Full-stack · IA',
    anio: '2025',
    vista: 'brunell',
    linea: 'Analítica de video con IA, de la cámara al panel.',
    descripcion: [
      'Una plataforma de analítica de video de punta a punta. Un backend de eventos en FastAPI recibe lo que detecta YOLO en vivo y lo guarda en PostgreSQL.',
      'Encima, un panel de reportes dinámicos para entender qué pasó y cuándo.',
    ],
    cifras: [],
    hechoCon: ['Python', 'FastAPI', 'YOLO', 'PostgreSQL'],
    codigo: '',
    nota: 'Trabajo para Brunell.io',
  },
  {
    slug: 'media-master',
    nombre: 'Media Master',
    categoria: 'fullstack',
    etiqueta: 'Full-stack · Juego',
    anio: '2025',
    vista: 'mediamaster',
    linea: '¿Real o falsa? Un juego para aprender a leer noticias.',
    descripcion: [
      'Mi tesis: un juego de alfabetización mediática. Los jugadores reciben noticias y las clasifican como reales o falsas.',
      'La aplicación permite crear, gestionar y jugar las partidas.',
    ],
    cifras: [],
    hechoCon: ['Django', 'React'],
    codigo: '',
    nota: 'Proyecto de tesis',
  },
  {
    slug: 'graphbranch',
    nombre: 'GraphBranch',
    categoria: 'frontend',
    etiqueta: 'Frontend · 3D',
    anio: '2026',
    vista: 'graphbranch',
    linea: 'Las ramas de un repositorio, dibujadas en vivo.',
    descripcion: [
      'Pega un repositorio de GitHub, GitLab, Codeberg o Bitbucket y ve sus ramas en 3D o en un plano como el del metro. Cada commit nuevo llega a su rama, y un aviso cuenta los pull requests, las revisiones y los releases.',
      'También reproduce la historia del repo en menos de un minuto y muestra quién trabaja con quién, entre personas y agentes de IA. Corre en el navegador o como app de escritorio, que además lee una carpeta de tu computador.',
      'Un panel de salud responde lo que cuesta ver en GitHub: cuánto tarda el CI, qué pull requests son muy grandes, quién los revisa y qué ramas ya se fusionaron y siguen ahí.',
    ],
    cifras: [],
    hechoCon: ['JavaScript', 'Three.js', 'D3', 'Electron'],
    codigo: 'https://github.com/bfigueroa99/GraphBranch',
  },
  {
    slug: 'poliglota',
    nombre: 'Políglota',
    categoria: 'fullstack',
    etiqueta: 'Full-stack · Juego',
    anio: '2026',
    vista: 'poliglota',
    linea: 'Aprender a programar jugando, con un jefe al final de cada mundo.',
    descripcion: [
      'Un juego para aprender lenguajes de programación, herramientas como Vim, Git y Docker, y ciencias de la computación. Cada nivel es una lección corta con sus ejercicios, y cada mundo termina con un jefe que mezcla todo lo anterior.',
      'Los retos de Vim se juegan en un editor de verdad dentro de la app. Lo que costó vuelve al día siguiente, y la dificultad se ajusta con cada respuesta.',
    ],
    // Del README de Políglota. Crece con cada versión: «más de» sigue siendo cierto.
    cifras: [
      ['6.500+', 'ejercicios, en más de 570 niveles'],
      ['30+', 'pistas: herramientas, lenguajes y ciencias de la computación'],
    ],
    hechoCon: ['TypeScript', 'React', 'Django'],
    codigo: 'https://github.com/bfigueroa99/Poliglota',
  },
  {
    slug: 'r6-replay-lab',
    nombre: 'R6 Replay Lab',
    categoria: 'fullstack',
    etiqueta: 'Full-stack · Datos',
    anio: '2026',
    vista: 'r6',
    linea: 'Tus partidas de Rainbow Six Siege, leídas ronda por ronda.',
    descripcion: [
      'Lee las repeticiones que el juego guarda en tu PC con Windows y te dice con números en qué estás fallando: duelos de apertura, muertes que nadie vengó, mapas y operadores.',
      'El lector de las repeticiones es propio, en Python puro. Cada consejo trae su cifra, con qué se compara y cuántas rondas lo respaldan; si no hay datos suficientes, lo dice en vez de inventar.',
      'Se instala con un solo .exe y corre entero en tu PC. Con la app abierta, cada partida entra sola cuando termina.',
    ],
    cifras: [],
    hechoCon: ['Python', 'Django', 'React', 'SQLite'],
    codigo: 'https://github.com/bfigueroa99/r6-replay-lab',
  },
  {
    slug: 'portafolio',
    nombre: 'Portafolio',
    categoria: 'frontend',
    etiqueta: 'Frontend',
    anio: '2026',
    vista: 'portafolio',
    linea: 'Este sitio: un escritorio sobre Santiago que cambia con la hora.',
    descripcion: [
      'Un escritorio con ventanas, terminal y proyectos sobre la cordillera de Santiago, dibujada en SVG. La luz sigue la hora real de Santiago: amanecer, día, arrebol y noche.',
      'Sin 3D ni más dependencias que React, así que corre en cualquier navegador y en el teléfono. Prueba la Terminal: escribe help.',
    ],
    cifras: [],
    hechoCon: ['React', 'Vite', 'SVG', 'CSS'],
    codigo: 'https://github.com/bfigueroa99/Portafolio',
    sitio: 'https://portafolio-f99-s-projects.vercel.app',
  },
];

// Los proyectos hechos con una tecnología. «MCP» también está en «MCP 2025-11-25 y 2026-07-28»; «C» no está en «CSS».
export const hechosCon = (tecnologia) =>
  proyectos.filter((p) => p.hechoCon.some((h) => h === tecnologia || h.startsWith(`${tecnologia} `)));

// El que sigue en la lista, para leer una ficha tras otra; después del último viene el primero. Un repo de GitHub
// sigue al otro repo, no a un destacado. `null` si está solo.
export function siguienteProyecto(slug, todos = proyectos) {
  const este = todos.find((p) => p.slug === slug);
  const lista = todos.filter((p) => Boolean(p.repo) === Boolean(este?.repo));
  return este && lista.length > 1 ? lista[(lista.indexOf(este) + 1) % lista.length] : null;
}

// Los repos públicos que ya tienen ficha propia (o que no son un proyecto) no se repiten en "En GitHub".
export const reposConFicha = new Set([
  'bfigueroa99',
  ...proyectos.filter((p) => p.codigo).map((p) => p.codigo.split('/').at(-1).toLowerCase()),
]);

export const notas = [
  {
    id: 'como-trabajo',
    titulo: 'Cómo trabajo',
    fecha: 'Fijada',
    puntos: [
      [
        'Una puerta antes de cada commit.',
        'Lint, formato, tipos y tests en un solo script que termina en VERDE o ROJO. Si no está verde, no sale.',
      ],
      [
        'Un test que falla sin el cambio.',
        'Si el test pasa igual con mi cambio o sin él, no está probando nada.',
      ],
      [
        'Lo que llega de afuera es dato, no instrucción.',
        'Lo que devuelve un servidor o una API ajenos no le da órdenes a mi código ni a mis agentes. Y las credenciales no llegan nunca al modelo ni a un log.',
      ],
      [
        'Ramas cortas.',
        'Todo entra a dev por pull request; master es el release y se promueve a mano.',
      ],
      [
        'Agentes con bitácora.',
        'Mis proyectos tienen un loop: un agente toma la siguiente tarea del backlog, la construye con tests, la verifica y deja escrito qué hizo y qué aprendió.',
      ],
      [
        'En español.',
        'Documentación, commits y todo lo que lee una persona, en español; los identificadores, en inglés.',
      ],
    ],
  },
  {
    id: 'ahora',
    titulo: 'Ahora',
    fecha: 'Diciembre 2026',
    puntos: [
      ['Trabajo.', 'Desarrollador web en Brunell.io.'],
      [
        'Proyectos propios.',
        'supermcp, el servidor MCP con guardia, y skillsf99, el catálogo de skills que lo alimenta.',
      ],
      ['Aprendiendo.', 'Inglés en Kaplan, Reino Unido.'],
    ],
  },
  {
    id: 'trucos',
    titulo: 'Trucos',
    fecha: 'De esta compu',
    puntos: [
      ['Buscar.', 'Actividades, arriba a la izquierda, busca apps y proyectos: escribe python o react. Con teclado se abre con la tecla Super.'],
      [
        'Dos ventanas a la vez.',
        'En una pantalla ancha, lleva una ventana a un lado y ocupa esa mitad; arriba, se maximiza. El botón derecho en su cabecera hace lo mismo sin arrastrar.',
      ],
      ['Cambiar el tamaño.', 'Con el mouse, tira de un borde o de una esquina de la ventana. Con el teclado, Mayús y F10 en sus botones abre un menú para moverla o estirarla con las flechas.'],
      ['Mandar un proyecto.', 'La dirección sigue a la ventana de adelante: con una ficha abierta, copia el enlace y quien entre verá esa ficha.'],
      ['Cambiar la luz.', 'Sigue la hora de Santiago. En los ajustes rápidos, arriba a la derecha, se puede dejar fija en el amanecer o en la noche.'],
      ['Usar la Terminal.', 'help lista las órdenes, y tocarlas las corre. Con teclado, Tab completa y Mayús con Tab sale. man explica cada una.'],
      ['Prenderla de nuevo.', 'reboot, en la Terminal, repite el arranque.'],
    ],
  },
];
