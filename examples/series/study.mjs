import { scene } from '../helpers.mjs'

// Author the explanation and the demo together. Only the chosen language enters a download.
export function study({
  id,
  component,
  topic,
  trigger,
  goal,
  where,
  title,
  task,
  benefit,
  risk,
  alternative,
  result,
  aliases,
  make,
}) {
  const lesson = scene(id, trigger, goal, (t) => {
    const read = (pair) => {
      const [first, second, extra] = pair.split('|')
      if (!first || !second || extra != null) throw Error(id + ' needs both languages in ' + pair)
      return t(first, second)
    }
    return {
      title: read(title),
      instruction: read(task),
      where: read(where),
      why: read(benefit),
      caution: read(risk),
      alt: read(alternative),
      ending: read(result),
      aliases,
      ...make(t),
    }
  })
  return { ...lesson, component, topic, mode: trigger === 'view' ? 'auto' : 'interactive' }
}
