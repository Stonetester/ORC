// Central icon mapping — all icons from Feather via @expo/vector-icons
// Swap the icon name here to change it everywhere

export const Icons = {
  // Navigation
  home: 'home',
  sessions: 'list',
  board: 'trello',
  dispatch: 'send',
  agents: 'users',
  settings: 'settings',
  back: 'chevron-left',
  menu: 'menu',
  close: 'x',

  // Actions
  add: 'plus',
  send: 'send',
  search: 'search',
  filter: 'sliders',
  more: 'more-horizontal',
  edit: 'edit-2',
  delete: 'trash-2',
  pin: 'bookmark',
  star: 'star',

  // Status
  check: 'check',
  alert: 'alert-circle',
  clock: 'clock',
  loader: 'refresh-cw',
  error: 'x-circle',

  // Server / connection
  server: 'server',
  wifi: 'wifi',
  zap: 'zap',
  moon: 'moon',
  power: 'power',
  shield: 'shield',
  lock: 'lock',

  // Content
  mic: 'mic',
  folder: 'folder',
  file: 'file',
  fileCode: 'file-text',
  image: 'image',
  book: 'book-open',
  tag: 'tag',
  link: 'external-link',
  bell: 'bell',
  palette: 'droplet',
  user: 'user',
  eye: 'eye',

  // ORC-specific
  horn: 'volume-2',         // sound the horn / WoL
  stronghold: 'server',     // the home server
  horde: 'users',           // agents list
  raid: 'list',             // sessions
  orders: 'trello',         // board/tasks
  warchief: 'user',         // the user
  scribe: 'edit-3',         // note-taking agent
  scout: 'compass',         // search agent
  shaman: 'cpu',            // orchestrator
  runner: 'activity',       // task runner
  treasurer: 'dollar-sign', // finance agent

  // Panel
  panelLeft: 'sidebar',
  panelClose: 'x-square',

  // Chevrons
  chevronRight: 'chevron-right',
  chevronDown: 'chevron-down',
  chevronUp: 'chevron-up',
} as const

export type IconName = typeof Icons[keyof typeof Icons]
