var e = {
	title: "Classic Links",
	quickEditText: "Restore text quick edit in section headings",
	articleEditText: "Restore bracketed quick edit links in article content",
	diffEditText: "Restore text quick edit in diff revision headers",
	nativeDiff: "Open Quick Diff using the original diff links and history comparison buttons",
	quickEdit: "Quick edit"
}, t = {
	title: "经典链接",
	quickEditText: "将段落编辑旁的快速编辑恢复为文字链接",
	articleEditText: "将正文中的快速编辑图标恢复为方括号文字链接",
	diffEditText: "将差异页版本标题的快速编辑恢复为文字链接",
	nativeDiff: "通过原生差异链接和历史比较按钮打开快速差异",
	quickEdit: "快速编辑"
}, n = {
	title: "經典連結",
	quickEditText: "將段落編輯旁的快速編輯恢復為文字連結",
	articleEditText: "將正文中的快速編輯圖示恢復為方括號文字連結",
	diffEditText: "將差異頁版本標題的快速編輯恢復為文字連結",
	nativeDiff: "透過原生差異連結和歷史比較按鈕開啟快速差異",
	quickEdit: "快速編輯"
}, r = "classicLinks", i = "a.ipe-in-article-link.ipe-quick-edit-link:has(> svg)", a = "ipe-classic-edit-text", o = "ipe-classic-edit-divider", s = "ipe-classic-edit-native-punctuation", c = "ipe-classic-edit-bracket", l = "ipe-classic-native-diff", u = "a.ipe-in-article-link.ipe-quick-diff-link";
function d(e) {
	if (typeof mw < "u" && typeof mw.message == "function") {
		let e = mw.message("pipe-separator");
		if (e.exists()) return e.text();
	}
	return e.closest(".mw-editsection")?.querySelector(".mw-editsection-divider:not(.ipe-classic-edit-divider)")?.textContent || " | ";
}
function f(e) {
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
function p(e) {
	let t = e.nextElementSibling;
	return (t?.matches(".ipe-quick-diff-history") ? t : t?.matches("div, span") ? t.querySelector(":scope > .ipe-quick-diff-history:only-child") : null)?.querySelector(":scope > button[type=\"button\"]") ?? null;
}
function m(e) {
	return !e.defaultPrevented && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
}
var h = {
	name: "classic-links",
	inject: ["preferences", "i18n"],
	apply(h) {
		let g = h.preferences.define(r, {
			schema: h.Schema.object({
				quickEditText: h.Schema.boolean().default(!0),
				articleEditText: h.Schema.boolean().default(!0),
				nativeDiff: h.Schema.boolean().default(!0),
				diffEditText: h.Schema.boolean().default(!0)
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
						key: "diffEditText",
						type: "boolean",
						label: ".diffEditText"
					}
				]
			}
		}), _ = /* @__PURE__ */ new Map(), v = !0, y = document.documentElement, b = h.i18n.define(r, {
			en: e,
			"zh-hans": t,
			"zh-hant": n
		}), x = () => h.$(`${r}.quickEdit`), S = (e) => e.closest(".mw-editsection, .mw-diff-edit"), C = (e) => {
			if (e.closest("#pagehistory, .ipe-quick-edit-history")) return !1;
			let t = S(e);
			return g.get(t?.matches(".mw-diff-edit") ? "diffEditText" : t ? "quickEditText" : "articleEditText");
		}, w = (e) => {
			let t = _.get(e);
			t && (t.prefix?.remove(), t.suffix?.remove(), t.label.remove(), e.classList.remove(a, s), _.delete(e));
		}, T = () => {
			for (let e of _.keys()) w(e);
		}, E = (e, t) => {
			let n = document.createElement("span");
			return n.className = e, n.setAttribute("aria-hidden", "true"), n.textContent = t, n;
		}, D = (e) => {
			if (!e.isConnected || !C(e) || _.has(e) || e.textContent?.trim()) return;
			let t = document.createElement("span"), n = S(e), r = n?.matches(".mw-editsection") ? n : null, i = r && f(r), l = n ? i ? void 0 : E(r ? "mw-editsection-divider ipe-classic-edit-divider" : o, d(e)) : E(c, "["), u = n ? void 0 : E(c, "]");
			t.textContent = x(), t.className = "ipe-classic-edit-label", l && e.before(l), u && e.after(u), e.append(t), e.classList.add(a), i && e.classList.add(s), _.set(e, {
				label: t,
				prefix: l,
				suffix: u,
				container: n
			});
		}, O = (e) => {
			e.matches(i) && D(e), e.querySelectorAll(i).forEach(D);
		}, k = new MutationObserver((e) => {
			for (let [e, { label: t, prefix: n, suffix: r, container: i }] of _) {
				if (!e.isConnected || !C(e)) {
					w(e);
					continue;
				}
				if (i !== S(e)) {
					w(e), D(e);
					continue;
				}
				n && n.nextElementSibling !== e && e.before(n), r && r.previousElementSibling !== e && e.after(r), t.parentElement !== e && e.append(t);
			}
			for (let t of e) {
				t.target instanceof Element && t.target.matches(i) && D(t.target);
				for (let e of t.addedNodes) e instanceof Element && O(e);
			}
		}), A = () => {
			if (k.disconnect(), !v || !g.get("quickEditText") && !g.get("articleEditText") && !g.get("diffEditText")) return T();
			for (let e of _.keys()) C(e) || w(e);
			O(y), k.observe(y, {
				childList: !0,
				subtree: !0
			});
		}, j = () => y.classList.toggle(l, v && g.get("nativeDiff")), M = () => {
			for (let [e, { label: t, prefix: n, suffix: r }] of _) t.textContent = x(), n && !r && (n.textContent = d(e));
		}, N = (e) => {
			if (!g.get("nativeDiff") || !m(e) || !(e.target instanceof Element)) return;
			let t = e.target.closest("a[href]:not(.ipe-in-article-link, .ipe-quick-edit-link), #mw-history-compare .mw-history-compareselectedversions-button");
			if (!t) return;
			let n = t.nextElementSibling, r = t instanceof HTMLAnchorElement ? n?.matches(u) ? n : null : p(t);
			r instanceof HTMLElement && (e.preventDefault(), r.click());
		};
		h.effect(() => (document.addEventListener("click", N), () => {
			v = !1, k.disconnect(), y.classList.remove(l), document.removeEventListener("click", N), T();
		})), g.watch("quickEditText", A), g.watch("articleEditText", A), g.watch("diffEditText", A), g.watch("nativeDiff", j), h.on("i18n/changed", M), b.then(M), A(), j();
	}
};
//#endregion
export { h as default };

//# sourceMappingURL=index.mjs.map