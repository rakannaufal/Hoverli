import { appearance } from '../lib/visual'
import type { Segment, Signal } from '../lib/motion-review'
import { full, picture, recording, sampleFrame, type Crop } from './reference-media'
import { node, t, lang } from './dom'
import { routes } from '../lib/shared'
import { api, message } from './service'

const surfaces: Record<ReturnType<typeof appearance>, [string, string[]]> = {
  plain: [
    t(
      'Warnanya hampir rata. Pilih area dengan lebih banyak detail.',
      'Almost uniform color. Select an area with more detail.',
    ),
    [],
  ],
  aligned: [
    t(
      'Beberapa bidang punya tepi sejajar. Apakah ada yang merentang dua petak?',
      'Several blocks line up. Do some span two cells?',
    ),
    ['G36', 'G03'],
  ],
  uneven: [
    t(
      'Tepi bidang tidak sejajar. Apakah foto mengisi celah per kolom?',
      'Blocks end at different heights. Do photos fill gaps by column?',
    ),
    ['G03', 'G36'],
  ],
  placeholder: [
    t(
      'Ada beberapa bidang abu-abu. Apakah bidang ini muncul saat memuat?',
      'Several gray shapes. Do they appear during loading?',
    ),
    ['C02', 'G36'],
  ],
  contrast: [
    t(
      'Warna kuat berdampingan dengan tepi gelap. Periksa bentuk bayangannya.',
      'Strong colors meet dark edges. Check the shadows.',
    ),
    ['N06', 'N03'],
  ],
  soft: [
    t(
      'Warna berdekatan dengan transisi lembut. Apakah tombolnya tampak timbul?',
      'Similar colors and soft transitions. Do controls look raised?',
    ),
    ['N03', 'N51'],
  ],
  blend: [
    t(
      'Warna berbaur secara bertahap. Periksa batas antarlapisan.',
      'Colors blend gradually. Check where layers meet.',
    ),
    ['N08', 'N01'],
  ],
  blur: [
    t(
      'Ada detail tajam dan area lembut. Apakah latar di balik panel buram?',
      'Sharp details meet soft areas. Is the background behind a panel blurred?',
    ),
    ['N01', 'N51', 'N08'],
  ],
  unknown: [
    t(
      'Ciri visual belum cukup jelas. Persempit area atau ketik ciri lain.',
      'Not enough visual evidence. Narrow the area or describe another feature.',
    ),
    [],
  ],
}
const descriptions: Record<Signal, string> = {
  still: t('Tidak terlihat gerakan', 'No motion detected'),
  horizontal: t('Gerak mendatar', 'Horizontal movement'),
  vertical: t('Gerak vertikal', 'Vertical movement'),
  split: t('Satu sisi diam saat sisi lain bergerak', 'One side stays still while the other moves'),
  cut: t('Perubahan besar antarbingkai', 'Large change between frames'),
  local: t('Perubahan di satu area atau arah yang belum jelas', 'Local change or uncertain direction'),
}
function stamp(ms: number) {
  return '00:' + (ms / 1000).toFixed(2).padStart(5, '0')
}
function cropControls(canvas: HTMLCanvasElement, container: HTMLElement, update: (box: Crop) => void) {
  const frame = node('div', '', 'crop-frame')
  const outline = node('span', '', 'crop-outline')
  outline.ariaHidden = 'true'
  frame.append(canvas, outline)
  const area = node('label', t('Area gambar', 'Image area'))
  const preset = node('select')
  const choices: [string, Crop][] = [
    [t('Seluruh gambar', 'Full image'), full],
    [t('Tengah', 'Center'), { x: 25, y: 25, w: 50, h: 50 }],
    [t('Atas', 'Top'), { x: 0, y: 0, w: 100, h: 50 }],
    [t('Bawah', 'Bottom'), { x: 0, y: 50, w: 100, h: 50 }],
    [t('Kiri', 'Left'), { x: 0, y: 0, w: 50, h: 100 }],
    [t('Kanan', 'Right'), { x: 50, y: 0, w: 50, h: 100 }],
  ]
  for (const [i, [label]] of choices.entries()) preset.add(new Option(label, String(i)))
  preset.add(new Option(t('Area khusus', 'Custom area'), 'custom'))
  area.append(preset)
  const adjust = node('details')
  const summary = node('summary', t('Atur batas area dalam persen', 'Adjust bounds in percent'))
  adjust.append(summary)
  const fields = node('div', '', 'bounds')
  let box = { ...full }
  const inputs = new Map<keyof Crop, HTMLInputElement>()
  function set(next: Crop) {
    box = next
    outline.style.inset = [box.y, 100 - box.x - box.w, 100 - box.y - box.h, box.x]
      .map((v) => v + '%')
      .join(' ')
    for (const [key, value] of inputs) {
      value.max = String(key === 'x' || key === 'y' ? 95 : 100 - box[key === 'w' ? 'x' : 'y'])
      value.value = String(box[key])
      value.setAttribute('aria-valuetext', box[key] + '%')
      if (value.nextElementSibling) value.nextElementSibling.textContent = box[key] + '%'
    }
    update({ ...box })
  }
  for (const [key, label] of [
    ['x', t('Kiri', 'Left')],
    ['y', t('Atas', 'Top')],
    ['w', t('Lebar', 'Width')],
    ['h', t('Tinggi', 'Height')],
  ] as const) {
    const field = node('label', label)
    const slider = node('input')
    slider.type = 'range'
    slider.min = key === 'x' || key === 'y' ? '0' : '5'
    inputs.set(key, slider)
    slider.oninput = () => {
      preset.value = 'custom'
      const next = { ...box, [key]: slider.valueAsNumber }
      next.w = Math.min(100 - next.x, next.w)
      next.h = Math.min(100 - next.y, next.h)
      set(next)
    }
    field.append(slider, node('span'))
    fields.append(field)
  }
  adjust.append(fields)
  preset.onchange = () => {
    const selected = choices[Number(preset.value)]
    if (selected) set({ ...selected[1] })
    else adjust.open = true
  }
  const coords = (point: PointerEvent) => {
    const rect = canvas.getBoundingClientRect()
    const bound = (v: number) => Math.max(0, Math.min(100, Math.round(v * 100)))
    return {
      x: bound((point.clientX - rect.left) / rect.width),
      y: bound((point.clientY - rect.top) / rect.height),
    }
  }
  let start: { x: number; y: number } | undefined
  canvas.onpointerdown = (point) => {
    if (!point.isPrimary || point.button) return
    canvas.setPointerCapture(point.pointerId)
    start = coords(point)
  }
  canvas.onpointermove = (point) => {
    if (!start || !canvas.hasPointerCapture(point.pointerId)) return
    const { x, y } = coords(point)
    const w = Math.abs(x - start.x),
      h = Math.abs(y - start.y)
    if (w < 5 || h < 5) return
    preset.value = 'custom'
    set({ x: Math.min(start.x, x), y: Math.min(start.y, y), w, h })
  }
  canvas.onlostpointercapture = () => {
    start = undefined
  }
  const controls = node('div', '', 'crop-controls')
  controls.append(
    node(
      'p',
      t('Seret pada gambar atau pilih area di bawah.', 'Drag on the image or choose an area below.'),
    ),
    area,
    adjust,
  )
  container.append(frame, controls)
  set({ ...full })
  return controls
}

export function mediaPanel(
  host: HTMLElement,
  isVideo: boolean,
  present: (question: string, ids: string[], source?: string) => void,
  active: () => boolean,
  unlock: (next: () => void) => Promise<void>,
  references: { image: number; video: number },
) {
  const consent = node('input')
  consent.type = 'checkbox'
  const label = node('label', '', 'inline consent')
  label.append(
    consent,
    node(
      'span',
      t(
        'Saya berhak memproses materi ini dan sudah menyamarkan data pribadi.',
        'I have permission to process this material and have obscured personal data.',
      ),
    ),
  )
  const instructions = node(
    'p',
    isVideo
      ? t(
          'MP4 atau WebM, 0,5–15 detik, maksimal 20 MiB dan 2,07 megapiksel. Video tetap di perangkat. Hanya durasi dan kategori gerakan per ¼ detik yang dikirim ke layanan uji lokal untuk mengelompokkan adegan.',
          'MP4 or WebM, 0.5–15 seconds, up to 20 MiB and 2.07 megapixels. The video stays on your device. Only duration and motion categories sampled every ¼ second go to the local test service to group scenes.',
        )
      : t(
          'PNG, JPEG atau WebP statis, maksimal 8 MiB dan 16 megapiksel. Gambar diproses di perangkat. Warna, tepi dan susunan bidang memberi petunjuk tentang gaya visual.',
          'Static PNG, JPEG or WebP, up to 8 MiB and 16 megapixels. Processing stays on your device. Colors, edges and layout suggest possible styles.',
        ),
  )
  const privacy = node('a', t('Privasi', 'Privacy'), 'text-link')
  privacy.href = routes(lang).privacy + '#references'
  const source = node('input')
  source.type = 'file'
  source.accept = isVideo ? 'video/mp4,video/webm' : 'image/png,image/jpeg,image/webp'
  source.disabled = true
  const file = node(
    'label',
    isVideo ? t('Pilih rekaman', 'Choose recording') : t('Pilih gambar', 'Choose image'),
  )
  file.append(source)
  const cancel = node('button', t('Hapus berkas', 'Clear file'))
  cancel.type = 'button'
  cancel.hidden = true
  const status = node('p', '', 'notice')
  status.setAttribute('role', 'status')
  const body = node('div', '', 'media-content')
  const disclaimer = node(
    'p',
    t(
      'Periksa kandidat dengan contoh. Teknologi situs asal tidak bisa dipastikan.',
      'Check suggestions against the examples. The original site’s technology cannot be inferred.',
    ),
    'notice',
  )
  const picker = node('div', '', 'group')
  picker.append(file, cancel, privacy)
  host.append(instructions, label, picker, status, body, disclaimer)
  let controller: AbortController | undefined, player: HTMLVideoElement | undefined
  function clear() {
    controller?.abort()
    player = undefined
    body.replaceChildren()
    cancel.hidden = true
    status.textContent = ''
    status.classList.remove('error')
    present('', [])
  }
  consent.onchange = () => {
    source.disabled = !consent.checked
    if (source.disabled) {
      source.value = ''
      clear()
    }
  }
  cancel.onclick = () => {
    clear()
    source.value = ''
    source.focus()
  }
  source.onchange = async () => {
    const file = source.files?.[0]
    if (!file || !consent.checked) return
    clear()
    controller = new AbortController()
    const { signal } = controller
    cancel.hidden = false
    status.textContent = t('Membaca berkas…', 'Reading file…')
    try {
      if (isVideo) {
        if (!active()) throw Error('pro')
        const video = node('video')
        player = video
        video.ariaLabel = t('Rekaman lokal', 'Local recording')
        const input = await recording(file, video, signal, (progress) => {
          status.textContent = t('Membaca gerak · ', 'Reading motion · ') + progress + '%'
        })
        signal.throwIfAborted()
        const scenes = await api<Segment[]>('me/motion', 'POST', input)
        if (signal.aborted) return
        const reference = ++references.video
        const timeline = node('div', '', 'segments')
        for (const scene of scenes) {
          const when = stamp(scene.from) + '–' + stamp(scene.to)
          const seek = node('button', when + ' · ' + descriptions[scene.signal])
          seek.type = 'button'
          seek.onclick = () => {
            for (const other of timeline.children)
              other.setAttribute('aria-pressed', String(other === seek))
            video.pause()
            video.currentTime = scene.from / 1000
            present(
              descriptions[scene.signal] + '. ' + t('Gerakan mana yang sesuai?', 'Which movement fits?'),
              scene.patterns,
              t('Rekaman ', 'Recording ') + reference + ' · ' + when,
            )
          }
          timeline.append(seek)
        }
        body.append(video, timeline)
        timeline.querySelector('button')?.click()
        status.textContent = scenes.length
          ? t(
              'Pilih interval untuk memeriksa kandidat. Waktu bersifat perkiraan.',
              'Select an interval to review suggestions. Times are approximate.',
            )
          : t(
              'Belum terlihat perubahan yang cukup. Coba bagian lain atau pilih ciri.',
              'Too little motion detected. Try another section or select a clue.',
            )
      } else {
        const canvas = await picture(file, signal)
        if (signal.aborted) return
        const reference = ++references.image
        canvas.setAttribute('role', 'img')
        canvas.ariaLabel = t('Gambar lokal', 'Local image')
        let crop = full,
          number = 0
        const controls = cropControls(canvas, body, (value) => {
          crop = value
          present('', [])
          status.textContent = ''
        })
        const analyze = node('button', t('Periksa area', 'Inspect area'), 'action primary')
        analyze.type = 'button'
        const run = () => {
          if (signal.aborted) return
          const [text, ids] = surfaces[appearance(sampleFrame(canvas, crop))]
          if (ids.length) number++
          present(
            text,
            ids,
            t('Gambar ', 'Image ') + reference + t(' · Area ', ' · Area ') + (number || 1),
          )
          if (number && !active()) analyze.textContent = t('Area berikutnya · Pro', 'Another area · Pro')
          else analyze.textContent = t('Periksa area', 'Inspect area')
          document.querySelector<HTMLElement>('.finder-answer h3')?.focus()
        }
        analyze.onclick = () => {
          if (number && !active()) void unlock(run)
          else run()
        }
        controls.append(analyze)
      }
    } catch (error) {
      if (signal.aborted) return
      clear()
      source.value = ''
      status.classList.add('error')
      const code = error instanceof Error ? error.message : ''
      status.textContent =
        code === 'size'
          ? t(
              'Berkas kosong atau terlalu besar. Pilih berkas lain.',
              'Empty or oversized file. Choose another.',
            )
          : code === 'dimensions'
            ? t(
                'Resolusi di luar batas. Kecilkan atau potong berkas.',
                'Unsupported resolution. Resize or crop your file.',
              )
            : code === 'duration'
              ? t('Gunakan rekaman 0,5 hingga 15 detik.', 'Use a recording from 0.5 to 15 seconds.')
              : code === 'format' || error instanceof DOMException || error instanceof RangeError
                ? t(
                    'Format tidak terbaca di browser ini. Coba berkas lain.',
                    'This browser could not read the format. Try a different file.',
                  )
                : message(error)
    }
  }
  return {
    pause: () => player?.pause(),
    close: () => {
      clear()
      source.value = ''
    },
  }
}
