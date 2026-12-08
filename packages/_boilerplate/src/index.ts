import './style.scss'

import type { InPageEdit } from '@inpageedit/core'

export default {
  name: 'plugin-sample',
  inject: ['toolbox'],
  apply: (ctx: InPageEdit) => {
    // Added with this plugin, removed automatically when it is disposed
    ctx.toolbox.addButton({
      id: 'plugin-sample-button',
      tooltip: 'Plugin Sample Button',
      icon: '🐟',
      onClick: async () => {
        const { add } = await import('./add.js')
        const a = Math.random() * 100
        const b = Math.random() * 100
        alert(`hello from plugin-sample! ${a} + ${b} = ${add(a, b)}`)
      },
    })
  },
}
