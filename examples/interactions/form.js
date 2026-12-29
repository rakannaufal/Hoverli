import { mount, motion } from './ui.js'
export function panel(title, body, css = '') {
  mount(
    `<div class="panel stack"><h2>${title}</h2>${body}</div>`,
    `.panel{gap:14px}input:not([type=range]),select,textarea,[contenteditable]{display:block;width:100%;min-width:0;background:var(--ground);color:var(--text);border:1px solid var(--field-line);font:inherit;padding:10px 14px;min-height:48px;border-radius:var(--md);caret-color:var(--action)}
 input::placeholder,textarea::placeholder{color:var(--muted)}
 label{font-size:.95rem;display:grid;gap:6px;font-weight:700}
 .panel button{font-size:1rem;padding:0 14px}output{min-height:1.5em;font-size:.95rem}
 .panel>*{min-width:0}.row>*{min-width:0}
 .buttons{display:flex;flex-wrap:wrap;gap:8px}.buttons button{flex:auto}
 .panel [aria-disabled=true]{color:var(--muted);cursor:default}${css}`,
  )
}
export function feedback(node) {
  if (!motion.matches)
    node.animate(
      [
        { opacity: 0.48, transform: 'translateY(5px)' },
        { opacity: 1, transform: 'none' },
      ],
      { duration: 240, easing: 'ease-out' },
    )
}
