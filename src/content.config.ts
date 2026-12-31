import { defineCollection } from 'astro:content'
import { file } from 'astro/loaders'
import { z } from 'astro/zod'
const text = z.string().min(1)
const implementation = z.object({
  engine: text,
  label: text,
  revision: z.string().regex(/^[0-9a-f]{12}$/),
  spec: text,
  steps: text,
  license: text,
  assets: z.array(text),
  archiveHash: z.string().length(64),
})
const detail = z.object({
  id: text,
  pattern: text,
  topic: text,
  glyph: z.string().regex(/^[a-zA-Z]*$/),
  name: text,
  letter: text,
  title: text,
  alias: text,
  description: text,
  application: text,
  technique: text,
  where: text,
  goal: text,
  trigger: text,
  previewMode: z.enum(['interactive', 'auto', 'static']),
  instruction: text,
  why: text,
  caution: text,
  alt: text,
  access: text,
  stages: z.array(text),
  locale: z.enum(['id', 'en']),
  rank: z.number(),
  implementations: z.array(implementation).min(1),
})
export const collections = {
  examples: defineCollection({
    loader: file('.generated/examples.json'),
    schema: z.object({ exampleId: text, version: text, detail }),
  }),
}
