import { decision } from './decision.mjs'
import { editor } from './fields.mjs'
import { imageStudy } from './image-studies.mjs'
const records = [
  'Atlas~A=UI~B=UX|Prompt~ID=Ringkas teks~EN=Summarize text|Name~A=Ayu~B=Rio|Atlas~08:00=UI~09:30=SVG|Atlas~A=3 × SVG~B=4 × CSS|Studio~UI=HTML + CSS~Dev=JS|Model~A=8k~B=32k|Tokens~1=128~2=256|Files~PDF=Atlas.pdf~CSV=Table.csv|Chat~A=01 · UI~B=01 · UX',
  '',
  'CSS~▶=display: grid~■=display:|CSS~1=display~2=display: flex|UI~A=Flex~B=Grid|Studio~v1=CSS~v2=CSS + JS|UI~A=Hero~B=Footer|Title~A=Atlas~B=Studio Atlas|Email~A=Halo!~B=Selamat pagi.|Text~A=Atlas Design Studio~B=Atlas|UI~1=CSS~2=CSS · grid · flex',
  'Studio~A=16 px [1]~B=24 px [2]|CSS~[1]=Grid · 23~[2]=Flex · 12|Studio~UI=Aa · 24 px~UX=44 × 44 px|Atlas~Docs=Docs · 2~Web=Web · 8|3 PDF~− A=B + C~− B=A + C|CSS~[1]=16 px~[2]=18 px|PDF~[1]=✓ 4~?=× 8|Studio~v1=2024~v2=2026|Atlas~A=18 px [1]~B=? · 0 PDF|FAQ~UI=Grid?~UX=Flow?',
  'Docs~R=✓~W=?|Tool~1×=1 → 0~24 h=08:00|Studio~1=CSV~2=CSV → PDF|Data~A=1 PDF~B=14 PDF|Studio~AI=Chat~Team=Ayu|Chat~Team=Nia~AI=Atlas|CSV~ID=01~Name=Ayu|Max 5~3=2~5=0',
  'Chat~1×=0 d~30 d=30 d|Atlas~UI=CSS~Dev=JS|Nia~×=0~✓=1|Studio~UI=Atlas.pdf~UX=Chat #4|Data~On=✓~Off=×|Email~A=ayu@example.org~B=•••@example.org|Atlas~UI=2 PDF~Dev=3 MD|Chat~JSON=chat.json~TXT=chat.txt',
  '',
  'Trigger~UTC=08:00~Web=Click|x > 3~2=B~5=A|Items~2=01 · 02~3=01 · 02 · 03|Studio~A=A + B~C=C + D|JSON~A=A + B~B=B + C|HTTP~200=✓~404=×|PDF~Ayu=✓~Nia=?|Name~ID=id · 01~UI=name · Atlas|CSV~A=12 ✓~B=3 ×',
  'Studio~#01=08:00~#02=08:30|CSV~A=id · 1~B=type · UI|Log~Info=200 · 18~Error=500 · 3|#411~01=× 500~02=✓ 200|Jobs~1=4 min~2=2 min|UTC~12 h=20:00~24 h=08:00|Queue~▶=3~Ⅱ=0|Studio~v1=Staging~v2=Local|Plan~A=B → C~B=C → D|USD~CSV=$0.02~PDF=$0.08',
  'CSS~UI=Grid × 5~UX=Flex × 3|UI~×=0~♡=1|Design~UI=80%~UX=20%|Style~1=UI~3=UI + UX + 3D|CSS~A=Grid~B=WebGL|Score · 78~60=✓~90=×|CSS~A=UI~B=Dev|Atlas~✓=+ UI~×=− UI',
]
export function automation(r) {
  const { t, g, n, name } = r
  if ((g === 0 && [0, 2, 7].includes(n)) || (g === 2 && [4, 5, 7].includes(n))) {
    const sample = t('Ringkas panduan desain untuk tim Atlas.', 'Summarize the design guide for Atlas.')
    const expr =
      g === 0
        ? n === 2
          ? 'v.replaceAll("{name}","Ayu")'
          : n === 7
            ? 'v.split(/\\s+/).filter(Boolean).length+" / 128 ' + t('kata', 'words') + '"'
            : '"› "+v'
        : n === 7
          ? 'v.split(" ").slice(0,3).join(" ")+"…"'
          : n === 5
            ? 'v.toUpperCase()'
            : '"v2 · "+v'
    return editor(r, n === 2 ? t('Halo {name}', 'Hello {name}') : sample, expr, {
      type: 'textarea',
      example:
        n === 2
          ? t('Untuk {name}', 'For {name}')
          : t('Jelaskan dalam dua kalimat.', 'Explain in two sentences.'),
      label: name,
      simulation: true,
    })
  }
  if (g === 6) return imageStudy(r)
  return { ...decision(r, records), simulation: true }
}
