//#region src/dom.ts
var e = [
	"M20.984 12.53a9 9 0 1 0 -7.552 8.355",
	"M12 7v5l3 3",
	"M19 16l-2 3h4l-2 3"
];
function t() {
	return n("svg", {
		class: "ipe-icon ipe-icon--clock-bolt",
		viewBox: "0 0 24 24",
		width: 24,
		height: 24,
		fill: "none",
		stroke: "currentColor",
		"stroke-width": 2,
		"stroke-linecap": "round",
		"stroke-linejoin": "round",
		"aria-hidden": "true"
	}, e.map((e) => n("path", { d: e })));
}
function n(e, t, n = []) {
	let r = document.createElementNS("http://www.w3.org/2000/svg", e);
	for (let [e, n] of Object.entries(t)) r.setAttribute(e, `${n}`);
	return r.append(...n), r;
}
function r(e, t) {
	let n = {};
	for (let r of t) n[r] = i("div", `ipe-slot ${e}__slot ${e}__slot--${r}`), n[r].dataset.ipeSlot = r;
	return n;
}
function i(e, t = "", ...n) {
	let r = document.createElement(e);
	return t && (r.className = t), r.append(...n), r;
}
function a(e, t, n = "") {
	let r = i("a", n, t);
	return r.href = e, r.target = "_blank", r.rel = "noopener noreferrer", r;
}
function o(e, t) {
	e.addEventListener("click", (e) => {
		s(e) && t() && e.preventDefault();
	});
}
var s = (e) => !(e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey);
function c(e) {
	return new DOMParser().parseFromString(e, "text/html").body.textContent.trim();
}
//#endregion
//#region src/entries.ts
var l = {
	name: "quick-history-toolbox",
	inject: ["toolbox", "currentPage"],
	apply(e, { open: n, $: r }) {
		let i, a = () => {
			i?.();
			let { currentPage: a } = e;
			i = e.toolbox.addButton({
				id: "quick-history",
				group: "group1",
				index: 3,
				icon: t,
				tooltip: () => r("quickHistory"),
				disabled: !a.isEditable,
				onClick: () => n({ title: a.wikiTitle.getPrefixedText() })
			});
		};
		a(), e.on("current-page/changed", a);
	}
}, u = {
	name: "quick-history-links",
	inject: [
		"inArticleLinks",
		"wikiTitle",
		"i18n"
	],
	apply(e, { open: n, $: r }) {
		let i = ({ title: t, params: n }) => {
			if (t) return t;
			let r = n.get("title");
			try {
				return r ? e.wikiTitle.newTitle(r) : null;
			} catch {
				return null;
			}
		}, a = e.inArticleLinks.register({
			id: "quickHistory",
			create(e) {
				if (e.action !== "history") return null;
				let a = i(e);
				if (!a || a.getNamespaceId() < 0) return null;
				let s = a.getPrefixedText(), c = document.createElement("a");
				return c.href = e.anchor.href, c.className = "ipe-page-link ipe-quick-history-link", c.title = r("open", { page: s }), c.setAttribute("aria-label", c.title), c.append(t()), o(c, () => (n({ title: s }), !0)), c;
			}
		}), { language: s } = e.i18n;
		e.on("i18n/changed", () => {
			s !== e.i18n.language && (s = e.i18n.language, a());
		});
	}
}, d = "ipe-quick-history-diff-button", f = {
	name: "quick-history-diff",
	inject: ["getUrl"],
	apply(e, { open: t, $: n }) {
		e.on("quick-diff-ui/loaded", ({ modal: r, options: i, compare: a }) => {
			let o = a.totitle;
			!o || i.fromtext !== void 0 || i.totext !== void 0 || r.addButton({
				type: "link",
				side: "left",
				className: d,
				label: n("history"),
				href: e.getUrl(o, { action: "history" }),
				method(e) {
					s(e) && (e.preventDefault(), t({ title: o }));
				}
			});
		}), e.effect(() => () => {
			for (let e of document.querySelectorAll(`.${d}`)) e.remove();
		});
	}
}, p = {
	quickHistory: "Quick History",
	history: "History",
	titleOf: "History: {page}",
	open: "Quick history of {page}",
	loading: "Loading…",
	loadMore: "Load older revisions",
	compare: "Compare selected revisions",
	cur: "cur",
	prev: "prev",
	curTitle: "Difference from the current revision",
	prevTitle: "Difference from the previous revision",
	single: "This page has only one revision.",
	newer: "Newer revision to compare",
	older: "Older revision to compare",
	edit: "Edit",
	editRevision: "Edit from the revision of {time}",
	minor: "m",
	minorTitle: "Minor edit",
	bytes: "{size} bytes",
	userHidden: "User name hidden",
	summaryHidden: "Summary hidden",
	textHidden: "Content hidden",
	noSummary: "No summary",
	missing: "The page “{page}” does not exist, or its history has been deleted.",
	invalid: "“{page}” is not a page with a history.",
	failed: "Could not load the history: {message}",
	prefs: {
		description: "Where to open a page's history from.",
		toolbox: "Toolbox button",
		links: "Button after “history” links",
		linksHelp: "Needs In-article Links to be on.",
		diff: "Button in the Quick Diff window"
	}
}, m = {
	quickHistory: "快速历史",
	history: "历史",
	titleOf: "历史：{page}",
	open: "快速查看“{page}”的历史",
	loading: "正在加载……",
	loadMore: "加载更早的版本",
	compare: "对比选中的版本",
	cur: "当前",
	prev: "之前",
	curTitle: "与当前版本的差异",
	prevTitle: "与上一版本的差异",
	single: "此页面只有一个版本。",
	newer: "对比的较新版本",
	older: "对比的较旧版本",
	edit: "编辑",
	editRevision: "从 {time} 的版本开始编辑",
	minor: "小",
	minorTitle: "小编辑",
	bytes: "{size} 字节",
	userHidden: "用户名已隐藏",
	summaryHidden: "摘要已隐藏",
	textHidden: "内容已隐藏",
	noSummary: "无摘要",
	missing: "页面“{page}”不存在，或其历史已被删除。",
	invalid: "“{page}”不是有历史记录的页面。",
	failed: "无法加载历史：{message}",
	prefs: {
		description: "从哪些地方打开页面历史。",
		toolbox: "工具盒里的按钮",
		links: "「历史」链接后面的按钮",
		linksHelp: "需要启用「页内链」。",
		diff: "快速差异窗口里的按钮"
	}
}, h = {
	quickHistory: "快速歷史",
	history: "歷史",
	titleOf: "歷史：{page}",
	open: "快速檢視「{page}」的歷史",
	loading: "正在載入……",
	loadMore: "載入更早的版本",
	compare: "比較選取的版本",
	cur: "目前",
	prev: "先前",
	curTitle: "與目前版本的差異",
	prevTitle: "與上一版本的差異",
	single: "此頁面只有一個版本。",
	newer: "比較的較新版本",
	older: "比較的較舊版本",
	edit: "編輯",
	editRevision: "從 {time} 的版本開始編輯",
	minor: "小",
	minorTitle: "小修改",
	bytes: "{size} 位元組",
	userHidden: "使用者名稱已隱藏",
	summaryHidden: "摘要已隱藏",
	textHidden: "內容已隱藏",
	noSummary: "無摘要",
	missing: "頁面「{page}」不存在，或其歷史已被刪除。",
	invalid: "「{page}」不是有歷史記錄的頁面。",
	failed: "無法載入歷史：{message}",
	prefs: {
		description: "從哪些地方開啟頁面歷史。",
		toolbox: "工具盒裡的按鈕",
		links: "「歷史」連結後面的按鈕",
		linksHelp: "需要啟用「文章內連結」。",
		diff: "快速差異視窗裡的按鈕"
	}
}, g = class extends Error {
	constructor(e) {
		super(e), this.reason = e;
	}
};
function _(e, t) {
	if (!t || t.missing) return e;
	let n = (t.content ?? "").replace(/\[\[(?:[^|\]]*\|)?([^\]]*)\]\]/g, "$1").replace(/'{2,}|<[^>]*>/g, "").trim();
	return n === "-" ? "" : n;
}
var v = ({ sha1: e, sha1hidden: t }) => !t || e !== void 0;
function y(e, t) {
	let { size: n, parentid: r } = e, i;
	n !== void 0 && (r === 0 ? i = n : t?.revid === r && t.size !== void 0 && (i = n - t.size));
	let a = t?.revid === r && !v(t);
	return {
		...e,
		delta: i,
		readable: v(e),
		previous: r && !a ? r : void 0
	};
}
var b = class {
	constructor(e) {
		this.held = [], this.request = e;
	}
	get hasMore() {
		return this.cursor !== void 0;
	}
	async next() {
		let e = await this.request(this.cursor), t = e.query?.pages?.[0];
		if (t?.missing) throw new g("missing");
		if (!t?.revisions) throw new g("invalid");
		let n = [...this.held, ...t.revisions];
		return this.cursor = e.continue?.rvcontinue, this.held = this.hasMore ? n.splice(-1) : [], n.map((e, t) => y(e, n[t + 1] ?? this.held[0]));
	}
}, x = 1 / 240, S = 48, C = 0, w = (e = 0) => ({
	at: e,
	to: e,
	speed: 0
});
function T(e, t, n, r) {
	e.speed += ((e.to - e.at) * t - e.speed * n) * r, e.at += e.speed * r;
}
var E = ({ at: e, to: t, speed: n }) => Math.abs(t - e) > .1 || Math.abs(n) > 1;
function D(e) {
	e.at = e.to, e.speed = 0;
}
var O = (e, t, n) => Math.min(Math.max(e, t), n);
function k(e) {
	for (let t = e.parentElement; t; t = t.parentElement) if (t.scrollHeight > t.clientHeight && /auto|scroll/.test(getComputedStyle(t).overflowY)) return t;
	return document.documentElement;
}
function A() {
	let e = i("span", "ipe-quick-history__pin");
	return e.tabIndex = 0, e.setAttribute("role", "slider"), e.setAttribute("aria-orientation", "vertical"), e.append(n("svg", {
		viewBox: "-6 -24 24 26",
		width: 24,
		height: 26,
		"aria-hidden": "true"
	}, [n("ellipse", {
		class: "ipe-quick-history__pin-shadow",
		cx: 3,
		cy: 0,
		rx: 5,
		ry: 1.6
	}), n("g", { class: "ipe-quick-history__pin-body" }, [
		n("path", {
			class: "ipe-is-needle",
			d: "M0 0V-8"
		}),
		n("path", {
			class: "ipe-is-dark",
			d: "M-6 -8.5a6 2.6 0 0 0 12 0v-1.6h-12z"
		}),
		n("ellipse", {
			cx: 0,
			cy: -10,
			rx: 6,
			ry: 2.6
		}),
		n("path", {
			class: "ipe-is-dark",
			d: "M-3 -10L-2.4 -17H2.4L3 -10a3 1.2 0 0 1 -6 0z"
		}),
		n("path", {
			class: "ipe-is-dark",
			d: "M-5 -17a5 2.2 0 0 0 10 0v-1.8h-10z"
		}),
		n("ellipse", {
			cx: 0,
			cy: -18.8,
			rx: 5,
			ry: 2.2
		}),
		n("ellipse", {
			class: "ipe-is-shine",
			cx: -1.4,
			cy: -19.2,
			rx: 2,
			ry: .7
		})
	])])), e;
}
function j(e, t, r) {
	let a = [], o = [], s, c, l = {
		x: w(),
		y: w()
	}, u = matchMedia("(prefers-reduced-motion: reduce)"), d = `ipe-quick-history-rope-${++C}`, f = n("linearGradient", {
		id: d,
		gradientUnits: "userSpaceOnUse"
	}, [n("stop", {
		class: "ipe-is-newer",
		offset: 0
	}), n("stop", {
		class: "ipe-is-older",
		offset: 1
	})]), p = n("path", { stroke: `url(#${d})` }), m = i("div", "ipe-quick-history__board ipe-is-unpinned", e);
	m.append(n("svg", {
		class: "ipe-quick-history__rope",
		"aria-hidden": "true"
	}, [f, p]));
	let h = (e) => o[+(e === o[0])], g = () => [...o].sort((e, t) => a.indexOf(e.stop) - a.indexOf(t.stop)), _ = ({ cell: e }) => {
		let t = e.firstElementChild;
		return {
			x: t.offsetLeft + t.offsetWidth / 2,
			y: t.offsetTop + t.offsetHeight / 2
		};
	}, v = () => {
		let e = Math.abs(o[0].y.at - o[1].y.at);
		return u.matches ? 0 : -30 / (1 + e / 160);
	}, y = () => {
		for (let e of o) {
			e.el.style.translate = `${e.x.at}px ${e.y.at}px`;
			let t = e === c?.pin || Math.abs(e.y.to - e.y.at) > 4;
			e.isLifted && !t && (l.x.speed += 480), e.isLifted = t, e.el.classList.toggle("ipe-is-lifted", t);
		}
		let [e, t] = g(), n = (e.x.at + t.x.at) / 2 + l.x.at, r = (e.y.at + t.y.at) / 2 + l.y.at;
		p.setAttribute("d", `M${e.x.at} ${e.y.at}Q${n} ${r} ${t.x.at} ${t.y.at}`), f.setAttribute("x1", "0"), f.setAttribute("x2", "0"), f.setAttribute("y1", `${e.y.at}`), f.setAttribute("y2", `${t.y.at}`);
	}, b = (e) => {
		let t = Math.abs(o[0].y.at - o[1].y.at), n = (o[0].y.at + o[1].y.at) / 2;
		c && z(c, e);
		for (let t = e; t > 0; t -= x) {
			let e = Math.min(t, x);
			for (let t of o) t !== c?.pin && (T(t.x, 420, 30, e), T(t.y, 420, 30, e));
			T(l.x, 320, 6, e), T(l.y, 320, 6, e);
		}
		let r = Math.abs(o[0].y.at - o[1].y.at) - t;
		l.x.to = v(), l.x.speed += r * 5, l.x.at = O(l.x.at, -44, 26), l.y.at = O(l.y.at + n - (o[0].y.at + o[1].y.at) / 2, -60, 60);
	}, j = 0, M = 0, N = (e) => {
		if (j = 0, !m.isConnected) return;
		let t = O((e - M) / 1e3, 0, .05);
		M = e, u.matches ? (c && z(c, t), F()) : b(t), y();
		let n = [
			...o.flatMap(({ x: e, y: t }) => [e, t]),
			l.x,
			l.y
		];
		(c || n.some(E)) && (j = requestAnimationFrame(N));
	}, P = () => {
		j ||= (M = performance.now(), requestAnimationFrame(N));
	}, F = () => {
		for (let e of o) e !== c?.pin && [e.x, e.y].forEach(D);
		l.x.to = v(), D(l.x), D(l.y);
	}, I = () => {
		for (let e of o) {
			let { x: t, y: n } = _(e.stop);
			e.x.to = t, e.y.to = n;
		}
	}, L = () => {
		let [e, n] = g();
		for (let n of o) {
			let r = n === e;
			n.el.classList.toggle("ipe-is-newer", r), n.el.classList.toggle("ipe-is-older", !r), n.el.setAttribute("aria-label", r ? t.newer : t.older), n.el.setAttribute("aria-valuemin", "1"), n.el.setAttribute("aria-valuemax", `${a.length}`), n.el.setAttribute("aria-valuenow", `${a.indexOf(n.stop) + 1}`), n.el.setAttribute("aria-valuetext", n.stop.date);
		}
		for (let t of a) {
			let { classList: r } = t.cell.parentElement;
			r.toggle("ipe-is-newer", t === e.stop), r.toggle("ipe-is-older", t === n.stop);
		}
		r(e.stop.revid, n.stop.revid);
	}, R = (e, t) => {
		!t || o.some((e) => e.stop === t) || (e.stop = t, s = e, I(), L(), P());
	}, z = ({ pin: e, scroller: t, offset: n, startX: r, x: i, y: o }, s) => {
		let c = t.getBoundingClientRect(), l = Math.max(c.top, 0) + S, u = Math.min(c.bottom, innerHeight) - S, d = Math.min(o - l, 0) + Math.max(o - u, 0);
		d && (t.scrollTop += O(d, -48, S) * 12 * s);
		let f = a.filter((t) => t !== h(e).stop), p = O(o + n - m.getBoundingClientRect().top, _(a[0]).y, _(a.at(-1)).y);
		e.y.at = p, e.x.at = e.x.to + 14 * Math.tanh((i - r) / 60), e.x.speed = e.y.speed = 0;
		let g = ({ cell: e }) => {
			let { offsetTop: t, offsetHeight: n } = e.parentElement;
			return Math.max(t - p, p - t - n, 0);
		};
		R(e, f.reduce((e, t) => g(t) < g(e) ? t : e));
	}, B = (e) => {
		let t = {
			el: A(),
			stop: e,
			x: w(),
			y: w(),
			isLifted: !1
		};
		return t.el.addEventListener("pointerdown", (e) => {
			e.button || c || (t.el.setPointerCapture(e.pointerId), c = {
				pin: t,
				scroller: k(m),
				offset: m.getBoundingClientRect().top + t.y.at - e.clientY,
				startX: e.clientX,
				x: e.clientX,
				y: e.clientY
			}, P());
		}), t.el.addEventListener("pointermove", (e) => {
			c?.pin === t && Object.assign(c, {
				x: e.clientX,
				y: e.clientY
			});
		}), t.el.addEventListener("lostpointercapture", () => {
			c?.pin === t && (c = void 0);
		}), t.el.addEventListener("keydown", (e) => {
			let n = {
				ArrowUp: -1,
				ArrowDown: 1
			}[e.key];
			if (!n) return;
			e.preventDefault();
			let r = a.indexOf(t.stop) + n;
			a[r] === h(t).stop && (r += n), R(t, a[r]), t.stop.cell.parentElement.scrollIntoView({ block: "nearest" });
		}), m.append(t.el), t;
	};
	return new ResizeObserver(() => {
		o.length && (I(), F(), y());
	}).observe(e), {
		el: m,
		createCell(e) {
			let t = i("div", "ipe-quick-history__pick");
			if (!e) return t;
			let n = {
				...e,
				cell: t
			};
			return a.push(n), t.append(i("span", "ipe-quick-history__dot")), t.addEventListener("click", () => o.length && R(h(s), n)), t;
		},
		update() {
			if (!o.length) {
				let [e, t] = a;
				if (!e || !t) return;
				o = [B(e), B(t)], s = o[0], m.classList.remove("ipe-is-unpinned"), I(), F(), y();
			}
			L();
		}
	};
}
//#endregion
//#region src/window.ts
var M = 20;
function N(e) {
	let t = {
		dateStyle: "medium",
		timeStyle: "short"
	};
	try {
		return new Intl.DateTimeFormat(e, t);
	} catch {
		return new Intl.DateTimeFormat(void 0, t);
	}
}
function P(e, t) {
	let n = /* @__PURE__ */ new Map(), s = async (t, n) => {
		let { data: r } = await e.api.get({
			action: "query",
			formatversion: 2,
			prop: "revisions",
			titles: t,
			rvprop: "ids|timestamp|flags|parsedcomment|user|size|tags|sha1",
			rvlimit: M,
			...n && { rvcontinue: n }
		});
		return r;
	}, l = async (t) => {
		let r = [...new Set(t)].filter((e) => !n.has(e));
		if (!r.length) return;
		let { data: i } = await e.api.get({
			action: "query",
			formatversion: 2,
			meta: "allmessages",
			ammessages: r.map((e) => `tag-${e}`).join("|"),
			amenableparser: !0
		}), a = i.query?.allmessages ?? [];
		for (let e of r) {
			let t = a.find(({ name: t }) => t === `tag-${e}`);
			n.set(e, _(e, t));
		}
	}, u = (n, r, i) => {
		let s = a(e.getUrl(n, {
			action: "edit",
			oldid: r
		}), t("edit"), "ipe-modal-btn ipe-is-small ipe-quick-history__edit");
		return s.setAttribute("aria-label", t("editRevision", { time: i })), o(s, () => {
			let t = e.get("quickEditUI");
			return t?.open({ revision: r }), !!t;
		}), s;
	}, d = (t, n, r, i = "") => {
		let s = a(e.getUrl("", {
			oldid: t,
			diff: n
		}), r, i);
		return o(s, () => {
			let r = e.get("quickDiffUI");
			return r?.open({
				fromrev: t,
				torev: n
			}), !!r;
		}), s;
	};
	return (o) => {
		let { title: f } = o, p = e.modal.show({
			title: t("titleOf", { page: f }),
			sizeClass: "medium",
			narrowFullscreen: !0
		}), m = new b((e) => s(f, e)), h = N(e.i18n.language), _ = [], v = [], y = i("ol", "ipe-quick-history__list"), x = j(y, {
			newer: t("newer"),
			older: t("older")
		}, (e, n) => {
			p.setButtons([{
				label: t("compare"),
				className: "ipe-is-primary"
			}]), p.get$buttons().querySelector("button").replaceWith(d(n, e, t("compare"), "ipe-modal-btn ipe-is-primary"));
		}), S = i("p", "ipe-quick-history__status"), C = i("button", "ipe-modal-btn ipe-quick-history__more");
		C.type = "button", C.addEventListener("click", () => void F());
		let w = r("ipe-quick-history", ["notices", "footer"]), T = i("section", "ipe-quick-history", w.notices, x.el, S, C, w.footer);
		p.setContent(T);
		let E = ({ user: n, userhidden: r, anon: o, temp: s }) => {
			if (!n) return i("span", "ipe-quick-history__hidden", t("userHidden"));
			let c = o || s ? `Special:Contributions/${n}` : `User:${n}`, l = a(e.getUrl(c), n);
			return r && (l.className = "ipe-quick-history__hidden", l.title = t("userHidden")), l;
		}, D = ({ revid: e, readable: n, previous: r }) => {
			let a = _[0], o = n && a.readable && a.revid !== e ? d(e, a.revid, t("cur")) : i("span", "", t("cur")), s = n && r ? d(r, e, t("prev")) : i("span", "", t("prev"));
			return o.title = t("curTitle"), s.title = t("prevTitle"), i("span", "ipe-quick-history__diffs", "(", o, " | ", s, ")");
		}, O = (e, n) => {
			let r = i("span", "ipe-quick-history__size", t("bytes", { size: e.toLocaleString() }));
			if (n !== void 0) {
				let [e, t] = n > 0 ? ["+", "ipe-is-added"] : n < 0 ? ["−", "ipe-is-removed"] : ["±", ""];
				r.append(" ", i("span", t, e + Math.abs(n).toLocaleString()));
			}
			return r;
		}, k = ({ parsedcomment: e, commenthidden: n }) => {
			let r = c(e ?? ""), a = i("p", "ipe-quick-history__summary", r);
			return n ? (a.classList.add("ipe-quick-history__hidden"), r ? a.title = t("summaryHidden") : a.textContent = t("summaryHidden")) : r || (a.classList.add("ipe-is-empty"), a.textContent = t("noSummary")), a;
		}, A = (n) => {
			let { revid: r, readable: o } = n, s = n.timestamp ? h.format(new Date(n.timestamp)) : `#${r}`, c = i("div", "ipe-quick-history__facts", D(n), o ? a(e.getUrl(f, { oldid: r }), s) : i("span", "ipe-quick-history__hidden", s), E(n));
			if (n.minor) {
				let e = i("abbr", "ipe-quick-history__minor", t("minor"));
				e.title = t("minorTitle"), c.append(e);
			}
			n.size !== void 0 && c.append(O(n.size, n.delta));
			for (let e of n.tags ?? []) {
				let t = i("span", "ipe-quick-history__tag");
				t.hidden = !0, v.push({
					tag: e,
					chip: t
				}), c.append(t);
			}
			o || c.append(i("span", "ipe-quick-history__tag", t("textHidden")));
			let l = i("li", "", x.createCell(o ? {
				revid: r,
				date: s
			} : void 0), i("div", "ipe-quick-history__main", c, k(n)));
			return o && l.append(u(f, r, s)), l;
		}, M = () => {
			for (let { tag: e, chip: t } of v) t.textContent = n.get(e) ?? e, t.hidden = !t.textContent;
		}, P = (e, t = !1) => {
			S.setAttribute("role", t ? "alert" : "status"), S.classList.toggle("ipe-is-error", t), S.textContent = e, S.hidden = !e;
		}, F = async () => {
			P(t("loading")), C.hidden = !0;
			try {
				let n = await m.next();
				if (p.isDestroyed) return;
				_.push(...n), y.append(...n.map(A)), x.update(), P(_.length === 1 && !m.hasMore ? t("single") : ""), C.textContent = t("loadMore"), C.hidden = !m.hasMore, l(n.flatMap((e) => e.tags ?? [])).catch((t) => e.logger("quick-history").warn("Failed to load tag names", t)).then(M);
			} catch (n) {
				if (p.isDestroyed) return;
				if (n instanceof g) return P(t(n.reason, { page: f }), !0);
				e.logger("quick-history").warn(n);
				let r = n instanceof Error ? n.message : String(n);
				P(t("failed", { message: r }), !0), C.textContent = e.$("std.retry"), C.hidden = !1;
			}
		};
		F(), e.emit("quick-history/opened", {
			options: o,
			modal: p,
			root: T,
			slots: w
		});
	};
}
//#endregion
//#region src/index.ts
var F = {
	toolbox: l,
	links: u,
	diff: f
}, I = {
	name: "quick-history",
	inject: [
		"api",
		"currentPage",
		"getUrl",
		"i18n",
		"modal",
		"preferences",
		"wikiTitle"
	],
	apply(e) {
		let { $: t } = e.i18n.define("quickHistory", {
			en: p,
			"zh-hans": m,
			"zh-hant": h
		}), n = P(e, t);
		e.set("quickHistory", { open: n }), e.on("popover/action", ({ id: e, title: t }) => {
			if (e === "history") return n({ title: t }), !0;
		});
		let { Schema: r } = e, i = e.preferences.define("quickHistory", {
			schema: r.object({
				toolbox: r.boolean().default(!0),
				links: r.boolean().default(!0),
				diff: r.boolean().default(!0)
			}),
			form: {
				category: "editor",
				index: 10,
				title: ".quickHistory",
				description: ".prefs.description",
				fields: [
					{
						key: "toolbox",
						type: "boolean",
						label: ".prefs.toolbox"
					},
					{
						key: "links",
						type: "boolean",
						label: ".prefs.links",
						help: ".prefs.linksHelp"
					},
					{
						key: "diff",
						type: "boolean",
						label: ".prefs.diff"
					}
				]
			}
		});
		for (let r of Object.keys(F)) {
			let a, o = (i) => {
				a?.dispose(), a = i ? e.plugin(F[r], {
					open: n,
					$: t
				}) : void 0;
			};
			o(i.get(r)), i.watch(r, o);
		}
	}
};
//#endregion
export { I as default };

//# sourceMappingURL=index.mjs.map