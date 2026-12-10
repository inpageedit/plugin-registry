import { buildWall } from './wall.js'

import type { Local } from './locale.js'
type Ad = {
  eyebrow: string
  headline: string
  lines: string[]
  button: string
  cancel?: string
  creative?: 'relay' | 'quant' | 'trade'
  stamp?: string
  ink: string
  paper: string
  layout: 'banner' | 'ticker' | 'column' | 'window'
}

const escape = (value: string) => value.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[c]!)

function picture(ad: Ad) {
  const { layout, ink, paper } = ad
  const wide = layout === 'banner' || layout === 'ticker'
  const w = layout === 'ticker' ? 1100 : wide ? 720 : 320
  const h = layout === 'ticker' ? 102 : wide ? 138 : 480
  const type = (s: string, x: number, y: number, size: number, color: string, weight = 900) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${color}" font-weight="${weight}">${escape(s)}</text>`
  const action = (s: string, y: number) =>
    `<rect x="30" y="${y - 23}" width="260" height="38" rx="5" fill="${ink}" stroke="#fff8d5" stroke-width="2"/>${type(s, 160, y + 2, 16, '#180c16')}`
  const big = (value: string, x: number, y: number, size: number, fill: string, stroke: string, border = 4) =>
    `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="900"
      fill="${fill}" stroke="${stroke}" stroke-width="${border}" paint-order="stroke fill"
      stroke-linejoin="round">${escape(value)}</text>`
  const burst = (x: number, y: number, outer: number, inner: number, teeth: number) =>
    Array.from({ length: 2 * teeth }, (_, i) => {
      const angle = Math.PI * i / teeth - Math.PI / 2
      const r = i % 2 ? inner : outer
      return `${(x + Math.cos(angle) * r).toFixed(1)},${(y + Math.sin(angle) * r).toFixed(1)}`
    }).join(' ')
  let body: string
  if (wide) {
    const mid = w / 2
    body = `<rect x="7" y="7" width="${w-14}" height="${h-14}" fill="url(#glow)" stroke="${ink}" stroke-width="2"/>
      ${type(ad.eyebrow,mid,28,14,ink)}
      ${type(ad.headline,mid,layout==='ticker' ? 67 : 78,layout==='ticker' ? 39 : 42,'#fffdf2')}
      ${type(ad.lines[0],mid,h-16,15,ink)}`
  } else if (layout === 'window') {
    body = `<rect x="8" y="18" width="304" height="444" rx="6" fill="#ebe9d8" stroke="#2f69ed" stroke-width="5"/>
      <path d="M8 23h304v42H8z" fill="#1c4bc5"/>
      ${type(ad.eyebrow,146,51,15,'#fff')}
      <rect x="280" y="31" width="23" height="22" rx="3" fill="#bd3c2b"/>${type('×',291.5,48,16,'#fff')}
      <path d="m160 93 52 94H108z" fill="#ffe341" stroke="#231e10" stroke-width="4"/>
      ${type('!',160,176,53,'#231e10')}
      ${type(ad.headline,160,230,ad.headline.length > 20 ? 17 : 22,'#8c1e20')}
      ${ad.lines.map((line,i)=>type(line,160,275+i*25,15,'#252121',500)).join('')}
      ${action(ad.button,362)}
      <rect x="30" y="390" width="260" height="38" fill="#dfddcd" stroke="#827f70"/>
      ${type(ad.cancel ?? '',160,415,15,'#242128',600)}`
  } else if (ad.creative === 'relay') {
    body = `<rect x="4" y="4" width="312" height="472" fill="#0f43c4" stroke="#fff200" stroke-width="5"/>
      <path d="M7 66h306v236H7z" fill="#0659e7"/><path d="M8 202l305-65v28L8 234zM8 255l305-60v13L8 271z" fill="#72fbff" opacity=".42"/>
      <path d="M7 7h306v41H7zM7 343h306v67H7z" fill="#eb102f"/>
      <path d="M7 310h306v32H7zM7 411h306v62H7z" fill="#ffe443"/>
      ${big(ad.eyebrow,160,35,19,'#fff870','#971424',3)}
      ${big(ad.headline,160,111,39,'#fff','#07176c',6)}
      <g transform="rotate(-9 158 215)">
        ${big('24H',153,247,115,'#fff000','#102984',11)}
        <path d="M40 274h240v6H40z" fill="#fd41cd"/>
      </g>
      <g transform="rotate(11 266 163)">
        <polygon points="${burst(266,163,49,33,12)}" fill="#ff2376" stroke="#fff565" stroke-width="3"/>
        ${big(ad.stamp ?? '',266,169,17,'#fff','#ad0048',3)}
      </g>
      ${type(ad.lines[0],160,332,16,'#07145c')}
      ${big(ad.lines[1],160,385,18,'#fff9aa','#93241e',3)}
      ${big(ad.button,160,451,32,'#e8171e','#fff',5)}`
  } else if (ad.creative === 'quant') {
    body = `<rect x="5" y="5" width="310" height="470" fill="#051a15" stroke="#6cff20" stroke-width="4"/>
      <path d="M11 12h298v38H11zM11 311h298v27H11z" fill="#133e08"/>
      <path d="M15 177H305M15 202H305M15 227H305M15 252H305M15 277H305M15 302H305
        M32 168v142M68 168v142M104 168v142M140 168v142M176 168v142M212 168v142M248 168v142M284 168v142" stroke="#326336" stroke-width="1"/>
      <path d="M17 293l33-18 25 7 21-39 28 8 21-20 24 10 33-32 21 4 18-24 32 5 28-22"
        fill="none" stroke="#94ff13" stroke-width="5"/><path d="M17 290l28-14 24 12 26-14 32 9 17-20 31 0 25 15 26-34 26 9 25-15 25 4"
        fill="none" stroke="#ff3377" stroke-width="2"/>
      ${type(ad.eyebrow,160,37,16,'#acff6d')}
      ${big(ad.headline,160,110,41,'#fff523','#143b11',7)}
      <path d="M28 123l19 8c8-10 24-11 37 4-13 15-29 14-37 4l-19 8 5-12z" fill="#5df879"/>
      <circle cx="72" cy="133" r="2" fill="#051a15"/>
      ${type('▲  +1029.00%',190,149,21,'#6cff20')}
      <g transform="rotate(-8 95 212)">
        <rect x="25" y="195" width="140" height="32" fill="#a80051" stroke="#ffed56" stroke-width="2"/>
        ${big(ad.stamp ?? '',95,217,15,'#fff','#86003b',3)}
      </g>
      ${type('FISH  ▲ 88.88　　IPE  ▲ 520.00',160,331,15,'#a4ff72')}
      ${type(ad.lines[0],160,362,17,'#fff')}
      ${type(ad.lines[1],160,387,16,'#fff8a8')}
      <rect x="18" y="402" width="284" height="56" rx="5" fill="#d4ff20" stroke="#fff" stroke-width="3"/>
      ${big(ad.button,160,441,27,'#1c2001','#fff',3)}`
  } else {
    body = `<rect x="5" y="5" width="310" height="470" fill="#950d04" stroke="#ffec40" stroke-width="5"/>
      <polygon points="${burst(160,230,245,30,16)}" fill="#ffcf18" opacity=".8"/>
      <rect x="9" y="17" width="302" height="38" fill="#4e0035" stroke="#ffe562" stroke-width="2"/>
      ${big(ad.eyebrow,160,42,16,'#fff7ac','#ae2410',3)}
      <g transform="rotate(-5 160 105)">
        ${big(ad.headline,160,117,ad.headline.length > 15 ? 23 : 28,'#fff205','#53000a',6)}
      </g>
      <g fill="#ffa91e" stroke="#fff162" stroke-width="3">
        <ellipse cx="40" cy="191" rx="18" ry="29" transform="rotate(-27 40 191)"/>
        <ellipse cx="278" cy="179" rx="17" ry="27" transform="rotate(31 278 179)"/>
        <ellipse cx="275" cy="268" rx="24" ry="15" transform="rotate(-19 275 268)"/>
      </g>
      <ellipse cx="160" cy="221" rx="77" ry="79" fill="#ffac08" stroke="#fff371" stroke-width="8"/>
      <ellipse cx="160" cy="221" rx="62" ry="64" fill="#ef6112" stroke="#ffe246" stroke-width="4" stroke-dasharray="5 3"/>
      ${big('0',160,257,103,'#fff858','#a71405',9)}
      <g transform="rotate(9 245 147)">
        <rect x="177" y="130" width="130" height="31" fill="#7d006a" stroke="#fff05a" stroke-width="2"/>
        ${type(ad.stamp ?? '',242,151,15,'#fff')}
      </g>
      <rect x="10" y="314" width="300" height="63" fill="#491002" stroke="#ffd32a" stroke-width="2"/>
      ${type(ad.lines[0],160,340,18,'#ffea49')}
      ${type(ad.lines[1],160,364,15,'#fff')}
      <path d="M23 399h274l10 16-10 47H23l-10-17z" fill="#ffeb16" stroke="#fff9b0" stroke-width="4"/>
      ${big(ad.button,160,441,25,'#b52006','#fff',4)}`
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" font-family="Noto Sans CJK SC, Noto Sans CJK TC, sans-serif">
    <defs>
      <linearGradient id="glow" x1="0%" x2="100%" y1="100%" y2="0%"><stop stop-color="#100920"/><stop offset="1" stop-color="${paper}"/></linearGradient>
      <pattern id="lines" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1.5h5" stroke="#fff" stroke-opacity=".13"/></pattern>
    </defs>
    <rect width="${w}" height="${h}" fill="${paper}"/>
    <rect width="${w}" height="${h}" fill="url(#lines)"/>
    ${body}
  </svg>`
  return {
    src: `data:image/svg+xml,${encodeURIComponent(svg)}`,
    alt: [ad.headline, ...ad.lines, ad.button, ad.cancel].filter(Boolean).join(' · '),
    layout,
  }
}

export function makeAdWall(t: Local, hostname: string) {
  const ads: Ad[] = [
    {
      layout: 'banner', paper: '#0a0431', ink: '#65fff3',
      eyebrow: t('虚构广告 · 抗封号 · 不限量', '虛構廣告 · 抗封號 · 不限量', 'PARODY · UNLIMITED EDITION', '架空の広告・無制限版'),
      headline: t('IPE-NEXT 破解版', 'IPE-NEXT 破解版', 'IPE-NEXT CRACKED', 'IPE-NEXT 改造版'),
      lines: [t('无视 MediaWiki 权限！仅限广告里', '無視 MediaWiki 權限！僅限廣告裡', 'Ignore MediaWiki permissions! In this ad only.', 'MediaWiki の権限を無視！広告の中だけ。')],
      button: '',
    },
    {
      layout: 'banner', paper: '#8e2107', ink: '#fff065',
      eyebrow: t('限时放送 ★ 免费 ★ 抢先体验', '限時放送 ★ 免費 ★ 搶先體驗', 'LIMITED TIME ★ FREE ★ EARLY ACCESS', '期間限定 ★ 無料 ★ 先行体験'),
      headline: t('免费 IPE-ProMax 抢先体验', '免費 IPE-ProMax 搶先體驗', 'FREE IPE-ProMax PREVIEW', '無料で先取り！ IPE-ProMax'),
      lines: [t('抢先名额：无限　正式上线：待定', '搶先名額：無限　正式上線：待定', 'Spots: unlimited · Release date: TBD', '先行枠：無制限　正式公開：未定')],
      button: '',
    },
    {
      layout: 'column', paper: '#1c64a9', ink: '#8ae9ff', creative: 'relay', stamp: t('秒进！', '秒進！', 'INSTANT!', '即開通！'),
      eyebrow: t('全天候 · 24H 在线', '全天候 · 24H 線上', '24/7 EDITING RELAY', '年中無休・24時間営業'),
      headline: t('编辑中转站', '編輯中轉站', 'EDIT RELAY', '編集中継所'),
      lines: [t('还在开第 28 个编辑标签页？', '還在開第 28 個編輯分頁？', 'Still opening tab #28?', 'まだ28個目のタブを開くの？'), t('一键中转，直达快速编辑', '一鍵中轉，直達快速編輯', 'Transfer to Quick Edit.', 'ワンクリックでクイック編集へ。')],
      button: t('立即中转', '立即中轉', 'TRANSFER NOW', '今すぐ中継'),
    },
    {
      layout: 'column', paper: '#035849', ink: '#bdffb5', creative: 'quant', stamp: t('虚构行情', '虛構行情', 'FAKE TICKER', '架空の株価'),
      eyebrow: t('小鱼君概念股 · 试玩盘', '小魚君概念股 · 試玩盤', 'FISH QUANT · PAPER TRADING', '小魚銘柄・デモ取引'),
      headline: t('小鱼量化', '小魚量化', 'FISH QUANT', '小魚クオンツ'),
      lines: [t('每次编辑都是一笔交易', '每次編輯都是一筆交易', 'Every edit is a trade.', '編集するたび、一取引。'), t('编辑摘要就是交割单', '編輯摘要就是交割單', 'Edit summaries are receipts.', '編集要約が取引明細。')],
      button: t('立即上车', '立即上車', 'HOP ABOARD', '今すぐ乗る'),
    },
    {
      layout: 'column', paper: '#a82509', ink: '#ffcc55', creative: 'trade', stamp: t('回收旧快捷键', '回收舊快捷鍵', 'HOT DEAL', 'ショートカット回収中'),
      eyebrow: t('经典页游式促销', '經典頁遊式促銷', 'RETRO FLASH SALE', '懐かしのタイムセール'),
      headline: t('Wikiplus 以旧换新', 'Wikiplus 以舊換新', 'Wikiplus TRADE-IN', 'Wikiplus 下取り'),
      lines: [t('旧快捷键最高抵 0 元', '舊快捷鍵最高折抵 0 元', 'Up to 0 off for old shortcuts.', '古いショートカットは最大0円引き。'), t('历史编辑不参与折现', '歷史編輯不參與折現', 'Edit history has no cash value.', '編集履歴は換金できません。')],
      button: t('抢先估价', '搶先估價', 'GET AN ESTIMATE', '今すぐ査定'),
    },
    {
      layout: 'window', paper: '#122879', ink: '#8fef5b',
      eyebrow: t('虚构的系统提示', '虛構的系統提示', 'PARODY SYSTEM NOTICE', '架空のシステム通知'),
      headline: t('您已经 3 分钟没有编辑！', '您已經 3 分鐘沒有編輯！', '3 MINUTES WITHOUT EDITING!', '3分間、編集していません！'),
      lines: [t('为维持编辑状态', '為維持編輯狀態', 'To maintain editor status,', '編集者の資格を維持するには'), t('请立即转动 IPE 大转盘', '請立即轉動 IPE 大轉盤', 'spin the IPE Prize Wheel.', 'IPE のルーレットを回そう。')],
      button: t('立即抽奖', '立即抽獎', 'SPIN NOW', '今すぐ抽選'),
      cancel: t('我只是来查资料的', '我只是來查資料的', 'I’m just here to look things up.', '調べに来ただけです'),
    },
  ]
  const host = hostname.toLowerCase().replace(/\.$/, '')
  if (host === 'moegirl.org.cn' || host.endsWith('.moegirl.org.cn')) {
    ads.splice(2, 0, {
      layout: 'ticker', paper: '#733558', ink: '#ffd5f7',
      eyebrow: t('★ 萌娘百科限定 ★', '★ 萌娘百科限定 ★', '★ MOEGIRL EXCLUSIVE ★', '★ 萌娘百科限定 ★'),
      headline: t('恭喜，您是本页面第1029位编辑者', '恭喜，您是本頁面第1029位編輯者', 'Congrats! You’re this page’s 1029th editor.', 'おめでとう！このページの1029人目の編集者です'),
      lines: [t('数字完全虚构，感谢您的配合。', '數字完全虛構，感謝您的配合。', 'Completely made-up count. Thank you for your cooperation.', 'この人数はフィクションです。ご協力ありがとうございます。')],
      button: '',
    })
  }
  return buildWall(ads.map(picture))
}
