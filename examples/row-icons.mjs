import { topics } from './topics.mjs'

// Prefer an illustration of the action over a repeated category symbol.
// Only the final name is shipped in the catalog. Keep special CSS illustrations elsewhere.
const cues = {
  clock: 'c25a c25b c20a c20b c84a c43a r59a p63a',
  meter: 'a09a c03a c14a c14b c16a c12a e78a b93a',
  ring: 'c13a c51a p08a b57a c54a',
  stack: 'c26a c02a c78a g95a g95b g89a g94a g94b k79a k79b g96a i05a',
  layers: 'a10a c15a c15b o99a c21b c100a g104a p26a t60a e46a e46b t43a',
  press: 'c29a j33a q08a g98a',
  search: 'k78a l128a g29a g29b',
  again: 'c22a c22b c44a m78a m72a p66a p52a t49a d22a d16a t39a t29a',
  image: 'c21a c21c c27a c28a e64a a37a a62a i07a',
  alert: 'c23a c95a s12a',
  board: 'c24a c24b g22a g105a g23a l18a i65a',
  list: 'c45a t57a g92a g92b j30a j30b d06a d71a d91a d36a t50a h44a',
  paused: 'c46a',
  close: 'm66a p50a',
  offline: 'm77a',
  check: 'm68a j92a j31a c08b',
  edit: 'j102a d27a d39a d09a',
  plus: 'k10a g118a g118b c71a h40a',
  up: 'a77a a12a c53a p35a',
  copy: 'p53a c69a',
  bell: 'p49a',
  folder: 'p56a',
  motion: 'b100a a49a t59a p34a p54a p25a d17a d20a d31a d32a d14a d29a e102a e45a b106a b54a',
  globe: 'd98a d78a h41a',
  code: 'd82a d84a d92a i68a',
  number: 'd18a d19a d51a d08a',
  vector: 'd05a d26a d21a a33a b103a b47a e49a l122a g93a g93b c56a',
  play: 'd35a d40a e104a',
  textInput: 'd15a d97a d25a d03a d03b d93a',
  dots: 'd34a b51a b52a e38a e38b e42a e53a b58a',
  pointer: 'c52a b60a e109a p02a p04a p09a f33a',
  heart: 'c59a p46a s06a',
  cart: 'c70a c70b r05a',
  bookmark: 'c60a',
  trash: 'p55a',
  filter: 't58a l131a',
  grid: 'g24a g40a g04a g44a g57a g23b l33a e55a g03a',
  expand: 'g100a g35a t56a g55a p61a i60a i56a t10a l03a',
  panel: 'g58a g110a g28a g109a g119a h03a c65a',
  forward: 'p21a c57a a60a h51a',
  switcher: 'j29a c72a c72b c66a b90a a43a e54a t62a l127a e31a e09a',
  menu: 'h36a',
  chart: 'g102a',
  pages: 'g72a d10a d13a',
  eye: 'b55a b56a e05a b43a',
  loader: 'c29b',
}
export const rowIcons = new Map()
for (const [name, ids] of Object.entries(cues)) {
  for (const id of ids.split(' ')) {
    if (rowIcons.has(id)) throw Error('Duplicate row icon for ' + id)
    rowIcons.set(id, name)
  }
}
export const topicIcons = Object.fromEntries(topics.map(([key, , , icon]) => [key, icon]))
export const symbols = [...new Set([...Object.values(topicIcons), ...Object.keys(cues)])]
export function glyphFor(item) {
  return rowIcons.get(item.id) ?? (item.topic ? topicIcons[item.topic] : '')
}
