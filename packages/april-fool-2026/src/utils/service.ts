import type { InPageEdit } from '@inpageedit/core'
import { TerminalStyle, type Terminal } from '../terminal/Terminal.js'

/**
 * Services some commands use that a preset may leave out (see the core presets), plus the
 * plugin store, which loads on its own. Declared as optional inject so the plugin starts
 * without them; commands look them up at call time.
 */
export const OPTIONAL_SERVICES = [
  'quickEditUI',
  'quickPreviewUI',
  'quickDiffUI',
  'quickMove',
  'quickMoveUI',
  'quickRedirect',
  'quickRedirectUI',
  'quickUploadUI',
  'preferencesUI',
  'pluginStore',
] as const

export type OptionalService = (typeof OPTIONAL_SERVICES)[number]

/** The service, or `undefined` after printing why the command cannot run. */
export function useService<K extends OptionalService>(
  ctx: InPageEdit,
  terminal: Terminal,
  name: K
): InPageEdit[K] | undefined {
  const service = ctx[name] as InPageEdit[K] | undefined
  if (!service) {
    terminal.print(
      `${name} 不可用：当前 InPageEdit 预设未启用此功能。 / ${name} is not available in the current InPageEdit preset.`,
      TerminalStyle.Error
    )
  }
  return service
}

/** Title of the page being viewed, if it has one. */
export function currentTitle(ctx: InPageEdit): string | undefined {
  return ctx.currentPage.wikiTitle?.toText()
}
