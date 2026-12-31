import { voucherField } from './voucher'
import { all, el, lang, node, t } from './dom'
import { duration, money, moment, plans, type Plan } from '../lib/pro'
import { siteName } from '../lib/brand.mjs'

type Stage = 'plan' | 'method' | 'pay' | 'processing' | 'paid' | 'failed' | 'cancelled'

// This preview has no provider, order, session or entitlement. Only the selected term travels.
export function startDemo(initial: Plan, selectTerm: (plan: Plan) => void) {
  const root = el('#payment-demo')
  const steps = all('ol li', root)
  const panels = [
    el('#terms-preview'),
    el('#demo-methods'),
    el('#demo-pay'),
    el('#demo-result'),
  ] as const
  const defaultMethod = el<HTMLInputElement>('#demo-methods input')
  const back = el('#proceed')
  const result = panels[3]
  const format = (amount: number) => money(amount, lang)
  const balance = 250000
  let plan = initial
  let stage: Stage = 'plan'
  let timeout = 0
  let receipt = ''

  let discount = 0
  const total = () => plan.amount - discount
  const voucher = voucherField('#demo-voucher', async (code) => {
    if (code && code !== 'HOVERLI20') throw Error('voucher')
    discount = code ? plan.amount / 5 : 0
    setPlan(plan)
    return discount
  })
  function setPlan(selected: Plan) {
    plan = selected
    if (discount) discount = plan.amount / 5
    voucher.display(discount)
    el('#demo-discount-row').hidden = !discount
    el('#demo-discount').textContent = format(-discount)
    el('#demo-package').textContent = 'Hoverli Pro · ' + duration(plan.months, lang)
    el('#demo-price').textContent = format(plan.amount)
    for (const radio of all<HTMLInputElement>('#terms-preview input[type=radio]'))
      radio.checked = Number(radio.value) === plan.months
    el('#guard-title').replaceChildren(
      node('span', t('Total simulasi', 'Simulated total')),
      node('strong', format(total())),
    )
    all('.term-track i', root).forEach((mark, index) => {
      mark.classList.toggle('filled', index < plan.months)
    })
    selectTerm(plan)
  }

  function chooseMethod() {
    const input = el<HTMLInputElement>('#demo-methods input:checked')
    const name = el('#demo-methods label:has(input:checked) strong').textContent
    el('#demo-method').textContent = name
    el('#demo-pay h2').textContent = name
    for (const example of all('[data-instrument]', root))
      example.hidden = example.dataset.instrument !== input.value
    el('#demo-opening').textContent = t('Saldo awal demo ', 'Demo starting balance ') + format(balance)
    el('#demo-balance').textContent = t('Sisa ', 'Remaining ') + format(balance - total())
    el('#demo-confirm').textContent = t('Simulasikan bayar ', 'Simulate paying ') + format(total())
  }

  function show(next: Stage, focus = true) {
    stage = next
    const index =
      next === 'plan' ? 0 : next === 'method' ? 1 : next === 'pay' || next === 'processing' ? 2 : 3
    const panel = panels[next === 'processing' ? 3 : index]
    for (const [i, step] of steps.entries()) {
      if (i === index) step.setAttribute('aria-current', 'step')
      else step.removeAttribute('aria-current')
      step.classList.toggle('done', i < index)
    }
    for (const item of panels) item.hidden = item !== panel
    back.hidden = next !== 'plan'
    el('#demo-start').hidden = el('#demo-apply').hidden = next !== 'plan'
    el('#demo-details').hidden = next === 'plan'
    el('#demo-reference-row').hidden = next !== 'paid'
    el('#demo-time-row').hidden = next !== 'paid'
    el('#demo-download').hidden = next !== 'paid'
    el('#guard-reason').textContent =
      next === 'plan'
        ? t(
            'Sekali bayar untuk satu periode. Perpanjang sendiri saat dibutuhkan.',
            'Pay once for one term. Renew manually when needed.',
          )
        : next === 'paid'
          ? t(
              'Bukti demo ini tidak berlaku sebagai bukti transaksi.',
              'This demo receipt is not proof of payment.',
            )
          : ''
    if (next === 'method' || next === 'pay') chooseMethod()
    if (panel === result) {
      result.dataset.state = next
      el('#demo-board').hidden = next !== 'paid'
      el('#demo-retry').hidden = next !== 'failed'
      el('#demo-reset').hidden = next === 'processing'
      el('#demo-reset').classList.toggle('primary', next === 'cancelled')
    }
    if (focus) {
      el('legend[tabindex],h2[tabindex]', panel).focus({ preventScroll: true })
      if (root.getBoundingClientRect().top < el('.mast').getBoundingClientRect().bottom)
        root.scrollIntoView({ block: 'start' })
    }
  }

  function outcome(state: 'processing' | 'paid' | 'failed' | 'cancelled', title: string, body: string) {
    el('h2', result).textContent = title
    el('p', result).textContent = body
    show(state)
  }

  function simulate(success: boolean) {
    if (stage !== 'pay') return
    outcome(
      'processing',
      t('Memproses simulasi…', 'Processing demo…'),
      t('Tidak ada uang yang berpindah.', 'No money will change hands.'),
    )
    timeout = window.setTimeout(() => {
      if (!success) {
        outcome(
          'failed',
          t('Pembayaran demo gagal', 'Demo payment failed'),
          t(
            'Simulasi ini mencontohkan pembayaran yang ditolak. Coba lagi dengan metode yang sama atau pilih yang lain.',
            'This simulates a declined payment. Retry with the same method or choose another one.',
          ),
        )
        return
      }
      const id = `DEMO-${crypto.randomUUID().slice(0, 8).toUpperCase()}`
      const time = moment(new Date().toISOString(), lang)
      el('#demo-reference').textContent = id
      el('#demo-time').textContent = time
      receipt = [
        siteName + t(' Pro · DEMO · Bukan bukti transaksi', ' Pro · DEMO · Not proof of payment'),
        id,
        time,
        duration(plan.months, lang),
        el('#demo-method').textContent,
        ...(discount ? ['HOVERLI20 ' + format(-discount)] : []),
        t('Total simulasi ', 'Simulated total ') + format(total()),
        t('Tagihan nyata ', 'Actual charge ') + format(0),
        t('Simulasi tidak mengaktifkan Pro.', 'This demo does not activate Pro.'),
      ].join('\n')
      outcome(
        'paid',
        t('Pembayaran demo berhasil', 'Demo payment successful'),
        t(
          'Tidak ada tagihan dan akunmu tetap sama. Coba papan contoh untuk melihat cara kerja Pro.',
          'Nothing was charged and your account is unchanged. See how Pro works on the sample board.',
        ),
      )
    }, 850)
  }

  root.hidden = false
  el('#demo-summary').hidden = el('#demo-charge').hidden = false
  back.className = 'text-link'
  defaultMethod.checked = true
  setPlan(initial)
  show('plan', false)
  el('#terms-preview').onchange = (event) => {
    const field = event.target
    if (!(field instanceof HTMLInputElement) || field.type !== 'radio') return
    const selected = plans.find((item) => item.months === Number(field.value))
    if (selected) setPlan(selected)
  }
  el('#demo-start').onclick = () => {
    if (voucher.ready()) show('method')
  }
  el('#demo-methods').onchange = chooseMethod
  el('#demo-plan').onclick = () => show('plan')
  el('#demo-review').onclick = () => show('pay')
  el('#demo-change').onclick = () => show('method')
  el('#demo-confirm').onclick = () => simulate(true)
  el('#demo-fail').onclick = () => simulate(false)
  el('#demo-cancel').onclick = () =>
    outcome(
      'cancelled',
      t('Demo dibatalkan', 'Demo cancelled'),
      t(
        'Tidak ada pesanan yang dibuat. Kamu bisa mengulang dari pilihan paket.',
        'No order was created. You can start again from the plan selection.',
      ),
    )
  el('#demo-retry').onclick = () => show('method')
  el('#demo-reset').onclick = () => {
    defaultMethod.checked = true
    receipt = ''
    discount = 0
    setPlan(plan)
    show('plan')
  }
  el('#demo-download').onclick = () => {
    if (stage !== 'paid' || !receipt) return
    const link = node('a')
    link.href = URL.createObjectURL(new Blob([receipt], { type: 'text/plain;charset=utf-8' }))
    link.download = `hoverli-demo-${lang}.txt`
    link.click()
    window.setTimeout(() => URL.revokeObjectURL(link.href), 15000)
  }
  return () => {
    clearTimeout(timeout)
    receipt = ''
    root.hidden = true
    el('#demo-summary').hidden = el('#demo-charge').hidden = true
    el('#demo-apply').hidden = el('#demo-start').hidden = true
    back.hidden = false
    back.className = 'action primary'
    el('#demo-details').hidden = true
    el('#demo-download').hidden = true
  }
}
