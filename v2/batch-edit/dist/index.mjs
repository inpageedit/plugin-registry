function e() {
	let e = "http://www.w3.org/2000/svg", t = document.createElementNS(e, "svg");
	t.classList.add("ipe-icon", "ipe-icon--list-edit"), t.setAttribute("viewBox", "0 0 24 24"), t.setAttribute("width", "24"), t.setAttribute("height", "24"), t.setAttribute("fill", "currentColor"), t.setAttribute("aria-hidden", "true");
	let n = document.createElementNS(e, "path");
	return n.setAttribute("fill-rule", "evenodd"), n.setAttribute("d", "\n  M4 3h13a1.5 1.5 0 0 1 0 3H4a1.5 1.5 0 0 1 0-3\n  M4 9h7a1.5 1.5 0 0 1 0 3H4a1.5 1.5 0 0 1 0-3\n  M4 15h2a1.5 1.5 0 0 1 0 3H4a1.5 1.5 0 0 1 0-3\n  M10 17l7-7 4 4-7 7-4.6.6z\n  M18 9l.5-.5a2.83 2.83 0 0 1 4 4l-.5.5z\n"), t.append(n), t;
}
//#endregion
//#region src/batch.ts
function t(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (let r of e.split(/\r?\n/)) {
		let e = r.trim();
		if (!e) continue;
		let i = t(e);
		if (!i) return {
			invalid: e,
			titles: []
		};
		n.add(i);
	}
	return { titles: [...n] };
}
function n(e, t, n) {
	if (!t || t === n) return;
	let r = [], i = [], a = 0, o = e.length;
	for (;;) {
		let s = e.indexOf(t, a);
		if (s === -1) break;
		if (o += n.length - t.length, r.length >= 5e3 || o > 2e6) throw Error("Replacement too large");
		let c = s + t.length;
		i.push(e.slice(a, s), n), r.push({
			start: s,
			end: c
		}), a = c;
	}
	if (r.length) return i.push(e.slice(a)), {
		after: i.join(""),
		matches: r
	};
}
async function r(e, t, r, i) {
	let { data: a } = await e.get({
		action: "query",
		prop: "info|revisions",
		titles: t,
		intestactions: "edit",
		intestactionsdetail: "boolean",
		rvslots: "main",
		rvprop: "ids|content|contentmodel",
		curtimestamp: !0,
		formatversion: 2
	}), o = a?.query?.pages?.[0], s = o?.revisions?.[0], c = s?.slots?.main;
	if (!o?.pageid || o.actions?.edit !== !0 || !s?.revid || !a?.curtimestamp || c?.contentmodel !== "wikitext" || typeof c.content != "string") return;
	let l = n(c.content, r, i);
	if (l) return {
		title: o.title,
		pageid: o.pageid,
		revid: s.revid,
		begunAt: a.curtimestamp,
		before: c.content,
		replacement: l
	};
}
async function i(e, t, n, r) {
	let { data: i } = await e.postWithToken("csrf", {
		action: "edit",
		pageid: t.pageid,
		baserevid: t.revid,
		starttimestamp: t.begunAt,
		text: t.replacement.after,
		summary: r,
		nocreate: !0,
		watchlist: "nochange",
		assert: "user",
		assertuser: n
	}, { shouldRetry: () => !1 });
	if (i?.edit?.result !== "Success" || i.edit.pageid !== t.pageid) throw Error("Edit not confirmed");
}
function a(e, t) {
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
var o = {
	title: "Quick Batch Edit",
	interval: "Edit interval (whole seconds, 0–60)",
	permission: "Sign in with editing permissions to continue.",
	hint: "Paste up to {count} existing page titles. Check each change before saving.",
	pages: "Page titles (one per line)",
	find: "Find exact text (case-sensitive)",
	replace: "Replacement (blank deletes matches)",
	summary: "Edit summary",
	defaultSummary: "Default batch edit summary",
	preview: "Preview changes",
	save: "Confirm and save selected pages",
	back: "Back to inputs",
	invalid: "Not a valid page title: {title}",
	required: "Enter titles, text to find, and a different replacement.",
	limit: "Maximum {count} pages per batch.",
	checking: "Checking {count}/{total}…",
	previewTitle: "{count} matches · revision {rev}",
	viewDiff: "View diff",
	include: "Include {title}",
	skipped: "{title}: skipped (no applicable change).",
	unverified: "{title}: skipped (could not verify this edit).",
	confirm: "{count} pages have proposed edits. Review the changes before confirming.",
	nothing: "No changes to save.",
	saving: "Saving {count}/{total}: {title}…",
	stopped: "Stopped at {title}. Confirmed {count} edits. Check that page before trying again.",
	done: "Confirmed {count} edits.",
	stop: "Stop",
	stopping: "Stopping after the current request…",
	previewStopped: "Preview stopped after checking {count}/{total} pages. Only reviewed changes can be saved.",
	saveStopped: "Stopped. Confirmed {count} edits.",
	notSent: "Not sent",
	unchecked: "Not selected",
	sending: "Saving…",
	unconfirmed: "Save not confirmed",
	saved: "Saved",
	moreMatches: "Show next {count} matches"
}, s = {
	title: "快速批量编辑",
	interval: "编辑间隔（秒，0–60 的整数）",
	permission: "请登录有编辑权限的账号。",
	hint: "最多粘贴 {count} 个已有页面，先预览再保存。",
	pages: "页面标题（每行一个）",
	find: "要查找的原文（区分大小写）",
	replace: "替换为（留空则移除匹配文字）",
	summary: "编辑摘要",
	defaultSummary: "默认批量编辑摘要",
	preview: "预览改动",
	save: "确认保存所选页面",
	back: "返回输入",
	invalid: "不是有效的页面标题：{title}",
	required: "请填标题、查找文字和不同的替换文字。",
	limit: "每批最多 {count} 个页面。",
	checking: "正在预检 {count}/{total}…",
	previewTitle: "{count} 处匹配 · 修订 {rev}",
	viewDiff: "查看差异",
	include: "保存 {title} 的改动",
	skipped: "{title}：已跳过（无可应用的改动）。",
	unverified: "{title}：已跳过（无法核实该编辑）。",
	confirm: "有 {count} 页可修改。请核对改动后再确认。",
	nothing: "没有可保存的改动。",
	saving: "正在保存 {count}/{total}：{title}…",
	stopped: "在 {title} 停止，已确认保存 {count} 项。重试前请检查该页。",
	done: "已确认保存 {count} 项。",
	stop: "停止",
	stopping: "当前请求结束后停止…",
	previewStopped: "预览已停止，已检查 {count}/{total} 页。只能保存已预览的改动。",
	saveStopped: "已停止，确认保存 {count} 项。",
	notSent: "未发送",
	unchecked: "未勾选",
	sending: "正在保存…",
	unconfirmed: "未确认保存",
	saved: "已保存",
	moreMatches: "显示接下来的 {count} 处匹配"
}, c = {
	title: "快速批次編輯",
	interval: "編輯間隔（秒，0–60 的整數）",
	permission: "請登入有編輯權限的帳號。",
	hint: "最多貼上 {count} 個已有頁面，先預覽再儲存。",
	pages: "頁面標題（每行一個）",
	find: "要搜尋的原文（區分大小寫）",
	replace: "取代為（留空則移除相符文字）",
	summary: "編輯摘要",
	defaultSummary: "預設批次編輯摘要",
	preview: "預覽改動",
	save: "確認儲存所選頁面",
	back: "返回輸入",
	invalid: "不是有效的頁面標題：{title}",
	required: "請填標題、搜尋文字和不同的取代文字。",
	limit: "每批最多 {count} 個頁面。",
	checking: "正在預檢 {count}/{total}…",
	previewTitle: "{count} 處相符 · 修訂 {rev}",
	viewDiff: "檢視差異",
	include: "儲存 {title} 的改動",
	skipped: "{title}：已略過（無可套用的改動）。",
	unverified: "{title}：已略過（無法核實該編輯）。",
	confirm: "有 {count} 頁可修改。請核對改動後再確認。",
	nothing: "沒有可儲存的改動。",
	saving: "正在儲存 {count}/{total}：{title}…",
	stopped: "在 {title} 停止，已確認儲存 {count} 項。重試前請檢查該頁。",
	done: "已確認儲存 {count} 項。",
	stop: "停止",
	stopping: "目前的請求結束後停止…",
	previewStopped: "預覽已停止，已檢查 {count}/{total} 頁。只能儲存已預覽的改動。",
	saveStopped: "已停止，確認儲存 {count} 項。",
	notSent: "未送出",
	unchecked: "未勾選",
	sending: "正在儲存…",
	unconfirmed: "未確認儲存",
	saved: "已儲存",
	moreMatches: "顯示接下來的 {count} 處相符"
}, l = "batch-edit", u = 100, d = {
	name: l,
	inject: {
		toolbox: { required: !0 },
		quickDiffUI: { required: !1 }
	},
	apply(n) {
		let d = n.i18n.define(l, {
			en: o,
			"zh-hans": s,
			"zh-hant": c
		}).then(() => !0, () => !1), f = n.preferences.define(l, {
			schema: n.Schema.object({
				summary: n.Schema.string().default("[IPE-NEXT] Quick batch edit"),
				editInterval: n.Schema.natural().max(60).default(3)
			}),
			form: {
				category: "editor",
				title: ".title",
				fields: [{
					key: "summary",
					type: "text",
					label: ".defaultSummary"
				}, {
					key: "editInterval",
					type: "number",
					label: ".interval"
				}]
			}
		}), p = (e, t = {}) => n.$(`${l}.${e}`, t), m = (e) => {
			if (!(e.startsWith(":") || /[\x00-\x1f\x7f#<>[\]{}|]|%[\da-f]{2}|&(?:#|\w+;)|^\w+:\/\//i.test(e))) try {
				let t = n.wikiTitle.newTitle(e);
				if (t.getNamespaceId() >= 0) return t.getPrefixedText();
			} catch {}
		}, h = !0, g = !1, _ = !1, v = 0, y;
		n.effect(() => () => {
			h = !1, y?.abort();
		}), n.toolbox.addButton({
			id: l,
			icon: e(),
			tooltip: () => p("title"),
			async onClick() {
				if (!await d || !h || g || _) return;
				let { id: e, name: o } = n.wiki.userInfo;
				if (!e || !o || !n.wiki.hasRight("edit")) {
					n.modal.notify("info", {
						title: p("permission"),
						closeAfter: 4e3
					});
					return;
				}
				let s = `${l}-${++v}`, c = document.createElement("div");
				c.className = "ipe-batch-edit";
				let b = document.createElement("div");
				b.className = "ipe-input-box__help", b.textContent = p("hint", { count: z() });
				let x = document.createElement("fieldset");
				x.className = "ipe-batch-edit__inputs";
				let S = document.createElement("p");
				S.setAttribute("role", "status"), S.className = "ipe-batch-edit__status", S.hidden = !0;
				let C = (e) => {
					S.textContent = e, S.hidden = !e;
				}, w = document.createElement("div");
				w.className = "ipe-batch-edit-results", w.hidden = !0, c.append(b, x, S, w);
				function T(e, t) {
					let n = document.createElement("div");
					n.className = "ipe-input-box";
					let r = document.createElement("label");
					r.htmlFor = `${s}-${e}`, r.textContent = p(e);
					let i = document.createElement(t ? "textarea" : "input");
					return i.id = `${s}-${e}`, t ? i.rows = t : i.type = "text", n.append(r, i), x.append(n), i;
				}
				let E = T("pages", 5), D = T("find", 2), O = T("replace", 2), k = T("summary");
				k.value = f.get("summary");
				let A = n.modal.show({
					title: p("title"),
					content: c,
					center: !0,
					sizeClass: "smallToMedium"
				});
				g = !0;
				let j = y = new AbortController(), M = () => {
					j.signal.aborted || (j.abort(), y = void 0, g = !1);
				};
				A.on(A.Event.Close, M), A.on(A.Event.Destroy, M);
				let N = () => h && !j.signal.aborted && n.wiki.userInfo.id === e && n.wiki.userInfo.name === o, P;
				j.signal.addEventListener("abort", () => P?.abort(), { once: !0 });
				let F = () => !!P, I = "input", L, R = [];
				function z() {
					return n.wiki.hasRight("apihighlimits") ? 500 : 50;
				}
				function B() {
					if (!N()) return;
					let e = F();
					x.disabled = e || I !== "input", w.hidden = !w.childElementCount;
					let t = e || I !== "review";
					for (let { label: e, select: n } of R) n.disabled = t, e.classList.toggle("ipe-is-disabled", t);
					let n = `${I}:${+!!e}`;
					if (L !== n) {
						L = n;
						let t = I === "input" ? [{
							id: `${s}-preview`,
							label: p("preview"),
							className: "ipe-is-primary",
							method: () => void W()
						}] : I === "review" ? [{
							id: `${s}-back`,
							label: p("back"),
							method: V
						}, {
							id: `${s}-save`,
							label: p("save"),
							className: "ipe-is-primary",
							method: () => void G()
						}] : [{
							id: `${s}-back`,
							label: p("back"),
							method: V
						}];
						e && t.push({
							id: `${s}-stop`,
							label: p("stop"),
							className: "ipe-is-danger",
							method: () => {
								P?.abort(), C(p("stopping")), B();
							}
						}), A.setButtons(t);
					}
					let r = R.some((e) => e.select.checked);
					for (let t of A.get$buttons().querySelectorAll("button")) t.id === `${s}-stop` ? t.disabled = !!P?.signal.aborted : t.id === `${s}-save` ? t.disabled = e || !r : t.disabled = e;
				}
				function V() {
					F() || !N() || (I = "input", R = [], w.replaceChildren(), C(""), B());
				}
				function H(e) {
					let t = document.createElement("p");
					t.textContent = e, w.append(t), w.hidden = !1;
				}
				function U(e, t, r) {
					let i = document.createElement("details"), a = document.createElement("summary");
					a.textContent = p("previewTitle", {
						rev: e.revid,
						count: e.replacement.matches.length
					});
					let o = document.createElement("input");
					o.type = "checkbox", o.checked = !0, o.addEventListener("change", B);
					let s = document.createElement("label");
					s.className = "ipe-checkbox";
					let c = document.createElement("span");
					c.textContent = p("include", { title: e.title });
					let l = document.createElement("span");
					l.className = "ipe-batch-edit__outcome", s.append(o, c, l);
					let d = document.createElement("div");
					if (d.className = "ipe-batch-edit__header", d.append(s), n.get("quickDiffUI")) {
						let t = document.createElement("button");
						t.type = "button", t.className = "ipe-modal-btn ipe-is-small", t.textContent = p("viewDiff"), t.addEventListener("click", () => {
							N() && n.get("quickDiffUI")?.open({
								fromtitle: e.title,
								fromtext: e.before,
								totitle: e.title,
								totext: e.replacement.after,
								topst: !0
							});
						}), d.append(t);
					}
					i.append(a);
					let f = e.replacement.matches, m = 0, h = document.createElement("button");
					h.type = "button", h.className = "ipe-modal-btn ipe-is-small", h.addEventListener("click", g);
					function g() {
						if (m >= f.length) return;
						let n = f.slice(m, m + u);
						for (let { start: i, end: a } of n) {
							let n = e.before.slice(Math.max(0, i - 35), i), o = e.before.slice(a, a + 35), s = document.createElement("div");
							s.className = "ipe-batch-edit__snippet";
							let c = document.createElement("del"), l = document.createElement("ins");
							c.textContent = t, l.textContent = r, s.append(n, c, l, o), h.before(s);
						}
						m += n.length;
						let i = f.length - m;
						i === 0 ? h.remove() : h.textContent = p("moreMatches", { count: Math.min(u, i) });
					}
					i.addEventListener("toggle", () => {
						!i.open || m || (i.append(h), g());
					}), w.append(d, i), w.hidden = !1, R.push({
						draft: e,
						label: s,
						select: o,
						outcome: l
					});
				}
				async function W() {
					if (!N() || F() || I !== "input") return;
					let e = t(E.value, m), i = D.value, a = O.value;
					if (e.invalid) {
						C(p("invalid", { title: e.invalid }));
						return;
					}
					if (!e.titles.length || !i || i === a) {
						C(p("required"));
						return;
					}
					let o = z();
					if (e.titles.length > o) {
						C(p("limit", { count: o }));
						return;
					}
					let { signal: s } = P = new AbortController();
					R = [], w.replaceChildren(), B();
					let c = /* @__PURE__ */ new Set(), l = 0;
					try {
						for (let [t, o] of e.titles.entries()) {
							if (!N()) return;
							if (s.aborted) break;
							C(p("checking", {
								count: t + 1,
								total: e.titles.length
							}));
							try {
								let e = await r(n.api, o, i, a);
								if (!N()) return;
								e && !c.has(e.pageid) ? (c.add(e.pageid), U(e, i, a)) : H(p("skipped", { title: o }));
							} catch {
								N() && H(p("unverified", { title: o }));
							}
							l++;
						}
						if (!N()) return;
						I = R.length ? "review" : "input", C(s.aborted ? p("previewStopped", {
							count: l,
							total: e.titles.length
						}) : R.length ? p("confirm", { count: R.length }) : p("nothing"));
					} finally {
						P = void 0, B();
					}
				}
				async function G() {
					if (!N() || F() || _ || I !== "review") return;
					let e = R.filter((e) => e.select.checked);
					if (!e.length) return;
					let t = z();
					if (e.length > t) {
						C(p("limit", { count: t }));
						return;
					}
					let r = k.value.trim(), s = f.get("editInterval");
					I = "done";
					let { signal: c } = P = new AbortController();
					_ = !0;
					for (let e of R) e.outcome.textContent = ` · ${p(e.select.checked ? "notSent" : "unchecked")}`;
					B();
					let l = 0;
					try {
						for (let { draft: t, outcome: u } of e) {
							if (l && !await a(s, c)) break;
							if (!N()) return;
							if (c.aborted) break;
							C(p("saving", {
								title: t.title,
								count: l + 1,
								total: e.length
							})), u.textContent = ` · ${p("sending")}`;
							try {
								await i(n.api, t, o, r);
							} catch {
								N() && (u.textContent = ` · ${p("unconfirmed")}`, C(p("stopped", {
									title: t.title,
									count: l
								})));
								return;
							}
							N() && (u.textContent = ` · ${p("saved")}`), l++;
						}
						N() && C(p(c.aborted && l < e.length ? "saveStopped" : "done", { count: l }));
					} finally {
						P = void 0, _ = !1, B();
					}
				}
				B();
			}
		});
	}
};
//#endregion
export { d as default };

//# sourceMappingURL=index.mjs.map