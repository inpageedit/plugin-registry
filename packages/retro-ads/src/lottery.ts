import type { Translate } from './messages.js'

// The fragment-based jackpot mechanic is adapted from dsh-ads (see LICENSE).
const prizes = [
  ['prize.thanks', 0],
  ['prize.summary', 12],
  ['prize.diff', 16],
  ['prize.preview', 14],
  ['prize.lead', 20],
  ['prize.gear', 24],
  ['prize.save', 18],
  ['prize.deluxe', 100],
] as const

export function makeLottery(
  t: Translate,
  signal: AbortSignal,
) {
  const card = document.createElement('section')
  card.className = 'ipe-retro-ads-lottery'
  const close = document.createElement('button')
  close.type = 'button'
  close.className = 'ipe-retro-ads-lottery-dismiss'
  close.textContent = '×'
  close.onclick = () => { card.hidden = true }
  const title = document.createElement('h2')
  const wheel = document.createElement('div')
  wheel.className = 'ipe-retro-ads-wheel'
  wheel.setAttribute('aria-hidden', 'true')
  const slices = prizes.map((_, i) => {
    const slice = document.createElement('span')
    slice.style.setProperty('--angle', `${i * 45}deg`)
    wheel.append(slice)
    return slice
  })
  const spin = document.createElement('button')
  spin.type = 'button'
  const result = document.createElement('p')
  result.setAttribute('role', 'status')
  const progressBar = document.createElement('progress')
  progressBar.max = 100
  progressBar.value = 0
  let progress = 0
  let rotation = 0
  let lastPrize: number | undefined

  function renderLabels() {
    close.setAttribute('aria-label', t('lottery.close'))
    title.textContent = t('lottery.title')
    spin.textContent = t('lottery.spin')
    progressBar.setAttribute('aria-label', t('lottery.progress'))
    slices.forEach((slice, i) => { slice.textContent = t(prizes[i][0]) })
    if (lastPrize !== undefined) {
      result.textContent = progress === 100
        ? t('lottery.unlocked')
        : `${t(prizes[lastPrize][0])} · ${progress}%`
    }
  }

  spin.onclick = async () => {
    if (spin.disabled || signal.aborted) return
    spin.disabled = true
    let index = Math.floor(Math.random() * (prizes.length - 1))
    if (progress + prizes[index][1] >= 100) index = prizes.length - 1
    const from = rotation
    rotation += 1440 + ((360 - index * 45 - rotation % 360 + 360) % 360)
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
    const animation = wheel.animate(
      [{ transform: `rotate(${from}deg)` }, { transform: `rotate(${rotation}deg)` }],
      { duration: reduced ? 0 : 1450, easing: 'cubic-bezier(.16,.8,.15,1)' },
    )
    const cancel = () => animation.cancel()
    signal.addEventListener('abort', cancel, { once: true })
    try {
      await animation.finished
      if (signal.aborted) return
      wheel.style.transform = `rotate(${rotation}deg)`
      progress = Math.min(100, progress + prizes[index][1])
      progressBar.value = progress
      lastPrize = index
      renderLabels()
    } catch (error) {
      if (!signal.aborted) throw error
    } finally {
      signal.removeEventListener('abort', cancel)
      spin.disabled = progress === 100
    }
  }
  const wheelWrap = document.createElement('div')
  wheelWrap.className = 'ipe-retro-ads-wheel-wrap'
  wheelWrap.append(wheel)
  card.append(close, title, wheelWrap, spin, progressBar, result)
  renderLabels()
  return { card, renderLabels }
}
