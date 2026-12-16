import type { CustomIPEModal } from '@inpageedit/core'

import type { CategoryEditorState } from './categoryState.js'
import { getDefaultSortHelp } from './defaultSortHelp.js'
import { createInfoIcon } from './dom.js'
import { attachDragHandlers } from './drag.js'
import { createRowList } from './rows.js'
import type { QuickCatContext } from './types.js'

function createDefaultSortSection(
  qc: QuickCatContext,
  m: CustomIPEModal,
  state: CategoryEditorState,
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

export interface QuickCatPanel {
  root: HTMLDivElement
  dispose: () => void
}

export function createQuickCatPanel(
  qc: QuickCatContext,
  m: CustomIPEModal,
  state: CategoryEditorState
): QuickCatPanel {
  const root = <div className="ipe-quick-cat" /> as HTMLDivElement

  const rowList = createRowList(qc, m, state)
  attachDragHandlers(state, rowList.list, rowList.render)
  rowList.render()

  const dsLabel = createDefaultSortSection(qc, m, state, rowList.list)
  const listBox = (
    <div className="ipe-input-box ipe-quick-cat__list-box">
      <label>{qc.t('tab')}</label>
      {rowList.list}
    </div>
  ) as HTMLDivElement
  root.append(dsLabel, listBox, rowList.toolbar)

  return { root, dispose: rowList.dispose }
}
