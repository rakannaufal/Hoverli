import { createHash, createHmac, randomBytes, randomUUID } from 'node:crypto'
import { appendFileSync, existsSync, lstatSync, readFileSync, writeFileSync } from 'node:fs'
import { proEnabled } from '../src/lib/features.mjs'
import { hashPassword } from 'better-auth/crypto'
import { origin, sandbox, services, rolePreviewSide } from '../src/server/local.mjs'

const staff = {
  support: ['Dukungan', 'support'],
  finance: ['Keuangan', 'finance'],
  'review-finance': ['Pemeriksa keuangan', 'reviewer-finance'],
  editor: ['Editor', 'editor'],
  'review-release': ['Pemeriksa rilis', 'reviewer'],
  access: ['Pengelola akses A', 'access'],
  'access-2': ['Pengelola akses B', 'access'],
  auditor: ['Auditor', 'auditor'],
  owner: ['Pemilik', 'owner'],
}
const customers = { free: 'Gratis', pro: 'Pro aktif', expired: 'Mantan Pro, masa baca' }
const file = '.local/akun-uji.txt'

function passwords() {
  const accounts = [...Object.keys(customers), ...Object.keys(staff)]
  if (!existsSync(file)) {
    const lines = accounts.map((id) =>
      [customers[id] || staff[id][0], id + '@example.test', randomBytes(15).toString('base64url')].join(
        ' | ',
      ),
    )
    writeFileSync(
      file,
      [
        'Hoverli · Simulasi lokal · Jangan dibagikan atau dipakai di layanan lain.',
        origin + '/id/masuk',
        'Keluar dari dasbor sebelum berganti akun. Sesi staf berlaku 15 menit.',
        '',
        'Peran | Email | Kata sandi',
        ...lines,
        '',
      ].join('\n'),
      { mode: 0o600, flag: 'wx' },
    )
  }
  const info = lstatSync(file)
  if (!info.isFile() || info.uid !== process.getuid() || info.mode & 0o077 || info.size > 4096)
    throw Error('Private credential file required')
  const rows = readFileSync(file, 'utf8')
    .split('\n')
    .slice(5, 5 + accounts.length)
  const legacy =
    !rows.at(-1)?.trim() && readFileSync(file, 'utf8').trim().split('\n').length === accounts.length + 4
  const validated = accounts.slice(0, legacy ? -1 : undefined).map((id, i) => {
    const [, email, password] = rows[i]?.split(' | ') || []
    if (email !== id + '@example.test' || !/^(?:[\w-]{20}|\d{6})$/.test(password))
      throw Error('Invalid test account file')
    return { id, email, password }
  })
  if (legacy) {
    const shared = validated.every((row) => row.password === validated[0].password)
    const password = shared ? validated[0].password : randomBytes(15).toString('base64url')
    const email = 'owner@example.test'
    const newline = readFileSync(file, 'utf8').endsWith('\n') ? '' : '\n'
    appendFileSync(file, newline + ['Pemilik', email, password].join(' | ') + '\n')
    validated.push({ id: 'owner', email, password })
  }
  return validated
}

// Only talk to the already-bound loopback server. Never follow a redirect to a provider.
export async function api(path, data, cookie = '') {
  if (!sandbox || (!rolePreviewSide && origin !== 'http://localhost:4321'))
    throw Error('Local preview required')
  const response = await fetch(origin + '/api/' + path, {
    method: data ? 'POST' : 'GET',
    headers: { origin, 'content-type': 'application/json', 'x-guide': '1', cookie },
    body: data ? JSON.stringify(data) : undefined,
    redirect: 'error',
    signal: AbortSignal.timeout(20000),
  })
  if (!response.ok) throw Error('Local fixture failed: ' + path + ' ' + response.status)
  return { data: await response.json(), cookies: response.headers.getSetCookie() }
}

const productNotes = [
  ['Tahan foto produk saat pembeli menggulir spesifikasi.', 'Cek posisi gambar saat layar diputar.'],
  ['Tampilkan ikon jeda saat video produk diputar.', 'Uji label tombol dengan pembaca layar.'],
]

async function customer(id, email, items, demo) {
  // The device secret stays on the server. A browser creating the same alias gets a different owner.
  const device = createHmac('sha256', services().callback)
    .update('role-preview:' + email)
    .digest('base64url')
  const suspended = await services().pool.query(
    `SELECT l.owner_id FROM local_identities l JOIN customer_access a USING(owner_id)
     WHERE l.alias=$1 AND l.device_hash=$2 AND a.suspended_at IS NOT NULL`,
    [email, createHash('sha256').update(device).digest('hex')],
  )
  if (suspended.rowCount) return suspended.rows[0].owner_id
  const login = await api(
    'auth/google',
    { purpose: 'register', accepted: true, alias: email },
    'guide_device=' + device,
  )
  const cookie = login.cookies.map((line) => line.split(';')[0]).join('; ')
  const call = async (path, data) => (await api(path, data, cookie)).data
  const session = await services().auth.api.getSession({ headers: new Headers({ cookie }) })
  if (!session?.user.emailVerified || !session.user.email.endsWith('@example.test'))
    throw Error('Missing local user')
  try {
    const name = { free: 'Ayu', pro: 'Nara', expired: 'Bima' }[id]
    if (name && !(await call('me/profile')).name) await call('me/profile', { name })
    if (proEnabled && id !== 'free') {
      let sub = await call('me/subscription')
      const simulate = (action) =>
        call('billing/simulate', {
          id: sub.id,
          cycle: sub.cycle,
          orderId: sub.pendingOrder || undefined,
          action,
        })
      if (sub.state === 'free') {
        const { offer, version, terms, validUntil, token, provider } =
          await call('billing/quote?months=1')
        if (provider !== 'local') throw Error('Simulation required')
        sub = await call('billing/checkout', {
          offer,
          version,
          terms,
          validUntil,
          token,
          requestKey: randomUUID(),
          accepted: true,
          locale: 'id',
          method: 'single',
          renewal: 'manual',
          renewalConsent: false,
        })
        sub = await simulate('success')
        if (id === 'expired' || id === 'pro')
          await call('boards', {
            title: 'Interaksi halaman produk',
            items: items
              .slice(0, 2)
              .map((item, i) => ({ ...item, reason: productNotes[i][0], note: productNotes[i][1] })),
            requestKey: randomUUID(),
          })
        if (id === 'expired') {
          await call('me/refunds', {
            requestKey: randomUUID(),
            orderId: sub.lastOrder,
            amount: sub.amount,
            reason: 'mistake',
          })
          await simulate('expire')
        }
      }
      const seedBoards =
        (id === 'expired' || id === 'pro') && sub.readable && !(await call('me/privacy')).pending
      if (seedBoards) {
        // Upgrade only the two untouched, empty rows from the original local fixture.
        await services().pool.query(
          `UPDATE board_items i SET reason=($3::text[])[i.position+1], note=($4::text[])[i.position+1]
           FROM boards b JOIN local_identities l ON l.owner_id=b.owner_id
           WHERE b.owner_id=$1 AND l.alias=$2 AND b.version=1 AND b.title='Interaksi halaman produk'
             AND i.board_id=b.id AND (SELECT array_agg(x.example_id ORDER BY x.position) FROM board_items x
               WHERE x.board_id=b.id AND x.reason='' AND x.note='')=ARRAY['a01a','b01a']::varchar[]
             AND (SELECT count(*) FROM board_items x WHERE x.board_id=b.id)=2
             AND i.position IN (0,1) AND i.reason='' AND i.note=''`,
          [
            session.user.id,
            email,
            productNotes.map(([reason]) => reason),
            productNotes.map(([, note]) => note),
          ],
        )
        // Restore previews after a catalog release only for untouched sandbox
        // samples. A saved, edited or shared project keeps its pinned revision.
        for (const [title, examples] of [
          [
            'Interaksi halaman produk',
            items
              .slice(0, 2)
              .map((item, i) => ({ ...item, reason: productNotes[i][0], note: productNotes[i][1] })),
          ],
          ['Jurnal perjalanan · Danau Toba', items],
        ]) {
          await services().pool.query(
            `WITH expected AS (
              SELECT * FROM jsonb_to_recordset($3::jsonb) AS e(pos int,id text,engine text,revision text,locale text,reason text,note text)
            ), samples AS (
              SELECT b.id FROM boards b WHERE b.owner_id=$1 AND b.title=$2 AND b.version=1
              AND NOT EXISTS (SELECT FROM shares s WHERE s.board_id=b.id)
              AND (SELECT count(*) FROM board_items i WHERE i.board_id=b.id)=(SELECT count(*) FROM expected)
              AND NOT EXISTS(SELECT FROM expected e WHERE NOT EXISTS(
                SELECT FROM board_items i WHERE i.board_id=b.id AND i.position=e.pos
                AND (i.example_id,i.engine,i.locale,i.reason,i.note)=(e.id,e.engine,e.locale,e.reason,e.note)))
              FOR UPDATE
            )
            UPDATE board_items i SET revision=e.revision FROM samples b,expected e
            WHERE i.board_id=b.id AND i.position=e.pos AND i.revision<>e.revision`,
            [session.user.id, title, JSON.stringify(examples.map((item, pos) => ({ ...item, pos })))],
          )
        }
      }
      if (id === 'pro' && sub.active && seedBoards) {
        const requestKey = '7be97286-74de-41ac-a68e-3b37ced55c07'
        const seeded = await services().pool.query(
          'SELECT 1 FROM board_requests WHERE owner_id=$1 AND request_key=$2',
          [session.user.id, requestKey],
        )
        const title = 'Jurnal perjalanan · Danau Toba'
        const boards = await call('boards')
        if (!seeded.rowCount && boards.length < 24 && !boards.some((board) => board.title === title))
          await call('boards', { title, items, requestKey })
      }
      if (id === 'refund' && sub.active) {
        let { requests } = await call('me/refunds')
        if (!requests.length) {
          await call('me/refunds', {
            requestKey: randomUUID(),
            orderId: sub.lastOrder,
            amount: 12000,
            reason: 'service',
          })
          requests = (await call('me/refunds')).requests
        }
        demo.refund = requests[0]
      }
      if (id === 'reconcile' && sub.lastOrder) {
        // Only the synthetic order for this private preview owner may have a discrepancy.
        await services().pool.query(
          `INSERT INTO payment_reviews(fingerprint,subscription_id,reason,order_id,payment_id)
           SELECT $1,c.subscription_id,'provider-conflict',c.order_id,c.payment_id FROM cycles c
           JOIN subscriptions s ON s.id=c.subscription_id
           WHERE c.owner_id=$2 AND c.order_id=$3 AND s.provider='local' AND c.status='paid'
           ON CONFLICT(fingerprint) DO NOTHING`,
          [digest('review:' + sub.lastOrder), session.user.id, sub.lastOrder],
        )
        demo.order = sub.lastOrder
      }
    }
  } finally {
    await call('auth/logout', {})
  }
  return session.user.id
}

const digest = (value) =>
  createHash('sha256')
    .update('hoverli:demo:' + value)
    .digest('hex')

async function asStaff(accounts, id, work) {
  const { data, cookies } = await api('staff', {
    action: 'login',
    code: accounts.get(id + '@example.test').mint(),
  })
  const cookie = cookies.map((line) => line.split(';')[0]).join('; ')
  if (data.mode !== 'sandbox') throw Error('Synthetic staff required')
  try {
    await work(async (action, target, decision) => {
      const evidence = digest([data.identity.principal, action, target, decision].join('/'))
      const response = await api(
        'staff',
        { action, binding: data.binding, target, decision, evidence },
        cookie,
      )
      return response.data.result
    }, data.identity.principal)
  } finally {
    await api('staff', { action: 'logout' }, cookie)
  }
}

async function supportQueue(accounts) {
  const tickets = [
    [
      '586b4a74-9c42-47a3-8f6b-34904bcc8da8',
      'question',
      proEnabled
        ? 'Simulasi lokal. Bagaimana cara membagikan papan tanpa memperlihatkan catatan pribadi?'
        : 'Simulasi lokal. Bagaimana cara menyalin tautan demo?',
    ],
    [
      'fb97fc15-b2bc-4f1b-91e2-46520a06d814',
      'billing',
      'Bagaimana cara mengunduh bukti pembayaran paket Pro enam bulan?',
    ],
    [
      '26a91ece-5a4e-457b-a083-9a6775e9ecf8',
      'account',
      'Saya sudah menemukan pilihan untuk mengganti nama profil. Tiket ini boleh ditutup.',
    ],
    [
      'eb5357f8-17a6-4cc0-8503-f8e4fb6f24b4',
      'license',
      'Can I include a link to a gallery example in a client brief?',
    ],
  ]
  const assigned = []
  for (const [requestKey, topic, message] of tickets) {
    if (!proEnabled && topic === 'billing') continue
    const result = await services().pool.query('SELECT id FROM support_tickets WHERE request_key=$1', [
      requestKey,
    ])
    const row =
      result.rows[0] ??
      (
        await api('contact', {
          requestKey,
          consent: true,
          topic,
          language: topic === 'license' ? 'en' : 'id',
          message,
        })
      ).data
    // A trainee may have deliberately reopened the previously closed ticket.
    if (topic === 'billing' || (topic === 'account' && !result.rowCount))
      assigned.push({ id: row.id, topic })
  }
  await asStaff(accounts, 'support', async (run) => {
    const open = await run('tickets')
    for (const { id, topic } of assigned) {
      if (!open.some((row) => row.id === id && !row.assigned_to)) continue
      await run('claim', id)
      if (topic === 'account') await run('close', id, 'Panduan profil sudah ditemukan')
    }
  })
}

export async function prepareAccounts(broker) {
  if (process.env.GUIDE_ROLE_PREVIEW !== '1' || (await api('auth/status')).data.mode !== 'local')
    throw Error('Local mode required')
  const local = await services().pool.query(
    "SELECT 1 WHERE current_database()='guide_test' AND inet_server_addr() IS NULL",
  )
  if (!local.rowCount) throw Error('Local database required')
  const entries = JSON.parse(readFileSync('.generated/examples.json', 'utf8'))
  const items = [
    [
      'a01a',
      'Pertahankan peta di layar saat pembaca mengikuti rute perjalanan.',
      'Cek tinggi peta di layar kecil.',
    ],
    [
      'b01a',
      'Ubah ikon putar menjadi jeda saat narasi dimulai.',
      'Sediakan perubahan instan untuk mode minim gerak.',
    ],
    [
      'e01a',
      'Bandingkan pemandangan danau saat pagi dan sore dengan penggeser.',
      'Siapkan dua foto dari titik yang sama.',
    ],
  ].map(([id, reason, note]) => {
    const { engine, revision } = entries.find((row) => row.id === 'id-' + id).detail.implementations[0]
    return { id, engine, revision, locale: 'id', note, reason }
  })
  const accounts = new Map()
  const demo = {}
  for (const { id, email, password } of passwords()) {
    const hash = await hashPassword(password)
    if (staff[id])
      accounts.set(email, { hash, mint: await broker.prepare(staff[id][1], id.replace('-', '_')) })
    else accounts.set(email, { hash, owner: await customer(id, email, items, demo) })
  }
  if (proEnabled) {
    // These two simulated buyers have no password or interactive login.
    for (const kind of ['refund', 'reconcile'])
      await customer(kind, 'demo-' + kind + '@example.test', [], demo)
    // The guest example is also available to signed-in sandbox customers. Never
    // reactivate a code a tester already paused, rejected or allowed to expire.
    let sample
    await asStaff(accounts, 'finance', async (run) => {
      if ((await run('vouchers', 'HOVERLI20', '0')).length) return
      const now = Math.floor(Date.now() / 1000)
      sample = await run(
        'voucher-create',
        'HOVERLI20',
        ['percent', 20, 0, 100, now - 60, now + 90 * 86400].join('|'),
      )
    })
    if (sample) await asStaff(accounts, 'review-finance', (run) => run('voucher-approve', sample))
    await asStaff(accounts, 'finance', async (run) => {
      const requests = await run('refund-list')
      const request = requests.find((row) => row.id === demo.refund?.id)
      if (request?.status === 'requested' && !request.blocked)
        await run('refund-propose', request.id, String(request.amount))
      const payments = await run('unsettled')
      if (payments.some((row) => row.order_id === demo.order && !row.pending))
        await run('settlement', demo.order, 'txn_demo_' + demo.order)
    })
  }
  await supportQueue(accounts)
  await asStaff(accounts, 'editor', async (run, principal) => {
    for (const scope of ['gallery', 'accounts']) {
      // A restarted preview has a new editor. Its evidence belongs to that editor only.
      const artifact = digest(
        [
          principal,
          scope,
          scope === 'gallery' ? items.map((i) => i.revision).join('/') : items[0].revision,
        ].join('/'),
      )
      const proof = digest([principal, 'release', artifact, scope].join('/'))
      const changes = items.map(({ id, engine, revision }) => ({
        id,
        engine,
        locale: 'id',
        before: digest('previous/' + id).slice(0, 12),
        after: revision,
      }))
      if (scope === 'gallery')
        await services().pool.query(
          `INSERT INTO release_checks VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,now()+interval '24 hours') ON CONFLICT DO NOTHING`,
          [
            artifact,
            scope,
            proof,
            ...['previous', 'demo', 'license', 'accessibility', 'archive'].map((label) =>
              digest(scope + label),
            ),
            JSON.stringify(changes),
          ],
        )
      await run('release', artifact, scope)
    }
  })
  for (const [actor, candidate, duty] of [
    ['access', 'helpdesk', 'support'],
    ['access-2', 'content', 'editor'],
  ]) {
    await asStaff(accounts, actor, async (run) => {
      await run('grant', await broker.candidate(candidate), duty)
    })
  }
  return accounts
}
