import './style.scss'

import type { CustomIPEModal, InPageEdit } from '@inpageedit/core'

import {
  buildWikitext,
  isUnchanged,
  parseCategories,
  stripCategoryPrefix,
  type CategoryRow,
} from './parse.js'
import { NAMESPACE, PLUGIN_NAME, createQuickCatContext } from './context.js'
import { createInfoIcon, createPlusIcon, createTagIcon } from './dom.js'
import { attachAutocomplete } from './autocomplete.js'
import {
  deleteSelected,
  endDrag,
  reorderRow,
  removeRow,
  selectAll,
  startDrag,
  toggleSelection,
  type CategoryState,
} from './categoryState.js'
import type { QuickCatContext } from './types.js'

const DEFAULT_SUMMARY = '[IPE-NEXT] Quick Cat'

/** Built from `ctx.Schema`, the Schemastery IPE ships, so the plugin does not bundle its own */
const createPreferences = (Schema: InPageEdit['Schema']) =>
  Schema.object({
    defaultSummary: Schema.string().default(DEFAULT_SUMMARY),
    defaultMinor: Schema.boolean().default(false),
    outSideClose: Schema.boolean().default(false),
  })

interface QuickCatPrefs {
  defaultSummary: string
  defaultMinor: boolean
  outSideClose: boolean
}

const _defaultSortHelpCache = new Map<string, string>()

// Default-sort help: API (allmessages) first, then mw.msg, then built-in
async function getDefaultSortHelp(qc: QuickCatContext): Promise<string> {
  const { ctx, logger } = qc
  const key = 'visualeditor-dialog-meta-categories-defaultsort-help'
  const { wgContentLanguage, wgUserLanguage } = ctx.currentPage.pageContext
  const lang: string = wgContentLanguage || wgUserLanguage || 'zh'
  if (_defaultSortHelpCache.has(lang)) return _defaultSortHelpCache.get(lang)!

  try {
    const { data } = await ctx.api.get({
      action: 'query',
      meta: 'allmessages',
      ammessages: key,
      amlang: lang,
      amincludelocal: 1,
    })
    const m = (data as any)?.query?.allmessages?.[0]
    // formatversion=2 exposes 'content'; legacy uses '*'
    const text: string | undefined = m && (m['*'] || m.content)
    if (m && !m.missing && text && text !== key) {
      _defaultSortHelpCache.set(lang, text)
      logger.info('default sort help resolved via API (lang=' + lang + ')')
      return text
    }
    logger.warn('default sort help: API returned no message (lang=' + lang + ')')
  } catch (e) {
    logger.warn('getDefaultSortHelp api failed:', e)
  }

  // Last resort before the built-in string; `mw` is not guaranteed to exist
  try {
    if (typeof mw !== 'undefined' && mw.msg) {
      const msg = mw.msg(key)
      // mw.msg returns the key itself when the message is missing
      if (msg && msg !== key && !/^[⧼([<]/.test(msg)) {
        _defaultSortHelpCache.set(lang, msg)
        return msg
      }
    }
  } catch {
    /* ignore */
  }

  _defaultSortHelpCache.set(
    lang,
    'You can override how this page is sorted when displayed within a category by setting a different index to sort with instead. This is often used to make pages about people show by last name, but be named with their first name shown first.'
  )
  logger.warn('default sort help: fell back to built-in English')
  return _defaultSortHelpCache.get(lang)!
}

function createCategoryRow(
  qc: QuickCatContext,
  m: CustomIPEModal,
  state: CategoryState,
  row: CategoryRow,
  refreshList: () => void,
  refreshToolbar: () => void
): HTMLElement {
  const { t } = qc
  const rowEl = <div className="ipe-quick-cat__row" /> as HTMLDivElement

  const check = (
    <input
      className="ipe-quick-cat__check"
      type="checkbox"
      checked={state.selected.has(row)}
    />
  ) as HTMLInputElement
  check.addEventListener('change', () => {
    toggleSelection(state, row, check.checked)
    refreshToolbar()
  })

  const grip = (
    <span className="ipe-quick-cat__grip" title={t('drag')} aria-label={t('drag')}>
      ⠿
    </span>
  ) as HTMLSpanElement
  // Pointer events: HTML5 DnD lacks touch support
  grip.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    e.preventDefault()
    startDrag(state, row)
    grip.setPointerCapture(e.pointerId)
    rowEl.classList.add('is-dragging')
  })

  const nameInput = (
    <input
      className="ipe-quick-cat__name"
      type="text"
      value={row.name}
      placeholder={t('namePh')}
      spellCheck={false}
      autoComplete="off"
    />
  ) as HTMLInputElement
  nameInput.addEventListener('input', () => {
    row.name = nameInput.value.trim()
  })
  const nameSuggest = <div className="ipe-quick-cat__suggest" /> as HTMLDivElement
  attachAutocomplete(qc, m, nameInput, nameSuggest, {
    onPick: (cat) => {
      row.name = cat
      nameInput.value = cat
    },
    // Enter with no suggestions moves to the sort key for fast entry
    onEnter: () => sortInput.focus(),
  })
  const nameWrap = (
    <span className="ipe-quick-cat__namewrap">
      {nameInput}
      {nameSuggest}
    </span>
  ) as HTMLSpanElement

  const sortInput = (
    <input
      className="ipe-quick-cat__sortkey"
      type="text"
      value={row.sortkey}
      placeholder={t('sortKeyPh')}
    />
  ) as HTMLInputElement
  sortInput.addEventListener('input', () => {
    row.sortkey = sortInput.value.trim()
  })

  const removeBtn = (
    <button
      className="ipe-modal-btn ipe-is-small ipe-is-ghost ipe-is-danger ipe-quick-cat__remove"
      type="button"
      title={t('remove')}
      aria-label={t('remove')}
      onClick={() => {
        removeRow(state, row)
        refreshList()
        refreshToolbar()
      }}
    >
      ✕
    </button>
  ) as HTMLButtonElement

  rowEl.append(check, grip, nameWrap, sortInput, removeBtn)
  return rowEl
}

function createToolbar(
  qc: QuickCatContext,
  state: CategoryState,
  list: HTMLDivElement,
  onDelete: () => void,
  onAddRow: () => void
): { toolbar: HTMLElement; refreshToolbar: () => void } {
  const { t } = qc
  const checkAll = (
    <input className="ipe-quick-cat__checkall" type="checkbox" />
  ) as HTMLInputElement
  const countEl = (
    <span className="ipe-quick-cat__selected-count">{t('selectedCount', { count: 0 })}</span>
  ) as HTMLSpanElement
  const addBtn = (
    <button className="ipe-modal-btn ipe-is-small ipe-is-primary ipe-quick-cat__add-row" type="button">
      {createPlusIcon()}
      {t('add')}
    </button>
  ) as HTMLButtonElement
  addBtn.addEventListener('click', onAddRow)
  const deleteBtn = (
    <button
      className="ipe-modal-btn ipe-is-small ipe-is-ghost ipe-is-danger ipe-quick-cat__delete-selected"
      type="button"
      disabled
    >
      {t('deleteSelected')}
    </button>
  ) as HTMLButtonElement

  const refreshToolbar = () => {
    const n = state.rows.length
    const sel = state.selected.size
    checkAll.checked = n > 0 && sel === n
    checkAll.indeterminate = sel > 0 && sel < n
    countEl.textContent = t('selectedCount', { count: sel })
    deleteBtn.disabled = sel === 0
  }

  checkAll.addEventListener('change', () => {
    selectAll(state, checkAll.checked)
    list.querySelectorAll('.ipe-quick-cat__row').forEach((el) => {
      const cb = el.querySelector('.ipe-quick-cat__check') as HTMLInputElement | null
      if (cb) cb.checked = checkAll.checked
    })
    refreshToolbar()
  })
  deleteBtn.addEventListener('click', () => {
    deleteSelected(state)
    onDelete()
    refreshToolbar()
  })

  const toolbar = (
    <div className="ipe-quick-cat__toolbar">
      <label className="ipe-checkbox">
        {checkAll}
        <span>{t('selectAll')}</span>
      </label>
      {countEl}
      {addBtn}
      {deleteBtn}
    </div>
  ) as HTMLElement
  return { toolbar, refreshToolbar }
}

// Drag sort: one line marks the target slot, slid with transform (a row's own
// box-shadow would be clipped by the list's overflow)
function attachDragHandlers(
  state: CategoryState,
  list: HTMLDivElement,
  refreshList: () => void
): void {
  const computeInsertIndex = (clientY: number): number => {
    const rows = [...list.querySelectorAll('.ipe-quick-cat__row')]
    for (let i = 0; i < rows.length; i++) {
      const r = rows[i].getBoundingClientRect()
      if (clientY < r.top + r.height / 2) return i
    }
    return rows.length
  }

  // refreshList empties the list: re-append the line on demand
  let line: HTMLDivElement | null = null
  const getLine = (): HTMLDivElement => {
    if (!line || !line.isConnected) {
      line = <div className="ipe-quick-cat__drop-line" aria-hidden="true" /> as HTMLDivElement
      line.hidden = true
      list.append(line)
    }
    return line
  }
  const hideLine = () => {
    if (line) line.hidden = true
  }
  // Sits in the list's scroll content, so it scrolls with the rows
  const showLineAt = (idx: number) => {
    const rows = [...list.querySelectorAll('.ipe-quick-cat__row')]
    if (!rows.length) return
    const el = getLine()
    const listTop = list.getBoundingClientRect().top - list.scrollTop
    const offsetOf = (row: Element) => row.getBoundingClientRect().top - listTop
    const last = rows[rows.length - 1]
    const y =
      idx < rows.length
        ? offsetOf(rows[idx]) - 4 // centred in the 6px gap above that row
        : offsetOf(last) + last.getBoundingClientRect().height + 2
    if (el.hidden) {
      // Place it first, then fade in: no slide in from the list's top
      el.style.transition = 'none'
      el.style.transform = `translateY(${Math.round(y)}px)`
      el.style.opacity = '0'
      el.hidden = false
      void el.offsetWidth // let the browser see the opacity:0 frame first
      el.style.transition = ''
      el.style.opacity = '1'
    } else {
      el.style.transform = `translateY(${Math.round(y)}px)`
    }
  }

  // Auto-scroll: a rAF loop, so holding still at an edge keeps scrolling
  const EDGE = 32
  const MAX_SPEED = 420 // px per second at the very edge
  let pointerY = 0
  let rafId = 0
  let lastTime = 0
  let carry = 0 // sub-pixel remainder, kept across frames
  const scrollStep = (now: number) => {
    rafId = 0
    if (state._dragIndex == null) return
    const dt = lastTime ? Math.min(now - lastTime, 64) : 16
    lastTime = now
    const rect = list.getBoundingClientRect()
    let speed = 0
    if (pointerY < rect.top + EDGE) {
      speed = -((rect.top + EDGE - pointerY) / EDGE) * MAX_SPEED
    } else if (pointerY > rect.bottom - EDGE) {
      speed = ((pointerY - (rect.bottom - EDGE)) / EDGE) * MAX_SPEED
    }
    if (!speed) return
    const before = list.scrollTop
    carry += (speed * dt) / 1000
    const step = Math.trunc(carry)
    if (step) carry -= step
    list.scrollTop = before + step
    // Nothing moved: already at that end
    if (step && list.scrollTop === before) return
    // The rows moved under the pointer: keep the line on its slot
    showLineAt(computeInsertIndex(pointerY))
    rafId = requestAnimationFrame(scrollStep)
  }
  const startScroll = () => {
    if (!rafId) {
      lastTime = 0
      rafId = requestAnimationFrame(scrollStep)
    }
  }
  const stopScroll = () => {
    if (rafId) cancelAnimationFrame(rafId)
    rafId = 0
    carry = 0
  }

  // A new press starts a new drag: drop any line left over from the last one
  list.addEventListener('pointerdown', (e) => {
    stopScroll()
    hideLine()
    pointerY = e.clientY
  })
  list.addEventListener('pointermove', (e) => {
    if (state._dragIndex == null) return
    e.preventDefault()
    pointerY = e.clientY
    if (!list.querySelector('.ipe-quick-cat__row')) return
    showLineAt(computeInsertIndex(pointerY))
    startScroll()
  })
  list.addEventListener('pointerup', (e) => {
    if (state._dragIndex == null) return
    stopScroll()
    reorderRow(state, computeInsertIndex(e.clientY))
    hideLine()
    refreshList()
  })
  list.addEventListener('pointercancel', () => {
    stopScroll()
    endDrag(state)
    hideLine()
    list.querySelectorAll('.ipe-quick-cat__row').forEach((el) => el.classList.remove('is-dragging'))
  })
}

function createDefaultSortSection(
  qc: QuickCatContext,
  m: CustomIPEModal,
  state: CategoryState,
  list: HTMLDivElement
): HTMLDivElement {
  const { t } = qc
  const dsInput = (
    <input
      id="ipe-quick-cat__ds-input"
      className="ipe-quick-cat__ds-input"
      type="text"
      value={state.defaultSort}
      placeholder={state.defaultSortKey || ''}
    />
  ) as HTMLInputElement
  dsInput.addEventListener('input', () => {
    const oldDs = state.defaultSort
    const newDs = dsInput.value.trim()
    state.defaultSort = newDs
    // Rows inheriting the old default sort follow the new one (VE behavior);
    // clearing the default sort also clears those inherited sort keys
    if (oldDs && oldDs.toLowerCase() !== newDs.toLowerCase()) {
      const sameKey = (k: string) => !!k && k.toLowerCase() === oldDs.toLowerCase()
      state.rows.forEach((row) => {
        if (sameKey(row.sortkey)) row.sortkey = newDs
      })
      list.querySelectorAll('.ipe-quick-cat__row').forEach((rowEl, idx) => {
        const row = state.rows[idx]
        if (row) {
          const sortInput = rowEl.querySelector('.ipe-quick-cat__sortkey') as HTMLInputElement | null
          if (sortInput) sortInput.value = row.sortkey
        }
      })
    }
  })
  const infoBtn = (
    <button
      className="ipe-modal-btn ipe-is-small ipe-is-text ipe-quick-cat__ds-info"
      type="button"
      aria-label={t('defaultSort')}
      onClick={() => {
        getDefaultSortHelp(qc).then((content) => {
          if (m.isDestroyed) return
          qc.ctx.modal.notify('info', {
            title: t('defaultSort'),
            content,
            closeAfter: 8000,
          })
        })
      }}
    >
      {createInfoIcon()}
    </button>
  ) as HTMLButtonElement
  return (
    <div className="ipe-input-box ipe-quick-cat__ds">
      <label htmlFor="ipe-quick-cat__ds-input">{t('defaultSort')}</label>
      <div className="ipe-quick-cat__ds-row">
        {dsInput}
        {infoBtn}
      </div>
    </div>
  ) as HTMLDivElement
}

function createOptionsSection(qc: QuickCatContext, state: CategoryState): HTMLElement {
  const { t } = qc
  const summaryInput = (
    <input
      id="ipe-quick-cat__summary"
      className="ipe-quick-cat__summary-input"
      type="text"
      value={state.summary || ''}
    />
  ) as HTMLInputElement
  summaryInput.addEventListener('input', () => {
    state.summary = summaryInput.value.trim()
  })
  const minorCheck = (
    <input type="checkbox" checked={state.minor} />
  ) as HTMLInputElement
  minorCheck.addEventListener('change', () => {
    state.minor = minorCheck.checked
  })
  const reloadCheck = (
    <input type="checkbox" checked={state.reloadAfterSave} />
  ) as HTMLInputElement
  reloadCheck.addEventListener('change', () => {
    state.reloadAfterSave = reloadCheck.checked
  })
  return (
    <div className="ipe-quick-cat__options">
      <div className="ipe-input-box ipe-quick-cat__summary-wrap">
        <label htmlFor="ipe-quick-cat__summary">{t('summaryLabel')}</label>
        {summaryInput}
      </div>
      <div className="ipe-quick-cat__options-row">
        <label className="ipe-checkbox">
          {minorCheck}
          <span>{t('minorEdit')}</span>
        </label>
        <label className="ipe-checkbox">
          {reloadCheck}
          <span>{t('reloadAfterSave')}</span>
        </label>
      </div>
    </div>
  ) as HTMLElement
}

function notifyConflictError(qc: QuickCatContext, err: unknown): void {
  const { ctx, t } = qc
  const msg = String((err as Error)?.message || err)
  ctx.modal.notify('warning', {
    title: t('submissionError'),
    content: (
      <div>
        <p>
          <strong>{msg}</strong>
        </p>
        <p>{t('retry')}</p>
      </div>
    ),
    closeAfter: 15000,
  })
}

function renderDialog(qc: QuickCatContext, m: CustomIPEModal, state: CategoryState): void {
  const { t } = qc
  const root = <div className="ipe-quick-cat" /> as HTMLDivElement
  const list = <div className="ipe-quick-cat__list" /> as HTMLDivElement

  let refreshList: () => void = () => {}
  const addRow = () => {
    state.rows.push({ name: '', sortkey: state.defaultSort, ns: null })
    refreshList()
    // Focus the new row's name input so the user can type right away
    const rows = list.querySelectorAll('.ipe-quick-cat__row')
    const nameInput = rows[rows.length - 1]?.querySelector('.ipe-quick-cat__name') as HTMLInputElement | null
    nameInput?.focus()
  }
  const { toolbar, refreshToolbar } = createToolbar(qc, state, list, () => refreshList(), addRow)
  refreshList = () => {
    list.textContent = ''
    if (state.rows.length === 0) {
      list.append(<div className="ipe-quick-cat__empty">{t('noCategories')}</div>)
    } else {
      for (const row of state.rows) {
        list.append(createCategoryRow(qc, m, state, row, refreshList, refreshToolbar))
      }
    }
    refreshToolbar()
  }
  attachDragHandlers(state, list, refreshList)
  refreshList()

  const dsLabel = createDefaultSortSection(qc, m, state, list)
  const options = createOptionsSection(qc, state)

  // Default sort at the top, then the category list, then the action toolbar
  root.append(dsLabel, list, toolbar, options)
  m.setContent(root)
}

async function saveCategories(
  qc: QuickCatContext,
  m: CustomIPEModal,
  state: CategoryState | null
): Promise<void> {
  if (!state) return
  const { modal } = qc.ctx
  const { t, logger, nsInfo } = qc

  // Existing rows must keep a name; blank new rows are skipped on save
  const bad = state.rows.find(
    (r) => (r._id != null && !r.name) || (r.name && /[\[\]|#<>{}]/.test(r.name))
  )
  if (bad) {
    modal.notify('error', { title: t('invalidTitle'), content: t('invalidTitleDesc') })
    return
  }
  // Reject duplicate non-empty names (case-insensitive, prefix-stripped)
  const seenNames = new Set<string>()
  for (const r of state.rows) {
    if (!r.name) continue
    const key = stripCategoryPrefix(r.name, nsInfo).toLowerCase()
    if (seenNames.has(key)) {
      modal.notify('error', { title: t('duplicate'), content: stripCategoryPrefix(r.name, nsInfo) })
      return
    }
    seenNames.add(key)
  }

  if (isUnchanged(state, nsInfo)) {
    modal.notify('info', { title: t('noChange') })
    return
  }

  const newText = buildWikitext(state.content, state.rows, state.defaultSort, state.categories, nsInfo)
  m.setLoadingState(true)
  try {
    await state.page.edit({
      text: newText,
      summary: state.summary || DEFAULT_SUMMARY,
      minor: state.minor,
      // Detect conflicts; after a warning (forceSave) next submit overwrites
      ...(state.forceSave || state.page.lastrevid <= 0 ? {} : { baserevid: state.page.lastrevid }),
    })
    qc.ctx.emit('analytics/event', { feature: 'quick-cat', subtype: 'save', page: state.title })
    // A loading modal refuses to close, so it is only destroyed here when the plugin was
    // disposed mid-save; an inactive ctx would throw on the effect below
    if (m.isDestroyed) return
    m.setLoadingState(false).close()
    if (state.reloadAfterSave) {
      modal.notify('success', {
        title: t('saved'),
        content: t('savedDesc'),
        closeAfter: 900,
      })
      // Owned by the plugin ctx so unloading it mid-wait cancels the reload
      qc.ctx.effect(() => {
        const timer = setTimeout(() => window.location.reload(), 1000)
        return () => clearTimeout(timer)
      })
    } else {
      modal.notify('success', {
        title: t('saved'),
        content: t('savedDesc'),
        closeAfter: 3000,
      })
    }
  } catch (err) {
    logger.error('save failed:', err)
    const code = (err as any)?.code || (err as any)?.data?.error?.code
    if (code === 'pagedeleted' || code === 'editconflict') {
      // Keep edits; resubmit (forceSave) overwrites the concurrent change
      state.forceSave = true
      notifyConflictError(qc, err)
      return
    }
    modal.notify('error', { title: t('submissionError'), content: String((err as Error)?.message || err) })
  } finally {
    if (!m.isDestroyed) m.setLoadingState(false)
  }
}

async function openDialog(
  qc: QuickCatContext,
  prefs: QuickCatPrefs
): Promise<CustomIPEModal | undefined> {
  const { ctx, logger, t, nsInfo } = qc
  const modal = ctx.modal
  const title = ctx.currentPage.wikiTitle?.getPrefixedText() || ''
  if (!title) {
    modal.notify('warning', { title: t('modalTitle'), content: t('notEditable') })
    return
  }

  const { defaultSummary, defaultMinor, outSideClose } = prefs

  const m = modal
    .createObject({
      title: `${t('modalTitle')}: ${title}`,
      content: (
        <div className="ipe-quick-cat ipe-quick-cat--loading" />
      ),
      // className lands on the modal window: compact footer buttons plus a hook
      // for the plugin's own flex layout; plugin styles live on the content root
      className: 'ipe-modal-compact-buttons ipe-quick-cat-modal',
      sizeClass: 'smallToMedium',
      center: true,
      // Fill the screen on phones, like IPE's own quick edit and preferences
      narrowFullscreen: true,
      outSideClose,
    })
    .init()

  {
    const titleFrag = document.createDocumentFragment()
    titleFrag.append(document.createTextNode(`${t('modalTitle')}: `))
    titleFrag.append(<u>{title}</u>)
    m.setTitle(titleFrag)
  }

  let state: CategoryState | null = null

  m.addButton({
    side: 'right',
    type: 'button',
    className: 'ipe-is-danger ipe-is-ghost',
    label: t('cancel'),
    method: () => m.close(),
  })
  m.addButton({
    side: 'right',
    type: 'button',
    className: 'ipe-is-primary ipe-is-ghost',
    label: t('save'),
    method: () => saveCategories(qc, m, state),
  })

  m.show()
  m.setLoadingState(true)

  try {
    const page = await ctx.wikiPage.newFromTitle(title)
    const content = page.revisions?.[0]?.content ?? ''
    const parsed = parseCategories(content, nsInfo)
    state = {
      title,
      defaultSortKey: ctx.currentPage.wikiTitle?.getMainText() || '',
      pageName: title,
      page,
      content,
      categories: parsed.categories,
      originalDefaultSort: parsed.defaultSort,
      defaultSort: parsed.defaultSort,
      summary: defaultSummary,
      minor: defaultMinor,
      reloadAfterSave: true,
      forceSave: false,
      selected: new Set(),
      _dragIndex: null,
      rows: parsed.categories.map((c) => ({
        _id: c._id,
        name: c.name,
        sortkey: c.sortkey || parsed.defaultSort,
        ns: c.ns || null,
      })),
    }
    renderDialog(qc, m, state)
    qc.ctx.emit('analytics/event', { feature: 'quick-cat', subtype: undefined, page: state.title })
  } catch (err) {
    logger.error('load failed:', err)
    m.setContent(
      <div className="ipe-quick-cat ipe-quick-cat--error">
        <p>{t('loadFailed')}</p>
        <p className="ipe-quick-cat__errmsg">{String((err as Error)?.message || err)}</p>
      </div>
    )
    modal.notify('error', { title: t('loadFailed'), content: String((err as Error)?.message || err) })
  } finally {
    if (!m.isDestroyed) m.setLoadingState(false)
  }

  return m
}

export default {
  name: PLUGIN_NAME,
  inject: ['toolbox', 'modal', 'wikiPage', 'api', 'i18n', 'wiki', 'currentPage', 'preferences'],
  apply(ctx: InPageEdit): void {
    const qc = createQuickCatContext(ctx)

    const prefs = ctx.preferences.define(NAMESPACE, {
      schema: createPreferences(ctx.Schema),
      form: {
        category: 'editor',
        title: '.prefs.title',
        fields: [
          { key: 'defaultSummary', type: 'text', label: '.prefs.defaultSummary' },
          { key: 'defaultMinor', type: 'boolean', label: '.prefs.defaultMinor' },
          { key: 'outSideClose', type: 'boolean', label: '.prefs.outSideClose' },
        ],
      },
    })

    const canEdit = () =>
      ctx.currentPage.isEditable &&
      ctx.currentPage.action === 'view'

    // Re-register on navigation: the toolbox only re-renders on i18n changes
    let removeButton: (() => void) | null = null
    const registerButton = () => {
      removeButton?.()
      removeButton = ctx.toolbox.addButton({
        id: PLUGIN_NAME,
        group: 'group2',
        index: 0,
        icon: createTagIcon(),
        tooltip: () => (canEdit() ? qc.t('tooltip') : qc.t('notEditable')),
        // Disabled: greyed out by the toolbox instead of hidden
        disabled: () => !canEdit(),
        onClick: (e: MouseEvent) => {
          e.preventDefault()
          if (!canEdit()) return
          void openDialog(qc, {
            defaultSummary: prefs.get('defaultSummary'),
            defaultMinor: prefs.get('defaultMinor'),
            outSideClose: prefs.get('outSideClose'),
          })
        },
      })
    }
    registerButton()
    ctx.on('current-page/changed', registerButton)
  },
}
