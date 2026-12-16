import type { CustomIPEModal } from '@inpageedit/core'

import { DEFAULT_SUMMARY } from './context.js'
import { buildWikitext, isUnchanged, stripCategoryPrefix } from './parse.js'
import type { CategoryEditorState, CategoryState } from './categoryState.js'
import type { QuickCatContext } from './types.js'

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

export interface CategoryValidationError {
  title: string
  content: string
}

export function validateCategoryState(
  qc: QuickCatContext,
  state: CategoryEditorState
): CategoryValidationError | null {
  const { t, nsInfo } = qc
  // Existing rows must keep a name; blank new rows are skipped on save
  const bad = state.rows.find(
    (r) => (r._id != null && !r.name) || (r.name && /[\[\]|#<>{}]/.test(r.name))
  )
  if (bad) return { title: t('invalidTitle'), content: t('invalidTitleDesc') }
  // Reject duplicate non-empty names (case-insensitive, prefix-stripped)
  const seenNames = new Set<string>()
  for (const r of state.rows) {
    if (!r.name) continue
    const key = stripCategoryPrefix(r.name, nsInfo).toLowerCase()
    if (seenNames.has(key)) {
      return { title: t('duplicate'), content: stripCategoryPrefix(r.name, nsInfo) }
    }
    seenNames.add(key)
  }
  return null
}

export async function saveCategories(
  qc: QuickCatContext,
  m: CustomIPEModal,
  state: CategoryState | null
): Promise<void> {
  if (!state) return
  const { modal } = qc.ctx
  const { t, logger, nsInfo } = qc

  const invalid = validateCategoryState(qc, state)
  if (invalid) {
    modal.notify('error', invalid)
    return
  }

  if (isUnchanged(state, nsInfo)) {
    modal.notify('info', { title: t('noChange') })
    return
  }

  const newText = buildWikitext(state.content, state.rows, state.defaultSort, state.categories, nsInfo)
  // Only a signed-in editor is asserted: if the session expired while the dialog was open,
  // the edit fails instead of being saved anonymously. An anonymous reader stays anonymous,
  // since the wiki decides whether they may edit at all.
  const { id: viewerId, name: viewerName } = qc.ctx.wiki.userInfo
  m.setLoadingState(true)
  try {
    await state.page.edit({
      text: newText,
      summary: state.summary || DEFAULT_SUMMARY,
      minor: state.minor,
      ...(viewerId && viewerName ? { assert: 'user', assertuser: viewerName } : {}),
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
