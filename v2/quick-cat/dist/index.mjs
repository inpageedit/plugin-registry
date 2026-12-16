//#region src/parse.ts
function e(e) {
	return String(e).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
var t = [
	"nowiki",
	"pre",
	"code",
	"math",
	"syntaxhighlight",
	"source",
	"timeline",
	"poem",
	"hiero"
];
function n(e, t) {
	let n = 1, r = t + 2;
	for (; r < e.length && n > 0;) e.startsWith("{{", r) ? (n++, r += 2) : e.startsWith("}}", r) ? (n--, r += 2) : r++;
	return n === 0 ? r : -1;
}
function r(e, t) {
	let n = t + 2;
	for (; n < e.length && /\s/.test(e[n]);) n++;
	let r = e.slice(n).toLowerCase();
	return r.startsWith("defaultsort:") || r.startsWith("defaultsortkey:");
}
function i(e) {
	let i = e.replace(/<!--[\s\S]*?-->/g, (e) => " ".repeat(e.length));
	for (let e of t) i = i.replace(RegExp(`<${e}(?:\\s[^>]*)?>[\\s\\S]*?<\\/${e}>`, "gi"), (e) => " ".repeat(e.length));
	let a = i.split("");
	for (let e = 0; e < a.length; e++) {
		if (!i.startsWith("{{", e)) continue;
		let t = n(i, e);
		if (t !== -1) {
			if (r(i, e)) {
				e = t - 1;
				continue;
			}
			for (let n = e; n < t; n++) a[n] = " ";
			e = t - 1;
		}
	}
	return a.join("");
}
function a(t) {
	let n = t.wiki.namespaces?.["14"], r = [
		"Category",
		n?.name,
		n?.canonical,
		...(t.wiki.namespaceAliases ?? []).filter((e) => e.id === 14).map((e) => e.alias)
	].filter((e) => !!e);
	return {
		alt: [...new Set(r.flatMap((e) => [e, e.replace(/ /g, "_")]))].sort((e, t) => t.length - e.length).map(e).join("|"),
		name: n?.name || "Category"
	};
}
function o(e, t) {
	return String(e).replace(RegExp(`^\\s*(?:${t.alt})\\s*:`, "i"), "").trim();
}
function s(e) {
	let t = [], r = i(e), a = /\{\{\s*(?:DEFAULTSORT|DEFAULTSORTKEY)\s*:\s*/gi, o;
	for (; o = a.exec(r);) {
		let i = n(r, o.index);
		if (i === -1) continue;
		let s = i - 2;
		t.push({
			start: o.index,
			end: s,
			value: e.slice(a.lastIndex, s).trim()
		});
	}
	return t;
}
function c(e, t) {
	let n = [], r = s(e), a = RegExp(`\\[\\[\\s*(?<ns>${t.alt})\\s*:\\s*(?<name>[^\\[\\]|]*?)(?:\\s*\\|\\s*(?<sortkey>[^\\[\\]]*?))?\\s*\\]\\]`, "gi"), o = i(e), c, l = 1;
	for (; c = a.exec(o);) n.push({
		_id: l++,
		ns: c.groups.ns.trim(),
		name: c.groups.name.trim(),
		sortkey: (c.groups.sortkey ?? "").trim(),
		start: c.index,
		end: c.index + c[0].length
	});
	return {
		categories: n,
		defaultSort: r[0]?.value || ""
	};
}
function l(e) {
	let t = s(e), n = e;
	for (let e = t.length - 1; e >= 0; e--) {
		let r = t[e], i = r.start, a = r.end + 2, o = i;
		for (; o > 0 && (n[o - 1] === " " || n[o - 1] === "	");) o--;
		if (o === 0 || n[o - 1] === "\n") {
			i = o;
			let e = a;
			for (; e < n.length && (n[e] === " " || n[e] === "	");) e++;
			n[e] === "\r" && e++, n[e] === "\n" && e++, a = e;
		}
		n = n.slice(0, i) + n.slice(a);
	}
	return n;
}
function u(e, t) {
	let n = i(e), r = [], a;
	for (; a = t.exec(n);) r.push([a.index, a.index + a[0].length]);
	return r;
}
function d(e, t) {
	let n = u(e, RegExp(`\\[\\[\\s*(?:${t.alt})\\s*:[^\\]]*\\]\\]`, "gi")), r = e;
	for (let e = n.length - 1; e >= 0; e--) {
		let [t, i] = n[e], a = t;
		for (; a > 0 && (r[a - 1] === " " || r[a - 1] === "	");) a--;
		if (a === 0 || r[a - 1] === "\n") {
			t = a;
			let e = i;
			for (; e < r.length && (r[e] === " " || r[e] === "	");) e++;
			r[e] === "\r" && e++, r[e] === "\n" && e++, i = e;
		}
		r = r.slice(0, t) + r.slice(i);
	}
	return r;
}
function f(e, t, n) {
	let r = o(e.name, n);
	if (!r) return null;
	let i = String(e.sortkey || "").trim(), a = !!t && i.toLowerCase() === t.toLowerCase(), s = String(e.ns || n.name).trim();
	return i && !a ? `[[${s}:${r}|${i}]]` : `[[${s}:${r}]]`;
}
function p(e, t, n) {
	let r = [];
	t && r.push(`{{DEFAULTSORT:${t}}}`);
	for (let i of e) {
		let e = f(i, t, n);
		e && r.push(e);
	}
	return r;
}
function m(e, t) {
	if (!e.length && !t.length) return null;
	let n = [...e.map((e) => e.start), ...t.map((e) => e.start)], r = [...e.map((e) => e.end), ...t.map((e) => e.end + 2)];
	return {
		start: Math.min(...n),
		end: Math.max(...r)
	};
}
function h(e, t, n, r) {
	let i = [...n.map((e) => [e.start, e.end]), ...r.map((e) => [e.start, e.end + 2])].sort((e, t) => e[0] - t[0]), a = t.start;
	for (let [t, n] of i) {
		if (t < a || e.slice(a, t).trim() !== "") return !1;
		a = Math.max(a, n);
	}
	return e.slice(a, t.end).trim() === "";
}
function g(e, t, n) {
	let r = e.slice(0, t.start), i = e.slice(t.end), a = (r.length === 0 || r.endsWith("\n") ? r : r + "\n") + n.join("\n");
	return i.length === 0 ? a += "\n" : i.startsWith("\n") ? a += i : a += "\n" + i, a;
}
function _(e, t) {
	let n = u(e, RegExp(`\\[\\[\\s*(?:${t.alt})\\s*:\\s*[^\\[\\]|]*?(?:\\s*\\|\\s*[^\\[\\]]*?)?\\s*\\]\\]`, "gi"));
	return n.length ? n[n.length - 1][1] : -1;
}
function v(e, t) {
	let n = t.filter((t) => e.some((e) => e._id === t._id)).map((e) => e._id), r = e.filter((e) => e._id != null).map((e) => e._id);
	if (n.join(",") !== r.join(",")) return !0;
	let i = !1;
	for (let t of e) if (t._id == null) i = !0;
	else if (i) return !0;
	return !1;
}
function y(e, t, n, r, i) {
	let a = p(t, n, i), o = s(e), c = m(r, o);
	if (c && a.length && h(e, c, r, o)) return g(e, c, a);
	let u = l(e);
	return u = d(u, i), u = u.replace(/[ \t\r\n]+$/, ""), a.length === 0 ? `${u}\n` : `${u}\n${a.join("\n")}\n`;
}
function ee(e, t) {
	let n = [...t].sort((e, t) => t.start - e.start), r = e;
	for (let e of n) r = r.slice(0, e.start) + e.text + r.slice(e.end);
	return r;
}
function b(e, t, n, r, i) {
	let a = /* @__PURE__ */ new Map();
	for (let e of t) e._id != null && a.set(e._id, e);
	let o = t.filter((e) => e._id == null), c = s(e), l = [];
	for (let t of r) {
		let r = a.get(t._id), o = r ? f(r, n, i) ?? "" : "", s = t.start, c = t.end;
		if (!o) {
			let n = e.lastIndexOf("\n", t.start - 1) + 1, r = e.indexOf("\n", t.end), i = r === -1 ? e.length : r, a = e.slice(n, t.start), o = e.slice(t.end, i);
			/^[ \t]*$/.test(a) && /^[ \t]*$/.test(o) && (s = n, c = i < e.length ? i + 1 : i);
		}
		l.push({
			start: s,
			end: c,
			text: o
		});
	}
	for (let e of c) l.push({
		start: e.start,
		end: e.end + 2,
		text: n ? `{{DEFAULTSORT:${n}}}` : ""
	});
	let u = ee(e, l);
	u = u.replace(/[ \t\r\n]+$/, "");
	let d = [];
	n && !c.length && d.push(`{{DEFAULTSORT:${n}}}`);
	for (let e of o) {
		let t = f(e, n, i);
		t && d.push(t);
	}
	if (d.length === 0) return `${u}\n`;
	let p = _(u, i);
	if (p >= 0) {
		let e = u.slice(p);
		return u = u.slice(0, p) + "\n" + d.join("\n"), e.length && !e.startsWith("\n") && (u += "\n"), u += e, `${u}\n`;
	}
	return `${u}\n${d.join("\n")}\n`;
}
function x(e, t, n, r, i) {
	return v(t, r) ? y(e, t, n, r, i) : b(e, t, n, r, i);
}
function S(e, t) {
	return x(e.content, e.categories, e.originalDefaultSort, e.categories, t) === x(e.content, e.rows, e.defaultSort, e.categories, t);
}
var te = {
	tooltip: "Quick Cat",
	modalTitle: "Quick Cat",
	tab: "Categories",
	writeToEditor: "Write to editor",
	writtenToEditor: "Written to editor",
	writtenToEditorDesc: "The categories were written to the editor. Switch to Edit to review and save them.",
	namePh: "Category name",
	sortKeyPh: "Sort key",
	drag: "Drag to reorder",
	selectAll: "Select all",
	selectedCount: "{count} selected",
	deleteSelected: "Delete selected",
	defaultSort: "Default sort key",
	noCategories: "This page has no directly written categories.",
	loadFailed: "Failed to load categories",
	invalidTitle: "Invalid category name",
	invalidTitleDesc: "Category names cannot be empty or contain [ ] | # < > { }.",
	duplicate: "Category already exists",
	savedDesc: "Page categories have been updated.",
	reloadAfterSave: "Reload after save",
	noChange: "No changes",
	notEditable: "Not editable",
	saved: "Your changes have been saved.",
	submissionError: "Submission Error",
	retry: "You can try to submit again to dismiss the warnings.",
	prefs: {
		title: "Quick Cat options",
		defaultSummary: "Default summary of the quick cat",
		defaultMinor: "Default to checking \"minor edit\" option",
		outSideClose: "Close editor modal by clicking outside",
		quickEditTab: "Add a Categories tab to Quick Edit"
	}
}, ne = {
	tooltip: "快速分类",
	modalTitle: "快速分类",
	tab: "分类",
	writeToEditor: "写入编辑框",
	writtenToEditor: "已写入编辑框",
	writtenToEditorDesc: "分类已写入编辑框，切回“编辑”查看并保存。",
	namePh: "分类名",
	sortKeyPh: "排序键",
	drag: "拖动排序",
	selectAll: "全选",
	selectedCount: "已选 {count} 项",
	deleteSelected: "删除所选",
	defaultSort: "默认排序键",
	noCategories: "此页面没有直接书写的分类。",
	loadFailed: "分类加载失败",
	invalidTitle: "分类名无效",
	invalidTitleDesc: "分类名不能为空，且不能包含 [ ] | # < > { } 等字符。",
	duplicate: "该分类已存在",
	savedDesc: "页面分类已成功更新。",
	reloadAfterSave: "保存后刷新页面",
	noChange: "无更改",
	notEditable: "不可编辑",
	saved: "您的更改已保存。",
	submissionError: "提交失败",
	retry: "您可以尝试再次提交以忽略警告。",
	prefs: {
		title: "快速分类选项",
		defaultSummary: "快速分类的默认编辑摘要",
		defaultMinor: "默认勾选“小编辑”",
		outSideClose: "点击窗口外部时关闭窗口",
		quickEditTab: "在快速编辑中添加“分类”选项卡"
	}
}, re = {
	tooltip: "快速分類",
	modalTitle: "快速分類",
	tab: "分類",
	writeToEditor: "寫入編輯框",
	writtenToEditor: "已寫入編輯框",
	writtenToEditorDesc: "分類已寫入編輯框，切回「編輯」檢視並儲存。",
	namePh: "分類名",
	sortKeyPh: "排序鍵",
	drag: "拖曳排序",
	selectAll: "全選",
	selectedCount: "已選 {count} 項",
	deleteSelected: "刪除所選",
	defaultSort: "預設排序鍵",
	noCategories: "此頁面沒有直接書寫的分類。",
	loadFailed: "分類載入失敗",
	invalidTitle: "分類名無效",
	invalidTitleDesc: "分類名不能為空，且不能包含 [ ] | # < > { } 等字元。",
	duplicate: "該分類已存在",
	savedDesc: "頁面分類已成功更新。",
	reloadAfterSave: "儲存後重新載入",
	noChange: "無變更",
	notEditable: "不可編輯",
	saved: "您的變更已儲存。",
	submissionError: "提交錯誤",
	retry: "您可以嘗試再次提交以忽略警告。",
	prefs: {
		title: "快速分類選項",
		defaultSummary: "快速分類的預設編輯摘要",
		defaultMinor: "預設勾選「小編輯」",
		outSideClose: "點擊視窗外時關閉視窗",
		quickEditTab: "在快速編輯中加入「分類」分頁"
	}
}, C = "quick-cat", w = "quickCat", T = "[IPE-NEXT] Quick Cat", E = {
	cancel: "std.cancel",
	save: "std.save",
	refresh: "std.refresh",
	add: "std.add",
	remove: "std.remove",
	minorEdit: "std.minorEdit",
	summaryLabel: "std.summary"
};
function ie(e) {
	let t = e.logger(C);
	return e.i18n.define(w, {
		en: te,
		"zh-hans": ne,
		"zh-hant": re
	}), {
		ctx: e,
		logger: t,
		nsInfo: a(e),
		suggestSeq: 0,
		optSeq: 0,
		t: (t, n) => e.$(E[t] ?? `quickCat.${t}`, n)
	};
}
//#endregion
//#region src/dom.ts
var ae = "\n  <svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"\n    fill=\"currentColor\" class=\"ipe-icon ipe-icon--tag\">\n    <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n    <path d=\"M11.172 2a3 3 0 0 1 2.121 .879l7.71 7.71a3.41 3.41 0 0 1 0 4.822l-5.592 5.592a3.41 3.41 0 0 1 -4.822 0l-7.71 -7.71a3 3 0 0 1 -.879 -2.121v-5.172a4 4 0 0 1 4 -4zm-3.672 3.5a2 2 0 0 0 -1.995 1.85l-.005 .15a2 2 0 1 0 2 -2\" />\n  </svg>\n", oe = "\n  <svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"\n    fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"\n    aria-hidden=\"true\">\n    <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n    <path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\" />\n    <path d=\"M12 9h.01\" />\n    <path d=\"M11 12h1v4h1\" />\n  </svg>\n", se = "\n  <svg xmlns=\"http://www.w3.org/2000/svg\" width=\"24\" height=\"24\" viewBox=\"0 0 24 24\"\n    fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"\n    aria-hidden=\"true\">\n    <path stroke=\"none\" d=\"M0 0h24v24H0z\" fill=\"none\" />\n    <path d=\"M12 5l0 14\" />\n    <path d=\"M5 12l14 0\" />\n  </svg>\n";
function D(e) {
	return new DOMParser().parseFromString(e.trim(), "image/svg+xml").documentElement;
}
var ce = () => D(ae), le = () => D(oe), ue = () => D(se), O = /* @__PURE__ */ new Map();
async function de(e) {
	let { ctx: t, logger: n } = e, r = "visualeditor-dialog-meta-categories-defaultsort-help", { wgContentLanguage: i, wgUserLanguage: a } = t.currentPage.pageContext, o = i || a || "zh";
	if (O.has(o)) return O.get(o);
	try {
		let { data: e } = await t.api.get({
			action: "query",
			meta: "allmessages",
			ammessages: r,
			amlang: o,
			amincludelocal: 1
		}), i = e?.query?.allmessages?.[0], a = i && (i["*"] || i.content);
		if (i && !i.missing && a && a !== r) return O.set(o, a), n.info("default sort help resolved via API (lang=" + o + ")"), a;
		n.warn("default sort help: API returned no message (lang=" + o + ")");
	} catch (e) {
		n.warn("getDefaultSortHelp api failed:", e);
	}
	try {
		if (typeof mw < "u" && mw.msg) {
			let e = mw.msg(r);
			if (e && e !== r && !/^[⧼([<]/.test(e)) return O.set(o, e), e;
		}
	} catch {}
	return O.set(o, "You can override how this page is sorted when displayed within a category by setting a different index to sort with instead. This is often used to make pages about people show by last name, but be named with their first name shown first."), n.warn("default sort help: fell back to built-in English"), O.get(o);
}
//#endregion
//#region src/categoryState.ts
function fe(e, t, n) {
	n ? e.selected.add(t) : e.selected.delete(t);
}
function pe(e, t) {
	t ? e.rows.forEach((t) => e.selected.add(t)) : e.selected.clear();
}
function me(e, t) {
	e.rows = e.rows.filter((e) => e !== t), e.selected.delete(t);
}
function he(e) {
	e.selected.size && (e.rows = e.rows.filter((t) => !e.selected.has(t)), e.selected.clear());
}
function ge(e, t) {
	e._dragIndex = e.rows.indexOf(t);
}
function _e(e) {
	e._dragIndex = null;
}
function ve(e, t) {
	if (e._dragIndex == null) return;
	let n = e._dragIndex, [r] = e.rows.splice(n, 1), i = n < t ? t - 1 : t;
	e.rows.splice(i, 0, r), e._dragIndex = null;
}
function k(e, t, n, r) {
	let i = c(n, e.nsInfo);
	return {
		title: t,
		defaultSortKey: r,
		content: n,
		categories: i.categories,
		originalDefaultSort: i.defaultSort,
		defaultSort: i.defaultSort,
		selected: /* @__PURE__ */ new Set(),
		_dragIndex: null,
		rows: i.categories.map((e) => ({
			_id: e._id,
			name: e.name,
			sortkey: e.sortkey || i.defaultSort,
			ns: e.ns || null
		}))
	};
}
//#endregion
//#region ../../node_modules/.pnpm/jsx-dom@8.1.6/node_modules/jsx-dom/index.js
var A = Object.keys;
function j(e) {
	return typeof e == "boolean";
}
function M(e) {
	return e && typeof e.nodeType == "number";
}
function N(e) {
	return typeof e == "string";
}
function P(e) {
	return typeof e == "number";
}
function F(e) {
	return typeof e == "object" ? e !== null : I(e);
}
function I(e) {
	return typeof e == "function";
}
function ye(e) {
	return !!(e && e.isComponent);
}
function be(e) {
	return F(e) && typeof e.length == "number" && typeof e.nodeType != "number";
}
function L(e, t) {
	if (e) for (let n of A(e)) t(e[n], n);
}
function xe(e) {
	return F(e) && "current" in e;
}
var R = {
	animationIterationCount: 0,
	borderImageOutset: 0,
	borderImageSlice: 0,
	borderImageWidth: 0,
	boxFlex: 0,
	boxFlexGroup: 0,
	boxOrdinalGroup: 0,
	columnCount: 0,
	columns: 0,
	flex: 0,
	flexGrow: 0,
	flexPositive: 0,
	flexShrink: 0,
	flexNegative: 0,
	flexOrder: 0,
	gridArea: 0,
	gridRow: 0,
	gridRowEnd: 0,
	gridRowSpan: 0,
	gridRowStart: 0,
	gridColumn: 0,
	gridColumnEnd: 0,
	gridColumnSpan: 0,
	gridColumnStart: 0,
	fontWeight: 0,
	lineClamp: 0,
	lineHeight: 0,
	opacity: 0,
	order: 0,
	orphans: 0,
	tabSize: 0,
	widows: 0,
	zIndex: 0,
	zoom: 0,
	fillOpacity: 0,
	floodOpacity: 0,
	stopOpacity: 0,
	strokeDasharray: 0,
	strokeDashoffset: 0,
	strokeMiterlimit: 0,
	strokeOpacity: 0,
	strokeWidth: 0
};
function Se(e, t) {
	return e + t.charAt(0).toUpperCase() + t.substring(1);
}
var Ce = [
	"Webkit",
	"ms",
	"Moz",
	"O"
];
A(R).forEach((e) => {
	Ce.forEach((t) => {
		R[Se(t, e)] = 0;
	});
});
var we = Symbol.for("jsx-dom:type"), z = /*#__PURE__*/ (function(e) {
	return e.ShadowRoot = "ShadowRoot", e;
})(z || {});
function Te(e) {
	return e != null && e[we] === z.ShadowRoot;
}
var Ee = "http://www.w3.org/2000/svg", De = "http://www.w3.org/1999/xlink", Oe = "http://www.w3.org/XML/1998/namespace";
function B(e) {
	return !j(e) && e != null;
}
function V(e) {
	return Array.isArray(e) ? e.map(V).filter(Boolean).join(" ") : F(e) ? Symbol.iterator in e ? V(Array.from(e)) : A(e).filter((t) => e[t]).join(" ") : B(e) ? "" + e : "";
}
var ke = {
	animate: 0,
	circle: 0,
	clipPath: 0,
	defs: 0,
	desc: 0,
	ellipse: 0,
	feBlend: 0,
	feColorMatrix: 0,
	feComponentTransfer: 0,
	feComposite: 0,
	feConvolveMatrix: 0,
	feDiffuseLighting: 0,
	feDisplacementMap: 0,
	feDistantLight: 0,
	feFlood: 0,
	feFuncA: 0,
	feFuncB: 0,
	feFuncG: 0,
	feFuncR: 0,
	feGaussianBlur: 0,
	feImage: 0,
	feMerge: 0,
	feMergeNode: 0,
	feMorphology: 0,
	feOffset: 0,
	fePointLight: 0,
	feSpecularLighting: 0,
	feSpotLight: 0,
	feTile: 0,
	feTurbulence: 0,
	filter: 0,
	foreignObject: 0,
	g: 0,
	image: 0,
	line: 0,
	linearGradient: 0,
	marker: 0,
	mask: 0,
	metadata: 0,
	path: 0,
	pattern: 0,
	polygon: 0,
	polyline: 0,
	radialGradient: 0,
	rect: 0,
	stop: 0,
	svg: 0,
	switch: 0,
	symbol: 0,
	text: 0,
	textPath: 0,
	tspan: 0,
	use: 0,
	view: 0
}, Ae = /^(a(ll|t|u)|base[FP]|c(al|lipPathU|on)|di|ed|ex|filter[RU]|g(lyphR|r)|ke|l(en|im)|ma(rker[HUW]|s)|n|pat|pr|point[^e]|re[^n]|s[puy]|st[^or]|ta|textL|vi|xC|y|z)/;
function je(e, t, n) {
	t = {
		...t,
		children: n
	};
	let r = new e(t), i = r.render();
	return "ref" in t && U(t.ref, r), i;
}
function H(e, t) {
	let { children: n, ...r } = t;
	!r.namespaceURI && ke[e] === 0 && (r = {
		...r,
		namespaceURI: Ee
	});
	let i;
	if (N(e)) {
		if (i = r.namespaceURI ? document.createElementNS(r.namespaceURI, e) : document.createElement(e), Pe(r, i), W(n, i), i instanceof window.HTMLSelectElement && r.value != null) if (r.multiple === !0 && Array.isArray(r.value)) {
			let e = r.value.map((e) => String(e));
			i.querySelectorAll("option").forEach((t) => t.selected = e.includes(t.value));
		} else i.value = r.value;
		U(r.ref, i);
	} else if (I(e)) F(e.defaultProps) && (r = {
		...e.defaultProps,
		...r
	}), i = ye(e) ? je(e, r, n) : e({
		...r,
		children: n
	});
	else throw TypeError(`Invalid JSX element type: ${e}`);
	return i;
}
function U(e, t) {
	xe(e) ? e.current = t : I(e) && e(t);
}
function W(e, t) {
	if (be(e)) Me(e, t);
	else if (N(e) || P(e)) G(document.createTextNode(e), t);
	else if (e === null) G(document.createComment(""), t);
	else if (M(e)) G(e, t);
	else if (Te(e)) {
		let n = t.attachShadow(e.attr);
		W(e.children, n), U(e.ref, n);
	}
}
function Me(e, t) {
	for (let n of [...e]) W(n, t);
	return t;
}
function G(e, t) {
	t instanceof window.HTMLTemplateElement ? t.content.appendChild(e) : t.appendChild(e);
}
function K(e, t) {
	return e.replace(/[A-Z]/g, (e) => t + e.toLowerCase());
}
function q(e, t) {
	t == null || t === !1 || (Array.isArray(t) ? t.forEach((t) => q(e, t)) : N(t) ? e.setAttribute("style", t) : F(t) && L(t, (t, n) => {
		n.indexOf("-") === 0 ? e.style.setProperty(n, t) : P(t) && R[n] !== 0 ? e.style[n] = t + "px" : e.style[n] = t;
	}));
}
function Ne(e, t, n) {
	switch (e) {
		case "xlinkActuate":
		case "xlinkArcrole":
		case "xlinkHref":
		case "xlinkRole":
		case "xlinkShow":
		case "xlinkTitle":
		case "xlinkType":
			Y(n, De, K(e, ":"), t);
			return;
		case "xmlnsXlink":
			J(n, K(e, ":"), t);
			return;
		case "xmlBase":
		case "xmlLang":
		case "xmlSpace":
			Y(n, Oe, K(e, ":"), t);
			return;
	}
	switch (e) {
		case "htmlFor":
			J(n, "for", t);
			return;
		case "dataset":
			L(t, (e, t) => {
				e != null && (n.dataset[t] = e);
			});
			return;
		case "innerHTML":
		case "innerText":
		case "textContent":
			B(t) && (n[e] = t);
			return;
		case "dangerouslySetInnerHTML":
			F(t) && (n.innerHTML = t.__html);
			return;
		case "value":
			if (t == null || n instanceof window.HTMLSelectElement) return;
			if (n instanceof window.HTMLTextAreaElement) {
				n.value = t;
				return;
			}
			break;
		case "spellCheck":
			n.spellcheck = t;
			return;
		case "class":
		case "className":
			I(t) ? t(n) : J(n, "class", V(t));
			return;
		case "ref":
		case "namespaceURI": return;
		case "style":
			q(n, t);
			return;
		case "on":
		case "onCapture":
			L(t, (t, r) => {
				n.addEventListener(r, t, e === "onCapture");
			});
			return;
	}
	if (I(t)) {
		if (e[0] === "o" && e[1] === "n") {
			let r = e.toLowerCase(), i = r.endsWith("capture");
			if (r === "ondoubleclick" ? r = "ondblclick" : i && r === "ondoubleclickcapture" && (r = "ondblclickcapture"), !i && n[r] === null) n[r] = t;
			else if (i) n.addEventListener(r.substring(2, r.length - 7), t, !0);
			else {
				let i;
				i = r in window ? r.substring(2) : r[2] + e.slice(3), n.addEventListener(i, t);
			}
		}
	} else F(t) ? n[e] = t : t === !0 ? J(n, e, "") : t !== !1 && t != null && (n instanceof SVGElement && !Ae.test(e) ? J(n, K(e, "-"), t) : J(n, e, t));
}
function J(e, t, n) {
	e.setAttribute(t, n);
}
function Y(e, t, n, r) {
	e.setAttributeNS(t, n, r);
}
function Pe(e, t) {
	for (let n of A(e)) Ne(n, e[n], t);
	return t;
}
//#endregion
//#region src/drag.tsx
function Fe(e, t, n) {
	let r = (e) => {
		let n = [...t.querySelectorAll(".ipe-quick-cat__row")];
		for (let t = 0; t < n.length; t++) {
			let r = n[t].getBoundingClientRect();
			if (e < r.top + r.height / 2) return t;
		}
		return n.length;
	}, i = null, a = () => ((!i || !i.isConnected) && (i = /* @__PURE__ */ H("div", {
		className: "ipe-quick-cat__drop-line",
		"aria-hidden": "true"
	}), i.hidden = !0, t.append(i)), i), o = () => {
		i && (i.hidden = !0);
	}, s = (e) => {
		let n = [...t.querySelectorAll(".ipe-quick-cat__row")];
		if (!n.length) return;
		let r = a(), i = t.getBoundingClientRect().top - t.scrollTop, o = (e) => e.getBoundingClientRect().top - i, s = n[n.length - 1], c = e < n.length ? o(n[e]) - 4 : o(s) + s.getBoundingClientRect().height + 2;
		r.hidden ? (r.style.transition = "none", r.style.transform = `translateY(${Math.round(c)}px)`, r.style.opacity = "0", r.hidden = !1, r.offsetWidth, r.style.transition = "", r.style.opacity = "1") : r.style.transform = `translateY(${Math.round(c)}px)`;
	}, c = 0, l = 0, u = 0, d = 0, f = (n) => {
		if (l = 0, e._dragIndex == null) return;
		let i = u ? Math.min(n - u, 64) : 16;
		u = n;
		let a = t.getBoundingClientRect(), o = 0;
		if (c < a.top + 32 ? o = -((a.top + 32 - c) / 32) * 420 : c > a.bottom - 32 && (o = (c - (a.bottom - 32)) / 32 * 420), !o) return;
		let p = t.scrollTop;
		d += o * i / 1e3;
		let m = Math.trunc(d);
		m && (d -= m), t.scrollTop = p + m, !(m && t.scrollTop === p) && (s(r(c)), l = requestAnimationFrame(f));
	}, p = () => {
		l ||= (u = 0, requestAnimationFrame(f));
	}, m = () => {
		l && cancelAnimationFrame(l), l = 0, d = 0;
	};
	t.addEventListener("pointerdown", (e) => {
		m(), o(), c = e.clientY;
	}), t.addEventListener("pointermove", (n) => {
		e._dragIndex != null && (n.preventDefault(), c = n.clientY, t.querySelector(".ipe-quick-cat__row") && (s(r(c)), p()));
	}), t.addEventListener("pointerup", (t) => {
		e._dragIndex != null && (m(), ve(e, r(t.clientY)), o(), n());
	}), t.addEventListener("pointercancel", () => {
		m(), _e(e), o(), t.querySelectorAll(".ipe-quick-cat__row").forEach((e) => e.classList.remove("is-dragging"));
	});
}
//#endregion
//#region src/autocomplete.tsx
var Ie = 300 * 1e3, X = /* @__PURE__ */ new WeakMap();
function Le(e) {
	let t = X.get(e);
	return t || (t = /* @__PURE__ */ new Map(), X.set(e, t)), t;
}
async function Re(e, t) {
	let n = o(t, e.nsInfo);
	if (!n) return [];
	let r = Le(e.ctx), i = r.get(n);
	if (i && Date.now() - i.ts < Ie) return i.items;
	try {
		let [t, i] = await Promise.all([e.ctx.api.get({
			action: "opensearch",
			search: n,
			namespace: 14,
			limit: 10
		}), e.ctx.api.get({
			action: "query",
			generator: "allpages",
			gapnamespace: 14,
			gapprefix: n,
			gaplimit: 10,
			prop: "info"
		})]), a = t?.data?.[1] || [], s = Object.values(i?.data?.query?.pages || {}).filter((e) => e && !e.missing && e.title).map((e) => e.title), c = /* @__PURE__ */ new Set(), l = [];
		for (let t of [...a, ...s]) {
			let n = o(t, e.nsInfo);
			!n || c.has(n) || (c.add(n), l.push(t));
		}
		let u = /* @__PURE__ */ new Map();
		if (l.length) try {
			let { data: t } = await e.ctx.api.get({
				action: "query",
				prop: "info",
				titles: l.join("|")
			}), n = Object.values(t?.query?.pages || {}).filter((e) => e && (typeof e.redirect == "string" || e.redirect === !0)).map((e) => e.title);
			if (n.length) {
				let { data: t } = await e.ctx.api.get({
					action: "query",
					redirects: 1,
					prop: "info",
					titles: n.join("|")
				});
				for (let e of t?.query?.redirects || []) e.from && e.to && u.set(e.from, e.to);
			}
		} catch (t) {
			e.logger.warn("resolve redirect targets failed:", t);
		}
		let d = l.map((t) => {
			let n = u.get(t);
			return {
				name: o(t, e.nsInfo),
				redirect: n ? o(n, e.nsInfo) : null
			};
		});
		return d.sort((e, t) => {
			let r = e.name, i = t.name;
			if (r === i) return 0;
			if (r.indexOf(i) === 0) return 1;
			if (i.indexOf(r) === 0) return -1;
			let a = +(r.indexOf(n) === 0), o = +(i.indexOf(n) === 0);
			if (a !== o) return o - a;
			let s = r.toLowerCase(), c = i.toLowerCase(), l = n.toLowerCase(), u = +(s.indexOf(l) === 0), d = +(c.indexOf(l) === 0);
			return u === d ? s < c ? -1 : +(c < s) : d - u;
		}), r.set(n, {
			ts: Date.now(),
			items: d
		}), d;
	} catch (t) {
		return e.logger.warn("searchCategories failed:", t), [];
	}
}
function ze(e, t, n, r, i = {}) {
	let a = null, s = () => {
		r.remove(), r.textContent = "", f = [], p = 0, n.setAttribute("aria-expanded", "false"), n.removeAttribute("aria-activedescendant"), a &&= (a.disconnect(), null);
	}, c = () => {
		a || typeof MutationObserver > "u" || (a = new MutationObserver(() => {
			n.isConnected || s();
		}), document.body && a.observe(document.body, {
			childList: !0,
			subtree: !0
		}));
	}, l = () => {
		if (!r.children.length) return;
		if (!n.isConnected) {
			s();
			return;
		}
		let e = n.getBoundingClientRect(), t = window.innerHeight, i = t - e.bottom, a = e.top;
		r.style.width = `${Math.max(e.width, 140)}px`, i >= 200 || i >= a ? (r.style.top = `${e.bottom + 4}px`, r.style.bottom = "auto", r.style.maxHeight = `${Math.max(60, Math.min(220, i - 8))}px`) : (r.style.top = "auto", r.style.bottom = `${t - e.top + 4}px`, r.style.maxHeight = `${Math.max(60, Math.min(220, a - 8))}px`), r.style.left = `${e.left}px`, r.style.display = "block", r.parentElement !== document.body && document.body.appendChild(r);
	}, u = null, d = 0, f = [], p = 0;
	n.setAttribute("role", "combobox"), n.setAttribute("aria-autocomplete", "list"), n.setAttribute("aria-expanded", "false"), r.id = r.id || `ipe-quick-cat__suggest-${++e.suggestSeq}`, n.setAttribute("aria-controls", r.id), r.setAttribute("role", "listbox");
	let m = (e) => {
		f.length && (p = (e + f.length) % f.length, f.forEach((e, t) => {
			let n = t === p;
			e.classList.toggle("is-active", n), e.setAttribute("aria-selected", String(n));
		}), n.setAttribute("aria-activedescendant", f[p].id), f[p].scrollIntoView({ block: "nearest" }));
	}, h = (t) => {
		if (r.textContent = "", f = [], !t.length) {
			s();
			return;
		}
		for (let a of t) {
			let t = !!a.redirect, o = /* @__PURE__ */ H("button", {
				id: `ipe-quick-cat__opt-${++e.optSeq}`,
				className: t ? "ipe-quick-cat__suggest-item is-redirect" : "ipe-quick-cat__suggest-item",
				type: "button",
				role: "option",
				"aria-selected": "false",
				title: t && a.redirect || void 0,
				onClick: () => {
					let e = t ? a.redirect ?? a.name : a.name;
					i.onPick ? i.onPick(e) : n.value = e, s(), n.focus();
				},
				children: a.name
			});
			t && o.append(/* @__PURE__ */ H("span", {
				className: "ipe-quick-cat__suggest-redirect",
				children: `→ ${a.redirect}`
			})), f.push(o), r.append(o);
		}
		n.setAttribute("aria-expanded", "true"), m(0), c(), l();
	};
	n.addEventListener("input", () => {
		u && clearTimeout(u);
		let r = o(n.value, e.nsInfo);
		if (!r) {
			s();
			return;
		}
		let i = ++d;
		u = setTimeout(() => {
			Re(e, r).then((e) => {
				t.isDestroyed || i !== d || h(e);
			}).catch(() => s());
		}, 200);
	}), n.addEventListener("keydown", (e) => {
		e.key === "ArrowDown" ? (e.preventDefault(), f.length && m(p + 1)) : e.key === "ArrowUp" ? (e.preventDefault(), f.length && m(p - 1)) : e.key === "Enter" ? (e.preventDefault(), f.length ? f[p]?.click() : i.onEnter && i.onEnter()) : e.key === "Escape" && (s(), n.blur());
	});
	let g = (e) => {
		if (t.isDestroyed) {
			document.removeEventListener("click", g);
			return;
		}
		!r.contains(e.target) && !n.contains(e.target) && s();
	}, _ = e.ctx.effect(() => (document.addEventListener("click", g), () => document.removeEventListener("click", g))), v = !1, y = () => {
		v || (v = !0, s(), u &&= (clearTimeout(u), null), _());
	};
	return t.on(t.Event.Close, y), t.on(t.Event.Destroy, y), y;
}
//#endregion
//#region src/rows.tsx
function Be(e, t, n) {
	let { t: r } = e, i = /* @__PURE__ */ H("div", { className: "ipe-quick-cat__list" }), a = /* @__PURE__ */ new Set(), o = () => {
		for (let e of a) e();
		a.clear();
	}, s = /* @__PURE__ */ H("input", {
		className: "ipe-quick-cat__checkall",
		type: "checkbox"
	}), c = /* @__PURE__ */ H("span", {
		className: "ipe-quick-cat__selected-count",
		children: r("selectedCount", { count: 0 })
	}), l = /* @__PURE__ */ H("button", {
		className: "ipe-modal-btn ipe-is-small ipe-is-primary ipe-quick-cat__add-row",
		type: "button",
		children: [ue(), r("add")]
	}), u = /* @__PURE__ */ H("button", {
		className: "ipe-modal-btn ipe-is-small ipe-is-ghost ipe-is-danger ipe-quick-cat__delete-selected",
		type: "button",
		disabled: !0,
		children: r("deleteSelected")
	}), d = () => {
		let e = n.rows.length, t = n.selected.size;
		s.checked = e > 0 && t === e, s.indeterminate = t > 0 && t < e, c.textContent = r("selectedCount", { count: t }), u.disabled = t === 0;
	}, f = (i) => {
		let o = /* @__PURE__ */ H("div", { className: "ipe-quick-cat__row" }), s = /* @__PURE__ */ H("input", {
			className: "ipe-quick-cat__check",
			type: "checkbox",
			checked: n.selected.has(i)
		});
		s.addEventListener("change", () => {
			fe(n, i, s.checked), d();
		});
		let c = /* @__PURE__ */ H("span", {
			className: "ipe-quick-cat__grip",
			title: r("drag"),
			"aria-label": r("drag"),
			children: "⠿"
		});
		c.addEventListener("pointerdown", (e) => {
			e.pointerType === "mouse" && e.button !== 0 || (e.preventDefault(), ge(n, i), c.setPointerCapture(e.pointerId), o.classList.add("is-dragging"));
		});
		let l = /* @__PURE__ */ H("input", {
			className: "ipe-quick-cat__name",
			type: "text",
			value: i.name,
			placeholder: r("namePh"),
			spellCheck: !1,
			autoComplete: "off"
		});
		l.addEventListener("input", () => {
			i.name = l.value.trim();
		});
		let u = /* @__PURE__ */ H("div", { className: "ipe-quick-cat__suggest" }), f = ze(e, t, l, u, {
			onPick: (e) => {
				i.name = e, l.value = e;
			},
			onEnter: () => h.focus()
		});
		a.add(f);
		let m = /* @__PURE__ */ H("span", {
			className: "ipe-quick-cat__namewrap",
			children: [l, u]
		}), h = /* @__PURE__ */ H("input", {
			className: "ipe-quick-cat__sortkey",
			type: "text",
			value: i.sortkey,
			placeholder: r("sortKeyPh")
		});
		h.addEventListener("input", () => {
			i.sortkey = h.value.trim();
		});
		let g = /* @__PURE__ */ H("button", {
			className: "ipe-modal-btn ipe-is-small ipe-is-ghost ipe-is-danger ipe-quick-cat__remove",
			type: "button",
			title: r("remove"),
			"aria-label": r("remove"),
			onClick: () => {
				me(n, i), p();
			},
			children: "✕"
		});
		return o.append(s, c, m, h, g), o;
	}, p = () => {
		if (o(), i.textContent = "", n.rows.length === 0) i.append(/* @__PURE__ */ H("div", {
			className: "ipe-quick-cat__empty",
			children: r("noCategories")
		}));
		else for (let e of n.rows) i.append(f(e));
		d();
	}, m = () => {
		n.rows.push({
			name: "",
			sortkey: n.defaultSort,
			ns: null
		}), p();
		let e = i.querySelectorAll(".ipe-quick-cat__row");
		(e[e.length - 1]?.querySelector(".ipe-quick-cat__name"))?.focus();
	};
	return l.addEventListener("click", m), s.addEventListener("change", () => {
		pe(n, s.checked), i.querySelectorAll(".ipe-quick-cat__row").forEach((e) => {
			let t = e.querySelector(".ipe-quick-cat__check");
			t && (t.checked = s.checked);
		}), d();
	}), u.addEventListener("click", () => {
		he(n), p();
	}), {
		list: i,
		toolbar: /* @__PURE__ */ H("div", {
			className: "ipe-quick-cat__toolbar",
			children: [
				/* @__PURE__ */ H("label", {
					className: "ipe-checkbox",
					children: [s, /* @__PURE__ */ H("span", { children: r("selectAll") })]
				}),
				c,
				l,
				u
			]
		}),
		render: p,
		refreshToolbar: d,
		addRow: m,
		dispose: () => o()
	};
}
//#endregion
//#region src/panel.tsx
function Ve(e, t, n, r) {
	let { t: i } = e, a = /* @__PURE__ */ H("input", {
		id: "ipe-quick-cat__ds-input",
		className: "ipe-quick-cat__ds-input",
		type: "text",
		value: n.defaultSort,
		placeholder: n.defaultSortKey || ""
	});
	a.addEventListener("input", () => {
		let e = n.defaultSort, t = a.value.trim();
		if (n.defaultSort = t, e && e.toLowerCase() !== t.toLowerCase()) {
			let i = (t) => !!t && t.toLowerCase() === e.toLowerCase();
			n.rows.forEach((e) => {
				i(e.sortkey) && (e.sortkey = t);
			}), r.querySelectorAll(".ipe-quick-cat__row").forEach((e, t) => {
				let r = n.rows[t];
				if (r) {
					let t = e.querySelector(".ipe-quick-cat__sortkey");
					t && (t.value = r.sortkey);
				}
			});
		}
	});
	let o = /* @__PURE__ */ H("button", {
		className: "ipe-modal-btn ipe-is-small ipe-is-text ipe-quick-cat__ds-info",
		type: "button",
		"aria-label": i("defaultSort"),
		onClick: () => {
			de(e).then((n) => {
				t.isDestroyed || e.ctx.modal.notify("info", {
					title: i("defaultSort"),
					content: n,
					closeAfter: 8e3
				});
			});
		},
		children: le()
	});
	return /* @__PURE__ */ H("div", {
		className: "ipe-input-box ipe-quick-cat__ds",
		children: [/* @__PURE__ */ H("label", {
			htmlFor: "ipe-quick-cat__ds-input",
			children: i("defaultSort")
		}), /* @__PURE__ */ H("div", {
			className: "ipe-quick-cat__ds-row",
			children: [a, o]
		})]
	});
}
function Z(e, t, n) {
	let r = /* @__PURE__ */ H("div", { className: "ipe-quick-cat" }), i = Be(e, t, n);
	Fe(n, i.list, i.render), i.render();
	let a = Ve(e, t, n, i.list), o = /* @__PURE__ */ H("div", {
		className: "ipe-input-box ipe-quick-cat__list-box",
		children: [/* @__PURE__ */ H("label", { children: e.t("tab") }), i.list]
	});
	return r.append(a, o, i.toolbar), {
		root: r,
		dispose: i.dispose
	};
}
//#endregion
//#region src/save.tsx
function He(e, t) {
	let { ctx: n, t: r } = e, i = String(t?.message || t);
	n.modal.notify("warning", {
		title: r("submissionError"),
		content: /* @__PURE__ */ H("div", { children: [/* @__PURE__ */ H("p", { children: /* @__PURE__ */ H("strong", { children: i }) }), /* @__PURE__ */ H("p", { children: r("retry") })] }),
		closeAfter: 15e3
	});
}
function Q(e, t) {
	let { t: n, nsInfo: r } = e;
	if (t.rows.find((e) => e._id != null && !e.name || e.name && /[\[\]|#<>{}]/.test(e.name))) return {
		title: n("invalidTitle"),
		content: n("invalidTitleDesc")
	};
	let i = /* @__PURE__ */ new Set();
	for (let e of t.rows) {
		if (!e.name) continue;
		let t = o(e.name, r).toLowerCase();
		if (i.has(t)) return {
			title: n("duplicate"),
			content: o(e.name, r)
		};
		i.add(t);
	}
	return null;
}
async function Ue(e, t, n) {
	if (!n) return;
	let { modal: r } = e.ctx, { t: i, logger: a, nsInfo: o } = e, s = Q(e, n);
	if (s) {
		r.notify("error", s);
		return;
	}
	if (S(n, o)) {
		r.notify("info", { title: i("noChange") });
		return;
	}
	let c = x(n.content, n.rows, n.defaultSort, n.categories, o), { id: l, name: u } = e.ctx.wiki.userInfo;
	t.setLoadingState(!0);
	try {
		if (await n.page.edit({
			text: c,
			summary: n.summary || "[IPE-NEXT] Quick Cat",
			minor: n.minor,
			...l && u ? {
				assert: "user",
				assertuser: u
			} : {},
			...n.forceSave || n.page.lastrevid <= 0 ? {} : { baserevid: n.page.lastrevid }
		}), e.ctx.emit("analytics/event", {
			feature: "quick-cat",
			subtype: "save",
			page: n.title
		}), t.isDestroyed) return;
		t.setLoadingState(!1).close(), n.reloadAfterSave ? (r.notify("success", {
			title: i("saved"),
			content: i("savedDesc"),
			closeAfter: 900
		}), e.ctx.effect(() => {
			let e = setTimeout(() => window.location.reload(), 1e3);
			return () => clearTimeout(e);
		})) : r.notify("success", {
			title: i("saved"),
			content: i("savedDesc"),
			closeAfter: 3e3
		});
	} catch (t) {
		a.error("save failed:", t);
		let o = t?.code || t?.data?.error?.code;
		if (o === "pagedeleted" || o === "editconflict") {
			n.forceSave = !0, He(e, t);
			return;
		}
		r.notify("error", {
			title: i("submissionError"),
			content: String(t?.message || t)
		});
	} finally {
		t.isDestroyed || t.setLoadingState(!1);
	}
}
//#endregion
//#region src/quickEditTab.tsx
function We(e, t) {
	let n = window.jQuery;
	n?.(e.textarea).val(t), e.setText(t);
}
function $(e, t) {
	let { ctx: n, t: r, nsInfo: i } = e, a = null, o = null, s = null, c = () => {
		o?.dispose(), o = null, a = null;
	}, l = () => {
		try {
			return n.wikiTitle.newTitle(t.session.page.title).getMainText();
		} catch {
			return "";
		}
	}, u = () => {
		s && (c(), a = k(e, t.session.page.title, t.getText(), l()), o = Z(e, t.modal, a), o.root.classList.add("ipe-quick-cat--tab"), o.root.append(d(a)), s.replaceChildren(o.root));
	}, d = (a) => /* @__PURE__ */ H("div", {
		className: "ipe-quick-cat__actions",
		children: [
			/* @__PURE__ */ H("button", {
				className: "ipe-modal-btn ipe-is-primary",
				type: "button",
				onClick: () => {
					if (t.getText() !== a.content) {
						u();
						return;
					}
					let o = Q(e, a);
					if (o) {
						n.modal.notify("error", o);
						return;
					}
					if (S(a, i)) {
						n.modal.notify("info", { title: r("noChange") });
						return;
					}
					We(t, x(a.content, a.rows, a.defaultSort, a.categories, i)), n.modal.notify("success", {
						title: r("writtenToEditor"),
						content: r("writtenToEditorDesc"),
						closeAfter: 3e3
					}), u();
				},
				children: r("writeToEditor")
			}),
			/* @__PURE__ */ H("button", {
				className: "ipe-modal-btn",
				type: "button",
				onClick: u,
				children: r("refresh")
			}),
			/* @__PURE__ */ H("button", {
				className: "ipe-modal-btn ipe-is-danger ipe-is-ghost",
				type: "button",
				onClick: () => {
					c(), s?.replaceChildren(), t.activateTab("edit");
				},
				children: r("cancel")
			})
		]
	});
	return t.addTab({
		name: "quick-cat",
		label: () => r("tab"),
		index: 60,
		render(e) {
			return s = e, u(), () => {
				c(), s === e && (s = null);
			};
		},
		onActivate() {
			s && (!a || t.getText() !== a.content) && u();
		}
	});
}
//#endregion
//#region src/index.tsx
var Ge = (e) => e.object({
	defaultSummary: e.string().default(T),
	defaultMinor: e.boolean().default(!1),
	outSideClose: e.boolean().default(!1),
	quickEditTab: e.boolean().default(!0)
});
function Ke(e, t) {
	let { t: n } = e, r = /* @__PURE__ */ H("input", {
		id: "ipe-quick-cat__summary",
		className: "ipe-quick-cat__summary-input",
		type: "text",
		value: t.summary || ""
	});
	r.addEventListener("input", () => {
		t.summary = r.value.trim();
	});
	let i = /* @__PURE__ */ H("input", {
		type: "checkbox",
		checked: t.minor
	});
	i.addEventListener("change", () => {
		t.minor = i.checked;
	});
	let a = /* @__PURE__ */ H("input", {
		type: "checkbox",
		checked: t.reloadAfterSave
	});
	return a.addEventListener("change", () => {
		t.reloadAfterSave = a.checked;
	}), /* @__PURE__ */ H("div", {
		className: "ipe-quick-cat__options",
		children: [/* @__PURE__ */ H("div", {
			className: "ipe-input-box ipe-quick-cat__summary-wrap",
			children: [/* @__PURE__ */ H("label", {
				htmlFor: "ipe-quick-cat__summary",
				children: n("summaryLabel")
			}), r]
		}), /* @__PURE__ */ H("div", {
			className: "ipe-quick-cat__options-row",
			children: [/* @__PURE__ */ H("label", {
				className: "ipe-checkbox",
				children: [i, /* @__PURE__ */ H("span", { children: n("minorEdit") })]
			}), /* @__PURE__ */ H("label", {
				className: "ipe-checkbox",
				children: [a, /* @__PURE__ */ H("span", { children: n("reloadAfterSave") })]
			})]
		})]
	});
}
function qe(e, t, n) {
	let r = Z(e, t, n), i = Ke(e, n);
	r.root.append(i), t.setContent(r.root), t.on(t.Event.Destroy, () => r.dispose());
}
async function Je(e, t) {
	let { ctx: n, logger: r, t: i } = e, a = n.modal, o = n.currentPage.wikiTitle?.getPrefixedText() || "";
	if (!o) {
		a.notify("warning", {
			title: i("modalTitle"),
			content: i("notEditable")
		});
		return;
	}
	let { defaultSummary: s, defaultMinor: c, outSideClose: l } = t, u = a.createObject({
		content: /* @__PURE__ */ H("div", { className: "ipe-quick-cat ipe-quick-cat--loading" }),
		className: "ipe-modal-compact-buttons ipe-quick-cat-modal",
		sizeClass: "smallToMedium",
		center: !0,
		narrowFullscreen: !0,
		outSideClose: l
	}).init();
	{
		let e = /* @__PURE__ */ H("div", {
			style: "display: contents;",
			children: [`${i("modalTitle")}: `, /* @__PURE__ */ H("span", {
				class: "ipe-title-page",
				children: o
			})]
		});
		u.setTitle(e);
	}
	let d = null;
	u.addButton({
		side: "right",
		type: "button",
		className: "ipe-is-danger ipe-is-ghost",
		label: i("cancel"),
		method: () => u.close()
	}), u.addButton({
		side: "right",
		type: "button",
		className: "ipe-is-primary ipe-is-ghost",
		label: i("save"),
		method: () => Ue(e, u, d)
	}), u.show(), u.setLoadingState(!0);
	try {
		let t = await n.wikiPage.newFromTitle(o);
		d = {
			...k(e, o, t.revisions?.[0]?.content ?? "", n.currentPage.wikiTitle?.getMainText() || ""),
			pageName: o,
			page: t,
			summary: s,
			minor: c,
			reloadAfterSave: !0,
			forceSave: !1
		}, qe(e, u, d), e.ctx.emit("analytics/event", {
			feature: "quick-cat",
			subtype: void 0,
			page: d.title
		});
	} catch (e) {
		r.error("load failed:", e), u.setContent(/* @__PURE__ */ H("div", {
			className: "ipe-quick-cat ipe-quick-cat--error",
			children: [/* @__PURE__ */ H("p", { children: i("loadFailed") }), /* @__PURE__ */ H("p", {
				className: "ipe-quick-cat__errmsg",
				children: String(e?.message || e)
			})]
		})), a.notify("error", {
			title: i("loadFailed"),
			content: String(e?.message || e)
		});
	} finally {
		u.isDestroyed || u.setLoadingState(!1);
	}
	return u;
}
var Ye = {
	name: C,
	inject: [
		"toolbox",
		"modal",
		"wikiPage",
		"api",
		"i18n",
		"wiki",
		"currentPage",
		"preferences"
	],
	apply(e) {
		let t = ie(e), n = e.preferences.define(w, {
			schema: Ge(e.Schema),
			form: {
				category: "editor",
				title: ".prefs.title",
				fields: [
					{
						key: "defaultSummary",
						type: "text",
						label: ".prefs.defaultSummary"
					},
					{
						key: "defaultMinor",
						type: "boolean",
						label: ".prefs.defaultMinor"
					},
					{
						key: "outSideClose",
						type: "boolean",
						label: ".prefs.outSideClose"
					},
					{
						key: "quickEditTab",
						type: "boolean",
						label: ".prefs.quickEditTab"
					}
				]
			}
		}), r = () => e.currentPage.isEditable && e.currentPage.action === "view", i = null, a = () => {
			i?.(), i = e.toolbox.addButton({
				id: C,
				group: "group2",
				index: 0,
				icon: ce(),
				tooltip: () => r() ? t.t("tooltip") : t.t("notEditable"),
				disabled: () => !r(),
				onClick: (e) => {
					e.preventDefault(), r() && Je(t, {
						defaultSummary: n.get("defaultSummary"),
						defaultMinor: n.get("defaultMinor"),
						outSideClose: n.get("outSideClose")
					});
				}
			});
		};
		a(), e.on("current-page/changed", a), e.inject(["quickEditUI"], (e) => {
			let r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Map(), a = (e) => {
				let r = i.get(e);
				n.get("quickEditTab") ? r || i.set(e, $(t, e)) : r && (r(), i.delete(e));
			};
			e.on("quick-edit-ui/opened", (e) => {
				r.add(e), a(e);
			}), e.on("quick-edit-ui/closed", (e) => {
				r.delete(e), i.delete(e);
			}), n.watch("quickEditTab", () => {
				for (let e of r) a(e);
			}), e.effect(() => () => {
				for (let e of i.values()) e();
				i.clear(), r.clear();
			});
		});
	}
};
//#endregion
export { Ye as default };

//# sourceMappingURL=index.mjs.map