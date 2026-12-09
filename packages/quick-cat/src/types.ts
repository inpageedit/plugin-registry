import type { InPageEdit } from '@inpageedit/core'
import type { CategoryNsInfo } from './parse.js'

export interface QuickCatLogger {
  info: (...args: unknown[]) => void
  warn: (...args: unknown[]) => void
  error: (...args: unknown[]) => void
}

// Per-plugin context: replaces module-level singletons (ctx/logger/seqs)
export interface QuickCatContext {
  ctx: InPageEdit
  logger: QuickCatLogger
  nsInfo: CategoryNsInfo
  suggestSeq: number
  optSeq: number
  t: (key: string, params?: Record<string, unknown>) => string
}
