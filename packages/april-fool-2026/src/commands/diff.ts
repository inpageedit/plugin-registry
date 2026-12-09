import type { Command } from '../terminal/Registry.js'
import { TerminalStyle } from '../terminal/Terminal.js'
import type { Terminal } from '../terminal/Terminal.js'
import { useService } from '../utils/service.js'

export function createDiffCommand(terminal: Terminal): Command {
  return {
    name: 'diff',
    description: '比较两个修订版本',
    usage: 'diff <revid1> <revid2>',
    async action(ctx, argv) {
      const fromrev = Number(argv._[1])
      const torev = Number(argv._[2])

      if (!fromrev || !torev) {
        terminal.print('用法: diff <revid1> <revid2>', TerminalStyle.Error)
        return
      }

      const quickDiffUI = useService(ctx, terminal, 'quickDiffUI')
      if (!quickDiffUI) return
      quickDiffUI.open({ fromrev, torev })
      terminal.print('已打开差异界面', TerminalStyle.Muted)
    },
  }
}
