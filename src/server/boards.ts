import { createHmac, randomUUID } from 'node:crypto'
import { z } from 'astro/zod'
import {
  publicItems,
  type BoardItem,
  type Board,
  type Presentation,
  type Share,
  type PublicItem,
} from '../lib/pro'
import { digest, ensure, type DB, transaction } from './core'
import { origin, production, services } from './local.mjs'
import { membership } from './billing'
import entries from '../../.generated/examples.json'
import { choose, engines, facets, reading, routes, type Locale, type Reading } from '../lib/shared'
import inventory from '../../examples/catalog.json'

const catalog = new Map(entries.map((entry) => [entry.id, entry.detail]))
const playable = new Set(entries.map(({ detail }) => detail.pattern))
function makeGuides(lang: Locale) {
  const t = choose(lang)
  const byId = new Map<string, Reading & { revision: string }>()
  for (const row of inventory.items) {
    if (playable.has(row.id)) continue
    const item = reading([
      row.id,
      row.name,
      row.alias_id,
      t(row.description, row.description_en),
      t(row.use_case, row.use_case_en),
      t(row.technique, row.technique_en),
    ])
    if (item) byId.set(row.id, { ...item, revision: digest(JSON.stringify(item)).slice(0, 12) })
  }
  return byId
}
export const guides = { id: makeGuides('id'), en: makeGuides('en') }
export function card(item: PublicItem) {
  if (item.engine === 'guide') {
    const guide = guides[item.locale].get(item.id)
    return guide
      ? {
          name: guide.name,
          title: guide.description,
          revision: guide.revision,
          engine: item.locale === 'id' ? 'Panduan teks' : 'Text guide',
          poster: '',
        }
      : null
  }
  const detail = catalog.get(item.locale + '-' + item.id)
  const impl = detail?.implementations.find((impl) => impl.engine === item.engine)
  return detail && impl
    ? {
        name: detail.name,
        title: detail.title,
        engine: impl.label,
        revision: impl.revision,
        poster: '/library/' + item.locale + '/' + item.id + '/' + impl.revision + '/poster.webp',
      }
    : null
}
// PostgreSQL text cannot represent NUL or lone UTF-16 surrogates.
const dbText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .refine((value) => !value.includes('\0') && value.isWellFormed())
const title = dbText(90).min(1)
const boardItem = z.strictObject({
  id: z.string().regex(/^(?:[a-t]\d{2,3}[a-z]|[A-T]\d{2,3})$/),
  engine: z.enum([...Object.keys(engines), 'guide']),
  revision: z.string().regex(/^[0-9a-f]{12}$/),
  locale: z.enum(['id', 'en']),
  reason: dbText(500),
  note: dbText(1500),
})
const input = z.strictObject({ title, items: z.array(boardItem).max(30) })
const version = z.number().int().positive()
const existing = z.strictObject({ version })
const requestKey = z.uuid().optional()
const shareInput = existing.extend({
  requestKey,
  positions: z.array(z.int().min(0).max(29)).min(1).max(30),
})
const unique = (item: BoardItem) => item.id + '/' + item.engine
const singleLine = (value: string) =>
  value.replace(/[\p{Cc}\p{Zl}\p{Zp}\u202a-\u202e\u2066-\u2069]/gu, ' ')

// Keep project guidance out of the initial gallery bundle. Each recommendation
// describes a design decision, independent of the technology in the demo.
const deviceNotes: Record<string, [string, string]> = {
  A01: [
    'Di layar lebar, tahan visual di samping cerita. Pada layar pendek, urutkan visual dan teks tanpa menahannya.',
    'On wide screens, pin the visual alongside the story. On short screens, stack the visual and text without pinning.',
  ],
  A02: [
    'Pertahankan judul kolom saat menggulir. Di ponsel, sisakan ruang baca di bawah judul.',
    'Keep column headings visible during scrolling. Leave reading space below them on phones.',
  ],
  A05: [
    'Bedakan laju lapisan pada layar lebar. Gunakan latar diam di ponsel atau saat pengguna memilih minim gerak.',
    'Vary layer speeds on wide screens. Keep the background still on phones or when reduced motion is enabled.',
  ],
  A24: [
    'Sejajarkan dua panel di layar lebar. Di ponsel, letakkan acuan tepat sebelum langkah yang membutuhkannya.',
    'Place the panels side by side on wide screens. On phones, put the reference immediately before the step that needs it.',
  ],
  B01: [
    'Jaga ukuran dan titik pusat ikon selama perubahan bentuk. Saat gerak dikurangi, tampilkan bentuk akhir beserta label aksi.',
    'Keep the icon size and center stable while its outline changes. With reduced motion, show the final shape and action label.',
  ],
  B02: [
    'Pertahankan kaitan objek dengan judulnya ketika susunan berubah. Pindahkan fokus ke tujuan meski transisi dilewati.',
    'Keep the object paired with its heading when the layout changes. Move focus to the destination even when the transition is skipped.',
  ],
  B03: [
    'Samakan area kedua gambar agar halaman tidak bergeser. Tampilkan gambar tujuan langsung saat gerak dikurangi.',
    'Reserve the same space for both images to prevent layout shifts. With reduced motion, show the next image immediately.',
  ],
  B06: [
    'Biarkan halaman tetap bisa digulir ketika orang menggeser panel. Sediakan tombol agar pengguna keyboard bisa berpindah.',
    'Keep page scrolling available during a swipe. Provide controls so keyboard users can switch panels.',
  ],
  B86: [
    'Pasangkan perubahan ikon dengan perubahan nama aksi. Pertahankan area sentuh saat bentuk ikon berubah.',
    'Update the action name with the icon. Keep the touch target stable as its shape changes.',
  ],
  C02: [
    'Ikuti ukuran akhir tiap blok di setiap lebar layar agar konten tidak meloncat saat selesai dimuat.',
    'Reserve the final block sizes at each viewport width to prevent shifts when loading finishes.',
  ],
  C11: [
    'Sertakan keterangan proses di dekat indikator. Sampaikan hasilnya lewat teks meski putaran dinonaktifkan.',
    'Explain what is loading beside the spinner. Announce the outcome in text even when the animation is disabled.',
  ],
  C26: [
    'Batasi kilau pada bagian yang sedang dimuat. Pertahankan kerangka diam saat pengguna mengurangi gerak.',
    'Keep shimmer inside the loading region. Leave the placeholder static when reduced motion is enabled.',
  ],
  C51: [
    'Pusatkan riak pada titik sentuh. Saat tombol diaktifkan lewat keyboard, gunakan titik tengah dan pertahankan tanda fokus.',
    'Start the ripple at the touch point. On keyboard activation, start at the center and keep the focus ring visible.',
  ],
  C52: [
    'Gerakkan label di dalam sasaran klik yang tetap. Gunakan respons tekan untuk layar sentuh dan fokus yang jelas untuk keyboard.',
    'Move the label inside a fixed hit area. Provide pressed feedback on touch and visible focus for keyboard users.',
  ],
  D13: [
    'Hitung ulang pemisah baris jika lebar teks berubah. Pastikan pembaca layar mendapat satu kalimat utuh.',
    'Recalculate line breaks when the text width changes. Give screen readers one complete sentence.',
  ],
  D15: [
    'Sisakan ruang untuk kalimat lengkap di layar sempit. Pembaca layar perlu menerima kalimat utuh sekali saja.',
    'Reserve room for the full sentence on narrow screens. Expose the complete sentence to screen readers just once.',
  ],
  D23: [
    'Sediakan cara menghentikan gerak. Di ponsel, izinkan penggeseran manual untuk membaca setiap item.',
    'Provide a way to stop movement. Let phone users swipe manually to read each item.',
  ],
  E01: [
    'Gunakan Tab untuk memilih penggeser dan tombol panah untuk mengatur posisi. Di ponsel, perbesar area sentuh tanpa menghalangi gulir vertikal.',
    'Use Tab to focus the slider and arrow keys to move it. On phones, enlarge the touch target without blocking vertical scrolling.',
  ],
  E11: [
    'Lengkapi gestur geser dengan tombol sebelumnya dan berikutnya. Umumkan posisi foto, misalnya foto kedua dari lima.',
    'Pair swiping with previous and next buttons. Announce the current position, such as photo two of five.',
  ],
  G03: [
    'Pertahankan urutan baca ketika jumlah kolom berubah. Gunakan satu kolom jika foto terlalu kecil.',
    'Preserve reading order as the column count changes. Switch to one column when photos get too small.',
  ],
  G36: [
    'Pada layar lebar, beri ruang lebih untuk informasi utama. Di ponsel, letakkan prioritas utama di awal satu kolom.',
    'Give key information more grid space on wide screens. Put the highest priority first in a single column on phones.',
  ],
  G72: [
    'Urutkan tahap cerita di dalam dokumen. Di layar pendek, biarkan panel mengalir agar judul dan teks tetap terlihat.',
    'Keep story steps in reading order. On short screens, let panels scroll normally so the headings and text stay visible.',
  ],
  L02: [
    'Tampilkan nilai tanpa perlu mengarahkan kursor. Saat ruang menyempit, gunakan batang mendatar agar label tetap terbaca.',
    'Show values without requiring hover. Use horizontal bars in narrow layouts so labels remain legible.',
  ],
  N01: [
    'Uji teks pada latar terang dan gelap. Siapkan permukaan solid jika transparansi mengurangi kontras.',
    'Check the text on light and dark backgrounds. Use a solid surface when transparency hurts contrast.',
  ],
  N03: [
    'Tambahkan garis tepi pada kontrol penting agar tetap dikenali saat bayangan sulit terlihat di layar kecil.',
    'Outline important controls so they remain recognizable when shadows are hard to see on small screens.',
  ],
  N06: [
    'Sisakan ruang untuk bayangan tegas di tepi layar sempit. Pastikan indikator fokus tetap berbeda dari bingkai.',
    'Leave room for hard shadows near narrow screen edges. Keep focus indicators distinct from borders.',
  ],
  N08: [
    'Periksa kontras judul di setiap lebar layar. Geser pusat warna menjauhi teks saat kolom menyempit.',
    'Check heading contrast at every width. Move the color centers away from text as the column narrows.',
  ],
  N51: [
    'Batasi area buram dan uji kontras pada latar yang berubah. Sediakan warna solid jika perangkat tidak mendukung efeknya.',
    'Limit the blurred area and test contrast on changing backgrounds. Provide a solid color when the effect is unavailable.',
  ],
  O02: [
    'Batasi sudut agar teks mudah dibaca. Gunakan posisi datar untuk sentuhan, keyboard dan preferensi minim gerak.',
    'Limit the tilt angle so text stays legible. Keep the surface flat for touch, keyboard and reduced motion.',
  ],
  P02: [
    'Pertahankan kursor sistem. Sembunyikan penanda tambahan pada layar sentuh dan saat pengguna mengurangi gerak.',
    'Keep the system cursor visible. Hide the extra marker on touchscreens and when reduced motion is enabled.',
  ],
}

// Export only the saved client-facing selection. A stale revision must be reviewed first.
export function projectBrief(board: Presentation, lang: Locale) {
  const t = choose(lang)
  const u = routes(lang)
  const title = singleLine(board.title)
  const lines = [title, t('Brief desain · Hoverli', 'Design brief · Hoverli')]
  const triggers: Record<string, string> = facets(t).trigger
  for (const [i, item] of board.items.entries()) {
    ensure(card(item)?.revision === item.revision, 409, 'revision')
    const data = item.engine === 'guide' ? guides[lang].get(item.id) : catalog.get(lang + '-' + item.id)
    ensure(data, 409, 'revision')
    const demo = 'pattern' in data
    const id = demo ? data.pattern : data.id
    lines.push('', i + 1 + '. ' + data.name, data.description)
    if (item.reason) lines.push(t('Keputusan · ', 'Decision · ') + singleLine(item.reason))
    lines.push(t('Penerapan · ', 'Use · ') + (demo ? data.where : data.application))
    const note = deviceNotes[id]
    if (note) lines.push(t('Penyesuaian · ', 'Adaptation · ') + t(...note))
    else if (demo) lines.push(t('Aksesibilitas · ', 'Accessibility · ') + data.access)
    if (demo) {
      const impl = data.implementations.find((impl) => impl.engine === item.engine)
      ensure(impl, 409, 'revision')
      lines.push(
        t('Pemicu · ', 'Trigger · ') + triggers[data.trigger],
        t('Alasan · ', 'Rationale · ') + data.why,
        t('Perhatian · ', 'Caution · ') + data.caution,
        t('Alternatif · ', 'Alternative · ') + data.alt,
        t('Contoh Hoverli · ', 'Hoverli example · ') +
          impl.label +
          ' · ' +
          data.id +
          ' / ' +
          impl.revision,
      )
    } else {
      lines.push(
        t('Teknik terkait · ', 'Possible technique · ') + data.technique,
        t('Panduan Hoverli · ', 'Hoverli guide · ') + data.id + ' / ' + data.revision,
      )
    }
    lines.push(new URL(u.pattern(data.id, item.engine), origin).href)
  }
  lines.push(
    '',
    t('Kriteria penerimaan', 'Acceptance criteria'),
    t(
      '[ ] Tugas utama bisa diselesaikan dengan sentuhan dan keyboard tanpa mengandalkan hover.',
      '[ ] Complete the main task with touch and keyboard without relying on hover.',
    ),
    t(
      '[ ] Pada lebar 320 px, isi utama dan tombol tetap terbaca dan terjangkau.',
      '[ ] At 320 px wide, key content and controls remain readable and reachable.',
    ),
    t(
      '[ ] Mengurangi gerakan tidak menyembunyikan informasi atau menghalangi tindakan.',
      '[ ] Reduced motion preserves information and actions.',
    ),
    t(
      'Periksa di desktop dan ponsel. Pastikan urutan baca dan fokus tetap jelas saat gerak dikurangi.',
      'Check desktop and mobile. Preserve reading order and visible focus with reduced motion.',
    ),
    t(
      'Teks brief dan tautan boleh dibagikan kepada tim dan klien. Kode dan ilustrasi asli Hoverli untuk latihan lokal. Periksa izin tiap aset sebelum publikasi.',
      'Share the brief text and links with your team and clients. Original Hoverli code and artwork are for local practice. Check each asset’s terms before publishing.',
    ),
    new URL(u.license, origin).href,
  )
  return { text: lines.join('\n') + '\n' }
}

async function getBoard(db: DB, owner: string, id: string): Promise<Board> {
  const board = (
    await db.query<{ id: string; title: string; version: number }>(
      'SELECT id,title,version FROM boards WHERE id=$1 AND owner_id=$2',
      [id, owner],
    )
  ).rows[0]
  ensure(board, 404, 'missing')
  const items = (
    await db.query<BoardItem>(
      'SELECT example_id AS id,engine,revision,locale,note,reason FROM board_items WHERE board_id=$1 ORDER BY position',
      [id],
    )
  ).rows
  const shares = (
    await db.query<Share>(
      `SELECT id,expires_at AS expires,jsonb_array_length(snapshot->'items') AS count
    FROM shares WHERE board_id=$1 AND revoked_at IS NULL AND expires_at>now() ORDER BY created_at DESC`,
      [id],
    )
  ).rows
  return { ...board, items, shares }
}
async function putItems(db: DB, id: string, items: BoardItem[], previous: BoardItem[] = []) {
  ensure(new Set(items.map(unique)).size === items.length, 409, 'duplicate')
  for (const item of items) {
    const old = previous.find(
      (p) => unique(p) === unique(item) && p.locale === item.locale && p.revision === item.revision,
    )
    ensure(old || card(item)?.revision === item.revision, 409, 'revision')
  }
  await db.query('DELETE FROM board_items WHERE board_id=$1', [id])
  if (!items.length) return
  await db.query(
    `INSERT INTO board_items(board_id,position,example_id,engine,revision,locale,note,reason)
     SELECT $1,ordinality-1,item->>'id',item->>'engine',item->>'revision',
            item->>'locale',item->>'note',item->>'reason'
     FROM jsonb_array_elements($2::jsonb) WITH ORDINALITY AS entries(item,ordinality)`,
    [id, JSON.stringify(items)],
  )
}
async function create(db: DB, owner: string, name: string, items: BoardItem[], copy = false) {
  const count = (
    await db.query<{ n: number }>('SELECT count(*)::integer AS n FROM boards WHERE owner_id=$1', [owner])
  ).rows[0]?.n
  ensure(count !== undefined && count < 24, 409, 'limit')
  const id = (
    await db.query<{ id: string }>('INSERT INTO boards(owner_id,title) VALUES($1,$2) RETURNING id', [
      owner,
      name,
    ])
  ).rows[0]?.id
  ensure(id, 409, 'conflict')
  await putItems(db, id, items, copy ? items : [])
  return getBoard(db, owner, id)
}
function shareToken(owner: string, id: string) {
  return createHmac('sha256', services().callback)
    .update(JSON.stringify(['board-share', owner, id]))
    .digest('base64url')
}

// The caller owns the per-account transaction lock. Never store the bearer token or notes here.
async function once(
  db: DB,
  owner: string,
  path: string,
  input: { requestKey?: string },
  createResult: () => Promise<Board | { id: string; token: string; expires: Date }>,
) {
  const key = input.requestKey
  if (!key) {
    ensure(!production)
    return createResult()
  }
  const fingerprint = digest(JSON.stringify([path, input]))
  const saved = (
    await db.query<{ request_hash: string; board_id: string; share_id: string | null }>(
      'SELECT request_hash,board_id,share_id FROM board_requests WHERE owner_id=$1 AND request_key=$2',
      [owner, key],
    )
  ).rows[0]
  if (saved) {
    ensure(saved.request_hash === fingerprint, 409, 'conflict')
    if (!saved.share_id) return getBoard(db, owner, saved.board_id)
    const token = shareToken(owner, saved.share_id)
    const share = (
      await db.query<{ id: string; expires: Date }>(
        `SELECT id,expires_at AS expires FROM shares
       WHERE owner_id=$1 AND board_id=$2 AND id=$3 AND token_hash=$4
         AND revoked_at IS NULL AND expires_at>now()`,
        [owner, saved.board_id, saved.share_id, digest(token)],
      )
    ).rows[0]
    ensure(share, 409, 'conflict')
    return { ...share, token }
  }
  const result = await createResult()
  const shared = 'token' in result
  await db.query(
    'INSERT INTO board_requests(owner_id,request_key,request_hash,board_id,share_id) VALUES($1,$2,$3,$4,$5)',
    [owner, key, fingerprint, shared ? path.split('/')[1] : result.id, shared ? result.id : null],
  )
  return result
}
export async function boards(db: DB, owner: string, path: string, method: string, data: unknown) {
  const [resource, id, action, sid, ...rest] = path.split('/')
  const sub = await membership(db, owner)
  const download = resource === 'downloads'
  ensure(
    (resource === 'boards' || download) &&
      !rest.length &&
      (!sid || action === 'shares') &&
      (!download || (!!id && !action && method === 'GET')),
    404,
    'missing',
  )
  ensure(sub.readable, 403, 'pro')
  if (method === 'POST' || method === 'PUT') {
    ensure(
      !(
        await db.query(
          'SELECT 1 FROM privacy_requests WHERE owner_id=$1 AND completed_at IS NULL AND cancelled_at IS NULL',
          [owner],
        )
      ).rowCount,
      409,
      'erasing',
    )
  }
  if (!id) {
    if (method === 'GET')
      return (
        await db.query(
          `SELECT b.id,b.title,b.version,count(i.example_id)::integer AS count FROM boards b
     LEFT JOIN board_items i ON b.id=i.board_id WHERE b.owner_id=$1 GROUP BY b.id ORDER BY b.updated_at DESC LIMIT 24`,
          [owner],
        )
      ).rows
    ensure(method === 'POST' && sub.active, 403, 'pro')
    const value = input.extend({ requestKey }).parse(data)
    return once(db, owner, path, value, () => create(db, owner, value.title, value.items))
  }
  z.uuid().parse(id)
  const board = await getBoard(db, owner, id)
  if (!action && method === 'GET')
    return download ? { format: 'uiux-guide-v1', title: board.title, items: board.items } : board
  if (action === 'shares' && method === 'DELETE' && sid) {
    const deleted = await db.query(
      'UPDATE shares SET revoked_at=now() WHERE id=$1 AND board_id=$2 AND revoked_at IS NULL',
      [z.uuid().parse(sid), id],
    )
    ensure(deleted.rowCount, 404, 'missing')
    return { ok: true }
  }
  if (method === 'DELETE' && !action) {
    ensure(existing.parse(data).version === board.version, 409, 'version')
    await db.query('DELETE FROM boards WHERE owner_id=$1 AND id=$2', [owner, id])
    return { ok: true }
  }
  ensure(sub.active, 403, 'pro')
  if (method === 'POST' && action === 'brief') {
    const value = existing.extend({ locale: z.enum(['id', 'en']) }).parse(data)
    ensure(board.version === value.version, 409, 'version')
    ensure(board.items.length)
    return projectBrief(board, value.locale)
  }
  if (method === 'POST' && action === 'duplicate') {
    const value = existing.extend({ title, requestKey }).parse(data)
    return once(db, owner, path, value, async () => {
      ensure(value.version === board.version, 409, 'version')
      return create(db, owner, value.title, board.items, true)
    })
  }
  if (method === 'PUT' && !action) {
    const value = input.extend({ version }).parse(data)
    ensure(value.version === board.version, 409, 'version')
    await db.query(
      'UPDATE boards SET title=$3,version=version+1,updated_at=now() WHERE id=$1 AND owner_id=$2',
      [id, owner, value.title],
    )
    await putItems(db, id, value.items, board.items)
    return getBoard(db, owner, id)
  }
  if (method === 'POST' && action === 'shares' && !sid) {
    const value = shareInput.parse(data)
    return once(db, owner, path, value, async () => {
      const { version, positions } = value
      ensure(version === board.version, 409, 'version')
      ensure(board.shares.length < 5, 409, 'limit')
      const items = board.items.filter((_, i) => positions.includes(i))
      ensure(items.length === positions.length)
      ensure(
        items.every((i) => card(i)?.revision === i.revision),
        409,
        'revision',
      )
      const shareId = randomUUID()
      const token = shareToken(owner, shareId)
      const snapshot = publicItems({ title: board.title, items })
      const { rows } = await db.query(
        `INSERT INTO shares(board_id,subscription_id,token_hash,snapshot,expires_at,id,owner_id)
   VALUES ($1,$2,$3,$4,now()+interval '14 days',$5,$6) RETURNING id,expires_at AS expires`,
        [id, sub.id, digest(token), snapshot, shareId, owner],
      )
      return { ...rows[0], token }
    })
  }
  ensure(false, 404, 'missing')
}
export async function presentation(token: string): Promise<Presentation | null> {
  if (!/^[a-zA-Z0-9_-]{43}$/.test(token)) return null
  const hash = digest(token)
  const owner = (
    await services().pool.query<{ owner_id: string }>(
      `SELECT b.owner_id FROM shares s JOIN boards b ON b.id=s.board_id
 WHERE token_hash=$1 AND revoked_at IS NULL AND expires_at>now()`,
      [hash],
    )
  ).rows[0]?.owner_id
  if (!owner) return null
  return transaction(owner, async (db) => {
    const m = await membership(db, owner)
    if (!m.active) return null
    const result = (
      await db.query<{ snapshot: Presentation }>(
        `SELECT s.snapshot FROM shares s JOIN boards b ON s.board_id=b.id
    WHERE b.owner_id=$1 AND s.token_hash=$2 AND s.subscription_id=$3 AND s.revoked_at IS NULL AND s.expires_at>now()`,
        [owner, hash, m.id],
      )
    ).rows[0]
    return result ? publicItems(result.snapshot) : null
  })
}
