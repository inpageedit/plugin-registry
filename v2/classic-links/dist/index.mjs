var e = {
	title: "Classic Links",
	quickEditText: "Restore text quick edit in section headings",
	articleEditText: "Restore bracketed quick edit links in article content",
	diffEditText: "Restore text quick edit in diff revision headers",
	nativeDiff: "Open Quick Diff using the original diff links and history comparison buttons",
	quickEdit: "Quick edit",
	nativeHistory: "Open Quick History using the original history links"
}, t = {
	title: "经典链接",
	quickEditText: "将段落编辑旁的快速编辑恢复为文字链接",
	articleEditText: "将正文中的快速编辑图标恢复为方括号文字链接",
	diffEditText: "将差异页版本标题的快速编辑恢复为文字链接",
	nativeDiff: "通过原生差异链接和历史比较按钮打开快速差异",
	quickEdit: "快速编辑",
	nativeHistory: "通过原生历史链接打开快速历史"
}, n = {
	title: "經典連結",
	quickEditText: "將段落編輯旁的快速編輯恢復為文字連結",
	articleEditText: "將正文中的快速編輯圖示恢復為方括號文字連結",
	diffEditText: "將差異頁版本標題的快速編輯恢復為文字連結",
	nativeDiff: "透過原生差異連結和歷史比較按鈕開啟快速差異",
	quickEdit: "快速編輯",
	nativeHistory: "透過原生歷史連結開啟快速歷史"
}, r = "a.ipe-page-link.ipe-classic-edit-text:not(#ipe-_){margin-inline-start:0}.mw-editsection-divider.ipe-classic-edit-divider:not(#ipe-_),.mw-diff-edit .ipe-classic-edit-divider:not(#ipe-_){-webkit-user-select:none;user-select:none;display:inline}.ipe-classic-edit-bracket{-webkit-user-select:none;user-select:none}a.ipe-classic-edit-text>svg,.ipe-classic-native-diff a[href]:not(.ipe-in-article-link,.ipe-quick-edit-link)+a.ipe-in-article-link.ipe-quick-diff-link:not(#ipe-_){display:none}.ipe-classic-native-diff #mw-history-compare .mw-history-compareselectedversions-button+.ipe-quick-diff-history:has(>button[type=button]){display:none}.ipe-classic-native-diff #mw-history-compare .mw-history-compareselectedversions-button+:is(div,span)>.ipe-quick-diff-history:only-child:has(>button[type=button]){display:none}.ipe-classic-native-history a[href]:not(.ipe-in-article-link,.ipe-quick-edit-link)+a.ipe-in-article-link.ipe-quick-history-link:not(#ipe-_){display:none}a.ipe-page-link.ipe-classic-edit-native-punctuation:not(#ipe-_){display:inline-block}a.ipe-page-link.ipe-classic-edit-text:not(.ipe-classic-edit-native-punctuation):not(#ipe-_):before,a.ipe-page-link.ipe-classic-edit-text:not(.ipe-classic-edit-native-punctuation):not(#ipe-_):after{content:none}", i = "classicLinks", a = "a.ipe-in-article-link.ipe-quick-edit-link:has(> svg)", o = "ipe-classic-edit-text", s = "ipe-classic-edit-divider", c = "ipe-classic-edit-native-punctuation", l = "ipe-classic-edit-bracket", u = "ipe-classic-native-diff", d = "a.ipe-in-article-link.ipe-quick-diff-link", f = "ipe-classic-native-history", p = "a.ipe-in-article-link.ipe-quick-history-link";
function m(e) {
	if (typeof mw < "u" && typeof mw.message == "function") {
		let e = mw.message("pipe-separator");
		if (e.exists()) return e.text();
	}
	return e.closest(".mw-editsection")?.querySelector(".mw-editsection-divider:not(.ipe-classic-edit-divider)")?.textContent || " | ";
}
function h(e) {
	if ([...e.querySelectorAll(".mw-editsection-bracket")].some((e) => {
		let t = getComputedStyle(e);
		return t.display !== "none" && t.visibility !== "hidden";
	})) return !1;
	let t = (e, t, n) => {
		if (!e) return !1;
		let r = getComputedStyle(e, t);
		return r.display !== "none" && r.visibility !== "hidden" && r.content.includes(n);
	}, n = [...e.querySelectorAll("a")], r = n.find((e) => !e.matches(".ipe-in-article-link"));
	return (t(e, "::before", "[") || t(r, "::before", "[")) && (t(e, "::after", "]") || t(n.at(-1), "::after", "]"));
}
function g(e) {
	let t = e.nextElementSibling;
	return (t?.matches(".ipe-quick-diff-history") ? t : t?.matches("div, span") ? t.querySelector(":scope > .ipe-quick-diff-history:only-child") : null)?.querySelector(":scope > button[type=\"button\"]") ?? null;
}
function _(e) {
	return !e.defaultPrevented && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
}
var v = {
	name: "classic-links",
	inject: ["preferences", "i18n"],
	apply(v) {
		let y = v.preferences.define(i, {
			schema: v.Schema.object({
				quickEditText: v.Schema.boolean().default(!0),
				articleEditText: v.Schema.boolean().default(!0),
				nativeDiff: v.Schema.boolean().default(!0),
				nativeHistory: v.Schema.boolean().default(!0),
				diffEditText: v.Schema.boolean().default(!0)
			}),
			form: {
				category: "editor",
				title: ".title",
				fields: [
					{
						key: "quickEditText",
						type: "boolean",
						label: ".quickEditText"
					},
					{
						key: "articleEditText",
						type: "boolean",
						label: ".articleEditText"
					},
					{
						key: "nativeDiff",
						type: "boolean",
						label: ".nativeDiff"
					},
					{
						key: "nativeHistory",
						type: "boolean",
						label: ".nativeHistory"
					},
					{
						key: "diffEditText",
						type: "boolean",
						label: ".diffEditText"
					}
				]
			}
		}), b = /* @__PURE__ */ new Map(), x = !0, S = document.documentElement, C = document.createElement("style");
		C.textContent = r, v.mount(document.head, C, "prepend");
		let w = v.i18n.define(i, {
			en: e,
			"zh-hans": t,
			"zh-hant": n
		}), T = () => v.$(`${i}.quickEdit`), E = (e) => e.closest(".mw-editsection, .mw-diff-edit"), D = (e) => {
			if (e.closest("#pagehistory, .ipe-quick-edit-history")) return !1;
			let t = E(e);
			return y.get(t?.matches(".mw-diff-edit") ? "diffEditText" : t ? "quickEditText" : "articleEditText");
		}, O = (e) => {
			let t = b.get(e);
			t && (t.prefix?.remove(), t.suffix?.remove(), t.label.remove(), e.classList.remove(o, c), b.delete(e));
		}, k = () => {
			for (let e of b.keys()) O(e);
		}, A = (e, t) => {
			let n = document.createElement("span");
			return n.className = e, n.setAttribute("aria-hidden", "true"), n.textContent = t, n;
		}, j = (e) => {
			if (!e.isConnected || !D(e) || b.has(e) || e.textContent?.trim()) return;
			let t = document.createElement("span"), n = E(e), r = n?.matches(".mw-editsection") ? n : null, i = r && h(r), a = n ? i ? void 0 : A(r ? "mw-editsection-divider ipe-classic-edit-divider" : s, m(e)) : A(l, "["), u = n ? void 0 : A(l, "]");
			t.textContent = T(), t.className = "ipe-classic-edit-label", a && e.before(a), u && e.after(u), e.append(t), e.classList.add(o), i && e.classList.add(c), b.set(e, {
				label: t,
				prefix: a,
				suffix: u,
				container: n
			});
		}, M = (e) => {
			e.matches(a) && j(e), e.querySelectorAll(a).forEach(j);
		}, N = new MutationObserver((e) => {
			for (let [e, { label: t, prefix: n, suffix: r, container: i }] of b) {
				if (!e.isConnected || !D(e)) {
					O(e);
					continue;
				}
				if (i !== E(e)) {
					O(e), j(e);
					continue;
				}
				n && n.nextElementSibling !== e && e.before(n), r && r.previousElementSibling !== e && e.after(r), t.parentElement !== e && e.append(t);
			}
			for (let t of e) {
				t.target instanceof Element && t.target.matches(a) && j(t.target);
				for (let e of t.addedNodes) e instanceof Element && M(e);
			}
		}), P = () => {
			if (N.disconnect(), !x || !y.get("quickEditText") && !y.get("articleEditText") && !y.get("diffEditText")) return k();
			for (let e of b.keys()) D(e) || O(e);
			M(S), N.observe(S, {
				childList: !0,
				subtree: !0
			});
		}, F = () => S.classList.toggle(u, x && y.get("nativeDiff")), I = () => S.classList.toggle(f, x && y.get("nativeHistory")), L = () => {
			for (let [e, { label: t, prefix: n, suffix: r }] of b) t.textContent = T(), n && !r && (n.textContent = m(e));
		}, R = (e) => {
			if (!y.get("nativeDiff") && !y.get("nativeHistory") || !_(e) || !(e.target instanceof Element)) return;
			let t = e.target.closest("a[href]:not(.ipe-in-article-link, .ipe-quick-edit-link), #mw-history-compare .mw-history-compareselectedversions-button");
			if (!t) return;
			let n = t.nextElementSibling, r = null;
			t instanceof HTMLAnchorElement ? (y.get("nativeDiff") && n?.matches(d) || y.get("nativeHistory") && n?.matches(p)) && (r = n) : y.get("nativeDiff") && (r = g(t)), r instanceof HTMLElement && (e.preventDefault(), r.click());
		};
		v.effect(() => (document.addEventListener("click", R), () => {
			x = !1, N.disconnect(), S.classList.remove(u, f), document.removeEventListener("click", R), k();
		})), y.watch("quickEditText", P), y.watch("articleEditText", P), y.watch("diffEditText", P), y.watch("nativeDiff", F), y.watch("nativeHistory", I), v.on("i18n/changed", L), w.then(L), P(), F(), I();
	}
};
//#endregion
export { v as default };

//# sourceMappingURL=index.mjs.map