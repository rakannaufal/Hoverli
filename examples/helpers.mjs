export function scene(id, trigger, goal, render) {
  return { id: id.toLowerCase(), pattern: id.slice(0, -1).toUpperCase(), trigger, goal, render }
}

export const range = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join('')

export const wheel = (
  label,
) => `<svg class="wheel" role="img" aria-label="${label}" viewBox="0 0 260 260" fill="none" stroke="currentColor" stroke-width="3">
  <g transform="translate(130,130)">
    <circle r="105" stroke-width="8"/><circle r="95"/><circle r="27" stroke-width="6"/>
    ${range(12, (i) => `<g transform="rotate(${i * 30})"><path d="M-7 -24 L-4 -96 H4 L7 -24 Z" fill="currentColor"/><path d="M-13 -111 L16 -124 L19 -114 L-10 -103 Z" fill="currentColor"/><path d="M0 -82 L47 -82 M0 -84 L15 -24" stroke-width="1.4"/></g>`)}
    <circle r="13" fill="currentColor"/><circle r="6" fill="white"/>
  </g>
</svg>`
