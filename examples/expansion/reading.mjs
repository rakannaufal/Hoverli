import { esc, toggle } from './kit.mjs'

const shared = `
.subject{gap:.8rem}
.reading{min-height:174px;display:grid;align-content:center;gap:.8rem;font-size:clamp(.93rem,4.05vw,1.05rem)}
.reading>*{min-width:0;margin:0}
.reading h2{font-size:1.3em}
.reading b,.reading small,.reading code{color:var(--accent)}
.reading small{font-size:.88rem;font-weight:650}
.reading p{margin-bottom:0}
.reading mark{background:var(--canvas);color:var(--accent);font-weight:700}
.reading aside{border-inline-start:3px solid var(--accent);padding:.42em .68em;background:var(--canvas)}
main:not(.active) .after,.active .before{display:none}
@media(max-height:385px){.subject{gap:.6rem;margin-block:.55rem}.reading{min-height:146px;gap:.52rem;padding:.9rem}}
`

function selection({ n, t }, title) {
  const sentence = t('Cahaya memantul di danau.', 'Light reflects on the lake.')
  const section = t('Di tepian', 'On the shore')
  const head = '<h2>' + title + '</h2>'
  switch (n) {
    case 0:
      return [
        '<p>' +
          t(
            'Dari <mark>tepian</mark>, bukit terlihat biru.',
            'From the <mark>shore</mark>, the hills look blue.',
          ) +
          '</p><aside class="after">' +
          t('<b>Tepian</b> · bagian pinggir danau.', '<b>Shore</b> · the edge of a lake.') +
          '</aside>',
        '',
        t('Arti kata “tepian”', 'Define “shore”'),
        t('Tutup definisi', 'Hide definition'),
      ]
    case 1:
      return [
        '<h2>' + section + '</h2><p id="shore">' + sentence + '</p><code class="after">#shore</code>',
        '.active #shore,#shore:target{background:var(--canvas);border-left:3px solid var(--accent);padding:.6em}.reading code{user-select:all;font-size:1rem;font-weight:600}',
        t('Tampilkan tautan', 'Show paragraph link'),
        t('Sembunyikan', 'Hide link'),
        "const line=document.querySelector('#shore');document.querySelector('code').textContent='#'+line.id",
      ]
    case 2:
      return [
        '<p class="before">' +
          sentence +
          '</p><blockquote class="after">“' +
          sentence +
          '”<cite>Hoverli · ' +
          title +
          '</cite></blockquote>',
        'blockquote{user-select:all;color:var(--accent);font-weight:700;font-size:1.2em}cite{display:block;color:var(--ink);font-size:.78em;font-weight:500;margin-top:.77em}',
        t('Siapkan kutipan', 'Prepare quote'),
        t('Kembali ke teks', 'Back to text'),
        `const selected=window.getSelection()
if(active){
 const range=document.createRange()
 range.selectNodeContents(document.querySelector('blockquote'))
 selected.removeAllRanges()
 selected.addRange(range)
}else selected.removeAllRanges()`,
      ]
    case 3:
      return [
        '<div class="folio"><small>' +
          t('Halaman 12', 'Page 12') +
          '</small><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M5 21V4Q5 2 7 2H17Q19 2 19 4V21L12 16Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg></div>' +
          head +
          '<p class="before">' +
          sentence +
          '</p><p class="after">' +
          t('Ditandai selama demo ini dibuka.', 'Marked until this demo closes.') +
          '</p>',
        '.folio{display:flex;align-items:center;justify-content:space-between}.folio svg{color:var(--accent);fill:none}.active svg{fill:currentColor}',
        t('Tandai halaman', 'Bookmark page'),
        t('Hapus penanda', 'Remove bookmark'),
      ]
    case 4:
      return [
        head +
          '<div class="parallel"><p><b>' +
          t('Indonesia', 'English') +
          '</b>' +
          sentence +
          '</p><p class="after" lang="' +
          t('en', 'id') +
          '"><b>' +
          t('English', 'Indonesia') +
          '</b>' +
          t('Light reflects on the lake.', 'Cahaya memantul di danau.') +
          '</p></div>',
        '.parallel{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:.8rem}.parallel b{display:block;margin-bottom:.25rem}.parallel p+p{border-inline-start:1px solid var(--line);padding-inline-start:.7em}',
        t('Bandingkan bahasa', 'Compare languages'),
        t('Satu bahasa', 'One language'),
      ]
    case 5:
      return [
        '<small><span class="before">Aa · 16 px</span><span class="after">Aa · 22 px</span></small><p>' +
          t(
            'Di tepian danau, bayangan bukit memanjang sebelum senja.',
            'By the lake, the shadows of the hills grow longer before dusk.',
          ) +
          '</p>',
        '.reading p{font-size:16px;line-height:1.4}.active p{font-size:22px}',
        t('Perbesar teks', 'Enlarge text'),
        t('Ukuran semula', 'Original size'),
      ]
    case 6:
      return [
        '<h2>' +
          t('Urutan bab', 'Chapter order') +
          '</h2><ol><li>' +
          t('Danau', 'Lake') +
          '</li><li>' +
          t('Bukit', 'Hills') +
          '</li><li>' +
          t('Tepian', 'Shore') +
          '</li></ol>',
        'ol{padding-inline-start:1.8rem;font-weight:600}li{padding-inline-start:.35em}li::marker{color:var(--accent);font-weight:700}li+li{margin-top:.25em}.moved{color:var(--accent);background:var(--canvas)}',
        t('Naikkan bab terakhir', 'Move last chapter up'),
        t('Urutan semula', 'Restore order'),
        `const list=document.querySelector('ol')
const chapter=list.querySelector('.moved')||list.lastElementChild
if(active)list.insertBefore(chapter,list.children[1])
else list.append(chapter)
chapter.classList.toggle('moved',active)`,
      ]
    case 7:
      return [
        '<small><span class="before">APA</span><span class="after">MLA</span></small><p class="before">Hoverli. (2026). <cite>' +
          title +
          '</cite>.</p><p class="after">Hoverli. <cite>' +
          title +
          '</cite>. 2026.</p>',
        '.reading cite{color:var(--accent)}.reading p{padding-left:1.35rem;text-indent:-1.35rem;max-width:24ch}',
        t('Gunakan MLA', 'Switch to MLA'),
        t('Gunakan APA', 'Switch to APA'),
      ]
    case 8:
      return [
        head +
          '<p>' +
          t('Air danau mulai surut.', 'The water is receding.') +
          '<sup>1</sup></p><aside class="after"><b>1.</b> ' +
          t('Air turun saat kemarau.', 'Water levels fall in the dry season.') +
          '</aside>',
        'sup{font-size:.8em;font-weight:700;color:var(--accent)}aside{font-size:.95em}',
        t('Baca catatan 1', 'Show footnote 1'),
        t('Tutup catatan', 'Hide footnote'),
      ]
  }
}

export function reading(r, caption, title) {
  const [html, css, action, reset, run] = selection(r, title)
  const article =
    '<article class="surface reading" aria-label="' +
    esc(title) +
    '" aria-live="polite">' +
    html +
    '</article>'
  const demo = toggle(r, caption + article, shared + css, action, reset, run)
  if (r.n === 2)
    return {
      ...demo,
      task: r.t(
        'Tekan “Siapkan kutipan”, lalu salin pilihan beserta sumbernya. Tidak ada pesan yang dikirim.',
        'Choose “Prepare quote”, then copy the selection and its attribution. Nothing is sent.',
      ),
    }
  if (r.n === 7)
    return {
      ...demo,
      task: r.t(
        'Bandingkan letak tahun dalam dua contoh kutipan ringkas.',
        'Compare the year placement in these two shortened citation examples.',
      ),
    }
  return demo
}
