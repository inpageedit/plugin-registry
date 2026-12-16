import type { CustomIPEModal } from '@inpageedit/core'

import { attachAutocomplete } from './autocomplete.js'
import { createPlusIcon } from './dom.js'
import {
  deleteSelected,
  removeRow,
  selectAll,
  startDrag,
  toggleSelection,
  type CategoryEditorState,
} from './categoryState.js'
import type { CategoryRow } from './parse.js'
import type { QuickCatContext } from './types.js'

export interface RowList {
  list: HTMLDivElement
  toolbar: HTMLElement
  render: () => void
  refreshToolbar: () => void
  addRow: () => void
  dispose: () => void
}

// The list, its rows and the toolbar above them. Rows are re-rendered as a
// whole, so the render/toolbar callbacks live here instead of being passed
// through every row factory
export function createRowList(
  qc: QuickCatContext,
  m: CustomIPEModal,
  state: CategoryEditorState
): RowList {
  const { t } = qc
  const list = <div className="ipe-quick-cat__list" /> as HTMLDivElement
  const cleanups = new Set<() => void>()
  const cleanupAutocompletes = () => {
    for (const cleanup of cleanups) cleanup()
    cleanups.clear()
  }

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

  const createRow = (row: CategoryRow): HTMLElement => {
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
    const cleanupAutocomplete = attachAutocomplete(qc, m, nameInput, nameSuggest, {
      onPick: (cat) => {
        row.name = cat
        nameInput.value = cat
      },
      // Enter with no suggestions moves to the sort key for fast entry
      onEnter: () => sortInput.focus(),
    })
    cleanups.add(cleanupAutocomplete)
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
          render()
        }}
      >
        ✕
      </button>
    ) as HTMLButtonElement

    rowEl.append(check, grip, nameWrap, sortInput, removeBtn)
    return rowEl
  }

  const render = () => {
    cleanupAutocompletes()
    list.textContent = ''
    if (state.rows.length === 0) {
      list.append(<div className="ipe-quick-cat__empty">{t('noCategories')}</div>)
    } else {
      for (const row of state.rows) list.append(createRow(row))
    }
    refreshToolbar()
  }

  const addRow = () => {
    state.rows.push({ name: '', sortkey: state.defaultSort, ns: null })
    render()
    // Focus the new row's name input so the user can type right away
    const rows = list.querySelectorAll('.ipe-quick-cat__row')
    const nameInput = rows[rows.length - 1]?.querySelector('.ipe-quick-cat__name') as HTMLInputElement | null
    nameInput?.focus()
  }

  addBtn.addEventListener('click', addRow)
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
    render()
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

  const dispose = () => cleanupAutocompletes()

  return { list, toolbar, render, refreshToolbar, addRow, dispose }
}
