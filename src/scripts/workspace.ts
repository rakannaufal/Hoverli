// Keep the page header in place when a short panel replaces a long, scrolled one.
export function focusPanel(panel: HTMLElement) {
  panel.focus({ preventScroll: true })
  const mast = document.querySelector('.mast')?.getBoundingClientRect().bottom ?? 0
  const top = panel.getBoundingClientRect().top
  if (top < mast + 8 || top > innerHeight * 0.65)
    panel.scrollIntoView({ block: 'start', behavior: 'instant' })
}
