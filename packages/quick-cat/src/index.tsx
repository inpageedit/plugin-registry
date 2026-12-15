import './style.scss'

import type { CustomIPEModal, InPageEdit } from '@inpageedit/core'

import { parseCategories } from './parse.js'
import { DEFAULT_SUMMARY, NAMESPACE, PLUGIN_NAME, createQuickCatContext } from './context.js'
import { createInfoIcon, createTagIcon } from './dom.js'
import { attachDragHandlers } from './drag.js'
import { createRowList } from './rows.js'
import { getDefaultSortHelp } from './defaultSortHelp.js'
import { saveCategories } from './save.js'
import type { CategoryState } from './categoryState.js'
import type { QuickCatContext } from './types.js'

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

function renderDialog(qc: QuickCatContext, m: CustomIPEModal, state: CategoryState): void {
  const { t } = qc
  const root = <div className="ipe-quick-cat" /> as HTMLDivElement

  const rowList = createRowList(qc, m, state)
  attachDragHandlers(state, rowList.list, rowList.render)
  rowList.render()

  const dsLabel = createDefaultSortSection(qc, m, state, rowList.list)
  const options = createOptionsSection(qc, state)

  // Default sort at the top, then the category list, then the action toolbar
  root.append(dsLabel, rowList.list, rowList.toolbar, options)
  m.setContent(root)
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
      // 640px card on desktop, like Quick Move and Quick Redirect; without it the modal
      // falls back to the 'auto' default and stretches to 92vw of the screen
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
