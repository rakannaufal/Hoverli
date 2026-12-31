// Rebuild the site and worker together when changing the product mode.
// Astro inlines this value for both SSR and browser bundles. Node tools read the same setting.
export const proEnabled =
  typeof __HOVERLI_PRO__ === 'boolean' ? __HOVERLI_PRO__ : process.env.GUIDE_PRO === '1'
