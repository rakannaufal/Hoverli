// Standalone downloads handle their own playback. This bridge runs only in the study frame.
if (
  window !== window.parent &&
  !matchMedia('(prefers-reduced-motion: reduce)').matches &&
  !navigator.connection?.saveData &&
  location.hash !== '#poster'
) {
  window.addEventListener(
    'load',
    () => requestAnimationFrame(() => dispatchEvent(new Event('example:play'))),
    { once: true },
  )
}
