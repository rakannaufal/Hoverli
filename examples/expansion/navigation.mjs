import { flows } from './flows.mjs'
import { editor } from './fields.mjs'
import { pick } from './kit.mjs'
import { navigationMenu } from './navigation-menu.mjs'
import { places } from './places.mjs'
import { navigationOptions } from './navigation-options.mjs'
export function navigation(r) {
  const { g, n, t } = r
  if (g === 9) return flows(r)
  if (g === 3 || g === 4) {
    const query = pick(
      g === 3
        ? 'type:svg|"blue sky"|sky|blue sky|^bl|Blue|blue|cafe|tokyo'
        : 'foto|running|mice|listen|UI|ing|sky|#1957af|15|16:9',
      n,
    )
    const answers =
      g === 3
        ? [
            'Atlas.svg',
            'Blue sky',
            'Sky · 12',
            'Blue in the sky',
            'Blue · Bloom',
            'Blue',
            'Blue · Blue sky',
            'Café',
            '東京',
          ]
        : [
            'photo',
            'run',
            'mouse',
            'silent',
            'User Interface',
            'running',
            'blue',
            '#1957af',
            '00:15',
            '1920 × 1080',
          ]
    const answer = answers[n]
    const test =
      g === 3
        ? [
            '"type:svg"===v',
            '"blue sky"===v.replaceAll(\'"\',"").toLowerCase()',
            '"blue sky".includes(v.toLowerCase())',
            'v.split(" ").every(w=>"blue in the sky".includes(w))',
            'v.startsWith("^")&&"blue".startsWith(v.slice(1))',
            'v==="Blue"',
            '"blue sky".split(" ").includes(v.toLowerCase())',
            '"cafe"===v.normalize("NFD").replace(/[\\u0300-\\u036f]/g,"")',
            '["tokyo","東京"].includes(v)',
          ][n]
        : [
            '["foto","photo"].includes(v)',
            'v.startsWith("run")',
            '["mice","mouse"].includes(v)',
            '[...v].sort().join("")==="eilnst"',
            'v.toUpperCase()==="UI"',
            '"running".endsWith(v)',
            '["sky","sea","blue"].includes(v)',
            'v.toLowerCase()==="#1957af"',
            'Number(v)===15',
            '["16:9","1920"].includes(v)',
          ][n]
    return editor(
      r,
      query,
      `v&&(${test})?${JSON.stringify(answer)}:${JSON.stringify(t('Tidak ada hasil', 'No results'))}`,
      {
        label: t('Cari', 'Search') + ' · ' + query,
        example: pick(
          g === 3
            ? 'type:png|"sky blue"|blue|sky blue|^blo|blue|blu|café|東京'
            : 'photo|runs|mouse|silent|ui|ning|sea|#003366|30|1920',
          n,
        ),
        type: 'search',
        simulation: true,
      },
    )
  }
  if (g === 7) return places(r)
  if (g === 0) return navigationMenu(r)
  return navigationOptions(r)
}
