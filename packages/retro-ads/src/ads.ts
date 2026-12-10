import { buildWall } from './wall.js'

type Local = (hans: string, hant: string, en: string) => string
type Ad = {
  eyebrow: string
  headline: string
  lines: string[]
  button: string
  cancel?: string
  icon?: string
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
  const icon = ad.icon === 'fish'
    ? `<path d="M105 139l36 17c16-19 46-21 74 8-28 29-58 27-74 8l-36 17 11-25z" fill="${ink}"/><circle cx="190" cy="160" r="4" fill="#100b23"/>`
    : type(ad.icon ?? '✦', 160, 184, 58, ink)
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
      ${type(ad.headline,160,230,22,'#8c1e20')}
      ${ad.lines.map((line,i)=>type(line,160,275+i*25,15,'#252121',500)).join('')}
      ${action(ad.button,362)}
      <rect x="30" y="390" width="260" height="38" fill="#dfddcd" stroke="#827f70"/>
      ${type(ad.cancel ?? '',160,415,15,'#242128',600)}`
  } else {
    body = `<rect x="13" y="13" width="294" height="454" fill="url(#glow)" stroke="${ink}" stroke-width="3"/>
      <path d="M13 72h294M13 382h294" stroke="${ink}" stroke-dasharray="6 4"/>
      ${type(ad.eyebrow,160,54,15,ink)}
      <circle cx="160" cy="164" r="64" fill="#100b23" stroke="${ink}" stroke-width="3"/>
      <circle cx="160" cy="164" r="55" fill="none" stroke="${ink}" stroke-dasharray="3 5"/>
      <path d="m59 102 7 14 14 7-14 7-7 14-7-14-14-7 14-7zm201 79 6 12 12 6-12 6-6 12-6-12-12-6 12-6z" fill="${ink}"/>
      ${icon}
      ${type(ad.headline,160,271,31,'#fffdf2')}
      ${ad.lines.map((line,i)=>type(line,160,310+i*24,16,'#fffdf2',500)).join('')}
      ${action(ad.button,424)}`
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
      eyebrow: t('虚构广告 · 抗封号 · 不限量', '虛構廣告 · 抗封號 · 不限量', 'PARODY · UNLIMITED EDITION'),
      headline: t('IPE-NEXT 破解版', 'IPE-NEXT 破解版', 'IPE-NEXT CRACKED'),
      lines: [t('无视 MediaWiki 权限！仅限广告里', '無視 MediaWiki 權限！僅限廣告裡', 'Ignore MediaWiki permissions! In this ad only.')],
      button: '',
    },
    {
      layout: 'banner', paper: '#8e2107', ink: '#fff065',
      eyebrow: t('限时放送 ★ 免费 ★ 抢先体验', '限時放送 ★ 免費 ★ 搶先體驗', 'LIMITED TIME ★ FREE ★ EARLY ACCESS'),
      headline: t('免费 ipe Promax 抢先体验', '免費 ipe Promax 搶先體驗', 'FREE ipe Promax PREVIEW'),
      lines: [t('抢先名额：无限　正式上线：待定', '搶先名額：無限　正式上線：待定', 'Spots: unlimited · Release date: TBD')],
      button: '',
    },
    {
      layout: 'column', paper: '#1c64a9', ink: '#8ae9ff', icon: '⇄',
      eyebrow: t('全天候 · 24H 在线', '全天候 · 24H 線上', '24/7 EDITING RELAY'),
      headline: t('编辑中转站', '編輯中轉站', 'EDIT RELAY'),
      lines: [t('还在开第 28 个编辑标签页？', '還在開第 28 個編輯分頁？', 'Still opening tab #28?'), t('一键中转，直达快速编辑', '一鍵中轉，直達快速編輯', 'Transfer to Quick Edit.')],
      button: t('立即中转', '立即中轉', 'TRANSFER NOW'),
    },
    {
      layout: 'column', paper: '#035849', ink: '#bdffb5', icon: 'fish',
      eyebrow: t('小鱼君概念股 · 试玩盘', '小魚君概念股 · 試玩盤', 'FISH QUANT · PAPER TRADING'),
      headline: t('小鱼量化', '小魚量化', 'FISH QUANT'),
      lines: [t('每次编辑都是一笔交易', '每次編輯都是一筆交易', 'Every edit is a trade.'), t('编辑摘要就是交割单', '編輯摘要就是交割單', 'Edit summaries are receipts.')],
      button: t('立即上车', '立即上車', 'HOP ABOARD'),
    },
    {
      layout: 'column', paper: '#a82509', ink: '#ffcc55', icon: '★',
      eyebrow: t('经典页游式促销', '經典頁遊式促銷', 'RETRO FLASH SALE'),
      headline: t('Wikiplus 以旧换新', 'Wikiplus 以舊換新', 'Wikiplus TRADE-IN'),
      lines: [t('旧快捷键最高抵 0 元', '舊快捷鍵最高折抵 0 元', 'Up to 0 off for old shortcuts.'), t('历史编辑不参与折现', '歷史編輯不參與折現', 'Edit history has no cash value.')],
      button: t('抢先估价', '搶先估價', 'GET AN ESTIMATE'),
    },
    {
      layout: 'window', paper: '#122879', ink: '#8fef5b',
      eyebrow: t('虚构的系统提示', '虛構的系統提示', 'PARODY SYSTEM NOTICE'),
      headline: t('您已经 3 分钟没有编辑！', '您已經 3 分鐘沒有編輯！', '3 MINUTES WITHOUT EDITING!'),
      lines: [t('为维持编辑状态', '為維持編輯狀態', 'To maintain editor status,'), t('请立即转动 IPE 大转盘', '請立即轉動 IPE 大轉盤', 'spin the IPE Prize Wheel.')],
      button: t('立即抽奖', '立即抽獎', 'SPIN NOW'),
      cancel: t('我只是来查资料的', '我只是來查資料的', 'I’m just here to look things up.'),
    },
  ]
  const host = hostname.toLowerCase().replace(/\.$/, '')
  if (host === 'moegirl.org.cn' || host.endsWith('.moegirl.org.cn')) {
    ads.splice(2, 0, {
      layout: 'ticker', paper: '#733558', ink: '#ffd5f7',
      eyebrow: t('★ 萌娘百科限定 ★', '★ 萌娘百科限定 ★', '★ MOEGIRL EXCLUSIVE ★'),
      headline: t('恭喜，您是本页面第1029位编辑者', '恭喜，您是本頁面第1029位編輯者', 'Congrats! You’re this page’s 1029th editor.'),
      lines: [t('数字完全虚构，感谢您的配合。', '數字完全虛構，感謝您的配合。', 'Completely made-up count. Thank you for your cooperation.')],
      button: '',
    })
  }
  return buildWall(ads.map(picture))
}
