import type { Local } from './locale.js'

// The fragment-based jackpot mechanic is adapted from dsh-ads (see LICENSE).
const prizes = [
  ['谢谢参与', '謝謝參與', 'Thanks for playing', '参加賞', 0],
  ['编辑摘要', '編輯摘要', 'Edit summary', '編集要約', 12],
  ['差异高亮', '差異醒目提示', 'Diff highlight', '差分ハイライト', 16],
  ['预览缓存', '預覽快取', 'Preview cache', 'プレビューキャッシュ', 14],
  ['序言碎片', '序言碎片', 'Lead fragment', '導入部のかけら', 20],
  ['工具箱齿轮', '工具箱齒輪', 'Toolbox gear', 'ツールボックスの歯車', 24],
  ['一键保存', '一鍵儲存', 'One-click save', 'ワンクリック保存', 18],
  ['IPE 豪华版', 'IPE 豪華版', 'IPE Deluxe', 'IPE デラックス', 100],
] as const

export function makeLottery(
  local: Local,
  signal: AbortSignal,
) {
  const card = document.createElement('section')
  card.className = 'ipe-retro-ads-lottery'
  const close = document.createElement('button')
  close.type = 'button'
  close.className = 'ipe-retro-ads-lottery-dismiss'
  close.textContent = '×'
  close.setAttribute('aria-label', local('关闭抽奖', '關閉抽獎', 'Close lottery', '抽選を閉じる'))
  close.onclick = () => { card.hidden = true }
  const title = document.createElement('h2')
  title.textContent = local('IPE 大转盘', 'IPE 大轉盤', 'IPE Prize Wheel', 'IPE 大抽選ルーレット')
  const wheel = document.createElement('div')
  wheel.className = 'ipe-retro-ads-wheel'
  wheel.setAttribute('aria-hidden', 'true')
  const label = (i: number) => local(prizes[i][0], prizes[i][1], prizes[i][2], prizes[i][3])
  for (const i of prizes.keys()) {
    const slice = document.createElement('span')
    slice.style.setProperty('--angle', `${i * 45}deg`)
    slice.textContent = label(i)
    wheel.append(slice)
  }
  const spin = document.createElement('button')
  spin.type = 'button'
  spin.textContent = local('立即抽奖', '立即抽獎', 'Spin now', '今すぐ回す')
  const result = document.createElement('p')
  result.setAttribute('role', 'status')
  const progressBar = document.createElement('progress')
  progressBar.max = 100
  progressBar.value = 0
  progressBar.setAttribute('aria-label', local('IPE 豪华版解锁进度', 'IPE 豪華版解鎖進度', 'IPE Deluxe unlock progress', 'IPE デラックスの解放進捗'))
  let progress = 0
  let rotation = 0

  spin.onclick = async () => {
    if (spin.disabled || signal.aborted) return
    spin.disabled = true
    let index = Math.floor(Math.random() * (prizes.length - 1))
    if (progress + prizes[index][4] >= 100) index = prizes.length - 1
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
      progress = Math.min(100, progress + prizes[index][4])
      progressBar.value = progress
      result.textContent = progress === 100
        ? local('已解锁 IPE 豪华版！当然也是假的。', '已解鎖 IPE 豪華版！當然也是假的。', 'IPE Deluxe unlocked! Also fake, of course.', 'IPE デラックス解放！もちろん架空です。')
        : `${label(index)} · ${progress}%`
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
  return card
}
