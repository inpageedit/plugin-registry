import type { QuickEditView } from '@inpageedit/core'

import { createEditorState, type CategoryEditorState } from './categoryState.js'
import { buildWikitext, isUnchanged } from './parse.js'
import { createQuickCatPanel } from './panel.js'
import { validateCategoryState } from './save.js'
import type { QuickCatContext } from './types.js'

function writeEditorText(view: QuickEditView, text: string): void {
  // CodeMirror syncs through jQuery's textarea value hook; view.setText then
  // updates the textarea and notifies the other editors with an input event.
  const jq = (window as unknown as {
    jQuery?: (element: HTMLTextAreaElement) => { val(value: string): unknown }
  }).jQuery
  jq?.(view.textarea).val(text)
  view.setText(text)
}

export function addQuickCatTab(qc: QuickCatContext, view: QuickEditView): () => void {
  const { ctx, t, nsInfo } = qc
  let state: CategoryEditorState | null = null
  let panel: ReturnType<typeof createQuickCatPanel> | null = null
  let container: HTMLElement | null = null

  const disposePanel = () => {
    panel?.dispose()
    panel = null
    state = null
  }

  const defaultSortKey = () => {
    try {
      return ctx.wikiTitle.newTitle(view.session.page.title).getMainText()
    } catch {
      return ''
    }
  }

  const mountPanel = () => {
    if (!container) return
    disposePanel()
    state = createEditorState(qc, view.session.page.title, view.getText(), defaultSortKey())
    panel = createQuickCatPanel(qc, view.modal, state)
    panel.root.classList.add('ipe-quick-cat--tab')
    panel.root.append(createActions(state))
    container.replaceChildren(panel.root)
  }

  const createActions = (current: CategoryEditorState): HTMLElement => {
    const write = () => {
      if (view.getText() !== current.content) {
        // The source changed since this tab read it: show the new categories
        // instead of writing edits made against an outdated copy.
        mountPanel()
        return
      }
      const invalid = validateCategoryState(qc, current)
      if (invalid) {
        ctx.modal.notify('error', invalid)
        return
      }
      if (isUnchanged(current, nsInfo)) {
        ctx.modal.notify('info', { title: t('noChange') })
        return
      }
      const text = buildWikitext(
        current.content,
        current.rows,
        current.defaultSort,
        current.categories,
        nsInfo
      )
      writeEditorText(view, text)
      ctx.modal.notify('success', {
        title: t('writtenToEditor'),
        content: t('writtenToEditorDesc'),
        closeAfter: 3000,
      })
      mountPanel()
    }

    const cancel = () => {
      disposePanel()
      container?.replaceChildren()
      view.activateTab('edit')
    }

    const writeBtn = (
      <button className="ipe-modal-btn ipe-is-primary" type="button" onClick={write}>
        {t('writeToEditor')}
      </button>
    ) as HTMLButtonElement
    const refreshBtn = (
      <button className="ipe-modal-btn" type="button" onClick={mountPanel}>
        {t('refresh')}
      </button>
    ) as HTMLButtonElement
    const cancelBtn = (
      <button
        className="ipe-modal-btn ipe-is-danger ipe-is-ghost"
        type="button"
        onClick={cancel}
      >
        {t('cancel')}
      </button>
    ) as HTMLButtonElement
    return (
      <div className="ipe-quick-cat__actions">
        {writeBtn}
        {refreshBtn}
        {cancelBtn}
      </div>
    ) as HTMLDivElement
  }

  return view.addTab({
    name: 'quick-cat',
    label: () => t('tab'),
    index: 60,
    render(el) {
      container = el
      mountPanel()
      return () => {
        disposePanel()
        if (container === el) container = null
      }
    },
    onActivate() {
      if (!container) return
      if (!state || view.getText() !== state.content) mountPanel()
    },
  })
}
