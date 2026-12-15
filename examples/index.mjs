import { pilot } from './pilot.mjs'
import { scroll } from './scroll.mjs'
import { movement } from './movement.mjs'
import { timing } from './timing.mjs'
import { status, typography } from './feedback.mjs'
import { media, gestures } from './media.mjs'
import { layouts, navigation } from './navigation.mjs'
import { overlays, forms } from './input.mjs'
import { discovery, data, flows } from './data.mjs'
import { styles, depth } from './style.mjs'
import { pointers, access } from './access.mjs'
import { commerce, collaboration } from './product.mjs'

import { series } from './series/index.mjs'

export const examples = [
  ...pilot,
  ...scroll,
  ...movement,
  ...timing,
  ...status,
  ...typography,
  ...media,
  ...gestures,
  ...layouts,
  ...navigation,
  ...overlays,
  ...forms,
  ...discovery,
  ...data,
  ...flows,
  ...styles,
  ...depth,
  ...pointers,
  ...access,
  ...commerce,
  ...collaboration,
  ...series,
]
