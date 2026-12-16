//#region src/icon.ts
var e = "h10v-1.5a1 1 0 0 1 1.6-.8l5 3.5a1 1 0 0 1 0 1.6l-5 3.5a1 1 0 0 1-1.6-.8v-1.5H4a2 2 0 0 1 0-4", t = `M4 4.5${e} M4 15.5${e}`;
function n() {
	let e = "http://www.w3.org/2000/svg", n = document.createElementNS(e, "svg");
	n.classList.add("ipe-icon", "ipe-icon--move-rows"), n.setAttribute("viewBox", "0 0 24 24"), n.setAttribute("width", "24"), n.setAttribute("height", "24"), n.setAttribute("fill", "currentColor"), n.setAttribute("aria-hidden", "true");
	let r = document.createElementNS(e, "path");
	return r.setAttribute("fill-rule", "evenodd"), r.setAttribute("d", t), n.append(r), n;
}
//#endregion
//#region src/move.ts
var r = {
	talk: !0,
	subpages: !1,
	noRedirect: !1
}, i = class extends Error {
	constructor(e, t) {
		super(e), this.code = e, this.detail = t;
	}
};
function a(e, t, n) {
	let r = [];
	for (let [a, o] of e.split(/\r?\n/).entries()) {
		if (!o.trim()) continue;
		if (r.length === n) throw new i("limit", String(n));
		let e = o.includes("	") ? o.split("	") : o.split(/\s+(?:→|->)\s+/), s = e.length === 2 ? t(e[0].trim()) : void 0, c = e.length === 2 ? t(e[1].trim()) : void 0;
		if (!s || !c) throw new i("syntax", String(a + 1));
		r.push({
			from: s,
			to: c
		});
	}
	if (!r.length) throw new i("syntax", "1");
	return o(r), r;
}
function o(e) {
	let t = /* @__PURE__ */ new Set();
	for (let { from: n, to: r } of e) {
		if (n === r || t.has(n) || t.has(r)) throw new i("overlap", `${n} → ${r}`);
		t.add(n), t.add(r);
	}
}
async function s(e, t, n) {
	let { data: r } = await e.post({
		action: "query",
		prop: "info",
		inprop: "talkid",
		titles: t,
		formatversion: 2,
		intestactions: "edit|move|move-target",
		intestactionsdetail: "boolean",
		assert: "user",
		assertuser: n
	});
	if (!Array.isArray(r?.query?.pages)) throw Error("Missing page information");
	let i = new Map(r.query.pages.map((e) => [e.title, e]));
	for (let { from: e, to: t } of r.query.normalized ?? []) {
		let n = i.get(t);
		n && i.set(e, n);
	}
	return i;
}
function c(e, t, n) {
	let r = t.get(e.from), a = t.get(e.to);
	if (!r?.pageid || r.pageid < 1 || r.ns < 0 || r.invalid || r.missing || r.actions?.move !== !0 || r.actions.edit !== !0) throw new i("source", e.from);
	if (!a?.missing || a.pageid || a.invalid || a.ns < 0 || a.actions?.edit !== !0 || a.actions["move-target"] !== !0) throw new i("destination", e.to);
	if (n && r.talkid && a.talkid) throw new i("talkDestination", a.title);
	return {
		from: r.title,
		to: a.title,
		pageid: r.pageid
	};
}
async function l(e, t, n, a, l = r) {
	let u = [];
	for (let r = 0; r < t.length && a(); r += 25) {
		let i = t.slice(r, r + 25), o = await s(e, i.flatMap(({ from: e, to: t }) => [e, t]), n);
		if (!a()) return [];
		u.push(...i.map((e) => c(e, o, l.talk)));
	}
	if (o(u), l.subpages) {
		let e = new Set(u.flatMap(({ from: e, to: t }) => [e, t]));
		for (let t of e) for (let n = t.indexOf("/"); n >= 0; n = t.indexOf("/", n + 1)) if (e.has(t.slice(0, n))) throw new i("overlap", t);
	}
	if (new Set(u.map((e) => e.pageid)).size !== u.length) throw new i("overlap", "");
	return u;
}
async function u(e, t, n, a, o, l = r) {
	let u = await s(e, [t.from, t.to], n);
	if (!o()) return !1;
	let f = c(t, u, l.talk);
	if (f.pageid !== t.pageid || f.from !== t.from || f.to !== t.to) throw new i("changed", t.from);
	let { data: p } = await e.postWithToken("csrf", {
		action: "move",
		fromid: t.pageid,
		to: t.to,
		reason: a,
		watchlist: "nochange",
		...l.talk ? { movetalk: !0 } : {},
		...l.subpages ? { movesubpages: !0 } : {},
		...l.noRedirect ? { noredirect: !0 } : {},
		formatversion: 2,
		assert: "user",
		assertuser: n
	}, { shouldRetry: () => !1 });
	if (p?.move?.from !== t.from || p.move.to !== t.to) throw Error("Move outcome requires manual review");
	return p.move.moveoverredirect || p.move.talkmoveoverredirect ? "overwritten" : p.move["talkmove-error-code"] || p.move["talkmove-errors"]?.length ? "talkFailed" : d(p.move.subpages) || d(p.move["subpages-talk"]) ? "subpagesFailed" : "moved";
}
function d(e) {
	return e == null ? !1 : Array.isArray(e) ? e.some(d) : typeof e == "object" ? "errors" in e || "error" in e || "code" in e || "from" in e && !("to" in e) : !0;
}
function f(e, t) {
	return t.aborted || !e ? Promise.resolve(!t.aborted) : new Promise((n) => {
		let r = setTimeout(() => {
			t.removeEventListener("abort", i), n(!0);
		}, e * 1e3);
		function i() {
			clearTimeout(r), n(!1);
		}
		t.addEventListener("abort", i, { once: !0 });
	});
}
var p = {
	title: "Quick Batch Move",
	interval: "Interval between moves (whole seconds, 0–60)",
	instructions: "Enter up to {count} pairs, one per line, separated by a spaced arrow ( → or -> ), or by a tab when pasting two columns from a spreadsheet.",
	pairs: "Old and new title pairs",
	pairsPlaceholder: "Old title → New title",
	reason: "Move reason",
	defaultReason: "Default batch move reason",
	preview: "Check title pairs",
	confirm: "Confirm and move",
	back: "Back to editing",
	checking: "Checking pages…",
	warning: "{count} title pairs ready. Review every pair. MediaWiki can still overwrite an eligible redirect created just after the last check.",
	syntax: "Invalid or unsupported title pair at line {detail}.",
	limit: "The limit for this account is {detail} pairs.",
	overlap: "A title appears more than once (no duplicates, chains or swaps): {detail}",
	source: "Source missing, unsupported, or not movable: {detail}",
	destination: "Destination exists, is invalid or is not writable: {detail}",
	changed: "Source changed since preview: {detail}",
	failed: "Could not verify this batch. Nothing was moved.",
	moving: "Moving {detail}…",
	moved: "Moved",
	done: "Confirmed {count} moves.",
	stopped: "Stopped at {detail}; {count} moves confirmed. Check unconfirmed pages before trying again.",
	notMoved: "Not moved",
	unconfirmed: "Outcome unconfirmed",
	talkDestination: "The associated talk destination already exists for: {detail}",
	talkFailed: "Main page moved, but the talk page did not move.",
	overwritten: "A page or talk redirect was overwritten; check before continuing.",
	options: "Move options",
	moveTalk: "Move associated talk pages",
	moveSubpages: "Move subpages",
	noRedirect: "Do not leave redirects",
	optionsDenied: "The account no longer has permission for the selected move options.",
	talkOn: "Move associated talk pages when possible.",
	talkOff: "Do not move associated talk pages.",
	subpagesOn: "Move subpages as allowed by MediaWiki; these are not listed individually.",
	subpagesOff: "Do not move subpages.",
	redirectOff: "Do not leave redirects.",
	redirectOn: "Leave redirects.",
	subpagesFailed: "Main page moved, but some subpages did not move."
}, m = {
	title: "快速批量移动",
	interval: "移动间隔（秒，0–60 的整数）",
	instructions: "每行一对标题，用两侧带空格的「 → 」或「 -> 」分隔（从表格粘贴的两列也可用 Tab 分隔），最多 {count} 对。",
	pairs: "旧标题与新标题",
	pairsPlaceholder: "旧标题 → 新标题",
	reason: "移动理由",
	defaultReason: "默认批量移动理由",
	preview: "预检标题清单",
	confirm: "确认移动",
	back: "返回编辑清单",
	checking: "正在预检页面…",
	warning: "已预检 {count} 对，请逐一确认。MediaWiki 仍可能覆盖刚在复查后创建的合格重定向。",
	syntax: "第 {detail} 行的标题对无效或不受支持。",
	limit: "本账号最多可移动 {detail} 对。",
	overlap: "标题重复（不支持重复、连续移动或交换）：{detail}",
	source: "来源页不存在、不受支持或没有移动权限：{detail}",
	destination: "目标页已存在、无效或不可写：{detail}",
	changed: "来源页在预检后已变更：{detail}",
	failed: "无法预检此批次，未移动任何页面。",
	moving: "正在移动 {detail}…",
	moved: "已移动",
	done: "已确认移动 {count} 项。",
	stopped: "在 {detail} 停止；共确认移动 {count} 项。请先核对结果未确认的页面。",
	notMoved: "未移动",
	unconfirmed: "结果未确认",
	talkDestination: "目标标题已有讨论页：{detail}",
	talkFailed: "主页面已移动，但讨论页未能移动。",
	overwritten: "页面或讨论页的重定向被覆盖，请核对后再继续。",
	options: "移动选项",
	moveTalk: "同时移动对应的讨论页",
	moveSubpages: "同时移动子页面",
	noRedirect: "不留重定向",
	optionsDenied: "当前账号没有所选移动选项所需的权限。",
	talkOn: "尝试一并移动关联讨论页。",
	talkOff: "不移动关联讨论页。",
	subpagesOn: "由 MediaWiki 一并移动允许移动的子页面，预检不会逐一列出。",
	subpagesOff: "不移动子页面。",
	redirectOff: "不留重定向。",
	redirectOn: "保留重定向。",
	subpagesFailed: "主页面已移动，但有子页面未能移动。"
}, h = {
	title: "快速批次移動",
	interval: "移動間隔（秒，0–60 的整數）",
	instructions: "每行一對標題，用兩側帶空格的「 → 」或「 -> 」分隔（從表格貼上的兩欄也可用 Tab 分隔），最多 {count} 對。",
	pairs: "舊標題與新標題",
	pairsPlaceholder: "舊標題 → 新標題",
	reason: "移動理由",
	defaultReason: "預設批次移動理由",
	preview: "預檢標題清單",
	confirm: "確認移動",
	back: "返回編輯清單",
	checking: "正在預檢頁面…",
	warning: "已預檢 {count} 對，請逐一確認。MediaWiki 仍可能覆蓋剛在複查後建立的合格重新導向。",
	syntax: "第 {detail} 行的標題對無效或不受支援。",
	limit: "本帳號最多可移動 {detail} 對。",
	overlap: "標題重複（不支援重複、連續移動或交換）：{detail}",
	source: "來源頁不存在、不受支援或沒有移動權限：{detail}",
	destination: "目標頁已存在、無效或不可寫：{detail}",
	changed: "來源頁在預檢後已變更：{detail}",
	failed: "無法預檢此批次，未移動任何頁面。",
	moving: "正在移動 {detail}…",
	moved: "已移動",
	done: "已確認移動 {count} 項。",
	stopped: "在 {detail} 停止；共確認移動 {count} 項。請先核對結果未確認的頁面。",
	notMoved: "未移動",
	unconfirmed: "結果未確認",
	talkDestination: "目標標題已有討論頁：{detail}",
	talkFailed: "主頁面已移動，但討論頁未能移動。",
	overwritten: "頁面或討論頁的重新導向被覆蓋，請核對後再繼續。",
	options: "移動選項",
	moveTalk: "同時移動對應的討論頁",
	moveSubpages: "同時移動子頁面",
	noRedirect: "不留重新導向",
	optionsDenied: "目前帳號沒有選取的移動選項所需的權限。",
	talkOn: "嘗試一併移動關聯討論頁。",
	talkOff: "不移動關聯討論頁。",
	subpagesOn: "由 MediaWiki 一併移動允許移動的子頁面，預檢不會逐一列出。",
	subpagesOff: "不移動子頁面。",
	redirectOff: "不留重新導向。",
	redirectOn: "保留重新導向。",
	subpagesFailed: "主頁面已移動，但有子頁面未能移動。"
}, g = "quick-mass-move", _ = {
	name: g,
	inject: ["toolbox"],
	apply(e) {
		let t = e.i18n.define(g, {
			en: p,
			"zh-hans": m,
			"zh-hant": h
		}).then(() => !0, () => !1), r = e.preferences.define(g, {
			schema: e.Schema.object({
				reason: e.Schema.string().default("[IPE-NEXT] Quick batch move"),
				interval: e.Schema.natural().max(60).default(3)
			}),
			form: {
				category: "editor",
				title: ".title",
				fields: [{
					key: "reason",
					type: "text",
					label: ".defaultReason"
				}, {
					key: "interval",
					type: "number",
					label: ".interval"
				}]
			}
		}), o = (t, n = {}) => e.$(`${g}.${t}`, n), s = () => e.wiki.hasRight("apihighlimits") ? 500 : 50, c = (t) => {
			if (!(!t || t.startsWith(":") || /[\x00-\x1f\x7f#<>[\]{}|]|%[\da-f]{2}|&(?:#|\w+;)/i.test(t) || /^\w+:\/\//.test(t))) try {
				let n = e.wikiTitle.newTitle(t);
				if (n.getNamespaceId() >= 0) return n.getPrefixedText();
			} catch {}
		}, d = !0, _ = !1, v = 0, y;
		e.effect(() => () => {
			d = !1, y?.abort();
		}), e.toolbox.addButton({
			id: g,
			icon: n(),
			tooltip: () => o("title"),
			disabled: () => !e.wiki.hasRight("move"),
			async onClick() {
				if (!await t || !d || _ || y) return;
				let n = e.wiki.userInfo;
				if (!n.id || !n.name || !e.wiki.hasRight("move")) return;
				let p = y = new AbortController(), m = () => d && !p.signal.aborted && e.wiki.hasRight("move") && e.wiki.userInfo.id === n.id && e.wiki.userInfo.name === n.name, h = `${g}-${++v}`, b = document.createElement("form");
				b.className = "ipe-quick-mass-move", b.style.cssText = "display:flex;flex-direction:column;gap:1rem", b.addEventListener("submit", (e) => e.preventDefault());
				let x = document.createElement("div");
				x.className = "ipe-input-box";
				let S = document.createElement("label");
				S.htmlFor = `${h}-pairs`, S.textContent = o("pairs");
				let C = document.createElement("textarea");
				C.id = `${h}-pairs`, C.rows = 8, C.placeholder = o("pairsPlaceholder");
				let w = document.createElement("div");
				w.className = "ipe-input-box__help", w.textContent = o("instructions", { count: s() }), x.append(S, C, w);
				let T = document.createElement("div");
				T.className = "ipe-input-box";
				let E = document.createElement("label");
				E.htmlFor = `${h}-reason`, E.textContent = o("reason");
				let D = document.createElement("input");
				D.id = `${h}-reason`, D.type = "text", D.placeholder = o("reason"), D.value = r.get("reason"), T.append(E, D);
				let O = document.createElement("fieldset");
				O.style.cssText = "border:0;margin:0;padding:0;min-width:0";
				let k = document.createElement("legend");
				k.style.cssText = "font-size:13px;font-weight:700;margin-bottom:6px;padding:0", k.textContent = o("options");
				let A = document.createElement("div");
				A.style.cssText = "display:flex;flex-wrap:wrap;gap:8px 16px;align-items:center", O.append(k, A);
				function j(e, t = !1) {
					let n = document.createElement("label");
					n.className = "ipe-checkbox";
					let r = document.createElement("input");
					r.type = "checkbox", r.checked = t;
					let i = document.createElement("span");
					return i.textContent = o(e), n.append(r, i), A.append(n), {
						label: n,
						box: r
					};
				}
				let M = j("moveTalk", !0), N = j("moveSubpages"), P = j("noRedirect"), F = (t) => (!t.subpages || e.wiki.hasRight("move-subpages")) && (!t.noRedirect || e.wiki.hasRight("suppressredirect")), I = document.createElement("p");
				I.setAttribute("role", "status"), I.style.margin = "0", I.hidden = !0;
				let L = (e) => {
					I.textContent = e, I.hidden = !e;
				}, R = document.createElement("ol");
				R.style.cssText = "margin:0;padding-inline-start:1.5em;max-height:35vh;overflow:auto", R.hidden = !0, b.append(x, T, O, I, R);
				let z = e.modal.show({
					title: o("title"),
					content: b,
					center: !0,
					sizeClass: "smallToMedium"
				}), B = () => {
					p.abort(), y === p && (y = void 0);
				};
				z.on(z.Event.Close, B), z.on(z.Event.Destroy, B);
				let V = !1, H, U, W = () => {
					V || !m() || (U = void 0, R.replaceChildren(), L(""), G());
				};
				function G() {
					let t = V || !!U;
					C.disabled = D.disabled = t, O.disabled = t;
					for (let e of [
						M,
						N,
						P
					]) e.label.classList.toggle("ipe-is-disabled", t);
					let n = (e, t) => {
						e.label.hidden = !t, e.label.style.display = t ? "" : "none", e.box.disabled = !t, t || (e.box.checked = !1);
					};
					n(N, e.wiki.hasRight("move-subpages")), n(P, e.wiki.hasRight("suppressredirect")), R.hidden = !R.childElementCount, H !== !!U && (H = !!U, z.setButtons(H ? [{
						label: o("back"),
						method: W
					}, {
						label: o("confirm"),
						className: "ipe-is-primary",
						method: () => void q()
					}] : [{
						label: o("preview"),
						className: "ipe-is-primary",
						method: () => void K()
					}]));
					for (let e of z.get$buttons().querySelectorAll("button")) e.disabled = V;
				}
				async function K() {
					if (!(!m() || V || U)) {
						V = !0, R.replaceChildren(), L(o("checking")), G();
						try {
							let t = {
								talk: M.box.checked,
								subpages: N.box.checked,
								noRedirect: P.box.checked
							};
							if (!F(t)) {
								L(o("optionsDenied"));
								return;
							}
							let r = await l(e.api, a(C.value, c, s()), n.name, m, t);
							if (!m()) return;
							for (let e of r) {
								let t = document.createElement("li");
								t.textContent = `${e.from} → ${e.to}`, R.append(t);
							}
							U = {
								rows: r,
								reason: D.value.trim(),
								options: t
							}, L([
								o("warning", { count: r.length }),
								o(t.talk ? "talkOn" : "talkOff"),
								o(t.subpages ? "subpagesOn" : "subpagesOff"),
								o(t.noRedirect ? "redirectOff" : "redirectOn")
							].join(" "));
						} catch (e) {
							m() && L(e instanceof i ? o(e.code, { detail: e.detail }) : o("failed"));
						} finally {
							V = !1, G();
						}
					}
				}
				async function q() {
					if (!m() || V || !U) return;
					if (U.rows.length > s()) {
						L(o("limit", { detail: String(s()) }));
						return;
					}
					let { rows: t, reason: a, options: c } = U, l = r.get("interval");
					_ = V = !0, G();
					let d = 0;
					try {
						for (let [r, s] of t.entries()) {
							if (r && !await f(l, p.signal) || !m()) return;
							if (!F(c)) {
								L(`${o("optionsDenied")} ${o("done", { count: d })}`);
								return;
							}
							L(o("moving", { detail: s.from }));
							let t = (e) => {
								m() && R.children[r]?.append(` — ${o(e)}`);
							};
							try {
								let r = await u(e.api, s, n.name, a, () => m() && F(c), c);
								if (!r) {
									m() && L(`${o("optionsDenied")} ${o("done", { count: d })}`);
									return;
								}
								if (d++, r !== "moved") {
									t(r), m() && L(`${o(r, { detail: s.from })} ${o("done", { count: d })}`);
									return;
								}
								t("moved");
							} catch (e) {
								t(e instanceof i ? "notMoved" : "unconfirmed"), m() && L(e instanceof i ? `${o(e.code, { detail: e.detail })} ${o("done", { count: d })}` : o("stopped", {
									detail: s.from,
									count: d
								}));
								return;
							}
						}
						m() && L(o("done", { count: d }));
					} finally {
						U = void 0, _ = V = !1, G();
					}
				}
				G();
			}
		});
	}
};
//#endregion
export { _ as default };

//# sourceMappingURL=index.mjs.map