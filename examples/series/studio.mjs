import { study } from './study.mjs'
export const pick = (t, line) => t(...line.split('|'))
export const palette = `main{--navy:#132332;--sea:#0967a5;--sky:#96dbfb;--aqua:#8aefcd;--coral:#ff936f;--butter:#ffda79;--soft:#e2eff8;display:grid;justify-items:center;gap:1rem;width:min(100% - 2rem,30rem)}
.stage{width:100%;position:relative;min-width:0;isolation:isolate;overflow:clip;border-radius:var(--radius);display:grid;place-items:center;min-height:clamp(176px,58vw,238px);background:var(--paper);padding:1.25rem}
.stage>*{min-width:0;max-width:100%}
.stage svg{overflow:visible}
.stage img{width:100%;height:100%;object-fit:cover}
.stage strong{font-weight:700;letter-spacing:-.03em;line-height:1.16}
.stage small{display:block;font-size:.82rem;font-weight:550;line-height:1.4}
.stage p{margin:0}
.stage .tile{background:var(--navy);color:white;padding:.85rem 1.25rem;border-radius:var(--field);font-weight:600}
.stage .stripe{height:10px;border-radius:20px;background:var(--soft)}
.stage .line{display:flex;align-items:center;gap:.65rem;flex-wrap:wrap}
.stage .disc{border-radius:50%;aspect-ratio:1;display:grid;place-items:center}
.stage .big{font-size:clamp(1.5rem,7.5vw,2.35rem);font-weight:720;letter-spacing:-.035em;line-height:1.13}
#go{justify-self:center}
main>label{width:min(100%,23rem);font-size:.94rem}
main>label input{display:block;width:100%}
main>label output{float:right;color:var(--blue);font-variant-numeric:tabular-nums}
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
