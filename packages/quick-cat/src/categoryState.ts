import type { IWikiPage } from '@inpageedit/core'
import { parseCategories, type CategoryRef, type CategoryRow } from './parse.js'
import type { QuickCatContext } from './types.js'

/** The fields shared by the modal and the quick-edit tab. */
export interface CategoryEditorState {
  title: string
  defaultSortKey: string
  content: string
  categories: CategoryRef[]
  originalDefaultSort: string
  defaultSort: string
  selected: Set<CategoryRow>
  _dragIndex: number | null
  rows: CategoryRow[]
}

export interface CategoryState extends CategoryEditorState {
  pageName: string
  page: IWikiPage
  summary: string
  minor: boolean
  reloadAfterSave: boolean
  forceSave: boolean
}

// Pure state mutations; the renderer calls these then refreshes the DOM

export function toggleSelection(state: CategoryEditorState, row: CategoryRow, checked: boolean): void {
  if (checked) state.selected.add(row)
  else state.selected.delete(row)
}

export function selectAll(state: CategoryEditorState, on: boolean): void {
  if (on) state.rows.forEach((r) => state.selected.add(r))
  else state.selected.clear()
}

export function removeRow(state: CategoryEditorState, row: CategoryRow): void {
  state.rows = state.rows.filter((r) => r !== row)
  state.selected.delete(row)
}

export function deleteSelected(state: CategoryEditorState): void {
  if (!state.selected.size) return
  state.rows = state.rows.filter((r) => !state.selected.has(r))
  state.selected.clear()
}

export function startDrag(state: CategoryEditorState, row: CategoryRow): void {
  state._dragIndex = state.rows.indexOf(row)
}

export function endDrag(state: CategoryEditorState): void {
  state._dragIndex = null
}

export function reorderRow(state: CategoryEditorState, toIndex: number): void {
  if (state._dragIndex == null) return
  const from = state._dragIndex
  const [moved] = state.rows.splice(from, 1)
  const target = from < toIndex ? toIndex - 1 : toIndex
  state.rows.splice(target, 0, moved)
  state._dragIndex = null
}

export function createEditorState(
  qc: QuickCatContext,
  title: string,
  content: string,
  defaultSortKey: string
): CategoryEditorState {
  const parsed = parseCategories(content, qc.nsInfo)
  return {
    title,
    defaultSortKey,
    content,
    categories: parsed.categories,
    originalDefaultSort: parsed.defaultSort,
    defaultSort: parsed.defaultSort,
    selected: new Set(),
    _dragIndex: null,
    rows: parsed.categories.map((c) => ({
      _id: c._id,
      name: c.name,
      sortkey: c.sortkey || parsed.defaultSort,
      ns: c.ns || null,
    })),
  }
}
