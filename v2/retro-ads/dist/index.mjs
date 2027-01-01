function e() {
	let e = "http://www.w3.org/2000/svg", t = document.createElementNS(e, "svg");
	t.classList.add("ipe-icon", "ipe-icon--tv"), t.setAttribute("viewBox", "0 0 24 24"), t.setAttribute("width", "24"), t.setAttribute("height", "24"), t.setAttribute("fill", "currentColor"), t.setAttribute("aria-hidden", "true");
	let n = document.createElementNS(e, "path");
	return n.setAttribute("fill-rule", "evenodd"), n.setAttribute("d", "\n  M5 7h4L6 4a1.4 1.4 0 0 1 2-2l4 4 4-4a1.4 1.4 0 0 1 2 2l-3 3h4a3 3 0 0 1 3 3v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3v-8a3 3 0 0 1 3-3\n  M6 10h8a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1\n  M17 12a1 1 0 1 0 2 0 1 1 0 1 0-2 0M17 16a1 1 0 1 0 2 0 1 1 0 1 0-2 0\n"), t.append(n), t;
}
//#endregion
//#region src/lottery.ts
var t = [
	["prize.thanks", 0],
	["prize.summary", 12],
	["prize.diff", 16],
	["prize.preview", 14],
	["prize.lead", 20],
	["prize.gear", 24],
	["prize.save", 18],
	["prize.deluxe", 100]
];
function n(e, n) {
	let r = document.createElement("section");
	r.className = "ipe-retro-ads-lottery";
	let i = document.createElement("button");
	i.type = "button", i.className = "ipe-retro-ads-lottery-dismiss", i.textContent = "×", i.onclick = () => {
		r.hidden = !0;
	};
	let a = document.createElement("h2"), o = document.createElement("div");
	o.className = "ipe-retro-ads-wheel", o.setAttribute("aria-hidden", "true");
	let s = t.map((e, t) => {
		let n = document.createElement("span");
		return n.style.setProperty("--angle", `${t * 45}deg`), o.append(n), n;
	}), c = document.createElement("button");
	c.type = "button";
	let l = document.createElement("p");
	l.setAttribute("role", "status");
	let u = document.createElement("progress");
	u.max = 100, u.value = 0;
	let d = 0, f = 0, p;
	function m() {
		i.setAttribute("aria-label", e("lottery.close")), a.textContent = e("lottery.title"), c.textContent = e("lottery.spin"), u.setAttribute("aria-label", e("lottery.progress")), s.forEach((n, r) => {
			n.textContent = e(t[r][0]);
		}), p !== void 0 && (l.textContent = d === 100 ? e("lottery.unlocked") : `${e(t[p][0])} · ${d}%`);
	}
	c.onclick = async () => {
		if (c.disabled || n.aborted) return;
		c.disabled = !0;
		let e = Math.floor(Math.random() * (t.length - 1));
		d + t[e][1] >= 100 && (e = t.length - 1);
		let r = f;
		f += 1440 + (360 - e * 45 - f % 360 + 360) % 360;
		let i = matchMedia("(prefers-reduced-motion: reduce)").matches, a = o.animate([{ transform: `rotate(${r}deg)` }, { transform: `rotate(${f}deg)` }], {
			duration: i ? 0 : 1450,
			easing: "cubic-bezier(.16,.8,.15,1)"
		}), s = () => a.cancel();
		n.addEventListener("abort", s, { once: !0 });
		try {
			if (await a.finished, n.aborted) return;
			o.style.transform = `rotate(${f}deg)`, d = Math.min(100, d + t[e][1]), u.value = d, p = e, m();
		} catch (e) {
			if (!n.aborted) throw e;
		} finally {
			n.removeEventListener("abort", s), c.disabled = d === 100;
		}
	};
	let h = document.createElement("div");
	return h.className = "ipe-retro-ads-wheel-wrap", h.append(o), r.append(i, a, h, c, u, l), m(), {
		card: r,
		renderLabels: m
	};
}
//#endregion
//#region src/locales/en.json
var r = {
	"ads.crack.brow": "PARODY · UNLIMITED EDITION",
	"ads.crack.note": "Ignore MediaWiki permissions! In this ad only.",
	"ads.crack.title": "IPE-NEXT CRACKED",
	"ads.moegirl.brow": "★ MOEGIRL EXCLUSIVE ★",
	"ads.moegirl.note": "Completely made-up count. Thank you for your cooperation.",
	"ads.moegirl.title": "Congrats! You’re this page’s 1029th editor.",
	"ads.promax.brow": "LIMITED TIME ★ FREE ★ EARLY ACCESS",
	"ads.promax.note": "Spots: unlimited · Release date: TBD",
	"ads.promax.title": "FREE IPE-ProMax PREVIEW",
	"ads.quant.brow": "FISH QUANT · PAPER TRADING",
	"ads.quant.button": "HOP ABOARD",
	"ads.quant.line1": "Every edit is a trade.",
	"ads.quant.line2": "Edit summaries are receipts.",
	"ads.quant.stamp": "FAKE TICKER",
	"ads.quant.title": "FISH QUANT",
	"ads.relay.brow": "24/7 EDITING RELAY",
	"ads.relay.button": "TRANSFER NOW",
	"ads.relay.line1": "Still opening tab #28?",
	"ads.relay.line2": "Transfer to Quick Edit.",
	"ads.relay.stamp": "INSTANT!",
	"ads.relay.title": "EDIT RELAY",
	"ads.rent.brow": "★ PRIME LOCATION · AD SPACE ★",
	"ads.rent.note": "Call 400-1029-1029 · Parody ad",
	"ads.rent.title": "AD SPACE FOR RENT",
	"ads.system.brow": "PARODY SYSTEM NOTICE",
	"ads.system.button": "SPIN NOW",
	"ads.system.cancel": "I’m just here to look things up.",
	"ads.system.line1": "To maintain editor status,",
	"ads.system.line2": "spin the IPE Prize Wheel.",
	"ads.system.title": "3 MINUTES WITHOUT EDITING!",
	"ads.trade.brow": "RETRO FLASH SALE",
	"ads.trade.button": "GET AN ESTIMATE",
	"ads.trade.line1": "Up to 0 off for old shortcuts.",
	"ads.trade.line2": "Edit history has no cash value.",
	"ads.trade.stamp": "HOT DEAL",
	"ads.trade.title": "Wikiplus TRADE-IN",
	"dialog.close": "✕ Close all ads",
	"dialog.title": "Retro Ads · All fake",
	"lottery.close": "Close lottery",
	"lottery.progress": "IPE Deluxe unlock progress",
	"lottery.spin": "Spin now",
	"lottery.title": "IPE Prize Wheel",
	"lottery.unlocked": "IPE Deluxe unlocked! Also fake, of course.",
	"prize.deluxe": "IPE Deluxe",
	"prize.diff": "Diff highlight",
	"prize.gear": "Toolbox gear",
	"prize.lead": "Lead fragment",
	"prize.preview": "Preview cache",
	"prize.save": "One-click save",
	"prize.summary": "Edit summary",
	"prize.thanks": "Thanks for playing",
	"toolbox.tooltip": "Retro Ads"
}, i = {
	"ads.crack.brow": "架空の広告・無制限版",
	"ads.crack.note": "MediaWiki の権限を無視！広告の中だけ。",
	"ads.crack.title": "IPE-NEXT 改造版",
	"ads.moegirl.brow": "★ 萌娘百科限定 ★",
	"ads.moegirl.note": "この人数はフィクションです。ご協力ありがとうございます。",
	"ads.moegirl.title": "おめでとう！このページの1029人目の編集者です",
	"ads.promax.brow": "期間限定 ★ 無料 ★ 先行体験",
	"ads.promax.note": "先行枠：無制限　正式公開：未定",
	"ads.promax.title": "無料で先取り！ IPE-ProMax",
	"ads.quant.brow": "小魚銘柄・デモ取引",
	"ads.quant.button": "今すぐ乗る",
	"ads.quant.line1": "編集するたび、一取引。",
	"ads.quant.line2": "編集要約が取引明細。",
	"ads.quant.stamp": "架空の株価",
	"ads.quant.title": "小魚クオンツ",
	"ads.relay.brow": "年中無休・24時間営業",
	"ads.relay.button": "今すぐ中継",
	"ads.relay.line1": "まだ28個目のタブを開くの？",
	"ads.relay.line2": "ワンクリックでクイック編集へ。",
	"ads.relay.stamp": "即開通！",
	"ads.relay.title": "編集中継所",
	"ads.rent.brow": "★ 一等地・架空の広告 ★",
	"ads.rent.note": "お電話は 400-1029-1029 まで",
	"ads.rent.title": "広告枠 貸し出し中",
	"ads.system.brow": "架空のシステム通知",
	"ads.system.button": "今すぐ抽選",
	"ads.system.cancel": "調べに来ただけです",
	"ads.system.line1": "編集者の資格を維持するには",
	"ads.system.line2": "IPE のルーレットを回そう。",
	"ads.system.title": "3分間、編集していません！",
	"ads.trade.brow": "懐かしのタイムセール",
	"ads.trade.button": "今すぐ査定",
	"ads.trade.line1": "古いショートカットは最大0円引き。",
	"ads.trade.line2": "編集履歴は換金できません。",
	"ads.trade.stamp": "ショートカット回収中",
	"ads.trade.title": "Wikiplus 下取り",
	"dialog.close": "✕ 広告をすべて閉じる",
	"dialog.title": "レトロ広告・すべて架空",
	"lottery.close": "抽選を閉じる",
	"lottery.progress": "IPE デラックスの解放進捗",
	"lottery.spin": "今すぐ回す",
	"lottery.title": "IPE 大抽選ルーレット",
	"lottery.unlocked": "IPE デラックス解放！もちろん架空です。",
	"prize.deluxe": "IPE デラックス",
	"prize.diff": "差分ハイライト",
	"prize.gear": "ツールボックスの歯車",
	"prize.lead": "導入部のかけら",
	"prize.preview": "プレビューキャッシュ",
	"prize.save": "ワンクリック保存",
	"prize.summary": "編集要約",
	"prize.thanks": "参加賞",
	"toolbox.tooltip": "レトロ広告"
}, a = {
	"ads.crack.brow": "虚构广告 · 抗封号 · 不限量",
	"ads.crack.note": "无视 MediaWiki 权限！仅限广告里",
	"ads.crack.title": "IPE-NEXT 破解版",
	"ads.moegirl.brow": "★ 萌娘百科限定 ★",
	"ads.moegirl.note": "数字完全虚构，感谢您的配合。",
	"ads.moegirl.title": "恭喜，您是本页面第1029位编辑者",
	"ads.promax.brow": "限时放送 ★ 免费 ★ 抢先体验",
	"ads.promax.note": "抢先名额：无限　正式上线：待定",
	"ads.promax.title": "免费 IPE-ProMax 抢先体验",
	"ads.quant.brow": "小鱼君概念股 · 试玩盘",
	"ads.quant.button": "立即上车",
	"ads.quant.line1": "每次编辑都是一笔交易",
	"ads.quant.line2": "编辑摘要就是交割单",
	"ads.quant.stamp": "虚构行情",
	"ads.quant.title": "小鱼量化",
	"ads.relay.brow": "全天候 · 24H 在线",
	"ads.relay.button": "立即中转",
	"ads.relay.line1": "还在开第 28 个编辑标签页？",
	"ads.relay.line2": "一键中转，直达快速编辑",
	"ads.relay.stamp": "秒进！",
	"ads.relay.title": "编辑中转站",
	"ads.rent.brow": "★ 黄金地段 · 虚构广告 ★",
	"ads.rent.note": "致电 400-1029-1029",
	"ads.rent.title": "广告位招租",
	"ads.system.brow": "虚构的系统提示",
	"ads.system.button": "立即抽奖",
	"ads.system.cancel": "我只是来查资料的",
	"ads.system.line1": "为维持编辑状态",
	"ads.system.line2": "请立即转动 IPE 大转盘",
	"ads.system.title": "您已经 3 分钟没有编辑！",
	"ads.trade.brow": "经典页游式促销",
	"ads.trade.button": "抢先估价",
	"ads.trade.line1": "旧快捷键最高抵 0 元",
	"ads.trade.line2": "历史编辑不参与折现",
	"ads.trade.stamp": "回收旧快捷键",
	"ads.trade.title": "Wikiplus 以旧换新",
	"dialog.close": "✕ 关闭全部广告",
	"dialog.title": "神人广告 · 全是假的",
	"lottery.close": "关闭抽奖",
	"lottery.progress": "IPE 豪华版解锁进度",
	"lottery.spin": "立即抽奖",
	"lottery.title": "IPE 大转盘",
	"lottery.unlocked": "已解锁 IPE 豪华版！当然也是假的。",
	"prize.deluxe": "IPE 豪华版",
	"prize.diff": "差异高亮",
	"prize.gear": "工具箱齿轮",
	"prize.lead": "序言碎片",
	"prize.preview": "预览缓存",
	"prize.save": "一键保存",
	"prize.summary": "编辑摘要",
	"prize.thanks": "谢谢参与",
	"toolbox.tooltip": "神人广告"
}, o = {
	"ads.crack.brow": "虛構廣告 · 抗封號 · 不限量",
	"ads.crack.note": "無視 MediaWiki 權限！僅限廣告裡",
	"ads.crack.title": "IPE-NEXT 破解版",
	"ads.moegirl.brow": "★ 萌娘百科限定 ★",
	"ads.moegirl.note": "數字完全虛構，感謝您的配合。",
	"ads.moegirl.title": "恭喜，您是本頁面第1029位編輯者",
	"ads.promax.brow": "限時放送 ★ 免費 ★ 搶先體驗",
	"ads.promax.note": "搶先名額：無限　正式上線：待定",
	"ads.promax.title": "免費 IPE-ProMax 搶先體驗",
	"ads.quant.brow": "小魚君概念股 · 試玩盤",
	"ads.quant.button": "立即上車",
	"ads.quant.line1": "每次編輯都是一筆交易",
	"ads.quant.line2": "編輯摘要就是交割單",
	"ads.quant.stamp": "虛構行情",
	"ads.quant.title": "小魚量化",
	"ads.relay.brow": "全天候 · 24H 線上",
	"ads.relay.button": "立即中轉",
	"ads.relay.line1": "還在開第 28 個編輯分頁？",
	"ads.relay.line2": "一鍵中轉，直達快速編輯",
	"ads.relay.stamp": "秒進！",
	"ads.relay.title": "編輯中轉站",
	"ads.rent.brow": "★ 黃金地段 · 虛構廣告 ★",
	"ads.rent.note": "致電 400-1029-1029",
	"ads.rent.title": "廣告位招租",
	"ads.system.brow": "虛構的系統提示",
	"ads.system.button": "立即抽獎",
	"ads.system.cancel": "我只是來查資料的",
	"ads.system.line1": "為維持編輯狀態",
	"ads.system.line2": "請立即轉動 IPE 大轉盤",
	"ads.system.title": "您已經 3 分鐘沒有編輯！",
	"ads.trade.brow": "經典頁遊式促銷",
	"ads.trade.button": "搶先估價",
	"ads.trade.line1": "舊快捷鍵最高折抵 0 元",
	"ads.trade.line2": "歷史編輯不參與折現",
	"ads.trade.stamp": "回收舊快捷鍵",
	"ads.trade.title": "Wikiplus 以舊換新",
	"dialog.close": "✕ 關閉全部廣告",
	"dialog.title": "神人廣告 · 全是假的",
	"lottery.close": "關閉抽獎",
	"lottery.progress": "IPE 豪華版解鎖進度",
	"lottery.spin": "立即抽獎",
	"lottery.title": "IPE 大轉盤",
	"lottery.unlocked": "已解鎖 IPE 豪華版！當然也是假的。",
	"prize.deluxe": "IPE 豪華版",
	"prize.diff": "差異醒目提示",
	"prize.gear": "工具箱齒輪",
	"prize.lead": "序言碎片",
	"prize.preview": "預覽快取",
	"prize.save": "一鍵儲存",
	"prize.summary": "編輯摘要",
	"prize.thanks": "謝謝參與",
	"toolbox.tooltip": "神人廣告"
}, s = {
	name: "retro-ads",
	inject: ["toolbox", "i18n"],
	apply(t) {
		let s = t.i18n.define("retroAds", {
			en: r,
			ja: i,
			"zh-hans": a,
			"zh-hant": o
		}), c = (e) => t.$(`retroAds.${e}`), l = location.hostname.toLowerCase().replace(/\.$/, ""), u = (l === "moegirl.org.cn" || l.endsWith(".moegirl.org.cn")) && Math.random() < .5 ? "moegirl" : "rent", d, f, p = !1, m, h = new AbortController();
		t.effect(() => () => {
			h.abort(), f?.close(), f?.remove();
		});
		async function g(e = !1) {
			if (!(h.signal.aborted || p || f?.open)) {
				if (!f) {
					p = !0;
					try {
						let [{ makeAdWall: e }] = await Promise.all([import("./ads-P8HPmWu3.js"), s]);
						if (h.signal.aborted) return;
						f = document.createElement("dialog"), f.className = "ipe-retro-ads", f.setAttribute("aria-labelledby", "ipe-retro-ads-title");
						let t = document.createElement("header"), r = document.createElement("strong");
						r.id = "ipe-retro-ads-title";
						let i = document.createElement("button");
						i.type = "button", i.autofocus = !0, i.addEventListener("click", () => f?.close()), t.append(r, i);
						let a = n(c, h.signal);
						m = a.card;
						let o = e(c, u);
						f.append(t, o, m), d = () => {
							r.textContent = c("dialog.title"), i.textContent = c("dialog.close");
							let t = e(c, u);
							o.replaceWith(t), o = t, a.renderLabels();
						}, r.textContent = c("dialog.title"), i.textContent = c("dialog.close"), document.body.append(f);
					} finally {
						p = !1;
					}
				}
				e && !t.toolbox.isOpened || (m && (m.hidden = !1), f.showModal());
			}
		}
		t.on("i18n/changed", () => d?.()), t.on("toolbox/toggle", ({ opened: e }) => {
			e && g(!0);
		}), s.then(() => {
			h.signal.aborted || t.toolbox.addButton({
				id: "retro-ads-open",
				icon: e(),
				tooltip: () => c("toolbox.tooltip"),
				onClick: () => g()
			});
		});
	}
};
//#endregion
export { s as default };

//# sourceMappingURL=index.mjs.map