import type { InPageEdit } from '@inpageedit/core'
import { TerminalStyle, type Terminal } from '../terminal/Terminal.js'

/**
 * Services some commands use that the user may have turned off in the market's built-in
 * features. Declared as optional inject so the plugin starts without them; commands look them
 * up at call time.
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
] as const

/** The plugin market: `market` from core 1.0.0-alpha.3, `pluginStore` before */
export const MARKET_SERVICES = ['market', 'pluginStore'] as const

/** What the uninstall command needs from the market, in both versions */
interface MarketLike {
  installed: { registry: string; id: string }[]
  uninstall(registry: string, id: string): Promise<unknown>
}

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
      `${name} 不可用：此功能未开启。 / ${name} is not available: the feature is turned off.`,
      TerminalStyle.Error
    )
  }
  return service
}

/** The plugin market under either name, or `undefined` after printing why. */
export function useMarket(ctx: InPageEdit, terminal: Terminal): MarketLike | undefined {
  for (const name of MARKET_SERVICES) {
    const service = (ctx as any)[name] as MarketLike | undefined
    if (service) return service
  }
  terminal.print('插件市场不可用。 / The plugin market is not available.', TerminalStyle.Error)
}

/** Title of the page being viewed, if it has one. */
export function currentTitle(ctx: InPageEdit): string | undefined {
  return ctx.currentPage.wikiTitle?.toText()
}
