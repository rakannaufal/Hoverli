import { z } from 'astro/zod'
import { supportEmail } from './brand.mjs'

const text = z
  .string()
  .trim()
  .min(2)
  .max(100)
  .regex(/^[^\p{C}<>]+$/u)
const profile = z.object({
  name: text,
  country: text,
  email: z.email().max(254),
  date: z.iso.date(),
  version: z.string().regex(/^[\w.-]{1,64}$/),
})

export function publicOperator(env: Record<string, string | undefined>) {
  const {
    PUBLIC_OPERATOR_NAME: name,
    PUBLIC_OPERATOR_COUNTRY: country,
    PUBLIC_SUPPORT_EMAIL: email,
    PUBLIC_POLICY_DATE: date,
    GUIDE_TERMS_VERSION: version,
  } = env
  if (![name, country, email, date].some(Boolean)) return null
  const result = profile.safeParse({ name, country, email, date, version })
  if (!result.success) throw Error('Check public operator details, policy date and terms version')
  return result.data
}

export function supportAddress() {
  return publicOperator(process.env)?.email ?? supportEmail
}
