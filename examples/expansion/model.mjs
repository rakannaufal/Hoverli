import catalog from './catalog.json' with { type: 'json' }

// Stable public URLs use the existing A–T taxonomy. Editorial sections and groups
// remain searchable in either language without adding another nested menu.
const subjects = [
  'loading/image loading/panel loading/progress loading/progress loading/progress loading/progress loading/section layout/section status/list loading/progress',
  'effects/section',
  'effects/image effects/path effects/image effects/text effects/card effects/image input/slider input/selector effects/image effects/path',
  'type/text',
  'layout/grid layout/section layout/section layout/table layout/section layout/card layout/grid layout/panel layout/section navigation/navigation',
  'button/button button/button vector/path vector/path vector/path button/button button/text button/button button/button input/field',
  'scroll/section scroll/image scroll/timeline scroll/text gesture/cursor effects/image gesture/image scroll/list gesture/cursor gesture/panel',
  'motion/image motion/image motion/section motion/path motion/image motion/text motion/path motion/timeline motion/path vector/path',
  'effects/path effects/image vector/path effects/image effects/image effects/image effects/image gesture/panel effects/section motion/path',
  'effects/image effects/image effects/image motion/timeline navigation/panel input/button input/slider input/slider motion/chart layout/grid',
  'input/field input/selector input/field input/slider input/selector input/selector input/field input/field input/table input/selector',
  'navigation/navigation navigation/navigation navigation/panel input/search input/search input/search navigation/list navigation/panel navigation/navigation navigation/navigation',
  'data/table data/table data/table data/table data/chart data/panel data/table data/table data/chart data/chart',
  'data/chart',
  'input/field input/field input/field status/list input/table input/switch input/selector input/field navigation/dialog status/message',
  'layout/grid layout/card input/selector input/field input/selector input/field data/table data/list status/message motion/card',
  'input/selector layout/grid input/search input/grid input/selector input/field input/selector navigation/list input/field motion/path',
  'input/text input/field input/panel data/table vector/path gesture/list layout/grid layout/section status/panel motion/timeline',
  'status/list input/field status/message status/message status/panel input/text layout/list data/chart status/message motion/message',
  'input/button gesture/cursor effects/text type/text input/panel status/text type/text effects/image input/field input/selector',
  'input/field status/message input/selector navigation/text input/dialog input/switch effects/image vector/path status/list data/table',
  'motion/search motion/card motion/list motion/panel motion/field motion/list motion/button motion/selector motion/progress motion/path',
  'layout/section layout/section layout/section layout/section layout/list input/field data/chart input/search input/selector layout/card',
].map((row) => row.split(' '))
export const projections = catalog.flatMap(({ id: chapter, name: section, groups }) =>
  groups.flatMap(({ group, context, items }, g) => {
    const map = subjects[chapter - 1]
    const [topic, component] = (map.length === 1 ? map[0] : map[g]).split('/')
    return items.map(([key, pattern, name, clue, type, phase], n) => ({
      key,
      pattern,
      id: pattern.toLowerCase() + 'a',
      name,
      clue,
      type,
      phase,
      chapter,
      g,
      n,
      group,
      section,
      context,
      topic,
      component,
    }))
  }),
)
