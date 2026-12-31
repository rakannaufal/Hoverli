import { production } from './local.mjs'
import { dokuMode, usesDoku } from './doku'
import * as legacy from './xendit'

export const channel = () =>
  production && usesDoku()
    ? process.env.DOKU_MODE === 'live'
      ? 'doku-live'
      : 'doku-test'
    : legacy.channel()
export const paymentMode = () => (usesDoku() ? dokuMode() : legacy.paymentMode())
