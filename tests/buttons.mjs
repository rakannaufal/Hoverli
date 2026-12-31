import assert from 'node:assert/strict'

// Inspect the site controls, including dynamically created actions. Demos live in separate frames.
export async function checkButtons(page, state) {
  const result = await page.evaluate(() => {
    const controls = [
      ...document.querySelectorAll('button, .action, .plain, .icon-btn, #pages a, [role="button"]'),
    ].filter(
      (element) =>
        element.getClientRects().length &&
        !element.closest('[hidden]') &&
        (element.matches('summary') || !element.closest('details:not([open])')),
    )
    const invalid = []
    for (const control of controls) {
      const style = getComputedStyle(control)
      if (control.inert && style.visibility === 'hidden') continue
      const box = control.getBoundingClientRect()
      // biome-ignore lint/performance/useDomNodeTextContent: This rendered-label test must exclude text hidden by responsive CSS.
      const visibleLabel = control.innerText.trim()
      const name = control.getAttribute('aria-label')?.trim() || visibleLabel
      const icons = [...control.querySelectorAll('svg')].filter((svg) => svg.getClientRects().length)
      const iconOnly = control.matches('.icon-btn, #pages a[rel]')
      if (
        !name ||
        icons.some((icon) => !icon.dataset.icon || icon.getAttribute('aria-hidden') !== 'true') ||
        (iconOnly &&
          (icons.length !== 1 ||
            visibleLabel ||
            (!control.title && !control.matches('#pages a[rel]')) ||
            !control.getAttribute('aria-label') ||
            Math.abs(box.width - box.height) > 1)) ||
        (!iconOnly && !visibleLabel) ||
        (control.matches('.action.primary:enabled, a.action.primary') &&
          getComputedStyle(control).backgroundColor === 'rgba(0, 0, 0, 0)') ||
        (control.matches('.action') && parseFloat(style.borderRadius) < box.height / 2) ||
        control.scrollWidth > control.clientWidth + 2 ||
        box.width < 43.5 ||
        box.height < 43.5
      )
        invalid.push([
          control.id || control.className,
          visibleLabel,
          control.title,
          style.border,
          style.borderRadius,
          box.width,
          box.height,
        ])
    }
    return { checked: controls.length, invalid }
  })
  assert.deepEqual(
    result.invalid,
    [],
    state + ' requires labelled controls, decorative SVGs and 44px targets',
  )
  return result.checked
}
