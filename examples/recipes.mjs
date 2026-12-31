import { scene } from './helpers.mjs'
export function guide(pattern, trigger, goal, title, task, why, caution, alt, make) {
  return scene(pattern + 'a', trigger, goal, (t) => {
    const p = (line) => t(...line.split('|'))
    return {
      title: p(title),
      instruction: p(task),
      why: p(why),
      caution: p(caution),
      alt: p(alt),
      ...make(t),
    }
  })
}
export const gsapCode = (code, plugins = []) => ({
  engine: 'gsap',
  plugins,
  js: `${plugins.length ? 'gsap.registerPlugin(' + plugins.join(',') + ')' : ''}
  const reduce=matchMedia("(prefers-reduced-motion:reduce)")
  const ctx=gsap.context(()=>{
    ${code}
  })
  addEventListener('pagehide',()=>ctx.revert(),{once:true})`,
})
export const scrollScene = (code) => ({
  engine: 'gsap',
  plugins: ['ScrollTrigger'],
  js: `gsap.registerPlugin(ScrollTrigger)
 const media=gsap.matchMedia()
 media.add("(prefers-reduced-motion:no-preference)",()=>{
   ${code}
 })
 addEventListener("pagehide",()=>media.revert(),{once:true})`,
})
export const button = (t, caption = t('Ulangi gerak', 'Play motion')) =>
  `<button id="go">${caption}</button>`
export const start = `const go=document.querySelector("#go");`
export const change = `const stage=document.querySelector(".stage");document.querySelector("#go").onclick=()=>stage.classList.toggle("active")`
export const centered = `main{display:grid;justify-items:center;gap:1rem}.stage{width:100%;display:grid;place-items:center;min-height:clamp(168px,min(58vw,100svh - 118px),256px);border-radius:var(--radius)}`
export const art = ['valley.webp', 'ridge.webp']
export const stepNames = (t) => [t('Mata air', 'Spring'), t('Lembah', 'Valley'), t('Muara', 'Estuary')]
export const track = (t) =>
  `<svg viewBox="0 0 470 210" fill="none" role="img" aria-label="${t('Jalur melengkung', 'Curved route')}"><path d="M20 158 C114 8 128 206 219 96 S330 174 447 39" stroke-linecap="round" stroke-width="9" stroke="currentColor"/></svg>`
