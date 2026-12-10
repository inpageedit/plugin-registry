import ad0 from './assets/context-full.webp?inline'
import ad1 from './assets/gpus-near-you.webp?inline'
import ad2 from './assets/tall-infected.webp?inline'
import ad3 from './assets/tall-jackpot.webp?inline'
import ad4 from './assets/millionth-agent.webp?inline'
import ad5 from './assets/model-millionaire.webp?inline'
import { buildWall } from './wall.js'

export function makeAdWall() {
  return buildWall([
    [ad0, 'Your context is full'],
    [ad1, 'GPUs near you'],
    [ad2, 'System infected'],
    [ad3, 'Whale jackpot'],
    [ad4, 'Millionth agent'],
    [ad5, 'Model Millionaire'],
  ])
}
