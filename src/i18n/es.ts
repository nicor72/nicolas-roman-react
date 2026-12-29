// Todos los textos del sitio en español. Tiene las mismas claves que en.ts; una prueba falla si dejan de coincidir.
import type { Dict } from './en';

export const es: Dict = {
  site: {
    title: 'Senior Software Engineer',
    description:
      'Senior Software Engineer en Santiago de Chile. React y TypeScript, con specs primero y trabajo con herramientas de IA y skills propias.',
    knowsAbout: ['React', 'TypeScript', 'Node.js', 'Go', 'Desarrollo asistido por IA', 'Spec-Driven Development', 'Testing de software', 'Jest', 'Vitest', 'Playwright'],
  },

  header: {
    home: 'Inicio',
    skip: 'Saltar al contenido',
    sections: 'Menú principal',
    nav: { software: 'Software', sound: 'Sonido', music: 'Música', blog: 'Blog', contact: 'Contacto' },
    language: 'Idioma',
    toLight: 'Cambiar a modo claro',
    toDark: 'Cambiar a modo oscuro',
  },

  footer: {
    guides: 'Guías',
    spacing: 'Guía de espacios',
    components: 'Componentes',
    pages: 'Páginas',
    profiles: 'Perfiles',
  },

  session: {
    title: 'Línea de tiempo',
    lead: '22 años, un compás cada uno',
    play: 'Reproducir la línea de tiempo',
    pause: 'Pausar',
    position: 'Posición en la línea de tiempo',
    hint: 'Cada pista es una parte de mi carrera. Dale play o arrastra la regla.',
    mute: 'Silenciar',
    quiet: 'Antes de la primera toma',
    lanes: {
      study: 'Estudios',
      sound: 'Sonido',
      nidarbox: 'NidarBox',
      eclass: 'eClass',
      triceps: 'Triceps MDA',
      mercadolibre: 'Mercado Libre',
      music: 'Música',
    },
    clips: {
      duoc: 'Ingeniería en sonido, DuocUC',
      una: 'Artes digitales y programación, UNA',
      sound: 'Cine, radio y sonido en vivo',
      nidarbox: 'Frontend Developer',
      eclass: 'Full Stack Developer',
      triceps: 'Software Engineer',
      mercadolibre: 'Senior Software Engineer',
      dugongo: 'Dugongo',
      awatto: 'Awatto',
    },
  },

  home: {
    location: 'Santiago, Chile',
    summary:
      'Ingeniero de software con 10 años de experiencia construyendo productos web. Me especializo en frontend con React y TypeScript, y tengo experiencia en backend con Go, Node.js y PHP. Me gusta hacerme cargo del ciclo completo: definir y documentar la solución antes de escribir código. Construir, probar, publicar y monitorear en producción.',
    experience: 'Experiencia',
    experienceNote: 'Cada nombre es tan ancho como el tiempo que estuve ahí.',
    roles: {
      mercadolibre: {
        title: 'Senior Software Engineer',
        points: [
          'Construí y mantuve herramientas en el CRM responsable de resolver casos de experiencia de clientes.',
          'Adopté Spec-Driven Development con herramientas de IA, escribiendo specs y RFCs antes del código, reduciendo el desarrollo de funcionalidades de semanas a días.',
          'Escribí skills propias para nuestras herramientas de IA, facilitando la revisión de código, pruebas y adopción de convenciones.',
          'Usé feature flags y monitoreo (Datadog, New Relic, Grafana) para reducir incidentes y rollbacks.',
          'Code owner de varias aplicaciones, a cargo de revisiones de código y de mentorías en mi equipo.',
        ],
      },
      triceps: {
        title: 'Software Engineer · Freelance',
        points: [
          'Participé en la construcción desde cero de una plataforma que sigue el estado físico y anímico de deportistas, y diseñé la solución de punta a punta: infraestructura, base de datos, APIs de microservicios y UX.',
        ],
      },
      eclass: {
        title: 'Full Stack Developer',
        points: [
          'Mantuve sistemas en PHP y MySQL sobre CakePHP y Laravel.',
          'Hito clave: migré funcionalidades centrales a un stack moderno con React, GraphQL y Node.js.',
        ],
      },
      nidarbox: {
        title: 'Frontend Developer · Freelance',
        points: ['Diseñé y construí sitios e interfaces web con HTML, CSS, JavaScript y jQuery.'],
      },
    },
    before: {
      text: 'Antes del software trabajé en audio (2010–2017): sonido directo y postproducción en 8-47 films en Buenos Aires, operador de radio en Cooperativa y Agricultura, y sonido en vivo para eventos.',
      title: 'Sonido',
      years: '2010–2017',
      link: 'Ver mi trabajo en sonido',
    },
    stackTitle: 'Stack',
    stack: [
      { group: 'IA', items: ['SDD', 'Skills', 'Claude', 'Codex', 'DeepSeek'] },
      { group: 'Frontend', items: ['React', 'TypeScript', 'Astro', 'JavaScript', 'Angular', 'GraphQL', 'Apollo'] },
      { group: 'Backend', items: ['Node.js', 'Go', 'PHP', 'Laravel', 'CakePHP', 'MySQL'] },
      { group: 'Testing', items: ['Unitarios', 'Integración', 'E2E', 'Jest', 'Vitest', 'Playwright'] },
      { group: 'Observabilidad', items: ['Datadog', 'New Relic', 'Grafana'] },
    ],
    educationTitle: 'Estudios',
    education: [
      {
        degree: 'Especialización en sonido aplicado a las artes digitales y la programación',
        school: 'Universidad Nacional de las Artes',
        years: '2014–2016',
      },
      { degree: 'Ingeniero en Sonido', school: 'DuocUC', years: '2005–2010' },
    ],
    languagesTitle: 'Idiomas',
    languages: ['Español (nativo)', 'Inglés (intermedio)'],
    contactTitle: 'Contacto',
    contact: { before: 'La mejor forma de contactarme es por ', after: '.' },
    blogTitle: 'Blog',
    aboutTitle: 'Más sobre mí',
    musicTitle: 'Música',
    hobby: {
      text: 'Fuera del trabajo toco guitarra en Awatto, una banda de rock independiente de Santiago, y en algunos otros proyectos.',
      link: 'Ver mi música',
    },
  },

  music: {
    title: 'Música',
    description:
      'En mi tiempo libre toco guitarra: Awatto, Dugongo y mi proyecto solista, La última fiesta de los romanos. Videos en vivo, canciones y últimos shows.',
    intro:
      'En mi tiempo libre toco guitarra. Toco en algunas bandas y tengo un proyecto solista, La última fiesta de los romanos. La banda más activa ahora es Awatto.',
    awatto: {
      tagline: 'Rock independiente de Santiago de Chile',
      bio: [
        'Awatto partió en 2023 como power trío y desde 2025 toca como cuarteto. La banda nace desde la independencia, el trabajo colectivo y el espíritu punk, y saca sus canciones de forma autogestionada: tocando en vivo, produciendo su propia música y filmándola.',
        'En septiembre de 2026 la banda viajó a Buenos Aires para grabar sesiones en vivo en Estudio ION y Estudios Unísono, con producción de Nicolás Parker Pucci, y tocó en Mitos Argentinos, en San Telmo.',
      ],
    },
    videosTitle: 'Videos en vivo',
    follow: { before: 'Sigue a Awatto en ', and: ' e ', after: '.' },
    showsTitle: 'Últimos shows',
    playVideo: 'Reproducir video',
    playSongs: 'Escuchar aquí',
    shows: {
      'lpa-2026-12': {
        venue: 'Bar La Puerta Amarilla',
        place: 'La Reina, Santiago, con Algarabía',
        alt: 'Afiche de Awatto y Algarabía en Bar La Puerta Amarilla el 11 de diciembre: un rinoceronte y un hipopótamo entre hongos sobre fondo fucsia.',
      },
      'buenos-aires-2026-09': {
        venue: 'Buenos Aires Tour',
        place: 'Sesiones en vivo y Mitos Argentinos, San Telmo',
        alt: 'Afiche del Buenos Aires Tour de Awatto, del 17 al 20 de septiembre de 2026: los cuatro integrantes bajo luces de neón sobre el Obelisco de noche.',
      },
      'sesiones-clandestinas-2026-08': {
        venue: 'Sesiones Clandestinas',
        place: 'Cocina Clandestina, Santiago, con Group Therapy',
        alt: 'Afiche de Sesiones Clandestinas en Cocina Clandestina el 6 de agosto, con Awatto y Group Therapy como artistas invitados.',
      },
      'lpa-2026-06': {
        venue: 'La Puerta Amarilla',
        place: 'La Reina, Santiago',
        alt: 'Afiche de Awatto en La Puerta Amarilla el viernes 26 de junio: el plano blanco de un avión de pasajeros sobre fondo rojo.',
      },
      'lpa-2025-12': {
        venue: 'Bar La Puerta Amarilla',
        place: 'La Reina, Santiago',
        alt: 'Afiche de Awatto en Bar La Puerta Amarilla el miércoles 17 de diciembre: una mujer de piel verde y pelo negro alborotado sobre espirales psicodélicas.',
      },
    },
    otherTitle: 'Otros proyectos',
    onSoundcloud: 'en SoundCloud',
    projects: {
      dugongo: { role: 'Bajo', text: 'Rock alternativo de Santiago de Chile. Nuestro disco Submarine salió en 2018.' },
      solo: { role: 'Proyecto solista', text: '' },
    },
    moreOnSoundcloud: 'Más en SoundCloud',
    backToSoftware: 'Volver a mi trabajo en software',
  },

  sound: {
    title: 'Ingeniero en Sonido',
    description:
      'Trabajo en sonido de Nicolás Román Hernández: sonido directo, diseño sonoro y postproducción de audio en Buenos Aires, de 2013 a 2015.',
    intro: 'Sonido directo y postproducción de audio, cuando vivía en Buenos Aires.',
    before: 'Antes de pasarme al software en 2017, trabajé como ingeniero en sonido. Estos clips son de 2013 a 2015.',
    selectedTitle: 'Trabajos destacados',
    lines: ['Ingeniero', 'en Sonido'],
    playVideo: 'Reproducir video',
    clipsTitle: 'Todos los clips',
    clipsNote: 'La barra junto a cada clip es su duración, todas dibujadas a la misma escala.',
    columns: { title: 'Clip', date: 'Fecha', length: 'Duración' },
    groups: {
      post: 'Diseño sonoro y postproducción',
      location: 'Sonido directo',
      radio: 'Radio, spots y documental',
    },
    allOnVimeo: { before: 'Todos los clips están en ', after: '.' },
    backToSoftware: 'Volver a mi trabajo en software',
  },

  blog: {
    title: 'Blog',
    description:
      'Guías y notas de Nicolás Román Hernández sobre desarrollo web, herramientas de IA y los proyectos personales que van saliendo en el camino.',
    intro: 'Guías y notas sobre desarrollo web, herramientas de IA y los proyectos personales que voy armando en el camino.',
    postsTitle: 'Entradas',
    updated: 'Actualizado',
    allPosts: 'Todas las entradas',
    contents: 'En esta entrada',
    copy: 'Copiar',
    copied: 'Copiado',
    minutes: 'min de lectura',
  },

  notFound: {
    title: 'Aquí no hay nada grabado',
    text: 'Esta página no existe o cambió de lugar. Estas sí:',
  },

  ficcionautas: {
    title: 'Ficcionautas #1',
    description:
      'Teaser de la historieta Ficcionautas #1: pixel art hecho solo con HTML, CSS y JavaScript, sin imágenes, con sonido generado en la página.',
    // Se dibujan dentro del teaser y los leen los lectores de pantalla (src/scripts/ficcionautas-teaser.js).
    teaser: {
      startTitle: 'VER URGENTE',
      tapToReplay: 'Toca para repetir',
      play: 'Reproducir el teaser',
      playing: 'Teaser en reproducción',
      replay: 'Repetir el teaser',
      sound: 'Sonido',
    },
  },
};
