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
    <circle r="13" fill="currentColor"/><circle r="6" fill="#194e74"/>
  </g>
</svg>`

export const baseStyle = `*{box-sizing:border-box}
:root{color-scheme:light;--ink:#132332;--blue:#0865a9;--paper:#fff;--wash:#edf5fb;--line:#cfdeea;--ease-out:cubic-bezier(.2,.76,.24,1);--radius:16px;--field:12px}
body{margin:0;min-height:100svh;display:grid;place-items:center;background:var(--wash);color:var(--ink);font:16px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif;letter-spacing:-.012em;font-variant-numeric:tabular-nums;-webkit-font-smoothing:antialiased}
::selection{background:#bedffc;color:#112c45}
main{width:min(100% - 2rem,32rem);margin:1rem auto;min-width:0}
h1,h2,p{margin:0 0 .7em} h1,h2{line-height:1.16;letter-spacing:-.032em;text-wrap:balance;font-weight:700}
p:last-child{margin-bottom:0}
button,input,select,textarea{font:inherit;color:inherit;min-width:0;max-width:100%;min-height:44px;accent-color:var(--blue)}
button,select{padding:.63rem 1.1rem;background:var(--ink);color:white;border:0;border-radius:999px;cursor:pointer;font-weight:600;letter-spacing:-.015em;touch-action:manipulation}
:where(button,select,input,textarea){transition:background-color .18s var(--ease-out),box-shadow .18s var(--ease-out),border-color .18s var(--ease-out)}
:where(button#go,main>button:only-of-type):enabled:active{box-shadow:inset 0 0 0 100px #699bcc36}
@media(hover:hover){button:enabled:hover{filter:brightness(1.16)}}
button:disabled{opacity:.55;cursor:default}
select{border-radius:var(--field);padding-inline:.85rem 1.1rem}
input:not([type=range],[type=checkbox],[type=radio],[type=color]),textarea{width:100%;padding:.6rem .8rem;border-radius:var(--field);border:1px solid #76889c;background:white;color:var(--ink);caret-color:var(--blue)}
input[type=range]{cursor:pointer;margin-inline:0}
input::placeholder,textarea::placeholder{color:#506376;opacity:1}
label{display:block;font-weight:600}
a{color:#074caa;text-underline-offset:3px}
:focus-visible{outline:3px solid #075fac;outline-offset:3px;box-shadow:0 0 0 3px white}
[hidden]{display:none!important}
img,svg{display:block;max-width:100%}
.panel{background:var(--paper);border-radius:var(--radius);padding:clamp(1rem,4vw,2rem);box-shadow:0 6px 22px #163d6510}
:where(img:not([class])){border-radius:var(--field)}
.row{display:flex;align-items:center;gap:.6rem;flex-wrap:wrap}
.stack{display:grid;gap:.8rem}
.soft{background:#e2efff;color:#123b73}
.muted{font-size:.9rem;color:#41556f}
.error{color:#96252a;margin-top:.4rem}
@media (prefers-reduced-motion:reduce){
  *,*::before,*::after{scroll-behavior:auto!important;transition:none!important;animation:none!important}
}`
