import type { Command } from '../terminal/Registry.js'
import { TerminalStyle } from '../terminal/Terminal.js'
import type { Terminal } from '../terminal/Terminal.js'
import { useService } from '../utils/service.js'

/** Split "namespace.key" at the first dot; namespaces never contain dots. */
function splitKey(input: string): [namespace: string, key: string] | null {
  const dot = input.indexOf('.')
  if (dot <= 0 || dot === input.length - 1) return null
  return [input.slice(0, dot), input.slice(dot + 1)]
}

export function createPreferencesCommand(terminal: Terminal): Command {
  return {
    name: 'preferences',
    description: '查看或修改设置',
    usage: 'preferences list [namespace] | get <namespace.key> | set <namespace.key> <value> [--ui]',
    options: [{ name: 'ui', type: 'boolean' as const, description: '打开设置面板' }],
    async action(ctx, argv) {
      if (argv.ui) {
        const preferencesUI = useService(ctx, terminal, 'preferencesUI')
        if (!preferencesUI) return
        preferencesUI.open()
        terminal.print('已打开设置面板', TerminalStyle.Muted)
        return
      }

      const subcommand = argv._[1]

      if (!subcommand || subcommand === 'list') {
        const only = argv._[2] ? String(argv._[2]) : undefined
        const namespaces = ctx.preferences
          .getDefinitions()
          .map((def) => def.namespace)
          .filter((ns) => !only || ns === only)
          .sort((a, b) => a.localeCompare(b))
        for (const ns of namespaces) {
          const values = ctx.preferences.getAll(ns)
          for (const key of Object.keys(values).sort((a, b) => a.localeCompare(b))) {
            terminal.print(`${ns}.${key} = ${JSON.stringify(values[key])}`)
          }
        }
        return
      }

      if (subcommand === 'get') {
        const input = argv._[2] ? String(argv._[2]) : ''
        const parts = splitKey(input)
        if (!parts) {
          terminal.print('用法: preferences get <namespace.key>', TerminalStyle.Error)
          return
        }
        const value = ctx.preferences.get(...parts)
        terminal.print(`${input} = ${JSON.stringify(value)}`)
        return
      }

      if (subcommand === 'set') {
        const input = argv._[2] ? String(argv._[2]) : ''
        const rawValue = argv._[3]
        const parts = splitKey(input)
        if (!parts || rawValue === undefined) {
          terminal.print('用法: preferences set <namespace.key> <value>', TerminalStyle.Error)
          return
        }
        let value: unknown = rawValue
        try {
          value = JSON.parse(String(rawValue))
        } catch {}
        await ctx.preferences.set(...parts, value)
        // Print what is in effect: the schema may have transformed the value
        terminal.print(
          `${input} = ${JSON.stringify(ctx.preferences.get(...parts))}`,
          TerminalStyle.Success
        )
        return
      }

      terminal.print(`未知子命令: ${subcommand}。可用: list, get, set`, TerminalStyle.Error)
    },
  }
}
