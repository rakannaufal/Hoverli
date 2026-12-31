import { loadProjects, projectProfiles } from '../lib/project-data'
import { projectOptions } from '../lib/project-options'
import { node, t } from './dom'
import { button, field, notice } from './staff-ui'

export function projectReview(id: string, engine: string, versions: [string, string]) {
  const section = node('details', '', 'voucher-panel')
  const summary = node('summary', t('Tinjau kecocokan proyek', 'Review project fit'))
  const status = notice('project-review-status')
  section.append(summary, status)
  let ready = false
  section.ontoggle = async () => {
    if (!section.open || ready) return
    ready = true
    status.textContent = t('Memuat…', 'Loading…')
    try {
      await loadProjects()
    } catch {
      status.textContent = t('Buka kembali untuk mencoba lagi.', 'Reopen to retry.')
      ready = false
      return
    }
    if (!section.isConnected) return
    const profile = projectProfiles(id).find((x) => x.engine === engine)
    if (!profile || !versions.every((v) => /^[a-f0-9]{12}$/.test(v))) {
      status.textContent = t('Periksa kedua revisi lebih dahulu.', 'Check both revisions first.')
      return
    }
    const options = projectOptions(t)
    status.textContent =
      (profile.project.length
        ? t('Sudah ditinjau.', 'Reviewed.')
        : t('Belum ditinjau.', 'Awaiting review.')) +
      ' ' +
      t(
        'Coba kedua bahasa dan setiap teknologi. Draf berlaku untuk satu demo. Salin draf sebelum berpindah. Perubahan perlu tinjauan rilis.',
        'Test both languages and each implementation. A draft covers one demo. Copy it before navigating away. Changes require release review.',
      )
    const form = node('div', '', 'column')
    const choices = (key: 'project' | 'style', title: string) => {
      const group = node('fieldset', '', 'group')
      group.append(node('legend', title))
      for (const [value, label] of Object.entries(options[key])) {
        const box = node('input')
        box.type = 'checkbox'
        box.value = value
        box.checked = profile[key].includes(value)
        const item = node('label')
        item.append(box, ' ', label)
        group.append(item)
      }
      form.append(group)
      return () => [...group.querySelectorAll<HTMLInputElement>('input:checked')].map((box) => box.value)
    }
    const projects = choices('project', t('Jenis proyek', 'Project type'))
    const styles = choices('style', t('Gaya jika terlihat', 'Visible styles, if any'))
    const motion = node('select')
    for (const [key, label] of Object.entries(options.intensity)) motion.add(new Option(label, key))
    motion.value = profile.intensity[0] || ''
    const create = button('prepare-tags', t('Siapkan draf label', 'Prepare tag draft'))
    const draft = node('textarea')
    draft.ariaLabel = t('Draf label untuk ditinjau', 'Tag draft for review')
    draft.readOnly = true
    draft.rows = 3
    const update = () => {
      draft.hidden = true
      draft.value = ''
      create.disabled = !projects().length
    }
    form.onchange = update
    create.onclick = () => {
      if (!projects().length) return
      draft.value = JSON.stringify([id, ...versions, projects(), styles(), motion.value])
      draft.hidden = false
      draft.focus()
      draft.select()
    }
    update()
    form.append(
      field('review-intensity', t('Intensitas gerak', 'Motion intensity'), motion),
      create,
      draft,
    )
    section.append(form)
  }
  return section
}
