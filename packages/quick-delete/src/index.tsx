import type { CustomIPEModal, InPageEdit, IWikiPage } from '@inpageedit/core'
import { useText } from 'jsx-dom'
import en from './locales/en.json'
import ja from './locales/ja.json'
import zhHans from './locales/zh-hans.json'
import zhHant from './locales/zh-hant.json'

declare module '@inpageedit/core' {
  interface InPageEdit {
    quickDelete: PluginQuickDelete
  }
  interface Events {
    'quick-delete/init-options'(payload: Pick<QuickDeleteInitPayload, 'options'>): void
    'quick-delete/show-modal'(payload: Pick<QuickDeleteInitPayload, 'options' | 'modal'>): void
    'quick-delete/delete-one'(payload: QuickDeleteSubmitPayload): void
  }
}

export interface QuickDeleteOptions {
  titles: string[]
  deleteReason: string
}

export interface QuickDeleteInitPayload {
  options: QuickDeleteOptions
  modal: CustomIPEModal
}

export interface QuickDeleteSubmitPayload {
  wikiPage: IWikiPage
  reason?: string
  deletetalk?: boolean
}

const createAbortError = () => {
  // In browsers this is usually DOMException('AbortError'); use Error as a fallback for unified handling.
  const err = new Error('Aborted')
  ;(err as any).name = 'AbortError'
  return err
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const sleepWithAbort = (ms: number, signal?: AbortSignal) => {
  if (!signal) return sleep(ms)
  if (signal.aborted) return Promise.reject(createAbortError())
  return new Promise<void>((resolve, reject) => {
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort)
      resolve()
    }, ms)
    const onAbort = () => {
      clearTimeout(timer)
      signal.removeEventListener('abort', onAbort)
      reject(createAbortError())
    }
    signal.addEventListener('abort', onAbort, { once: true })
  })
}

/** Built from `ctx.Schema`, the Schemastery IPE ships, so the plugin does not bundle its own */
const createPreferences = (Schema: InPageEdit['Schema']) =>
  Schema.object({ reason: Schema.string().default('[IPE-NEXT] Quick delete') })

export class PluginQuickDelete {
  static inject = ['modal', 'currentPage']

  readonly prefs

  constructor(public ctx: InPageEdit) {
    ctx.set('quickDelete', this)
    void ctx.i18n.define('quickDelete', { en, ja, 'zh-hans': zhHans, 'zh-hant': zhHant })
    // 0.19 stored it as `quickDelete.reason`: the namespace and key are kept for the migration
    this.prefs = ctx.preferences.define('quickDelete', {
      schema: createPreferences(ctx.Schema),
      form: {
        category: 'editor',
        title: '.preferencesTitle',
        fields: [
          { key: 'reason', type: 'text', label: '.defaultReason' },
        ],
      },
    })
    ctx.inject(['toolbox'], (ctx) => this.injectToolbox(ctx))
    ctx.inject(['analytics'], (ctx) => {
      ctx.on('quick-delete/delete-one', (payload) => {
        ctx.analytics.addEvent('quick-delete', 'delete-one', payload.wikiPage.title)
      })
    })
  }

  private _modal: CustomIPEModal | null = null
  showModal(payload?: Partial<QuickDeleteOptions>) {
    if (this._modal) {
      this._modal.close()
    }
    payload = {
      titles: [],
      deleteReason: this.prefs.get('reason') || '',
      ...payload,
    } as QuickDeleteOptions
    this.ctx.emit('quick-delete/init-options', {
      options: payload as QuickDeleteOptions,
    })

    const modal = this.ctx.modal.show({
      title: this.ctx.$('.title'),
      sizeClass: 'dialog',
    })

    const textarea = (
      <textarea
        name="titles"
        id="titles"
        rows={10}
        placeholder={this.ctx.$('.titlesHint')}
      >
        {payload.titles!.join('\n')}
        {'\n'}
      </textarea>
    ) as HTMLTextAreaElement
    const form = (
      <form
        className="ipe-quickDelete-modal"
        style={{ display: 'grid', gap: '1rem' }}
      >
        <div className="ipe-input-box">
          <label htmlFor="titles">
            {this.ctx.$('.titlesHint')}
          </label>
          {textarea}
        </div>
        <div className="ipe-input-box">
          <label htmlFor="reason">{this.ctx.$('std.reason')}</label>
          <input
            type="text"
            name="reason"
            id="reason"
            value={payload.deleteReason}
            placeholder={this.ctx.$('.reasonHint')}
          />
        </div>
        <div className="ipe-input-box">
          <label className="ipe-checkbox">
            <input type="checkbox" id="deletetalk" name="deletetalk" />
            <span>{this.ctx.$('.deleteTalk')}</span>
          </label>
        </div>
      </form>
    ) as HTMLFormElement

    modal.setContent(form)

    modal.setButtons([
      {
        label: this.ctx.$('std.cancel'),
        method: () => {
          modal.close()
        },
      },
      {
        label: this.ctx.$('.delete'),
        className: 'ipe-is-danger',
        method: async () => {
          const formData = new FormData(form)
          const titlesInput = formData.get('titles') as string
          const reason = formData.get('reason') as string
          const deleteTalk = formData.get('deletetalk') === 'on'
          const titles = Array.from(
            new Set(
              titlesInput
                .split('\n')
                .map((title) => title.trim())
                .filter(Boolean)
            )
          )
          textarea.value = titles.join('\n') + '\n'

          const total = titles.length

          if (total === 0) {
            return
          }

          modal.setLoadingState(true)

          const abortController = new AbortController()
          const succeeded: string[] = []
          const failed: { title: string; error: unknown }[] = []
          let abortRequested = false

          const overlay = this.ctx.modal.show({
            title: this.ctx.$('.deleting'),
            closeIcon: false,
            outSideClose: false,
            sizeClass: 'dialog',
            buttons: [
              {
                id: 'abort-delete-button',
                label: this.ctx.$('std.cancel'),
                className: 'ipe-is-danger ipe-is-text',
                method: () => {
                  abortRequested = true
                  abortController.abort()
                },
              },
            ],
          })
          const [progressText, setProgressText] = useText('0')
          const [currentTitleText, setCurrentTitleText] = useText('-')
          const [successText, setSuccessText] = useText('0')
          const [failedText, setFailedText] = useText('0')
          const [pendingText, setPendingText] = useText(total.toString())
          const [hintText, setHintText] = useText(
            this.ctx.$('.cancelHint')
          )

          const logsUl = (
            <ul style={{ margin: '0.25rem 0 0 1.25rem' }} />
          ) as HTMLUListElement
          const appendLog = (
            kind: 'success' | 'fail' | 'info',
            title: string,
            msg?: string
          ) => {
            const color =
              kind === 'success'
                ? 'var(--ipe-color-success)'
                : kind === 'fail'
                ? 'var(--ipe-color-danger)'
                : 'var(--ipe-color-muted)'
            const li = (
              <li>
                <span style={{ color }}>
                  {kind === 'success' ? '✔ ' : kind === 'fail' ? '✖ ' : '• '}
                </span>
                <strong>{title}</strong>
                {msg ? <span> — {msg}</span> : null}
              </li>
            ) as HTMLLIElement
            logsUl.appendChild(li)
          }

          overlay.setContent(
            <div
              className="ipe-prose"
              style={{ display: 'grid', gap: '0.75rem' }}
            >
              <div>
                <div>
                  {this.ctx.$('.progress')} <strong>{progressText}</strong> /{' '}
                  <strong>{total}</strong> ({this.ctx.$('.remaining')} <strong>{pendingText}</strong>)
                </div>
                <div style="margin-top: 0.25rem;">
                  {this.ctx.$('.current')}: <code>{currentTitleText}</code>
                </div>
                <div style="margin-top: 0.25rem; color: var(--ipe-color-muted);">
                  {hintText}
                </div>
              </div>
              <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
                <div>
                   {this.ctx.$('std.success')}:{' '}
                  <strong style="color: var(--ipe-color-success);">
                    {successText}
                  </strong>
                </div>
                <div>
                   {this.ctx.$('std.failed')}:{' '}
                  <strong style="color: var(--ipe-color-danger);">
                    {failedText}
                  </strong>
                </div>
              </div>
              <div>
                <div style="color: var(--ipe-color-muted);">
                   {this.ctx.$('.log')}:
                </div>
                {logsUl}
              </div>
            </div>
          )

          const pending = titles.slice()
          setPendingText(pending.length.toString())

          while (pending.length) {
            const title = pending[0]!
            setCurrentTitleText(title)

            if (abortController.signal.aborted) {
              break
            }

            try {
              await this.deleteOne(title, reason, deleteTalk)
              succeeded.push(title)
              setSuccessText(succeeded.length.toString())
              appendLog('success', title)
            } catch (error) {
              failed.push({ title, error })
              setFailedText(failed.length.toString())
              appendLog('fail', title, (error as any)?.message || String(error))
            } finally {
              pending.shift()
              setProgressText((total - pending.length).toString())
              setPendingText(pending.length.toString())
            }

            if (pending.length) {
              try {
                await sleepWithAbort(1000, abortController.signal)
              } catch (e) {
                // Allow immediate cancel during the delay between requests
                appendLog('info', this.ctx.$('.cancelled'), this.ctx.$('.delayInterrupted'))
                break
              }
            }
          }

          const unprocessed = pending.slice()

          // Auto-refill "failed + unprocessed" titles back into the input for quick retry
          const refill = Array.from(
            new Set([...failed.map((x) => x.title), ...unprocessed])
          )
          textarea.value = refill.join('\n') + (refill.length ? '\n' : '')

          modal.setLoadingState(false)

          overlay.setTitle(this.ctx.$('.result'))
          overlay.removeButton('abort-delete-button')

          if (abortRequested) {
            setHintText(
              this.ctx.$('.stopped')
            )
          }

          overlay.setContent(
            <div
              className="ipe-prose"
              style={{ display: 'grid', gap: '0.75rem' }}
            >
              <div style="display: flex; gap: 1rem; flex-wrap: wrap;">
                <div>
                   {this.ctx.$('.deleted')}:{' '}
                  <strong style="color: var(--ipe-color-success);">
                    {succeeded.length}
                  </strong>
                </div>
                <div>
                   {this.ctx.$('std.failed')}:{' '}
                  <strong style="color: var(--ipe-color-danger);">
                    {failed.length}
                  </strong>
                </div>
                <div>
                   {this.ctx.$('.unprocessed')}:{' '}
                  <strong style="color: var(--ipe-color-warning);">
                    {unprocessed.length}
                  </strong>
                </div>
              </div>

              {(failed.length || unprocessed.length) ? (
                <div style="color: var(--ipe-color-muted);">
                   {this.ctx.$('.retryPrefix')} <strong>{this.ctx.$('.retryItems')}</strong> {this.ctx.$('.retrySuffix')}
                </div>
              ) : null}

              {failed.length ? (
                <div>
                  <div style="color: var(--ipe-color-danger);">{this.ctx.$('.failureDetails')}:</div>
                  <ul style={{ margin: '0.25rem 0 0 1.25rem' }}>
                    {failed.map(({ title, error }) => (
                      <li key={title}>
                        <strong>{title}</strong>
                        <div style="color: var(--ipe-color-muted);">
                          {(error as any)?.message || String(error)}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              {unprocessed.length ? (
                <div>
                  <div style="color: var(--ipe-color-warning);">
                    {this.ctx.$('.unprocessedDetails')}:
                  </div>
                  <ul style={{ margin: '0.25rem 0 0 1.25rem' }}>
                    {unprocessed.map((t) => (
                      <li key={t}>
                        <strong>{t}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )

          overlay.setButtons([
            {
              label: this.ctx.$('std.ok'),
              className: 'ipe-is-primary',
              method: () => {
                overlay.close()
              },
            },
          ])
        },
      },
    ])
    this.ctx.emit('quick-delete/show-modal', {
      modal,
      options: payload as QuickDeleteOptions,
    })

    this._modal = modal
    modal.on(modal.Event.Close, () => {
      this._modal = null
    })
    return modal
  }

  async deleteOne(
    title: string,
    reason: string,
    deletetalk: boolean
  ): Promise<Awaited<ReturnType<IWikiPage['delete']>>> {
    const page = this.ctx.wikiPage.newBlankPage({ title })
    const result = await page.delete(reason, { deletetalk })
    this.ctx.emit('quick-delete/delete-one', {
      wikiPage: page,
      reason,
      deletetalk,
    })
    return result
  }

  private injectToolbox(ctx: InPageEdit) {
    const title = this.ctx.currentPage.wikiTitle
    const userHasRight = this.ctx.wiki.hasRight('delete')
    const pageCanDelete = title && title.getNamespaceId() >= 0
    ctx.toolbox.addButton({
      id: 'quick-delete',
      group: 'group2',
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          class="ipe-icon ipe-icon--trash"
        >
          <path stroke="none" d="M0 0h24v24H0z" fill="none" />
          <path d="M4 7l16 0" />
          <path d="M10 11l0 6" />
          <path d="M14 11l0 6" />
          <path d="M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" />
          <path d="M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" />
        </svg>
      ) as HTMLElement,
      disabled: !userHasRight,
      tooltip: () => this.ctx.$(userHasRight ? '.title' : '.noPermission'),
      onClick: () => {
        this.showModal({
          titles: title && pageCanDelete ? [title.getPrefixedText()] : [],
        })
      },
    })
  }
}
