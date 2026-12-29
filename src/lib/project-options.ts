import type { choose } from './shared'
export function projectOptions(t: ReturnType<typeof choose>) {
  return {
    project: {
      corporate: 'Corporate',
      saas: 'SaaS',
      commerce: 'E-Commerce',
      portfolio: t('Portofolio', 'Portfolio'),
      creative: t('Kreatif', 'Creative'),
    },
    intensity: {
      static: t('Statis', 'Static'),
      subtle: t('Halus', 'Subtle'),
      moderate: t('Sedang', 'Moderate'),
      expressive: t('Ekspresif', 'Expressive'),
    },
    style: {
      minimal: t('Minimalis', 'Minimal'),
      editorial: 'Editorial',
      flat: 'Flat',
      glass: 'Glassmorphism',
      neo: 'Neobrutalism',
      clay: 'Claymorphism',
    },
    weight: { small: '≤ 50 KiB', medium: '> 50 – 150 KiB', large: '> 150 KiB' },
    device: {
      mobile: t('Sentuh', 'Touch'),
      keyboard: t('Keyboard', 'Keyboard'),
      pointer: t('Penunjuk', 'Pointer'),
    },
  }
}
export type ProjectFacet = keyof ReturnType<typeof projectOptions>
