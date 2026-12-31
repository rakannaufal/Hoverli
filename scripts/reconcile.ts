import { sweepDoku } from '../src/server/billing'
import { services, production, localPreview } from '../src/server/local.mjs'
import { proEnabled } from '../src/lib/features.mjs'

if (proEnabled)
  try {
    const result = await sweepDoku()
    console.log(JSON.stringify(result))
    if (result.failed || result.escalated) process.exitCode = 1
  } catch {
    console.error('DOKU status job unavailable. Check configuration, database and provider.')
    process.exitCode = 1
  } finally {
    if (production && !localPreview) await services().pool.end()
  }
