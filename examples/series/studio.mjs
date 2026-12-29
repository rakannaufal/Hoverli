import { study } from './study.mjs'
// Keep the contour behind the marks. A photograph, video or shader owns its full surface.
export const diagramGround =
  'var(--canvas) var(--texture) center/100% 100% no-repeat'
export const pick = (t, line) => t(...line.split('|'))
export const palette = `main{--navy:var(--stage);--sea:var(--accent);--sky:var(--line);--aqua:var(--paper);--coral:#dbe4eb99;--butter:var(--canvas);--soft:var(--hover);--scene-height:clamp(168px,min(58vw,100svh - 118px),256px);display:grid;justify-items:center;gap:1rem}
.stage{width:100%;position:relative;min-width:0;isolation:isolate;overflow:clip;border-radius:var(--radius);display:grid;place-items:center;min-height:var(--scene-height);background:var(--paper) var(--texture) center/100% 100% no-repeat;outline:1px solid var(--line);outline-offset:-1px;padding:1.25rem}
.stage>*{min-width:0;max-width:100%}
.stage svg{overflow:visible}
.stage img{width:100%;height:100%;object-fit:cover}
.stage strong{font-weight:700;letter-spacing:-.03em;line-height:1.18}
.stage small{display:block;font-size:.86rem;font-weight:600;line-height:1.4}
.stage p{margin:0}
.stage .tile{background:var(--second);color:var(--accent-hover);box-shadow:inset 0 0 0 1px var(--line);padding:.85rem 1.25rem;border-radius:var(--radius);font-weight:700}
.stage .stripe{height:10px;border-radius:20px;background:var(--soft)}
.stage .line{display:flex;align-items:center;gap:.65rem;flex-wrap:wrap}
.stage .disc{border-radius:50%;aspect-ratio:1;display:grid;place-items:center}
.stage .big{font-size:clamp(1.5rem,7.5vw,2.35rem);font-weight:720;letter-spacing:-.035em;line-height:1.13}
#go{justify-self:center}
main>small{font-weight:650;letter-spacing:-.012em;font-size:.875rem;color:var(--muted);text-align:center}
main>label,main>.scrubber{width:100%;font-size:.94rem;line-height:22px;letter-spacing:-.015em}
.scrubber>div{display:flex;align-items:center;justify-content:space-between;gap:8px}.scrubber label{overflow-wrap:anywhere}main>label input,main>.scrubber input{display:block;width:100%}
main>label output,main>.scrubber output{float:right;color:var(--accent-hover);background:var(--second);border-radius:999px;padding-inline:.65rem;font-weight:700;font-variant-numeric:tabular-nums}
`
export function specimen({
  id,
  topic,
  component,
  trigger = 'view',
  goal = 'explain',
  title,
  task,
  where,
  reason,
  result,
  advice,
  aliases = '',
  make,
}) {
  const [risk, alternative] = advice
  return study({
    id,
    component,
    topic,
    trigger,
    goal,
    title,
    task,
    where,
    benefit: reason,
    risk,
    alternative,
    result,
    aliases,
    make,
  })
}
export const limits = {
  attention: [
    'Hindari gerak berulang yang mengalihkan perhatian dari tugas utama.|Avoid repeated movement that distracts from the main task.',
    'Gunakan pesan tetap dengan ikon dan teks yang jelas.|Use a persistent message with a clear icon and text.',
  ],
  spatial: [
    'Hindari pergeseran besar saat orang perlu membandingkan dua posisi secara presisi.|Avoid large shifts when people need to compare positions precisely.',
    'Pertahankan susunan berdampingan dan sorot pilihan aktif.|Keep both views side by side and highlight the selection.',
  ],
  arrival: [
    'Jangan tunda informasi yang harus segera dibaca atau dipilih.|Never delay information that people need to read or select immediately.',
    'Sediakan ruang sejak awal dan tampilkan isi langsung.|Reserve space and display the content immediately.',
  ],
  exit: [
    'Jangan singkirkan informasi sebelum pembaca selesai atau punya cara untuk kembali.|Keep information available until readers finish or have a way back.',
    'Biarkan pengguna menutup dan membuka kembali isinya tanpa gerakan.|Let people dismiss and restore the content without motion.',
  ],
  scroll: [
    'Hindari mengikat tugas penting pada jarak gulir tertentu.|Avoid tying essential tasks to a precise scroll distance.',
    'Tampilkan tahap awal dan akhir berdampingan dengan keterangan.|Show the first and last stages beside one another with captions.',
  ],
  simulation: [
    'Hindari simulasi ini untuk pengukuran fisik yang menuntut ketepatan.|Avoid this simulation for precise physical measurements.',
    'Sandingkan diagram posisi awal dan akhir dengan nilai yang relevan.|Pair start and end diagrams with the relevant values.',
  ],
  type: [
    'Jangan pakai untuk judul panjang, petunjuk wajib, atau pesan mendesak.|Avoid long titles, required instructions and urgent messages.',
    'Tampilkan teks akhir secara utuh sejak awal.|Show the entire final text from the start.',
  ],
}
export const replay = (t) => `<button type="button" id="go">${t('Putar ulang', 'Replay')}</button>`
