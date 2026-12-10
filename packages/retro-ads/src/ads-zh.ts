import ad0 from './assets/neon-token.webp?inline'
import ad1 from './assets/ruyi-v4pro.webp?inline'
import ad2 from './assets/vert-agi.webp?inline'
import ad3 from './assets/vert-whale-quant.webp?inline'
import ad4 from './assets/pop-fable.webp?inline'
import ad5 from './assets/pop-whale-a03.webp?inline'
import { buildWall } from './wall.js'

export function makeAdWall() {
  return buildWall([
    [ad0, '无限 Token 破解版'],
    [ad1, '如意 V4 Pro'],
    [ad2, 'AGI 限时内测'],
    [ad3, '蓝鲸量化'],
    [ad4, '数据医生'],
    [ad5, '贪玩蓝鲸'],
  ])
}
