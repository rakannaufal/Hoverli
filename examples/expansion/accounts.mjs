import { decision } from './decision.mjs'
import { editor } from './fields.mjs'
const records = [
  'Atlas ID~Email=ayu@example.org~SSO=Atlas · SSO|@example.org~Ayu=✓ Atlas~Bima=+ ID|OTP~1=1~2=2|ABCD-1234~TV=ABCD-1234~Web=✓ TV · Studio|QR 02:00~QR=⌗ 0248~PIN=0248|Passkey~Browser=WebAuthn~Email=OTP|Atlas~Ayu=ayu@example.org~Rian=rian@example.org|Passkey ×~SMS=+62 ••24~Email=a••@example.org|Studio~Google=OAuth~Email=OTP|08:45 · 15 min~09:00=×~09:01=✓ 09:16',
  'Atlas · 42~17=× 17 ≠ 42~42=✓ 42~64=× 64 ≠ 42|Safari · Bali~Tolak=× Safari/Deny=× Safari~Izinkan=✓ Bali/Approve=✓ Bali|Studio Mac~1×=30 min~30 d=720 h|USB~NFC=✓ NFC~USB=✓ USB|Passkey~Mac=Touch ID~Android=PIN|+62 ••19~SMS=+62 ••19~OTP=✓ 391204|OTP · 30 s~10 s=20 s~30 s=✓ SMS|OTP · 3×~1×=2×~2×=1×~3×=0 · 15 min|PDF~OTP=PDF ✓~PIN=PIN ✓',
  'Studio~Mac=Mac ✓~Android=Android ×|Ayu~Raka=r••@example.org~Nia=n••@example.org|24 h~08:00=24 h~14:00=18 h|ID · 15 min~PIN=✓~SMS=09:15|a••@example.org~Ayu=a••@example.org~Ana=ana@example.org|••••••~PIN=••••~OTP=••••••|123456~123456=×~Passkey=✓|Atlas~PIN 01=× 01~PIN 04=✓ 04|•••• 2063~01=•••• 2063~02=•••• 4501|Studio~SMS=+62 ••12~Email=a••@example.org',
  '2 desktop~Chrome=Bandung · 09:21~Safari=Bali · 11:06|Atlas~Mac=● Safari~PC=○ Chrome|Safari~17 Jun=08:14 Bandung~18 Jun=10:12 Jakarta|Firefox · 14:00~Ayu=✓ Ayu~?=× Firefox|Studio PC~Privat=30 d/Private=30 d~Publik=1×/Shared=1×|5 min~4 min=01:00~5 min=PIN|Studio~PC=PC ✓ · TV ×~TV=TV ✓ · PC ×|2 max~2=Mac · PC~3=PC · TV|Atlas ID~2FA=✓ OTP~SMS=+62 ••32',
  'Project A~Admin=R · W · X~Editor=R · W~Viewer=R|Atlas~Team=R · W~Project=R|Studio~PDF=PDF ✓~CSV=CSV ✓|Editor~V1=R~V2=R + W|Studio~Viewer=403 · W ×~Editor=200 · W ✓|Admin × 1~−1=× min 1~+1=2 ✓|Admin~Admin=Admin · QA~Ayu=Admin › Ayu',
  'Cookies~Minimum=1~Analytics=3|Cookies~Analitik=2/Analytics=2~Media=3|Vendor~CDN=cdn.example.org~Video=video.example.org|GPC~On=Analytics ×~Off=Analytics ?|Tracker~1 d=12 ×~7 d=45 ×|Email~OTP=1×~Newsletter=4×|Data~Privat=×/Private=×~Tim=✓/Team=✓|13+~12=×~15=✓|13+~PIN=••••~OTP=••••••|6 mo~Jan=Jul~Jun=Dec',
  'Atlas~PDF=PDF · 12 MB~JSON=JSON · 8 MB|Ayu~ID=Ayu~EN=Ayu W.|Profile~Aktif=✓/Active=✓~Jeda=Ⅱ/Pause=Ⅱ|Data~JSON=archive.json~CSV=archive.csv|archive.zip~PIN=••••~OTP=••••••|18 Jun~1 h=3 ×~1 d=12 ×|Data~7 d=25 Jun~30 d=18 Jul|30 d~3 d=27 d~12 d=18 d|Atlas~OTP=✓ ID~SMS=✓ +62 ••38',
  'Studio.pdf~PIN=••••~OTP=••••••|Atlas~0=1×~1=×|@example.org~Ayu=✓ ayu@example.org~Ana=× ana@example.net|PDF~Web=PDF ×~ZIP=PDF ✓|Intro.mp4~01:20=#t=80~02:00=#t=120|Studio~Ayu=ayu@example.org~Nia=nia@example.org|Team › UI~Team=RW~UI=RW · Team|Atlas~Privat=1/Private=1~Publik=∞/Public=∞|UI~Ayu=Editor~Raka=Viewer',
  'Camera~Blokir=×/Block=×~Izinkan=✓/Allow=✓|Mic~Off=× Mic~On=✓ Mic|Push~Email=1×~Web=Push ✓|Clipboard~Ctrl+C=✓ Text~Ctrl+V=Atlas|Browser~Chrome=Site settings~Safari=Websites|USB~Cam 1=× Studio~Cam 2=✓|GPS~A=100 m~B=5 km|Camera~17 Jun=Safari · 11:09~18 Jun=Chrome · 09:01|Browser~NFC=×~GPS=✓',
  'example.org~DNS ✓~TLS ✓|Studio~E2EE~2 × ID|Atlas~08:12 · OTP~08:14 · Safari|Jakarta~ID~UTC+7|18 Jun~08:12 WIB~2.4 GB|Atlas~PDF · 42~SVG · 19|Studio~Bandung~Safari · 08:32|Atlas~Team · 5~Vendor · 2|Ayu~Email ✓~2FA ✓|v2.1~17 Jun~30 d → 14 d',
]
export function accounts(r) {
  const { t, g, n } = r
  if (g === 0 && n === 2)
    return editor(r, '123456', 'v==="123456"?"✓ Atlas":"× OTP"', {
      label: 'OTP · 123456',
      example: '123465',
      simulation: true,
    })
  if (g === 0 && n === 0)
    return editor(r, 'ayu@example.org', 'v.endsWith("@example.org")?"Atlas · SSO":"OTP · "+v', {
      label: t('Email contoh', 'Sample email'),
      example: 'ayu@example.net',
      simulation: true,
    })
  return decision(r, records)
}
