import type { InPageEdit } from '@inpageedit/core'
import {
  appendCategories,
  canAddCategories,
  categoryKey,
  categoryName,
  categorySearch,
} from './categories.js'
import en from './locales/en.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'
import './style.css'

const name = 'quick-upload-categories'
let nextInputId = 0

export default {
  name,
  inject: ['quickUploadUI'],
  apply(ctx: InPageEdit) {
    const ready = ctx.i18n.define(name, { en, 'zh-hans': zhHans, 'zh-hant': zhHant })
    ctx.on('quick-upload-ui/opened', (view) => {
      // Both local and URL queue entries expose these methods. The registry builds against older types.
      const selection = (
        view as typeof view & {
          editableSelection?: () => readonly Pick<
            ReturnType<typeof view.items>[number],
            'state' | 'update'
          >[]
        }
      ).editableSelection
      if (!selection) return

      const doc = view.slots.fileFields.ownerDocument
      const form = doc.createElement('form')
      form.className = 'ipe-upload-categories'
      const lifecycle = new AbortController()
      const { signal } = lifecycle
      let timer: ReturnType<typeof setTimeout> | undefined
      let unmount: (() => void) | undefined
      const stop = ctx.effect(() => () => {
        lifecycle.abort()
        clearTimeout(timer)
        unmount?.()
      })
      view.modal.on(view.modal.Event.Destroy, () => stop())

      void Promise.resolve(ready).then(() => {
        if (signal.aborted) return
        const t = (key: keyof typeof en, count?: number) => ctx.$(`${name}.${key}`, { count })
        const label = doc.createElement('label')
        const input = doc.createElement('input')
        const suggestions = doc.createElement('datalist')
        suggestions.id = `ipe-upload-cats-${++nextInputId}`
        input.type = 'text'
        input.autocomplete = 'off'
        input.setAttribute('list', suggestions.id)
        input.placeholder = t('placeholder')
        label.append(t('label'), input)
        const choose = doc.createElement('button')
        choose.type = 'submit'
        choose.className = 'ipe-modal-btn'
        choose.textContent = t('choose')
        const apply = doc.createElement('button')
        apply.type = 'button'
        apply.className = 'ipe-modal-btn ipe-is-primary'
        apply.textContent = t('apply')
        const picked = doc.createElement('div')
        picked.className = 'ipe-upload-categories__picked'
        const status = doc.createElement('div')
        status.setAttribute('role', 'status')
        const controls = doc.createElement('div')
        controls.className = 'ipe-upload-categories__controls'
        controls.append(label, suggestions, choose, apply)
        form.append(controls, picked, status)

        let names: string[] = []
        let sequence = 0
        let siteInfo: Promise<{ aliases: string[]; firstLetter: boolean }> | undefined
        const loadSiteInfo = () =>
          (siteInfo ??= view.target.client
            .get({ action: 'query', meta: 'siteinfo', siprop: 'namespaces|namespacealiases' })
            .then(({ data }) => {
              const namespace = data?.query?.namespaces?.[14]
              const names = [namespace?.name, namespace?.['*'], namespace?.canonical]
              for (const alias of data?.query?.namespacealiases ?? []) {
                if (alias.id === 14) names.push(alias.alias ?? alias['*'])
              }
              return {
                aliases: [
                  'category',
                  ...names
                    .filter((s): s is string => typeof s === 'string')
                    .map((s) => s.replace(/[ _]+/g, ' ').trim().toLowerCase()),
                ],
                firstLetter: namespace?.case !== 'case-sensitive',
              }
            })
            .catch((error: unknown) => {
              siteInfo = undefined
              throw error
            }))
        const refresh = () => {
          apply.disabled = !names.length
          picked.replaceChildren(
            ...names.map((category) => {
              const button = doc.createElement('button')
              button.type = 'button'
              button.className = 'ipe-modal-btn ipe-is-text'
              button.textContent = `${category} ×`
              button.setAttribute('aria-label', `${t('remove')}: ${category}`)
              button.addEventListener('click', () => {
                names = names.filter((x) => x !== category)
                refresh()
                input.focus()
              })
              return button
            })
          )
        }

        input.addEventListener(
          'input',
          () => {
            clearTimeout(timer)
            const version = ++sequence
            suggestions.replaceChildren()
            const value = input.value
            if (!value.trim() || signal.aborted) return
            timer = setTimeout(() => {
              const search = async () => {
                const aliases = value.includes(':') ? (await loadSiteInfo()).aliases : []
                const { term, prefix } = categorySearch(value, aliases)
                if (!term || signal.aborted || sequence !== version) return
                const { data } = await view.target.client.get({
                  action: 'query',
                  list: 'allcategories',
                  acprefix: term,
                  aclimit: 10,
                })
                if (signal.aborted || sequence !== version) return
                suggestions.replaceChildren(
                  ...(data?.query?.allcategories ?? []).flatMap(
                    (row: { category?: string; '*'?: string }) => {
                      const name = row.category ?? row['*']
                      if (!name) return []
                      const option = doc.createElement('option')
                      option.value = prefix + name
                      return [option]
                    }
                  )
                )
              }
              void search().catch(() => {
                if (!signal.aborted && sequence === version) status.textContent = t('searchFailed')
              })
            }, 250)
          },
          { signal }
        )

        form.addEventListener(
          'submit',
          (event) => {
            event.preventDefault()
            const value = input.value
            if (!value.trim()) return
            choose.disabled = true
            void loadSiteInfo()
              .then(({ aliases, firstLetter }) => {
                if (signal.aborted) return
                const category = categoryName(value, aliases)
                if (!category) {
                  status.textContent = t('invalid')
                  return
                }
                const key = categoryKey(category, firstLetter)
                if (!names.some((n) => categoryKey(n, firstLetter) === key)) names.push(category)
                if (input.value === value) input.value = ''
                status.textContent = ''
                suggestions.replaceChildren()
                ++sequence
                refresh()
                input.focus()
              })
              .catch(() => {
                if (!signal.aborted) status.textContent = t('lookupFailed')
              })
              .finally(() => {
                choose.disabled = false
              })
          },
          { signal }
        )

        apply.addEventListener(
          'click',
          () => {
            let count = 0
            const chosen = [...names]
            const files = selection().filter((item) => canAddCategories(item.state()))
            if (!files.length) {
              status.textContent = t('noFiles')
              return
            }
            // Every chosen category has already loaded namespace info.
            void loadSiteInfo()
              .then(({ aliases, firstLetter }) => {
                if (signal.aborted) return
                // The selection and item status may have changed since the click.
                const editable = new Set(selection())
                for (const item of files) {
                  if (!editable.has(item)) continue
                  const state = item.state()
                  if (!canAddCategories(state)) continue
                  const { description } = state
                  const next = appendCategories(description, chosen, aliases, firstLetter)
                  if (next === description) continue
                  item.update({ description: next })
                  count++
                }
                status.textContent = count ? t('applied', count) : t('unchanged')
              })
              .catch(() => {
                if (!signal.aborted) status.textContent = t('lookupFailed')
              })
          },
          { signal }
        )

        refresh()
        unmount = ctx.mount(view.slots.fileFields, form)
      })
    })
  },
}
