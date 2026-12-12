//#region src/skin.ts
var e = [
	"#ca-edit[href]",
	"#ca-edit a[href]",
	"#ca-edit-source[href]",
	"#ca-edit-source a[href]",
	"#ca-create[href]",
	"#ca-create a[href]",
	"#ca-moeskin-edit[href]",
	"#ca-ve-edit[href]",
	"#ca-ve-edit a[href]"
].join(", ");
function t() {
	let { classList: t } = document.body, n = (t.contains("skin-citizen") ? [".citizen-page-actions #p-views"] : t.contains("skin-timeless") ? ["#mw-page-header-links #p-views", "#p-views"] : t.contains("skin-vector-2022") || t.contains("skin-vector") ? ["#p-views", "#p-cactions"] : []).flatMap((t) => Array.from(document.querySelector(t)?.querySelectorAll(e) ?? []));
	if (t.contains("skin-monobook") && t.contains("skin--responsive") && window.matchMedia("(max-width: 550px)").matches) return Array.from(document.querySelectorAll("#ca-edit-mobile[href], #ca-edit-mobile a[href]"));
	let r = (e) => Number(!!e.closest("#ca-ve-edit"));
	return t.contains("skin-moeskin") ? [...document.querySelectorAll(e)].filter((e) => e.getClientRects().length > 0).sort((e, t) => Number(t.classList.contains("page-tool-link")) - Number(e.classList.contains("page-tool-link")) || r(e) - r(t)) : [.../* @__PURE__ */ new Set([...n, ...document.querySelectorAll(e)])].sort((e, t) => r(e) - r(t));
}
function n(e) {
	let t = e.closest("li") ?? e, n = e.closest(".citizen-page-actions #p-views");
	return n ? {
		reference: n,
		nativeItem: t,
		layout: "citizen"
	} : {
		reference: t,
		nativeItem: t,
		layout: t.classList.contains("page-actions-menu__list-item") ? "minerva" : document.body.classList.contains("skin-timeless") && e.closest(".tools-inline") ? "timeless" : t === e ? "inline" : "list",
		overflow: document.body.classList.contains("skin-vector-2022") && window.matchMedia("(max-width: 719.98px)").matches && e.closest("#p-views") && document.querySelector("#p-cactions:not([hidden]):is(:not(.emptyPortlet), .vector-has-collapsible-items) ul") || void 0
	};
}
function r(e, t, n, r = !1) {
	let i = "http://www.w3.org/2000/svg", a = document.createElementNS(i, "svg");
	a.setAttribute("viewBox", "0 0 24 24"), a.setAttribute("width", "20"), a.setAttribute("height", "20"), a.setAttribute("aria-hidden", "true"), a.setAttribute("fill", "none"), a.setAttribute("stroke", "currentColor"), a.setAttribute("stroke-width", "1.75"), a.setAttribute("stroke-linecap", "round"), a.setAttribute("stroke-linejoin", "round");
	let o = document.createElementNS(i, "path");
	if (o.setAttribute("d", n ? "M4 5h16M4 9h16M4 13h9M4 17h5" : "M4 20h4l11-11a2.8 2.8 0 0 0-4-4L4 16v4m9-13 4 4"), a.append(o), e.setAttribute("aria-label", t), e.title = t, r) {
		let n = document.createElement("span");
		n.textContent = t, e.replaceChildren(a, n);
	} else e.replaceChildren(a);
}
function i(e, t) {
	let { reference: n, nativeItem: i, layout: a, overflow: o } = e, s = (e) => e.classList.contains("ipe-page-action-edit-lead");
	if (a === "inline") {
		if (i.classList.contains("page-tool-link")) for (let e of t) e.classList.add("page-tool-link", "ipe-page-action-moeskin"), r(e, e.textContent ?? "", s(e));
		return n.after(...t), t;
	}
	let c = t.map((e) => {
		let t = document.createElement("li");
		for (let e of [
			"mw-list-item",
			"vector-tab-noicon",
			"toggle-list-item",
			"page-actions-menu__list-item"
		]) i.classList.contains(e) && t.classList.add(e);
		if (document.body.classList.contains("skin-vector-2022") && t.classList.add("vector-tab-noicon"), a === "citizen" || a === "minerva") {
			let t = e.textContent ?? "";
			e.classList.add("cdx-button", "cdx-button--fake-button", "cdx-button--fake-button--enabled", "cdx-button--weight-quiet", "cdx-button--icon-only"), e.classList.add(a === "citizen" ? "citizen-cdx-button--size-large" : "cdx-button--size-large"), r(e, t, s(e));
		} else if (a === "timeless") e.classList.add("ipe-page-action-timeless"), r(e, e.textContent ?? "", s(e), !0);
		else if (document.body.classList.contains("skin-vector-2022")) {
			let t = document.createElement("span");
			t.textContent = e.textContent, e.replaceChildren(t);
		}
		return t.append(e), t;
	});
	if (a === "citizen") {
		let e = document.createElement("nav");
		e.className = "mw-portlet ipe-page-action-group", e.setAttribute("aria-label", t[0].getAttribute("aria-label") ?? "");
		let r = document.createElement("ul");
		return r.className = "citizen-menu__content-list", r.append(...c), e.append(r), n.after(e), [e];
	}
	return o ? o.prepend(...c) : n.after(...c), c;
}
var a = {
	title: "Page Action Quick Edit",
	quickEdit: "Quick edit",
	editLead: "Edit lead",
	showLead: "Show Edit lead on the latest revision",
	showOnlyLead: "Only show Edit lead"
}, o = {
	title: "ページ操作：クイック編集",
	quickEdit: "クイック編集",
	editLead: "導入部を編集",
	showLead: "最新版で「導入部を編集」を表示する",
	showOnlyLead: "「導入部を編集」のみ表示する"
}, s = {
	title: "页面操作：快速编辑",
	quickEdit: "快速编辑",
	editLead: "编辑序言",
	showLead: "在最新版本显示「编辑序言」",
	showOnlyLead: "只显示「编辑序言」"
}, c = {
	title: "頁面操作：快速編輯",
	quickEdit: "快速編輯",
	editLead: "編輯序言",
	showLead: "在最新版本顯示「編輯序言」",
	showOnlyLead: "只顯示「編輯序言」"
}, l = "pageActionQuickEdit", u = {
	en: a,
	ja: o,
	"zh-hans": s,
	"zh-hant": c
}, d = [
	"oldid",
	"diff",
	"diffonly",
	"direction",
	"veaction"
], f = (e) => typeof e == "number" && Number.isSafeInteger(e) && e > 0;
function p(e, t) {
	let n = e.currentPage.pageContext[t];
	if (!(typeof n != "string" || !n)) try {
		return e.wikiTitle.newTitle(n);
	} catch {
		return;
	}
}
function m(e, t) {
	let n = e.wikiTitle.parseWikiLink(t.href);
	if (!(!n || n.params.has("section"))) {
		if (n.title?.isSpecial("edit")) return e.wikiTitle.resolveSpecialPageTarget(n.title)?.title;
		if (!(!["edit", "create"].includes(n.action) && !["edit", "editsource"].includes(n.params.get("veaction") ?? ""))) {
			if (n.title) return n.title;
			if (n.revId && !n.pageId && !n.params.has("curid")) {
				let t = new URL(n.url);
				return t.searchParams.delete("oldid"), e.wikiTitle.parseWikiLink(t)?.title;
			}
		}
	}
}
function h(e) {
	let t = p(e, "wgPageName");
	return !!t && !!e.currentPage.wikiTitle?.equals(t);
}
function g(e) {
	return e.href.split("#", 1)[0];
}
function _(e, t) {
	return [
		"diff",
		"diffonly",
		"direction"
	].some((t) => e.params.has(t)) || g(e.url) === t && f(e.pageContext.wgDiffNewId);
}
function v(e, t, n) {
	let r = e.currentPage;
	if (!(t.getNamespaceId() < 0 || !r.wikiTitle)) {
		if (!t.equals(r.wikiTitle)) {
			let i = p(e, "wgRelevantPageName");
			return g(r.url) !== n || !h(e) || !i?.equals(t) || r.pageContext.wgRelevantPageIsProbablyEditable === !1 ? void 0 : { title: t.getPrefixedText() };
		}
		return {};
	}
}
function y(e, t, n) {
	let r = e.currentPage, i = r.pageContext;
	return !t.title && !t.revision && h(e) && r.action === "view" && i.wgIsArticle && i.wgPageContentModel === "wikitext" && f(i.wgRevisionId) && i.wgRevisionId === i.wgCurRevisionId && !_(r, n) && !d.some((e) => r.params.has(e));
}
var b = {
	name: "page-action-quick-edit",
	inject: [
		"currentPage",
		"wikiTitle",
		"quickEditUI",
		"preferences",
		"i18n"
	],
	apply(e) {
		let r = !0, a = 0, o, s = "", c, d = [], f = g(e.currentPage.url), p = (t) => e.$(`${l}.${t}`), h = e.preferences.define(l, {
			schema: e.Schema.object({
				editLead: e.Schema.boolean().default(!1),
				leadOnly: e.Schema.boolean().default(!1)
			}),
			form: {
				category: "editor",
				title: ".title",
				fields: [{
					key: "editLead",
					type: "boolean",
					label: ".showLead"
				}, {
					key: "leadOnly",
					type: "boolean",
					label: ".showOnlyLead",
					disabledWhen: { editLead: !1 }
				}]
			}
		}), _ = () => {
			for (let e of d) e.remove();
			d = [], o = void 0, s = "", c = void 0;
		}, b = () => {
			if (!r) return;
			let a, l, u;
			for (let n of t()) {
				if (n.closest("[hidden], .oo-ui-element-hidden")) continue;
				let t = m(e, n);
				if (!t) continue;
				let r = v(e, t, f);
				if (r) {
					a = n, l = t, u = r;
					break;
				}
			}
			if (!a || !l || !u) return _();
			let g = h.get("editLead"), b = !(g && h.get("leadOnly")), x = g && y(e, u, f);
			if (!b && !x) return _();
			let S = p("quickEdit"), C = p("editLead"), w = n(a), T = w.overflow ?? w.reference, E = JSON.stringify([
				a.href,
				u,
				b,
				x,
				S,
				C
			]);
			if (o === a && c === T && s === E && d.every((e) => e.isConnected && e.parentElement === (w.overflow ?? w.reference.parentElement))) return;
			_();
			let D = (t, n, r) => {
				let i = document.createElement("a");
				return i.href = n, i.textContent = t, i.className = "ipe-page-action-quick-edit", r === 0 && i.classList.add("ipe-page-action-edit-lead"), a.classList.contains("cdx-button") && i.classList.add("cdx-button", "cdx-button--fake-button"), i.addEventListener("click", (t) => {
					if (t.button || t.metaKey || t.ctrlKey || t.shiftKey || t.altKey) return;
					let n = m(e, a), i = n && v(e, n, f);
					t.preventDefault(), !(!i || r === 0 && !y(e, i, f)) && e.quickEditUI.open(r === 0 ? { section: r } : i);
				}), i;
			}, O = [];
			b && O.push(D(S, a.href)), x && O.push(D(C, l.getURL({
				action: "edit",
				section: "0"
			}).href, 0)), d = i(w, O), o = a, c = T, s = E;
		}, x = () => {
			!r || a || (a = requestAnimationFrame(() => {
				a = 0, b();
			}));
		};
		e.effect(() => {
			let e = typeof mw > "u" ? void 0 : mw.hook("wikipage.content"), t = typeof mw > "u" ? void 0 : mw.hook("moeskin.pagetools");
			e?.add(x), t?.add(x);
			let n = ["(max-width: 719.98px)", "(max-width: 550px)"].map((e) => window.matchMedia(e));
			for (let e of n) e.addEventListener("change", x);
			window.addEventListener("inpageedit:historychange", x), window.addEventListener("popstate", x);
			let i = typeof mw > "u" ? void 0 : mw.hook("util.addPortletLink");
			return i?.add(x), () => {
				r = !1, a && cancelAnimationFrame(a), e?.remove(x), t?.remove(x), i?.remove(x);
				for (let e of n) e.removeEventListener("change", x);
				window.removeEventListener("inpageedit:historychange", x), window.removeEventListener("popstate", x), _();
			};
		}), e.on("current-page/changed", x), e.on("preferences/changed", ({ namespace: e }) => {
			e === l && b();
		}), e.i18n.define(l, u).then(x), x();
	}
};
//#endregion
export { b as default };

//# sourceMappingURL=index.mjs.map