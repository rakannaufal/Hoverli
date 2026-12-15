// A topic describes the behavior to learn. A component is the object being manipulated.
/** @type {[string,string,string,string][]} */
export const topics = [
  ['loading', 'Loading dan progres', 'Loading and progress', 'loader'],
  ['type', 'Animasi teks', 'Text animation', 'type'],
  ['button', 'Interaksi tombol', 'Button interactions', 'press'],
  ['layout', 'Tata letak', 'Layouts', 'layers'],
  ['effects', 'Efek visual', 'Visual effects', 'image'],
  ['scroll', 'Animasi gulir', 'Scroll animation', 'scroll'],
  ['vector', 'Ikon dan SVG', 'Icons and SVG', 'vector'],
  ['motion', 'Transisi dan gerak', 'Transitions and motion', 'motion'],
  ['navigation', 'Navigasi dan panel', 'Navigation and panels', 'panel'],
  ['data', 'Data dan grafik', 'Data and charts', 'chart'],
  ['gesture', 'Gestur dan kursor', 'Gestures and cursors', 'pointer'],
  ['input', 'Isian dan pilihan', 'Inputs and selections', 'edit'],
  ['status', 'Pesan dan status', 'Messages and status', 'chat'],
]
const subjects = {
  field: 'input',
  selector: 'input',
  search: 'input',
  switch: 'input',
  slider: 'gesture',
  chart: 'data',
  table: 'data',
  text: 'type',
  progress: 'loading',
  button: 'button',
  dialog: 'navigation',
  navigation: 'navigation',
  image: 'effects',
  timeline: 'motion',
  cursor: 'gesture',
  path: 'vector',
  message: 'status',
  card: 'layout',
  list: 'layout',
  panel: 'layout',
  section: 'layout',
  grid: 'layout',
}
export function topicFor(item, component) {
  if (item.topic) return item.topic
  if (item.trigger === 'scroll') return 'scroll'
  if (item.pattern[0] === 'F') return 'gesture'
  if (['b01a', 'b01b', 'b105a', 'b196a', 'a03a'].includes(item.id)) return 'vector'
  if (item.pattern[0] === 'B' || item.pattern[0] === 'T') return 'motion'
  if (item.pattern[0] === 'N' || item.pattern[0] === 'O') return 'effects'
  if (item.pattern[0] === 'M') return 'status'
  return subjects[component]
}
