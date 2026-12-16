function e() {
	let e = "http://www.w3.org/2000/svg", t = document.createElementNS(e, "svg");
	t.classList.add("ipe-icon", "ipe-icon--folder"), t.setAttribute("viewBox", "0 0 24 24"), t.setAttribute("width", "24"), t.setAttribute("height", "24"), t.setAttribute("fill", "currentColor"), t.setAttribute("aria-hidden", "true");
	let n = document.createElementNS(e, "path");
	return n.setAttribute("fill-rule", "evenodd"), n.setAttribute("d", "\n  M2 8V6a3 3 0 0 1 3-3h4l3 3h7a3 3 0 0 1 2.83 2z\n  M2 10h20v8a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3z\n"), t.append(n), t;
}
//#endregion
//#region src/category.ts
var t = /^([\t ]*)\[\[[\t ]*([^\[\]|\r\n]+?)(\|[^\[\]\r\n]*)?\]\]([\t ]*)(\r?)$/gm;
function n(e, n, r, i, a) {
	let o = (e, t = "") => `[[${e.text}${t}]]`;
	if (n === "add") {
		if (!i) return;
		let t = e.includes("\r\n") ? "\r\n" : "\n", n = e === "" || e.endsWith("\n") ? "" : t, r = o(i);
		return {
			text: e + n + r + t,
			before: "",
			after: r
		};
	}
	let s = [...e.matchAll(t)].filter((e) => a(e[2].trim())?.key === r.key);
	if (s.length !== 1) return;
	let [c, l, , u, d, f] = s[0], p = s[0].index;
	if (n === "remove") {
		let t = p + c.length;
		return {
			text: e.slice(0, p) + e.slice(t + +(e[t] === "\n")),
			before: c.trim(),
			after: ""
		};
	}
	if (!i || i.key === r.key) return;
	let m = o(i, u);
	return {
		text: e.slice(0, p) + l + m + d + f + e.slice(p + c.length),
		before: c.trim(),
		after: m
	};
}
function r(e, t, n, r) {
	if (!e.has(n.key) || t !== "remove" && (!r || e.has(r.key))) return;
	let i = new Set(e);
	return t !== "add" && i.delete(n.key), t !== "remove" && r && i.add(r.key), i;
}
function i(e, t) {
	return e.size === t.size && [...e].every((e) => t.has(e));
}
//#endregion
//#region src/batch.ts
async function a(e, t, n) {
	let { data: r } = await e.get({
		action: "query",
		list: "categorymembers",
		cmtitle: t.text,
		cmprop: "ids|title",
		cmlimit: 50,
		formatversion: 2,
		...n
	});
	if (!Array.isArray(r?.query?.categorymembers)) throw Error("Invalid categorymembers response");
	return {
		members: r.query.categorymembers.filter((e) => e.ns !== 10),
		cursor: r.continue
	};
}
async function o(e, t) {
	let { data: n } = await e.get({
		action: "query",
		prop: "info",
		titles: t.text,
		formatversion: 2
	}), r = n?.query?.pages?.[0];
	return r?.ns === 14 && !!r.pageid && !r.redirect;
}
async function s(e, t, a, o, s, c, l) {
	let { data: u } = await e.get({
		action: "query",
		prop: "info|revisions",
		pageids: t.pageid,
		intestactions: "edit",
		intestactionsdetail: "boolean",
		rvprop: "ids|content|contentmodel",
		rvslots: "main",
		curtimestamp: !0,
		formatversion: 2
	}), d = u?.query?.pages?.[0], f = d?.revisions?.[0], p = f?.slots?.main;
	if (!l() || d?.pageid !== t.pageid || d.title !== t.title || d.ns === 10 || d.redirect || d.actions?.edit !== !0 || !f?.revid || !u?.curtimestamp || p?.contentmodel !== "wikitext" || typeof p.content != "string") return;
	let m = n(p.content, a, o, s, c);
	if (!m) return;
	let h = async (t) => {
		let { data: n } = await e.post({
			action: "parse",
			title: d.title,
			text: t,
			contentmodel: "wikitext",
			prop: "categories",
			formatversion: 2
		});
		if (!Array.isArray(n?.parse?.categories)) throw Error("Missing rendered categories");
		return new Set(n.parse.categories.map(({ category: e }) => e));
	}, g = r(await h(p.content), a, o, s);
	if (!(!g || !l()) && !(!i(g, await h(m.text)) || !l())) return {
		...m,
		page: t,
		revid: f.revid,
		start: u.curtimestamp
	};
}
async function c(e, t, n, r) {
	let { data: i } = await e.postWithToken("csrf", {
		action: "edit",
		pageid: t.page.pageid,
		text: t.text,
		summary: r,
		watchlist: "nochange",
		baserevid: t.revid,
		starttimestamp: t.start,
		nocreate: !0,
		assert: "user",
		assertuser: n
	}, { shouldRetry: () => !1 });
	if (i?.edit?.result !== "Success") throw Error("Edit not confirmed");
}
function l(e, t) {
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
var u = {
	title: "Quick Batch Categories",
	signIn: "Sign in with editing permissions to continue.",
	operation: "Category operation",
	add: "Add another category",
	move: "Replace this category",
	remove: "Remove this category",
	target: "Target category name",
	hint: "Choose up to {count} members of {title}. Preview the changes before saving.",
	more: "Load more",
	preview: "Review changes",
	apply: "Apply reviewed changes",
	cancel: "Back to selection",
	selected: "Selected: {count}",
	loading: "Loading category members…",
	limit: "At most {count} pages per batch.",
	empty: "No category members.",
	loadFailed: "Could not read data from this wiki.",
	invalidTarget: "Choose a different, existing category that is not a redirect.",
	checking: "Checking changes ({count}/{total})…",
	confirm: "{count} edits are ready. Review the changes and confirm to save.",
	nothing: "No changes to save.",
	skipped: "Skipped: no safe change.",
	checkFailed: "Skipped: unable to verify this page.",
	saving: "Saving changes ({count}/{total})…",
	saved: "Saved",
	done: "Saved {count} edits.",
	stopped: "Batch stopped. Saved {count} edits; the last edit could not be confirmed.",
	summaryRemove: "Quick Batch Categories: remove {title}",
	summaryMove: "Quick Batch Categories: {title}",
	summaryAdd: "Quick Batch Categories: add {title}",
	editInterval: "Edit interval (whole seconds, 0–60; 0 disables the wait)",
	stop: "Stop",
	stopping: "Waiting for outstanding requests…",
	previewStopped: "Preview stopped. Your selection was kept.",
	saveStopped: "Stopped. Saved {count} of {total} edits.",
	unconfirmed: "Result unconfirmed. Check the page before retrying."
}, d = {
	title: "快速批量分类",
	signIn: "请登录有编辑权限的账号。",
	operation: "分类操作",
	add: "添加另一个分类",
	move: "换成另一个分类",
	remove: "移除当前分类",
	target: "目标分类名称",
	hint: "从 {title} 最多选 {count} 个成员，预检后再保存。",
	more: "加载更多",
	preview: "预检改动",
	apply: "确认保存",
	cancel: "返回选择",
	selected: "已选 {count} 项",
	loading: "正在加载分类成员…",
	limit: "一批最多 {count} 页。",
	empty: "此分类没有成员。",
	loadFailed: "未能从本站读取数据。",
	invalidTarget: "请输入另一个已存在、不是重定向的分类。",
	checking: "正在预检改动（{count}/{total}）…",
	confirm: "有 {count} 项改动可保存，请核对后确认。",
	nothing: "没有可保存的改动。",
	skipped: "已跳过：没有可安全应用的改动。",
	checkFailed: "已跳过：无法核实此页。",
	saving: "正在保存改动（{count}/{total}）…",
	saved: "已保存",
	done: "已保存 {count} 项改动。",
	stopped: "批次已停止：已确认保存 {count} 项，最后一次编辑未能确认。",
	summaryRemove: "快速批量分类：移除 {title}",
	summaryMove: "快速批量分类：{title}",
	summaryAdd: "快速批量分类：添加 {title}",
	editInterval: "编辑间隔（秒，0–60 的整数；0 表示不额外等待）",
	stop: "停止",
	stopping: "正在等待已发出的请求结束…",
	previewStopped: "已停止预检，保留所选页面。",
	saveStopped: "已停止，确认保存 {count}/{total} 项。",
	unconfirmed: "未能确认结果，请检查此页后再重试。"
}, f = {
	title: "快速批次分類",
	signIn: "請登入有編輯權限的帳號。",
	operation: "分類操作",
	add: "新增另一個分類",
	move: "換成另一個分類",
	remove: "移除目前分類",
	target: "目標分類名稱",
	hint: "從 {title} 最多選 {count} 個成員，預檢後再儲存。",
	more: "載入更多",
	preview: "預檢改動",
	apply: "確認儲存",
	cancel: "返回選擇",
	selected: "已選 {count} 項",
	loading: "正在載入分類成員…",
	limit: "一批最多 {count} 頁。",
	empty: "此分類沒有成員。",
	loadFailed: "未能從本站讀取資料。",
	invalidTarget: "請輸入另一個已存在、不是重新導向的分類。",
	checking: "正在預檢改動（{count}/{total}）…",
	confirm: "有 {count} 項改動可儲存，請核對後確認。",
	nothing: "沒有可儲存的改動。",
	skipped: "已略過：沒有可安全套用的改動。",
	checkFailed: "已略過：無法核實此頁。",
	saving: "正在儲存改動（{count}/{total}）…",
	saved: "已儲存",
	done: "已儲存 {count} 項改動。",
	stopped: "批次已停止：已確認儲存 {count} 項，最後一次編輯未能確認。",
	summaryRemove: "快速批次分類：移除 {title}",
	summaryMove: "快速批次分類：{title}",
	summaryAdd: "快速批次分類：新增 {title}",
	editInterval: "編輯間隔（秒，0–60 的整數；0 表示不額外等待）",
	stop: "停止",
	stopping: "正在等待已送出的請求結束…",
	previewStopped: "已停止預檢，保留所選頁面。",
	saveStopped: "已停止，確認儲存 {count}/{total} 項。",
	unconfirmed: "未能確認結果，請檢查此頁後再重試。"
}, p = "quick-batch-categories", m = [
	"add",
	"move",
	"remove"
], h = {
	name: p,
	inject: ["toolbox"],
	apply(t) {
		let n = t.i18n.define(p, {
			en: u,
			"zh-hans": d,
			"zh-hant": f
		}).then(() => !0, () => !1), r = t.preferences.define(p, {
			schema: t.Schema.object({ editInterval: t.Schema.natural().max(60).default(3) }),
			form: {
				category: "editor",
				title: ".title",
				fields: [{
					key: "editInterval",
					type: "number",
					label: ".editInterval"
				}]
			}
		});
		if (t.currentPage.wikiTitle?.getNamespaceId() !== 14) return;
		let i = (e, n = {}) => t.$(`${p}.${e}`, n), h = (e, n = !1) => {
			let r = e.trim();
			if (!(!r || r.startsWith(":") || /[\x00-\x1f\x7f#<>[\]{}|]|%[\da-f]{2}|&(?:#|\w+;)/i.test(r))) try {
				let e = t.wikiTitle.newTitle(r), i = n && e.getNamespaceId() === 0 ? t.wikiTitle.newTitle(r, 14) : e;
				return i.getNamespaceId() === 14 ? {
					key: i.getMainDBKey(),
					text: i.getPrefixedText()
				} : void 0;
			} catch {
				return;
			}
		}, g = (e) => h(e), _ = !0, v = !1, y = !1, b = 0, x;
		t.effect(() => () => {
			_ = !1, x?.abort();
		}), t.toolbox.addButton({
			id: p,
			icon: e(),
			tooltip: () => i("title"),
			async onClick() {
				if (!await n || !_ || v || y) return;
				let e = t.currentPage.wikiTitle;
				if (e?.getNamespaceId() !== 14) return;
				let u = g(e.getPrefixedText());
				if (!u) return;
				let { id: d, name: f } = t.wiki.userInfo;
				if (!d || !f || !t.wiki.hasRight("edit")) {
					t.modal.notify("info", {
						title: i("signIn"),
						closeAfter: 4e3
					});
					return;
				}
				let S = () => t.wiki.hasRight("apihighlimits") ? 500 : 50, C = `${p}-${++b}`, w = document.createElement("div");
				w.className = "ipe-quick-batch-categories";
				let T = document.createElement("div");
				T.className = "ipe-quick-batch-categories__controls";
				let E = document.createElement("select");
				E.setAttribute("aria-label", i("operation"));
				for (let e of m) E.add(new Option(i(e), e));
				let D = document.createElement("input");
				D.type = "text", D.placeholder = i("target"), D.setAttribute("aria-label", i("target")), T.append(E, D);
				let O = document.createElement("div");
				O.className = "ipe-input-box__help", O.textContent = i("hint", {
					count: S(),
					title: u.text
				});
				let k = document.createElement("p");
				k.className = "ipe-quick-batch-categories__status", k.setAttribute("role", "status"), k.setAttribute("aria-live", "polite"), k.hidden = !0;
				let A = (e) => {
					k.textContent = e, k.hidden = !e;
				}, j = document.createElement("ul");
				j.className = "ipe-quick-batch-categories__members", j.hidden = !0;
				let M = document.createElement("ul");
				M.className = "ipe-quick-batch-categories__results", M.hidden = !0, w.append(O, T, k, j, M);
				let N = t.modal.show({
					title: i("title"),
					content: w,
					center: !0,
					sizeClass: "smallToMedium"
				});
				v = !0;
				let P = x = new AbortController(), F;
				P.signal.addEventListener("abort", () => F?.abort(), { once: !0 });
				let I = () => {
					P.signal.aborted || (P.abort(), x = void 0, v = !1);
				};
				N.on(N.Event.Close, I), N.on(N.Event.Destroy, I);
				let L = () => _ && !P.signal.aborted && t.wiki.userInfo.id === d && t.wiki.userInfo.name === f, R = /* @__PURE__ */ new Map(), z = /* @__PURE__ */ new Map(), B = /* @__PURE__ */ new Set(), V = /* @__PURE__ */ new Set(), H, U = !1, W = !1, G, K;
				E.addEventListener("change", q);
				function q() {
					if (!L()) return;
					let e = !!K, t = W || e;
					E.disabled = D.disabled = t, D.hidden = E.value === "remove", j.hidden = e || !j.childElementCount, M.hidden = !M.childElementCount;
					for (let e of j.querySelectorAll("input")) e.disabled = t;
					for (let e of j.querySelectorAll("label.ipe-checkbox")) e.classList.toggle("ipe-is-disabled", t);
					let n = `${+!!e}:${+!!U}:${+!!F}`;
					if (G !== n) {
						G = n;
						let t = [];
						e ? t.push({
							id: `${C}-cancel`,
							label: i("cancel"),
							method: () => {
								K = void 0, M.replaceChildren(), A(""), q();
							}
						}, {
							id: `${C}-apply`,
							label: i("apply"),
							className: "ipe-is-primary",
							method: () => void Z()
						}) : (U || t.push({
							id: `${C}-load`,
							label: i("more"),
							method: () => void J()
						}), t.push({
							id: `${C}-preview`,
							label: i("preview"),
							className: "ipe-is-primary",
							method: () => void X()
						})), F && t.push({
							id: `${C}-stop`,
							label: i("stop"),
							className: "ipe-is-danger",
							method: () => {
								!F || F.signal.aborted || (F.abort(), A(i("stopping")), q());
							}
						}), N.setButtons(t);
					}
					for (let e of N.get$buttons().querySelectorAll("button")) e.id === `${C}-stop` ? e.disabled = !!F?.signal.aborted : e.id === `${C}-preview` ? e.disabled = W || !z.size : e.disabled = W;
				}
				async function J() {
					if (!(!L() || W || U || K)) {
						W = !0, A(i("loading")), q();
						try {
							let e = await a(t.api, u, H);
							if (!L()) return;
							for (let t of e.members) {
								if (!t.pageid || !t.title || R.has(t.pageid) || V.has(t.pageid)) continue;
								let e = document.createElement("li"), n = document.createElement("label");
								n.className = "ipe-checkbox";
								let r = document.createElement("input");
								r.type = "checkbox", R.set(t.pageid, r), r.addEventListener("change", () => {
									let e = S();
									if (r.checked && z.size >= e) {
										r.checked = !1, A(i("limit", { count: e }));
										return;
									}
									r.checked ? z.set(t.pageid, t) : z.delete(t.pageid), A(i("selected", { count: z.size })), q();
								});
								let a = document.createElement("span");
								a.textContent = t.title, n.append(r, a), e.append(n), j.append(e);
							}
							H = e.cursor, U = !H || B.has(H.cmcontinue), H && B.add(H.cmcontinue), A(R.size ? i("selected", { count: z.size }) : i("empty"));
						} catch {
							L() && A(i("loadFailed"));
						} finally {
							W = !1, q();
						}
					}
				}
				function Y(e, t) {
					let n = document.createElement("li");
					n.textContent = `${e}: ${t}`, M.append(n), M.hidden = !1;
				}
				async function X() {
					if (!L() || W || K || !z.size) return;
					let e = S();
					if (z.size > e) {
						A(i("limit", { count: e }));
						return;
					}
					let n = E.value, r = n === "remove" ? void 0 : h(D.value, !0);
					if (n !== "remove" && (!r || r.key === u.key)) {
						A(i("invalidTarget"));
						return;
					}
					M.replaceChildren();
					let a = F = new AbortController(), c = () => L() && !a.signal.aborted, l = z.size, d = 0;
					A(i("checking", {
						count: d,
						total: l
					})), W = !0, q();
					try {
						if (r && !await o(t.api, r)) {
							c() && A(i("invalidTarget"));
							return;
						}
						let e = [];
						for (let a of z.values()) {
							if (!c()) return;
							try {
								let o = await s(t.api, a, n, u, r, g, c);
								if (!c()) return;
								o ? (e.push(o), Y(a.title, `${o.before || "∅"} → ${o.after || "∅"}`)) : Y(a.title, i("skipped"));
							} catch {
								if (!c()) return;
								Y(a.title, i("checkFailed"));
							}
							A(i("checking", {
								count: ++d,
								total: l
							}));
						}
						if (!c()) return;
						e.length && (K = {
							rows: e,
							summary: n === "remove" ? i("summaryRemove", { title: u.text }) : n === "move" ? i("summaryMove", { title: `${u.text} → ${r.text}` }) : i("summaryAdd", { title: r.text }),
							operation: n
						}), A(e.length ? i("confirm", { count: e.length }) : i("nothing"));
					} catch {
						c() && A(i("loadFailed"));
					} finally {
						L() && a.signal.aborted && (M.replaceChildren(), A(i("previewStopped"))), F = void 0, W = !1, q();
					}
				}
				async function Z() {
					if (!L() || W || y || !K) return;
					let e = S();
					if (K.rows.length > e) {
						A(i("limit", { count: e }));
						return;
					}
					let { rows: n, summary: a, operation: o } = K, s = r.get("editInterval");
					K = void 0, y = W = !0;
					let u = F = new AbortController(), p = n.length, m = 0, h = !1;
					A(i("saving", {
						count: m,
						total: p
					})), M.replaceChildren(), q();
					try {
						for (let e of n) {
							if (m && !await l(s, u.signal) || !L() || u.signal.aborted) break;
							try {
								await c(t.api, e, f, a);
							} catch {
								h = !0, L() && Y(e.page.title, i("unconfirmed"));
								break;
							}
							if (m++, !L()) break;
							let { pageid: n, title: r } = e.page;
							z.delete(n), o !== "add" && (V.add(n), R.get(n)?.closest("li")?.remove(), R.delete(n)), Y(r, i("saved")), u.signal.aborted || A(i("saving", {
								count: m,
								total: p
							}));
						}
						let e = h ? i("stopped", { count: m }) : m === p ? i("done", { count: m }) : i("saveStopped", {
							count: m,
							total: p
						});
						L() ? A(e) : _ && P.signal.aborted && t.wiki.userInfo.id === d && t.wiki.userInfo.name === f && t.modal.notify(h ? "warning" : "info", {
							title: e,
							closeAfter: 5e3
						});
					} finally {
						if (F = void 0, y = W = !1, L()) {
							for (let [e, t] of R) t.checked = z.has(e);
							q();
						}
					}
				}
				await J();
			}
		});
	}
};
//#endregion
export { h as default };

//# sourceMappingURL=index.mjs.map