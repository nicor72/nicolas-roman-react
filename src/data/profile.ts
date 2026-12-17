export interface Role {
  company: string;
  title: string;
  start: string;
  end: string;
  points: string[];
}

export const profile = {
  name: 'Nicolás Román Hernández',
  title: 'Senior Software Engineer',
  focus: 'Full stack, frontend-focused',
  location: 'Santiago, Chile',
  url: 'https://nicolasroman.com',
  description:
    'Senior Software Engineer in Santiago, Chile. Frontend-focused full stack (React, TypeScript) working spec-first with Claude Code, Cursor and custom skills.',
  summary:
    'Software engineer with 10 years building web products. I specialize in frontend with React and TypeScript, with backend experience in Go, Node.js and PHP. I like owning the whole cycle: defining and documenting the solution before writing code, then building, testing, shipping and watching how it behaves in production.',
  links: [
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/nicolasromanhernandez' },
    { label: 'GitHub', href: 'https://github.com/nicor72' },
    { label: 'GitLab', href: 'https://gitlab.com/nicor72' },
  ],
};

export const ai = {
  heading: 'AI-assisted engineering',
  intro:
    'I work spec-first: I write and review the spec or RFC, then build with Claude Code and Cursor.',
  points: [
    {
      label: 'Spec-Driven Development at Mercado Libre',
      text: 'specs and RFCs before code cut features from weeks to days.',
    },
    {
      label: 'Claude Code skills',
      text: "I wrote custom skills for specs, code review, tests and repo conventions, so the agent followed our team's standards.",
    },
    {
      label: 'Safe delivery',
      text: 'feature flags and monitoring with Datadog, New Relic and Grafana to reduce incidents and rollbacks.',
    },
    {
      label: 'Code ownership',
      text: 'as code owner, I led code reviews and mentoring for my team.',
    },
  ],
};

export const experience: Role[] = [
  {
    company: 'Mercado Libre',
    title: 'Senior Software Engineer',
    start: 'Dec 2021',
    end: 'Oct 2026',
    points: [
      'Built and maintained high-traffic CRM tools for resolving customer experience cases.',
      'Adopted Spec-Driven Development with Claude Code and Cursor, with specs and RFCs before code, cutting features from weeks to days.',
      'Wrote Claude Code skills for specs, code review, tests and repo conventions.',
      'Used feature flags and monitoring (Datadog, New Relic, Grafana) to reduce incidents and rollbacks.',
      'Code owner of several apps, responsible for code reviews and mentoring on my team.',
    ],
  },
  {
    company: 'Triceps MDA',
    title: 'Software Engineer',
    start: 'Nov 2020',
    end: 'Dec 2023',
    points: [
      "Helped build from scratch a platform that tracks athletes' physical and mood status, designing the solution end to end: infrastructure, database, microservice APIs and UX.",
    ],
  },
  {
    company: 'eClass',
    title: 'Full Stack Developer',
    start: 'Mar 2017',
    end: 'Dec 2021',
    points: [
      'Maintained PHP and MySQL systems on CakePHP and Laravel.',
      'Key milestone: migrated core features to a modern stack with React, GraphQL and Node.js.',
    ],
  },
  {
    company: 'NidarBox',
    title: 'Frontend Developer',
    start: 'Jan 2016',
    end: 'Mar 2019',
    points: ['Designed and built websites and web interfaces with HTML, CSS, JavaScript and jQuery.'],
  },
];

export const stack = {
  'AI tools': ['Claude Code', 'Cursor', 'Spec-Driven Development'],
  Frontend: ['React', 'TypeScript', 'JavaScript', 'Angular', 'GraphQL', 'Apollo'],
  Backend: ['Node.js', 'Go', 'PHP', 'Laravel', 'CakePHP', 'MySQL'],
  Observability: ['Datadog', 'New Relic', 'Grafana'],
};

export const education = [
  {
    degree: 'Specialization in sound applied to digital art and programming',
    school: 'Universidad Nacional de las Artes',
    years: '2014–2016',
  },
  { degree: 'Sound Engineer', school: 'DuocUC', years: '2005–2010' },
];

export const languages = ['Spanish (native)', 'English (intermediate)'];

export const before =
  'Before software, I worked in audio (2010–2017): location sound and post-production at 8-47 films in Buenos Aires, radio operator at Cooperativa and Agricultura, and live sound for events.';
