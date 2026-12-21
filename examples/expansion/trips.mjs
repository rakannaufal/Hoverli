import { decision } from './decision.mjs'
import { editor } from './fields.mjs'
const records = [
  '19 Jun~Web=30 min~Studio=60 min|Studio~Ayu=09:00~Nia=12:00|19 Jun~AM=09:00~PM=13:00|09:00–10:00~15 min=10:15~30 min=10:30|2 h · 09:00~10:00=×~11:00=✓|30 d~14 d=✓~40 d=×|09:15 · 10 min~09:20=05:00~09:23=02:00|19 Jun~20 Jun=09:00~21 Jun=14:00|24 h~12 h=×~36 h=✓|Rp200.000~0 h=−Rp200.000~48 h=Rp0',
  'Studio~AM=08–12~PM=13–17|Aug~17=×~18=08–16|09–17~Ayu=09–13~Nia=12–17|Ayu~A=08–11~B=13–19|19 Jun~UTC=00–24~WIB=07–07|09–11~10–12=1 h~11–12=0 h|Atlas~UI=● #095F92~UX=● #132033|Agenda~ICS=atlas.ics~Web=Atlas · Web|10:00 UTC~WIB=17:00~JST=19:00|09:00 UTC~CET=10:00~CEST=11:00',
  'CGK~SUB=CGK · SUB · DPS~UPG=CGK · UPG · DPS|CGK → SIN~KUL=KUL → CGK~BKK=BKK → CGK|Jun~17=Rp870.000~18=Rp690.000~19=Rp970.000|Jakarta~CGK=25 km~HLP=12 km|2 + 1~A=2 · 1~B=1 · 2|CGK → DPS~Y=Rp780.000~J=Rp2.300.000|CGK → SUB~0=1 h~1=3 h|SIN~09:00=2 h~11:00=4 h|Economy~7 kg=Rp0~20 kg=Rp190.000|Bali~Lite=7 kg~Flex=25 kg',
  'Row A~A1=♿ A1~A3=A3|A1~A2=A1 + A2~B1=A1 + B1|A1 · A2 · A3~A2=×~A1=✓|2×~A=A3 + A4~B=B1 + B2|View~C1=60%~C2=100%|Studio~A1=4 m · 10°~D5=20 m · 40°|CGK~Y=Rp0~J=+ Rp890.000|Festival~A=Rp240.000~B=Rp130.000|B3~1×=B3 ✓~0=+ B3',
  'Room 302~1=Rp320.000~2=Rp410.000|Atlas~Twin=2 × 100 cm~King=1 × 180 cm|Floor 2~A=201 + 202~B=203 + 204|Min 2~1=×~3=✓|14:00~12:00=×~15:00=✓|48 h~12 h=Rp0~60 h=Rp320.000|2×~BB=Rp80.000~FB=Rp210.000|14:00~09:00=+ Rp120.000~12:00=+ Rp50.000|11:00~13:00=+ Rp60.000~16:00=+ Rp180.000|Studio~Wi-Fi=100 Mbps~Pool=07–18',
  'Atlas Live~A=Rp150.000~VIP=Rp290.000|Jun~1–7=−20%~8–30=Rp200.000|Team~3=−10%~8=−25%|ID~Ayu=A1~Nia=A2|UI~CSS=09:00~SVG=11:00|19 Jun~AM=UI + CSS~PM=JS + SVG|#212~Ayu=Ayu · 212~Nia=Nia · 212|B04~1=✓ A1~2=2 · B04|#132~QR=✓ 08:45~ID=✓ 08:46|Atlas~PDF=Ayu.pdf~ID=AT-120',
  'Studio~2=A1~4=B4~8=C1|A~Indoor=A2~Outdoor=A8|2 × 2~A1=A1 + A2~B2=B2 + B3|Table 4~Privat=2/Private=2~Bersama=4/Shared=4|Menu~Vegan=Tofu~GF=Rice|19 Jun~Ultah=+ Cake/Birthday=+ Cake~Meeting=+ Coffee|Rp300.000~20%=Rp60.000~50%=Rp150.000|#14~SMS=+62 ••12~App=Table 03|#10~10:00=4 × 5 min~10:10=2 × 5 min',
  'Bali~1=Sanur → Ubud~2=Ubud → Kuta|A · B · C~ABC=16 km~ACB=12 km|Bandung~Bus=32 min~Taksi=18 min/Taxi=18 min|45 min~08:00=08:45~09:30=10:15|30 min~10:00=09:30~11:00=10:30|Studio~A=14 km · 38 min~B=21 km · 29 min|Bandung~Tol=Rp12.000/Toll=Rp12.000~Lokal=Rp0/Local=Rp0|Trek~1 km=420 m~3 km=710 m|Line A~B=Gate 4~C=Gate 8|3 kg~Laptop=1.2 kg~USB=20 g',
  'Rp125.000~1 d=Rp125.000~3 d=Rp375.000|Jakarta~Bandung=Rp360.000~Bogor=Rp120.000|Camera~SD=Rp15.000~Tripod=Rp35.000|Studio~Cash=Rp500.000~Card=Rp450.000|Camera~A=Lens ✓~B=LCD ×|19 Jun~+1 d=20 Jun~+3 d=22 Jun|PIN~A=Locker 2~B=Lobby|Kit~A=USB ✓~B=SD ✓|Rp15.000~1 h=Rp15.000~4 h=Rp60.000|Jun~18=× QA~19=✓',
]
export function trips(r) {
  if (r.g === 5 && r.n === 3)
    return editor(r, 'Ayu', '"Atlas · "+v', {
      label: r.t('Peserta', 'Attendee'),
      example: 'Nia Putri',
      simulation: true,
    })
  return decision(r, records)
}
