// Every English text on the site. es.ts has the same keys in Spanish; a test fails if they drift apart.
// Names, links, dates and video titles that read the same in both languages live in src/data/.
export const en = {
  site: {
    title: 'Senior Software Engineer',
    description:
      'Senior Software Engineer in Santiago, Chile. React and TypeScript, working spec-first with AI tools and custom skills.',
    knowsAbout: ['React', 'TypeScript', 'Node.js', 'Go', 'AI-assisted development', 'Spec-Driven Development', 'Software testing', 'Jest', 'Vitest', 'Playwright'],
  },

  header: {
    home: 'Home',
    skip: 'Skip to content',
    sections: 'Main menu',
    // The menu, the same on every page. Each entry has the colour of its track.
    nav: { software: 'Software', sound: 'Sound', music: 'Music', blog: 'Blog', contact: 'Contact' },
    language: 'Language',
    toLight: 'Switch to light mode',
    toDark: 'Switch to dark mode',
  },

  footer: {
    guides: 'Guides',
    spacing: 'Spacing guide',
    components: 'Components',
    pages: 'Pages',
    profiles: 'Profiles',
  },

  // The timeline on the home page: one entry per lane and per clip in src/data/session.ts.
  session: {
    title: 'Timeline',
    lead: '22 years, one bar each',
    play: 'Play the timeline',
    pause: 'Pause',
    position: 'Position in the timeline',
    hint: 'Every track is a part of my career. Press play or drag the ruler.',
    mute: 'Mute',
    quiet: 'Before the first take',
    lanes: {
      study: 'Studies',
      sound: 'Sound',
      nidarbox: 'NidarBox',
      eclass: 'eClass',
      triceps: 'Triceps MDA',
      mercadolibre: 'Mercado Libre',
      music: 'Music',
    },
    clips: {
      duoc: 'Sound engineering, DuocUC',
      una: 'Digital art and programming, UNA',
      sound: 'Film, radio and live sound',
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
      'Software engineer with 10 years of experience building web products. I specialize in frontend with React and TypeScript, with backend experience in Go, Node.js and PHP. I like owning the whole cycle: defining and documenting the solution before writing code. Building, testing, shipping and monitoring in production.',
    experience: 'Experience',
    experienceNote: 'Each name is as wide as the time I spent there.',
    roles: {
      mercadolibre: {
        title: 'Senior Software Engineer',
        points: [
          'Built and maintained tools in the CRM responsible for resolving customer experience cases.',
          'Adopted Spec-Driven Development with AI tools, writing specs and RFCs before code, cutting feature development from weeks to days.',
          'Wrote custom skills for our AI tools, making code review, testing and adopting conventions easier.',
          'Used feature flags and monitoring (Datadog, New Relic, Grafana) to reduce incidents and rollbacks.',
          'Code owner of several apps, responsible for code reviews and mentoring on my team.',
        ],
      },
      triceps: {
        title: 'Software Engineer · Freelance',
        points: [
          "Took part in building from scratch a platform that tracks athletes' physical and mood status, designing the solution end to end: infrastructure, database, microservice APIs and UX.",
        ],
      },
      eclass: {
        title: 'Full Stack Developer',
        points: [
          'Maintained PHP and MySQL systems on CakePHP and Laravel.',
          'Key milestone: migrated core features to a modern stack with React, GraphQL and Node.js.',
        ],
      },
      nidarbox: {
        title: 'Frontend Developer · Freelance',
        points: ['Designed and built websites and web interfaces with HTML, CSS, JavaScript and jQuery.'],
      },
    },
    before: {
      text: 'Before software, I worked in audio (2010–2017): location sound and post-production at 8-47 films in Buenos Aires, radio operator at Cooperativa and Agricultura, and live sound for events.',
      title: 'Sound',
      years: '2010–2017',
      link: 'See my sound work',
    },
    stackTitle: 'Stack',
    stack: [
      { group: 'AI', items: ['SDD', 'Skills', 'Claude', 'Codex', 'DeepSeek'] },
      { group: 'Frontend', items: ['React', 'TypeScript', 'Astro', 'JavaScript', 'Angular', 'GraphQL', 'Apollo'] },
      { group: 'Backend', items: ['Node.js', 'Go', 'PHP', 'Laravel', 'CakePHP', 'MySQL'] },
      { group: 'Testing', items: ['Unit', 'Integration', 'E2E', 'Jest', 'Vitest', 'Playwright'] },
      { group: 'Observability', items: ['Datadog', 'New Relic', 'Grafana'] },
    ],
    educationTitle: 'Education',
    education: [
      {
        degree: 'Specialization in sound applied to digital art and programming',
        school: 'Universidad Nacional de las Artes',
        years: '2014–2016',
      },
      { degree: 'Sound Engineer', school: 'DuocUC', years: '2005–2010' },
    ],
    languagesTitle: 'Languages',
    languages: ['Spanish (native)', 'English (intermediate)'],
    contactTitle: 'Contact',
    contact: { before: 'The best way to reach me is on ', after: '.' },
    blogTitle: 'Blog',
    aboutTitle: 'More about me',
    musicTitle: 'Music',
    hobby: {
      text: 'Outside work, I play guitar in Awatto, an independent rock band from Santiago, and in a few other projects.',
      link: 'See my music',
    },
  },

  music: {
    title: 'Music',
    description:
      'In my free time I play guitar: Awatto, Dugongo and my solo project, La última fiesta de los romanos. Live videos, songs and recent shows.',
    intro:
      'In my free time I play guitar. I play in a few bands and have a solo project, La última fiesta de los romanos. The most active band right now is Awatto.',
    awatto: {
      tagline: 'Independent rock from Santiago de Chile',
      bio: [
        'Awatto started in 2023 as a power trio and has played as a four-piece since 2025. The band comes from independence, collective work and a punk spirit, and puts out its songs DIY: playing live, producing its own music and filming it.',
        'In September 2026 the band travelled to Buenos Aires to record live sessions at Estudio ION and Estudios Unísono, produced by Nicolás Parker Pucci, and played Mitos Argentinos in San Telmo.',
      ],
    },
    videosTitle: 'Live videos',
    follow: { before: 'Follow Awatto on ', and: ' and ', after: '.' },
    showsTitle: 'Recent shows',
    playVideo: 'Play video',
    playSongs: 'Listen here',
    // One entry per show in src/data/music.ts, by its key.
    shows: {
      'lpa-2026-12': {
        venue: 'Bar La Puerta Amarilla',
        place: 'La Reina, Santiago, with Algarabía',
        alt: 'Poster for Awatto and Algarabía at Bar La Puerta Amarilla on December 11: a rhino and a hippo among mushrooms on hot pink.',
      },
      'buenos-aires-2026-09': {
        venue: 'Buenos Aires Tour',
        place: 'Live sessions and Mitos Argentinos, San Telmo',
        alt: 'Poster for the Awatto Buenos Aires Tour, September 17 to 20, 2026: the four members under neon lights above the Obelisco at night.',
      },
      'sesiones-clandestinas-2026-08': {
        venue: 'Sesiones Clandestinas',
        place: 'Cocina Clandestina, Santiago, with Group Therapy',
        alt: 'Poster for Sesiones Clandestinas at Cocina Clandestina on August 6, with Awatto and Group Therapy as guest artists.',
      },
      'lpa-2026-06': {
        venue: 'La Puerta Amarilla',
        place: 'La Reina, Santiago',
        alt: 'Poster for Awatto at La Puerta Amarilla on Friday, June 26: a white blueprint of an airliner on red.',
      },
      'lpa-2025-12': {
        venue: 'Bar La Puerta Amarilla',
        place: 'La Reina, Santiago',
        alt: 'Poster for Awatto at Bar La Puerta Amarilla on Wednesday, December 17: a green-skinned woman with wild black hair on psychedelic swirls.',
      },
    },
    otherTitle: 'Other projects',
    onSoundcloud: 'on SoundCloud',
    projects: {
      dugongo: { role: 'Bass', text: 'Alternative rock from Santiago, Chile. Our album Submarine came out in 2018.' },
      solo: { role: 'Solo project', text: '' },
    },
    moreOnSoundcloud: 'More on SoundCloud',
    backToSoftware: 'Back to my software work',
  },

  sound: {
    title: 'Sound Engineer',
    description:
      'Sound work by Nicolás Román Hernández: location sound, sound design and audio post-production in Buenos Aires, 2013 to 2015.',
    intro: 'Location sound and audio post-production, based in Buenos Aires at the time.',
    before: 'Before moving into software in 2017, I worked as a sound engineer. These clips are from 2013 to 2015.',
    selectedTitle: 'Selected work',
    lines: ['Sound', 'Engineer'],
    playVideo: 'Play video',
    clipsTitle: 'Every clip',
    clipsNote: 'The bar next to each clip is its length, all drawn to the same scale.',
    columns: { title: 'Clip', date: 'Date', length: 'Length' },
    // One heading per group in src/data/sound.ts, by its key.
    groups: {
      post: 'Sound design and post-production',
      location: 'Location sound',
      radio: 'Radio, spots and documentary',
    },
    allOnVimeo: { before: 'All clips are on ', after: '.' },
    backToSoftware: 'Back to my software work',
  },

  blog: {
    title: 'Blog',
    description:
      'Guides and notes by Nicolás Román Hernández on web development, AI tools and the side projects built along the way.',
    intro: 'Guides and notes on web development, AI tools and the side projects I build along the way.',
    postsTitle: 'Posts',
    updated: 'Updated',
    allPosts: 'All posts',
    contents: 'In this post',
    copy: 'Copy',
    copied: 'Copied',
    minutes: 'min read',
  },

  notFound: {
    title: 'Nothing recorded here',
    text: 'This page does not exist, or it moved. These do:',
  },

  ficcionautas: {
    title: 'Ficcionautas #1',
    description:
      'Teaser for the comic Ficcionautas #1: pixel art drawn with HTML, CSS and JavaScript only, no images, with sound generated in the page.',
    // Drawn inside the teaser and read by screen readers (src/scripts/ficcionautas-teaser.js).
    teaser: {
      startTitle: 'URGENT VIEWING',
      tapToReplay: 'Tap to replay',
      play: 'Play the teaser',
      playing: 'Teaser playing',
      replay: 'Replay the teaser',
      sound: 'Sound',
    },
  },
};

export type Dict = typeof en;
