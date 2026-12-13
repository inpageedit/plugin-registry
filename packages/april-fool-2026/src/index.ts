import './style.scss'

import type { InPageEdit } from '@inpageedit/core'
import { Terminal } from './terminal/Terminal.js'
import { runBootSequence, showTipForHelp } from './terminal/boot.js'
import { registerAllCommands } from './commands/index.js'
import { CommandRegistry } from './terminal/Registry'
import { MARKET_SERVICES, OPTIONAL_SERVICES } from './utils/service.js'

export interface IPETuiPluginContext {
  terminal: Terminal
  command: CommandRegistry['register']
  execute: Terminal['execute']
  open: Terminal['open']
  close: Terminal['close']
  print: Terminal['print']
}

declare module '@inpageedit/core' {
  interface InPageEdit {
    tui: IPETuiPluginContext
  }
  interface Events {
    'tui/open'(): void
    'tui/close'(): void
    'tui/before-execute'(payload: { input: string; command: string }): string | void
    'tui/after-execute'(payload: { input: string; command: string }): void
    'tui/command-not-found'(payload: { input: string; command: string }): boolean | void
    'tui/error'(payload: { message: string; cause: unknown; command: string }): void
    'tui/boot'(): void
  }
}

const STORAGE_KEY_BOOTED = 'ipe-cli-booted'

export default {
  name: 'april-fool-2026',
  inject: {
    required: ['toolbox'],
    optional: [...OPTIONAL_SERVICES, ...MARKET_SERVICES],
  },
  apply(ctx: InPageEdit) {
    // The terminal owns its DOM; dispose() removes it with the plugin
    const terminal = ctx.effect(() => new Terminal(ctx))
    registerAllCommands(terminal)
    terminal.print(
      `
┳┏┓┏┓  ┏┓┓ ┳
┃┃┃┣   ┃ ┃ ┃
┻┣┛┗┛  ┗┛┗┛┻
v${ctx.version}`.trim()
    )

    // Expose ctx.tui API for third-party plugins
    const tui: IPETuiPluginContext = {
      terminal,
      command: (cmd) => terminal.registry.register(cmd),
      execute: (input, skipEcho) => terminal.execute(input, skipEcho),
      open: () => terminal.open(),
      close: () => terminal.close(),
      print: (text, style) => terminal.print(text, style),
    }
    ctx.set('tui', tui)

    // Toolbox button
    ctx.toolbox.addButton({
      id: 'ipe-cli-toggle',
      tooltip: 'ipe-cli 终端',
      icon: (() => {
        const el = document.createElement('span')
        el.innerHTML =
          '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path stroke="none" d="M0 0h24v24H0z" fill="none" /><path d="M8 9l3 3l-3 3" /><path d="M13 15l3 0" /><path d="M3 6a2 2 0 0 1 2 -2h14a2 2 0 0 1 2 2v12a2 2 0 0 1 -2 2h-14a2 2 0 0 1 -2 -2l0 -12" /></svg>'
        return el.firstElementChild as SVGElement
      })(),
      onClick: () => terminal.toggle(),
    })

    // First boot
    const booted = localStorage.getItem(STORAGE_KEY_BOOTED)
    if (!booted) {
      localStorage.setItem(STORAGE_KEY_BOOTED, '1')
      terminal.open()
      ctx.emit('analytics/event', { feature: 'ipe-cli', subtype: 'first-boot' })
      runBootSequence(terminal).then(() => {
        if (ctx.scope.isActive) ctx.emit('tui/boot')
      })
    } else {
      // 不是第一次，只打印 help 提示
      showTipForHelp(terminal)
    }

    if (import.meta.env.DEV) {
      terminal.open()
    }
  },
}
