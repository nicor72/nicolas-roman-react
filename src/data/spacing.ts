// The spacing scale and where each step is used. src/styles/tokens.css defines the tokens.
export const scale = [
  { token: '--space-1', px: 4 },
  { token: '--space-2', px: 8 },
  { token: '--space-3', px: 12 },
  { token: '--space-4', px: 16 },
  { token: '--space-5', px: 24 },
  { token: '--space-6', px: 32 },
  { token: '--space-7', px: 48 },
  { token: '--space-8', px: 64 },
  { token: '--space-9', px: 96 },
  { token: '--space-10', px: 128 },
];

/** Two tokens change with the width of the window; everything else stays the same. */
export const fluid = [
  { token: '--gutter', use: 'Side margin of the page', phone: 16, tablet: 32, wide: 48 },
  { token: '--section', use: 'Space above each section', phone: 96, tablet: 128, wide: 128 },
];

export const rules = [
  'Every margin, padding and gap is a token. A test reads all the styles and fails on any other value.',
  'Space goes above things, never below, so two margins never meet.',
  'Close things belong together: 4 to 12px inside a group, 24 to 32px between groups, 64px or more between subjects.',
  'Text lines up with the page column or with a year on the timeline, never in between.',
  'Anything to tap is at least 44px tall. The one exception is the track names of the timeline on a phone, at 28px.',
];

export const elements: { area: string; items: { name: string; px: string; token: string }[] }[] = [
  {
    area: 'Top bar and coloured panel',
    items: [
      { name: 'Above and below the bar', px: '8, or 12 on wide screens', token: '--space-2 / --space-3' },
      { name: 'Between menu entries, wide screens', px: '24', token: '--space-5' },
      { name: 'Panel, above and below its text', px: '48, or 64 from 768px', token: '--space-7 / --space-8' },
      { name: 'Panel title to its text', px: '32', token: '--space-6' },
    ],
  },
  {
    area: 'Section',
    items: [
      { name: 'Above the rule', px: '96, or 128 from 768px', token: '--section' },
      { name: 'Rule to heading', px: '16', token: '--space-4' },
      { name: 'Heading to content', px: '32', token: '--space-6' },
    ],
  },
  {
    area: 'Timeline',
    items: [
      { name: 'Play bar to ruler', px: '12', token: '--space-3' },
      { name: 'Play button to its text', px: '16', token: '--space-4' },
      { name: 'Clip name, sides', px: '8', token: '--space-2' },
    ],
  },
  {
    area: 'Experience',
    items: [
      { name: 'Between jobs', px: '64, or 48 on wide screens', token: '--space-8 / --space-7' },
      { name: 'Name to job title', px: '16', token: '--space-4' },
      { name: 'Each side of the line between points', px: '12', token: '--space-3' },
    ],
  },
  {
    area: 'Videos and posters',
    items: [
      { name: 'Between videos, side by side', px: '24', token: '--space-5' },
      { name: 'Between rows of videos', px: '32', token: '--space-6' },
      { name: 'Video to caption', px: '12', token: '--space-3' },
      { name: 'Between posters', px: '24', token: '--space-5' },
      { name: 'Poster to its date', px: '16', token: '--space-4' },
    ],
  },
  {
    area: 'Blog post',
    items: [
      { name: 'Between paragraphs', px: '24', token: '--space-5' },
      { name: 'Above a chapter heading', px: '64', token: '--space-8' },
      { name: 'Heading to text', px: '16', token: '--space-4' },
      { name: 'Between list items', px: '8', token: '--space-2' },
    ],
  },
];
