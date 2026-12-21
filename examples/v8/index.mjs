import { space } from './space.mjs'
import { text } from './text.mjs'
import { fields } from './fields.mjs'
import { composition } from './composition.mjs'
import { reveal } from './reveal.mjs'
import { controls } from './controls.mjs'
import { editor } from './editor.mjs'

export const pilots = [...space, ...text, ...fields, ...composition, ...reveal, ...controls, ...editor]
