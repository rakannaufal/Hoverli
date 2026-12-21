import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { catalog, requestWindow } from '../src/lib/catalog'
import { routes, type Detail } from '../src/lib/shared'
import config from '../.generated/config.json'
const rows = JSON.parse(readFileSync('.generated/examples.json', 'utf8')) as {
  detail: Detail
  version: string
}[]
for (const lang of ['id', 'en'] as const) {
  const entries = rows.filter((row) => row.detail.locale === lang)
  const categories = config.categories.map((c) => ({
    letter: c.code,
    name: lang === 'id' ? c.name : c.en,
    count: new Set(entries.filter((e) => e.detail.letter === c.code).map((e) => e.detail.pattern)).size,
    url: routes(lang).category(c.code),
  }))
  const get = catalog(lang, { entries, categories })
  const read = (query: string) => get('examples', new URLSearchParams(query))
  describe('public catalog ' + lang, () => {
    it('keeps category totals consistent with the scenario feed after grouping the gallery', () => {
      const response = get('categories', new URLSearchParams()).body
      if (!('items' in response) || !response.items) throw Error('Missing categories')
      for (const item of response.items) {
        if (!('code' in item)) throw Error('Invalid category')
        expect(read('category=' + item.code).body).toMatchObject({ total: item.count })
      }
    })
    it(
      'returns each scenario once, in editorial order, with stable public links',
      { timeout: 30_000 },
      () => {
        const result = Array.from(
          { length: Math.ceil(entries.length / 40) },
          (_, index) => read('limit=40&page=' + (index + 1)).body,
        )
        const listed = result
          .map((response) => {
            if (!('items' in response) || !response.items) throw Error('Missing results')
            return response.items
          })
          .flat()
        expect(listed).toHaveLength(entries.length)
        expect(read('limit=40&page=' + (result.length + 1)).body).toMatchObject({
          items: [],
          total: entries.length,
        })
        for (const [i, { detail: d, version }] of entries.entries()) {
          expect(listed[i]).toMatchObject({
            id: d.id,
            url: routes(lang).detail(d.id),
            engines: d.implementations.map((i) => i.engine),
          })
          const res = get('examples/' + d.id, new URLSearchParams())
          expect(res.status).toBe(200)
          expect(res.body).toMatchObject({
            lang,
            id: d.id,
            name: d.name,
            title: d.title,
            version,
            usage: { where: d.where, caution: d.caution },
            implementations: d.implementations.map((i) => ({
              engine: i.engine,
              revision: i.revision,
              code: routes(lang).detail(d.id, 'code', i.engine),
            })),
          })
        }
      },
    )
    it('intersects filters, returns zero matches and validates query parameters', () => {
      expect(read('engine=gsap&category=A&q=pINned+SeCtion&limit=1').body).toMatchObject({
        items: [{ id: 'a01a' }],
      })
      expect(read('engine=motion&category=A').body).toMatchObject({ items: [], total: 0 })
      expect(
        read('q=' + encodeURIComponent(lang === 'id' ? 'kincir air' : 'water wheel')).body,
      ).toMatchObject({ items: [{ id: 'a01a' }] })
      for (const q of [
        'page=0',
        'page=-1',
        'page=10000',
        'limit=0',
        'limit=41',
        'limit=1.5',
        'limit=01',
        'limit=2&limit=2',
        'engine=toString',
        'engine=x',
        'category=a',
        'q=' + 'x'.repeat(81),
        'q=++',
        'foo=bar',
        'lang=id&lang=en',
      ]) {
        expect(read(q).status, q).toBe(400)
      }
      expect(get('categories', new URLSearchParams('engine=gsap')).status).toBe(400)
      expect(get('examples/a01a', new URLSearchParams('q=x')).status).toBe(400)
      for (const name of [
        '',
        'examples/a90z',
        'examples/A01',
        'examples/a01a/more',
        'profile',
        'billing',
        'boards',
      ])
        expect(get(name, new URLSearchParams()).status).toBe(404)
    })
  })
}
it('bounds public reads by client and resets the counter at the end of the window', () => {
  const check = requestWindow(2)
  expect([
    check('a', 0),
    check('a', 1000),
    check('a', 1100),
    check('b', 2100),
    check('a', 59999),
    check('a', 60000),
  ]).toEqual([0, 0, 59, 0, 1, 0])
})
