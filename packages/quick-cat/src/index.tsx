import './style.scss'

import type { CustomIPEModal, InPageEdit, QuickEditView } from '@inpageedit/core'

import { DEFAULT_SUMMARY, NAMESPACE, PLUGIN_NAME, createQuickCatContext } from './context.js'
import { createTagIcon } from './dom.js'
import { createQuickCatPanel } from './panel.js'
import { addQuickCatTab } from './quickEditTab.js'
import { saveCategories } from './save.js'
import { createEditorState, type CategoryState } from './categoryState.js'
import type { QuickCatContext } from './types.js'

/** Built from `ctx.Schema`, the Schemastery IPE ships, so the plugin does not bundle its own */
const createPreferences = (Schema: InPageEdit['Schema']) =>
  Schema.object({
    defaultSummary: Schema.string().default(DEFAULT_SUMMARY),
    defaultMinor: Schema.boolean().default(false),
    outSideClose: Schema.boolean().default(false),
    quickEditTab: Schema.boolean().default(true),
  })

interface QuickCatPrefs {
  defaultSummary: string
  defaultMinor: boolean
  outSideClose: boolean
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
  const panel = createQuickCatPanel(qc, m, state)
  const options = createOptionsSection(qc, state)

  panel.root.append(options)
  m.setContent(panel.root)
  m.on(m.Event.Destroy, () => panel.dispose())
}

async function openDialog(
  qc: QuickCatContext,
  prefs: QuickCatPrefs
): Promise<CustomIPEModal | undefined> {
  const { ctx, logger, t } = qc
  const modal = ctx.modal
  const title = ctx.currentPage.wikiTitle?.getPrefixedText() || ''
  if (!title) {
    modal.notify('warning', { title: t('modalTitle'), content: t('notEditable') })
    return
  }

  const { defaultSummary, defaultMinor, outSideClose } = prefs

  const m = modal
    .createObject({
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
    const titleNode = (
      <div style="display: contents;">
        {`${t('modalTitle')}: `}
        <span class="ipe-title-page">{title}</span>
      </div>
    ) as HTMLDivElement
    m.setTitle(titleNode)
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
    state = {
      ...createEditorState(
        qc,
        title,
        content,
        ctx.currentPage.wikiTitle?.getMainText() || ''
      ),
      pageName: title,
      page,
      summary: defaultSummary,
      minor: defaultMinor,
      reloadAfterSave: true,
      forceSave: false,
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
          { key: 'quickEditTab', type: 'boolean', label: '.prefs.quickEditTab' },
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

    ctx.inject(['quickEditUI'], (innerCtx) => {
      const views = new Set<QuickEditView>()
      const tabs = new Map<QuickEditView, () => void>()

      const syncTab = (view: QuickEditView) => {
        const remove = tabs.get(view)
        if (prefs.get('quickEditTab')) {
          if (!remove) tabs.set(view, addQuickCatTab(qc, view))
        } else if (remove) {
          remove()
          tabs.delete(view)
        }
      }

      innerCtx.on('quick-edit-ui/opened', (view) => {
        views.add(view)
        syncTab(view)
      })
      innerCtx.on('quick-edit-ui/closed', (view) => {
        views.delete(view)
        tabs.delete(view)
      })
      prefs.watch('quickEditTab', () => {
        for (const view of views) syncTab(view)
      })
      innerCtx.effect(() => () => {
        for (const remove of tabs.values()) remove()
        tabs.clear()
        views.clear()
      })
    })
  },
}
