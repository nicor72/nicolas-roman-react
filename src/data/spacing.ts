// The spacing scale and where each step is used. global.css defines the tokens.
export const scale = [
  { token: '--space-1', px: 4 },
  { token: '--space-2', px: 8 },
  { token: '--space-3', px: 12 },
  { token: '--space-4', px: 16 },
  { token: '--space-5', px: 24 },
  { token: '--space-6', px: 32 },
  { token: '--space-7', px: 48 },
  { token: '--space-8', px: 64 },
];

export const rules = [
  'Sections are 64px apart, from the last element of one section to the next heading.',
  'A section heading sits 16px above its content.',
  'Paragraphs and text blocks are 16px apart.',
  'List items are 8px apart inside cards and 12px apart in plain lists.',
  'The page has a 24px side margin at every width.',
  'Browser default margins are reset to 0, so every space is set on purpose.',
  'Menu, language, back and footer links are at least 44 × 44px to tap, the minimum Apple sets for touch.',
];

export const elements: { area: string; items: { name: string; px: string; token: string }[] }[] = [
  {
    area: 'Header',
    items: [
      { name: 'Above and below the header (plus the 44px tap area of the links)', px: '16', token: '--space-4' },
      { name: 'Side margin', px: '24', token: '--space-5' },
      { name: 'Between menu links (8px gap and 4px on each side of a link)', px: '16', token: '--space-2 + 2 × --space-1' },
      { name: 'Menu to the EN / ES switch', px: '24', token: '--space-5' },
      { name: 'Between EN, / and ES (each centered in a 32px-wide tap area)', px: 'about 6', token: '—' },
    ],
  },
  {
    area: 'Hero',
    items: [
      { name: 'Padding top and bottom', px: '64', token: '--space-8' },
      { name: 'Title to location', px: '8', token: '--space-2' },
      { name: 'Location to summary', px: '24', token: '--space-5' },
      { name: 'Summary to icons', px: '32', token: '--space-6' },
      { name: 'Between icons', px: '32', token: '--space-6' },
      { name: 'Bottom of hero to the next heading', px: '64', token: '--space-8' },
    ],
  },
  {
    area: 'Section',
    items: [
      { name: 'Last element to the next heading', px: '64', token: '--space-8' },
      { name: 'Heading to content', px: '16', token: '--space-4' },
      { name: 'Subheading to content', px: '8', token: '--space-2' },
      { name: 'Between subsections', px: '24', token: '--space-5' },
      { name: 'Last section to footer', px: '64', token: '--space-8' },
      { name: 'Footer to the bottom edge', px: '48', token: '--space-7' },
    ],
  },
  {
    area: 'Card',
    items: [
      { name: 'Padding top and bottom', px: '16', token: '--space-4' },
      { name: 'Padding left and right', px: '24', token: '--space-5' },
      { name: 'Between cards', px: '16', token: '--space-4' },
      { name: 'Title line to content', px: '12', token: '--space-3' },
      { name: 'Between bullet points', px: '8', token: '--space-2' },
      { name: 'Bullet indent', px: '24', token: '--space-5' },
      { name: 'Media to caption', px: '8', token: '--space-2' },
      { name: 'Between media cards', px: '24', token: '--space-5' },
    ],
  },
  {
    area: 'Tags',
    items: [
      { name: 'Between stack groups', px: '16', token: '--space-4' },
      { name: 'Group name to tags', px: '8', token: '--space-2' },
      { name: 'Between tags', px: '8', token: '--space-2' },
      { name: 'Tag padding', px: '4 / 12', token: '--space-1 / --space-3' },
    ],
  },
  {
    area: 'Lists and columns',
    items: [
      { name: 'Between plain list items', px: '12', token: '--space-3' },
      { name: 'Between the two columns', px: '32', token: '--space-6' },
      { name: 'Header to first heading on inner pages', px: '56 (24 + 32)', token: '--space-5 + --space-6' },
    ],
  },
];
