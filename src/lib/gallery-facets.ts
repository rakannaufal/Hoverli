import type { choose, Row } from './shared'

export function galleryOptions(t: ReturnType<typeof choose>) {
  return {
    feature: {
      onboarding: 'Onboarding',
      form: t('Formulir', 'Forms'),
      auth: t('Login dan keamanan', 'Sign-in and security'),
      privacy: t('Privasi dan izin', 'Privacy and permissions'),
      search: t('Pencarian', 'Search'),
      navigation: t('Navigasi', 'Navigation'),
      dialog: t('Dialog dan pop-up', 'Dialogs and pop-ups'),
      notification: t('Notifikasi', 'Notifications'),
      upload: t('Unggah berkas', 'File upload'),
      media: t('Gambar dan video', 'Images and video'),
      loading: t('Loading dan progres', 'Loading and progress'),
      status: t('Status dan pemulihan', 'Status and recovery'),
      products: t('Produk dan ulasan', 'Products and reviews'),
      commerce: t('Keranjang dan pembayaran', 'Cart and payments'),
      service: t('Langganan dan layanan', 'Subscriptions and services'),
      calendar: t('Jadwal dan lokasi', 'Scheduling and location'),
      team: t('Pesan dan kolaborasi', 'Messaging and collaboration'),
      data: t('Tabel dan grafik', 'Tables and charts'),
      access: t('Tema dan aksesibilitas', 'Themes and accessibility'),
      web: t('Koleksi fitur web', 'Web feature collection'),
    },
    animation: {
      parallax: 'Parallax',
      scroll: t('Saat digulir', 'On scroll'),
      hover: 'Hover',
      drag: t('Saat diseret', 'On drag'),
      morph: 'Morphing',
      transition: t('Transisi', 'Transitions'),
      text: t('Animasi teks', 'Text animation'),
      reveal: 'Reveal',
    },
  }
}

type Options = ReturnType<typeof galleryOptions>
type Groups = { [K in keyof Options]: (keyof Options[K])[] }
const cache = new WeakMap<Row, Groups>()
// Some editorial collections bundle related lessons with different user tasks.
const collectionTasks = new Map<string, keyof Options['feature']>([
  ['Change Answer Loop', 'form'],
  ['Feedback Widget', 'form'],
  ['Toggletip', 'dialog'],
  ['Expand All', 'navigation'],
  ['Activity Log', 'team'],
  ['Access Review', 'auth'],
])

// The same demo can serve several purposes. Classify once per index, independent of locale.
export function galleryGroups(row: Row): Groups {
  const cached = cache.get(row)
  if (cached) return cached
  const { name, aliases, component, topic, trigger, tags, letter } = row
  const feature: Groups['feature'] = []
  const animation: Groups['animation'] = []
  const collection = /\bweb features ([a-z]+)$/.exec(aliases)?.[1]
  if (collection) {
    feature.push('web')
    const task = collectionTasks.get(name)
    if (task) feature.push(task)
    else if (collection === 'forms') feature.push('form')
    else if (collection === 'checkout') feature.push('commerce')
    else if (collection === 'access' || collection === 'calendar' || collection === 'onboarding' ||
      collection === 'auth' || collection === 'privacy' || collection === 'team' ||
      collection === 'status' || collection === 'media' || collection === 'navigation' ||
      collection === 'products' || collection === 'service' || collection === 'search' ||
      collection === 'data') feature.push(collection)
  }
  if (!collection && (/\bonboarding\b/i.test(aliases) || /^(Product Tour|Feature Discovery|Interactive Walkthrough)$/i.test(name)))
    feature.push('onboarding')
  if (component === 'field' || row.letter === 'J' || /\bform(ulir)?\b/i.test(aliases)) feature.push('form')
  // The bilingual editorial tags also cover older demos without collection aliases.
  if ((letter === 'Q' && !/\b(Security notices|Localization)\b/.test(tags)) || /\btheme\b/i.test(name))
    feature.push('access')
  if (tags.includes('Security notices')) feature.push('auth')
  if (letter === 'M') {
    if (/\b(Sign-in|Verification|Recovery|Sessions|Registration and sign-in)\b/.test(tags)) feature.push('auth')
    if (/\b(Privacy settings|Privacy and control|Permissions|Browser permissions|Data rights|Assistant privacy)\b/.test(tags))
      feature.push('privacy')
    if (/\bErrors and recovery\b/.test(tags)) feature.push('status')
  }
  if (letter === 'R') {
    if (/\b(Cart controls|Cart and checkout|Local payments|Card payments|Billing documents)\b/.test(tags))
      feature.push('commerce')
    if (/\b(Merchandising|Product offers|Catalog and product details|Discovery and purchase decisions)\b/.test(tags))
      feature.push('products')
    if (/\b(Plans and limits|After-sales|After purchase and subscriptions)\b/.test(tags)) feature.push('service')
  }
  if (letter === 'S') {
    if (/\b(Appointments|Advanced calendars)\b/.test(tags)) feature.push('calendar')
    if (/\b(Conversations|Inbox|Message drafting|Team messaging|Online meetings|Shared documents)\b/.test(tags))
      feature.push('team')
  }
  if (letter === 'E' && /\b(Photo editing|Video editing|Live playback|Image adjustments|Photography filters)\b/.test(tags))
    feature.push('media')
  if (letter === 'C' && /\b(Partial Data State|Partial Success|Rate Limit State|Retry Countdown|Sync Indicator|Paused Status|Queued Status)\b/.test(name))
    feature.push('status')
  if (/\b(login|sign[- ]?in|password|passwordless|passkey|authentication|otp|two-factor)\b/i.test(name))
    feature.push('auth')
  if (component === 'search' || /\b(search|find and replace)\b/i.test(name)) feature.push('search')
  if (/\b(calendar|scheduling|time slot|time range|date range|time zone|delivery slot|recurring|store locator|map pin|location|search as map moves|map controls|focus timer)\b/i.test(name))
    feature.push('calendar')
  if (component === 'navigation' || /\b(navigation|breadcrumbs?|pagination|tabs?)\b/i.test(name))
    feature.push('navigation')
  if (/\b(upload|drop ?zone|file picker|image cropper|paste from clipboard)\b/i.test(name)) feature.push('upload')
  if (letter !== 'N' && /\b(notifications?|toast|snackbar|alert|banner)\b/i.test(name)) feature.push('notification')
  if (component === 'dialog' || /\b(dialog|modal|pop-?up|popover)\b/i.test(name)) feature.push('dialog')
  if (topic === 'loading' || component === 'progress') feature.push('loading')
  if (/\b(cart|payment[s]?|billing|invoice|checkout)\b/i.test(name) && row.letter !== 'S')
    feature.push('commerce')
  if (component === 'table' || component === 'chart') feature.push('data')
  if (/\bparallax\b/i.test(name)) animation.push('parallax')
  if (trigger === 'scroll' || topic === 'scroll') animation.push('scroll')
  if (trigger === 'hover') animation.push('hover')
  if (trigger === 'drag') animation.push('drag')
  if (/\bmorph(ing)?\b/i.test(name)) animation.push('morph')
  if (/\btransition[s]?\b/i.test(name)) animation.push('transition')
  if (topic === 'type') animation.push('text')
  if (/\breveal\b/i.test(name)) animation.push('reveal')
  const groups = { feature: [...new Set(feature)], animation }
  cache.set(row, groups)
  return groups
}
