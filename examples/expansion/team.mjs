import { decision } from './decision.mjs'
import { editor } from './fields.mjs'
import { choice, sample } from './choice.mjs'
import { stage } from './motion.mjs'
const inbox = [
  'Inbox~Atlas=12 · UI~Studio=7 · UX|Inbox~★=Ayu · QA~○=12 ×|Atlas~1 h=10:00~24 h=09:00 +1|#24~UI=Atlas · UI~UX=Atlas · UX|@example.org~UI=Inbox · UI~UX=Inbox · UX|Ayu~✓=0~●=1|#138~Inbox=Inbox · 8~Arsip=Inbox · 7/Archive=Inbox · 7|Spam~×=Spam · 1~✓=Inbox · 1|Ayu~×=Spam~✓=Inbox',
  'To~A=Ayu~B=Nia|Cc~A=Ayu~B=Nia|Bcc~A=Ayu~B=Nia|Re: Atlas~Ayu=1~Tim=8/Team=8|UI.pdf~0=× PDF~1=✓ PDF|@example.org~Ayu=✓ @example.org~Nia=! @example.net|Atlas~Ayu=Ayu · UI~Nia=Nia · QA|Re:~ID=Halo!~EN=Hello!|Studio~1 d=19 Jun~7 d=25 Jun|Atlas~Ayu=Hi Ayu~Rio=Hi Rio',
  'CSS Grid?~A=✓ display: grid~B=✓ grid-template|Flex?~+5=25 pts~+10=30 pts|UI?~+1=12~−1=10|#124~✓=+1~×=0|#12~#14=24~#18=36|CSS~A=#45 · Grid~B=#52 · Flex|SVG~+ UI=SVG · UI~+ UX=SVG · UX|UI~Email=08:00~Push=12:00|Ayu~+5=240 pts~+10=245 pts|Jun~1 d=12~7 d=84',
  'Atlas~UI=#design~Dev=#code|#studio~Admin=✓~Guest=×|#web~UI=CSS~JS=Motion|#dev~Ayu=DM · Ayu~Nia=DM · Nia|TTL~1 h=10:00~24 h=09:00 +1|Ayu~On=●~Off=○|#forum~30 s=00:30~60 s=01:00|#live~Admin=RW~Guest=R',
  'Studio~Ayu=1 ✓~Nia=2 ✓|09:00~Mic=Mic ✓~Cam=Cam ✓|Atlas~2 × 2=4~3 × 3=9|Studio~Ayu=● Ayu~Nia=● Nia|Studio~Ayu=★ Ayu~Nia=★ Nia|Team~Ayu=↑ Ayu~Ria=↑ Ria|Studio~A=Ayu + Ari~B=Nia + Ian|Screen~App=Atlas~Tab=UI.pdf|REC~On=● REC~Off=○|Atlas~A=61%~B=39%',
  'Atlas.svg~Ayu=RW~Nia=R|UI~v1=Alpha~v2=Beta|main~UI=ui.css~Dev=main.js|UI~+ CSS=+124~+ JS=+82|Review~Ayu=4~Nia=2|Draft~UI=CSS~Dev=JS|Atlas~♡=4~★=2|Review~1=3~2=2|18 Jun~+1=19 Jun~+7=25 Jun|Min 2~1=1 · ×~2=2 · ✓',
  'QA~7 d=25 Jun~14 d=02 Jul|UI~Web=HTML + CSS~App=UI + QA|UI~2 h=120 min~3 h=180 min|QA~P0=24 h~P1=72 h|Studio~Ayu=1~Nia=2|#56~#12=× API~#16=✓ UI|UI~A=HTML + CSS~B=CSS + JS|UI · QA~A=4 h~B=6 h|Max 3~3=✓~4=×|8 h~A=4 + 4~B=3 + 5',
  'Sprint 3~UI=13 pts~QA=5 pts|QA~S=3 pts~M=5 pts|Atlas~3=3 · 5 · 3~5=5 · 5 · 3|5 d~2=80 h~3=120 h|||||Studio~+=UI~−=QA|#42~S2=03 Jun~S3=17 Jun',
  '#144~UI=CSS~Bug=JS|Studio~UI=Design~Bug=Dev|#144~P2=24 h~P1=4 h|Ayu~Jun=#144~Jul=#285|#144~Team=✓~Guest=×|#144~Ayu=RW~Nia=R|4 h~1 h=03:00~3 h=01:00|#144~✓=0~↶=1|FAQ~✓=95%~×=91%',
]
export function team(r) {
  const { g, n, t } = r
  if (g === 7 && n >= 4 && n < 8) {
    const action = ['210-i*29', '26+i*29', '145-i*15', '37+abs(cos(i))*98'][n - 4]
    return stage(
      r,
      `row(7,i=>{const h=(${action})*(.45+.55*p);rect(38+i*60,225-h,39,h);label(round(h),59+i*60,209-h,14);${n === 6 ? 'rect(38+i*60,190-h,39,36,dim)' : ''}})`,
      { label: 'Sprint' },
    )
  }
  if (g === 1 && n === 9) {
    const names = ['Ayu', 'Nia', 'Rio']
    const greeting = t('Halo, ', 'Hello, ')
    return choice(
      r,
      t('Penerima', 'Recipient'),
      names,
      (name, i) =>
        sample(
          '<span>' +
            greeting +
            '<code>{{name}}</code></span><div class="letter"><b aria-hidden="true">' +
            name[0] +
            '</b><strong>' +
            greeting +
            name +
            '!</strong></div>',
          [
            t('Laporan Mei', 'May report'),
            t('Undangan rapat', 'Meeting invite'),
            t('Draf Juni', 'June draft'),
          ][i],
        ),
      {
        simulation: true,
        buttons: true,
        css: '.letter{display:flex;align-items:center;gap:.75rem;font-size:1.1rem}.letter b{display:grid;place-items:center;width:2.25rem;height:2.25rem;background:var(--accent);border-radius:50%;color:white}.sample code{color:var(--accent);font-size:1em}',
      },
    )
  }
  if ((g === 1 && [0, 1, 2].includes(n)) || (g === 5 && n === 5) || (g === 8 && n === 4))
    return editor(
      r,
      g === 1 ? 'Ayu' : 'Atlas',
      g === 1 ? 'v.split(",").map(x=>"["+x.trim()+"]").join(" ")' : '"✎ "+v',
      {
        label: g === 1 ? ['To', 'Cc', 'Bcc'][n] : r.name,
        example:
          g === 1
            ? 'Ayu, Nia'
            : g === 5
              ? r.t('Coba lagi', 'Try again')
              : r.t('Cek draf', 'Review draft'),
        simulation: true,
      },
    )
  return decision(r, inbox)
}
