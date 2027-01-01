function e() {
	let e = "http://www.w3.org/2000/svg", t = document.createElementNS(e, "svg");
	t.classList.add("ipe-icon", "ipe-icon--link"), t.setAttribute("viewBox", "0 0 24 24"), t.setAttribute("width", "24"), t.setAttribute("height", "24"), t.setAttribute("fill", "currentColor"), t.setAttribute("aria-hidden", "true");
	let n = document.createElementNS(e, "path");
	return n.setAttribute("fill-rule", "evenodd"), n.setAttribute("d", "\n  M9 6l2.5-2.5a6.36 6.36 0 0 1 9 9L18 15a1.6 1.6 0 0 1-2.25-2.25l2.5-2.5a3.18 3.18 0 0 0-4.5-4.5l-2.5 2.5A1.6 1.6 0 0 1 9 6\n  M15 18l-2.5 2.5a6.36 6.36 0 0 1-9-9L6 9a1.6 1.6 0 0 1 2.25 2.25l-2.5 2.5a3.18 3.18 0 0 0 4.5 4.5l2.5-2.5A1.6 1.6 0 0 1 15 18\n  M8 14l6-6a1.42 1.42 0 0 1 2 2l-6 6a1.42 1.42 0 0 1-2-2\n"), t.append(n), t;
}
//#endregion
//#region src/links.ts
var t = /^(?:nowiki|pre|code|syntaxhighlight|source|math|gallery|ref|references|poem|templatedata|graph|score|timeline|hiero|chem|indicator|includeonly)$/i, n = /<\/?([a-z][\w-]*)\b(?:[^>"']|"[^"]*"|'[^']*')*>/iy;
function r(e, r) {
	if (e.startsWith("<!--", r)) {
		let t = e.indexOf("-->", r + 4);
		return t < 0 ? e.length : t + 3;
	}
	if (e[r] !== "<") return r;
	n.lastIndex = r;
	let i = n.exec(e);
	if (!i) return r;
	if (i[0].startsWith("</") || i[0].endsWith("/>") || !t.test(i[1])) return n.lastIndex;
	let a = RegExp(`</${i[1]}\\s*>`, "gi");
	return a.lastIndex = n.lastIndex, a.test(e) ? a.lastIndex : e.length;
}
function i(e) {
	let t = [], n = 0, i = 0, a = 0;
	for (let o = 0; o < e.length;) {
		let s = r(e, o);
		if (s > o) {
			o = s;
			continue;
		}
		if (e.startsWith("{{", o)) {
			n++, o += 2;
			continue;
		}
		if (e.startsWith("}}", o) && n) {
			n--, o += 2;
			continue;
		}
		if (n) {
			o++;
			continue;
		}
		if (e.startsWith("[[", o)) {
			i || (a = o), i++, o += 2;
			continue;
		}
		if (e.startsWith("]]", o) && i) {
			if (i--, !i) {
				let n = e.slice(a + 2, o), r = /^([^\[\]{}<>#|\r\n]+)(?:\|([^\[\]{}<>|\r\n]+))?$/.exec(n);
				r && !r[1].trim().startsWith(":") && (r[2] === void 0 || r[2].trim()) && t.push({
					start: a,
					end: o + 2,
					target: r[1].trim(),
					label: r[2]
				});
			}
			o += 2;
			continue;
		}
		o++;
	}
	return t;
}
function a(e, t, n) {
	let r = /* @__PURE__ */ new Set();
	for (let a of i(e)) {
		if (!/^[\t ]*\*+[\t ]*$/.test(e.slice(e.lastIndexOf("\n", a.start - 1) + 1, a.start))) continue;
		let i = n(a.target);
		if (i && i !== t && r.add(i), r.size >= 40) break;
	}
	return [...r];
}
function o(e, t) {
	let n = e;
	for (let { link: e, target: r } of [...t].sort((e, t) => t.link.start - e.link.start)) {
		let t = e.label ?? e.target.replace(/_/g, " "), i = r === t ? `[[${r}]]` : `[[${r}|${t}]]`;
		n = n.slice(0, e.start) + i + n.slice(e.end);
	}
	return n;
}
//#endregion
//#region src/wiki.ts
async function s(e, t) {
	let { data: n } = await e.get({
		action: "query",
		prop: "info|pageprops|revisions",
		ppprop: "disambiguation",
		rvslots: "main",
		rvprop: "ids|content|contentmodel",
		formatversion: 2,
		..."title" in t ? { titles: t.title } : { pageids: t.pageid }
	}), r = n?.query?.pages?.[0], i = r?.revisions?.[0], a = i?.slots?.main;
	if (!(!r?.pageid || r.ns !== 0 || r.redirect || !i?.revid || a?.contentmodel !== "wikitext" || typeof a.content != "string")) return {
		pageid: r.pageid,
		title: r.title,
		revid: i.revid,
		text: a.content,
		isDisambiguation: Object.prototype.hasOwnProperty.call(r.pageprops ?? {}, "disambiguation")
	};
}
async function c(e, t, n) {
	let { data: r } = await e.get({
		action: "query",
		list: "backlinks",
		blpageid: t,
		bllimit: 25,
		blnamespace: 0,
		blfilterredir: "nonredirects",
		formatversion: 2,
		...n
	});
	if (!Array.isArray(r?.query?.backlinks)) throw Error("Missing backlinks");
	return {
		pages: r.query.backlinks,
		cursor: r.continue
	};
}
async function l(e, t) {
	let { data: n } = await e.get({
		action: "query",
		prop: "info|pageprops",
		ppprop: "disambiguation",
		titles: [...new Set(t)],
		formatversion: 2
	});
	if (!Array.isArray(n?.query?.pages)) return;
	let r = new Set(n.query.pages.filter((e) => e.pageid && e.ns === 0 && !e.redirect && !Object.prototype.hasOwnProperty.call(e.pageprops ?? {}, "disambiguation")).map((e) => e.title));
	for (let { from: e, to: t } of n.query.normalized ?? []) r.has(t) && r.add(e);
	return r;
}
var u = {
	title: "Disambiguation Assistant",
	page: "Disambiguation page title",
	find: "Find direct backlinks",
	more: "Load more",
	loading: "Reading the wiki…",
	invalid: "Enter an existing, non-redirect article title.",
	failed: "Could not read or open this page.",
	pick: "Select a page linking to {title}.",
	manualPick: "The wiki did not mark {title} as a disambiguation page. Check the title and select a backlink.",
	none: "No direct article backlinks.",
	changed: "The page changed or already has an edit in progress. No draft was overwritten.",
	noDirect: "No simple direct links in {title}. Template-generated links are not changed.",
	tooMany: "{title} has more than {count} matches. Use Quick Edit to review it manually.",
	review: "{title}: choose a target for each link, or leave it empty to skip.",
	target: "Correct article title (blank to skip)",
	back: "Back to backlinks",
	draft: "Review draft in Quick Edit",
	badTarget: "Choose an existing article, not the source disambiguation page, another disambiguation page, or a redirect.",
	choose: "Choose at least one replacement.",
	summary: "Disambiguation Assistant: retarget links to {title}"
}, d = {
	title: "消歧义助手",
	page: "消歧义页标题",
	find: "查找直接入链",
	more: "加载更多",
	loading: "正在读取本站…",
	invalid: "请输入存在且不是重定向的条目标题。",
	failed: "未能读取或打开此页。",
	pick: "请选择链接到 {title} 的页面。",
	manualPick: "本站未将 {title} 标记为消歧义页。请核对标题，再选择入链。",
	none: "没有来自条目的直接入链。",
	changed: "页面已变更或已有未保存编辑，未覆盖草稿。",
	noDirect: "{title} 没有可直接修改的普通内链，不改模板带来的链接。",
	tooMany: "{title} 有超过 {count} 处匹配，请用快速编辑手动处理。",
	review: "{title}：为每处链接选目标，留空则跳过。",
	target: "正确条目标题（留空跳过）",
	back: "返回入链列表",
	draft: "在快速编辑中审阅草稿",
	badTarget: "请选择存在的条目，不要选原消歧义页、其他消歧义页或重定向。",
	choose: "请至少选择一处替换。",
	summary: "消歧义助手：修正指向 {title} 的链接"
}, f = {
	title: "消歧義助手",
	page: "消歧義頁標題",
	find: "查找直接入連",
	more: "載入更多",
	loading: "正在讀取本站…",
	invalid: "請輸入存在且不是重新導向的條目標題。",
	failed: "未能讀取或開啟此頁。",
	pick: "請選擇連結到 {title} 的頁面。",
	manualPick: "本站未將 {title} 標記為消歧義頁。請核對標題，再選擇入連。",
	none: "沒有來自條目的直接入連。",
	changed: "頁面已變更或已有未儲存編輯，未覆蓋草稿。",
	noDirect: "{title} 沒有可直接修改的一般內連，不改模板帶來的連結。",
	tooMany: "{title} 有超過 {count} 處相符，請用快速編輯手動處理。",
	review: "{title}：為每處連結選目標，留空則略過。",
	target: "正確條目標題（留空略過）",
	back: "返回入連清單",
	draft: "在快速編輯中檢閱草稿",
	badTarget: "請選擇存在的條目，不要選原消歧義頁、其他消歧義頁或重新導向。",
	choose: "請至少選擇一處替換。",
	summary: "消歧義助手：修正指向 {title} 的連結"
}, p = "disambiguation-assistant", m = 25, h = 80, g = {
	name: p,
	inject: ["toolbox", "quickEditUI"],
	apply(t) {
		let n = t.i18n.define(p, {
			en: u,
			"zh-hans": d,
			"zh-hant": f
		}).then(() => !0, () => !1), r = (e, n = {}) => t.$(`${p}.${e}`, n), g = (e) => {
			let n = e.trim();
			if (!(!n || /[\x00-\x1f\x7f#<>[\]{}|]|%[\da-f]{2}|&(?:#|\w+;)/i.test(n) || n.startsWith(":"))) try {
				let e = t.wikiTitle.newTitle(n);
				if (e.getNamespaceId() === 0) return e.getPrefixedText();
			} catch {}
		}, _ = !0, v = !1;
		t.effect(() => () => {
			_ = !1;
		}), t.toolbox.addButton({
			id: p,
			icon: e(),
			tooltip: () => r("title"),
			async onClick() {
				if (!await n || !_ || v) return;
				let { wikiTitle: e, url: u } = t.currentPage, d = e?.isSpecial("Whatlinkshere") ? u.searchParams.get("target") ?? e.getMainText().split("/").slice(1).join("/") : e?.getNamespaceId() === 0 ? e.getPrefixedText() : "", f = document.createElement("div");
				f.className = "ipe-disambiguation-assistant";
				let y = document.createElement("form");
				y.className = "ipe-disambiguation-assistant__search";
				let b = document.createElement("input");
				b.type = "text", b.value = d ?? "", b.setAttribute("aria-label", r("page")), b.placeholder = r("page");
				let x = document.createElement("button");
				x.type = "submit", x.className = "ipe-modal-btn ipe-is-primary", x.textContent = r("find");
				let S = document.createElement("div");
				S.className = "ipe-alert ipe-disambiguation-assistant__status", S.setAttribute("role", "status"), S.hidden = !0;
				let C = (e, t = "info") => {
					S.textContent = e, S.classList.toggle("ipe-alert--warning", t === "warning"), S.classList.toggle("ipe-alert--error", t === "error"), S.hidden = !e;
				}, w = document.createElement("section");
				w.hidden = !0, y.append(b, x), f.append(y, S, w);
				let T = t.modal.show({
					title: r("title"),
					content: f,
					center: !0,
					sizeClass: "medium"
				});
				v = !0;
				let E = !1, D = !1, O, k = [], A = [], j, M = /* @__PURE__ */ new Set(), N = () => {
					E = !0, v = !1;
				};
				T.on(T.Event.Close, N), T.on(T.Event.Destroy, N);
				let P = () => _ && !E, F = (e) => {
					if (P()) {
						D = e;
						for (let t of f.querySelectorAll("input,button")) t.disabled = e;
						for (let t of T.get$buttons().querySelectorAll("button")) t.disabled = e;
					}
				}, I = () => {
					C(A.length && O ? r(O.isDisambiguation ? "pick" : "manualPick", { title: O.title }) : r("none"), A.length && O && !O.isDisambiguation ? "warning" : "info");
					let e = document.createElement("ul");
					e.className = "ipe-disambiguation-assistant__backlinks";
					for (let t of A) {
						let n = document.createElement("li"), r = document.createElement("button");
						r.type = "button", r.className = "ipe-modal-btn ipe-is-ghost ipe-is-small", r.textContent = t.title, r.addEventListener("click", () => void R(t)), n.append(r), e.append(n);
					}
					A.length ? (w.replaceChildren(e), w.hidden = !1) : (w.replaceChildren(), w.hidden = !0), T.setButtons(j ? [{
						label: r("more"),
						method: () => void L()
					}] : []);
				};
				async function L() {
					if (!(!O || D || !P())) {
						F(!0), C(r("loading"));
						try {
							let e = await c(t.api, O.pageid, j);
							if (!P()) return;
							let n = new Set(A.map((e) => e.pageid));
							A.push(...e.pages.filter((e) => e.pageid !== O?.pageid && !n.has(e.pageid))), j = e.cursor, j && M.has(j.blcontinue) && (j = void 0), j && M.add(j.blcontinue), I();
						} catch {
							P() && C(r("failed"), "error");
						} finally {
							F(!1);
						}
					}
				}
				y.addEventListener("submit", async (e) => {
					if (e.preventDefault(), !P() || D) return;
					let n = g(b.value);
					if (!n) {
						C(r("invalid"), "warning");
						return;
					}
					F(!0), C(r("loading")), w.replaceChildren(), w.hidden = !0, T.setButtons([]), O = void 0, A = [], j = void 0, M.clear();
					try {
						let e = await s(t.api, { title: n });
						if (!P()) return;
						if (!e) {
							C(r("invalid"), "warning");
							return;
						}
						O = e, k = a(O.text, O.title, g);
					} catch {
						P() && C(r("failed"), "error");
					} finally {
						F(!1);
					}
					O && await L();
				});
				async function R(e) {
					if (!(!O || !P() || D)) {
						F(!0), C(r("loading"));
						try {
							let n = await s(t.api, { pageid: e.pageid });
							if (!P()) return;
							if (!n || n.title !== e.title) {
								C(r("changed"), "warning");
								return;
							}
							let a = i(n.text).filter((e) => g(e.target) === O?.title);
							if (!a.length || a.length > m) {
								C(r(a.length ? "tooMany" : "noDirect", {
									title: n.title,
									count: m
								}), "warning");
								return;
							}
							C(r("review", { title: n.title }));
							let c = document.createElement("ol"), u = document.createElement("datalist");
							u.id = `${p}-${T.modalId}`;
							for (let e of k) {
								let t = document.createElement("option");
								t.value = e, u.append(t);
							}
							let d = a.map((e) => {
								let t = document.createElement("li"), i = Math.max(0, e.start - h), a = Math.min(n.text.length, e.end + h), o = document.createElement("pre");
								o.className = "ipe-disambiguation-assistant__context";
								let s = (i > 0 ? "…" : "") + n.text.slice(i, e.start), l = document.createElement("mark");
								l.textContent = n.text.slice(e.start, e.end);
								let d = n.text.slice(e.end, a) + (a < n.text.length ? "…" : "");
								o.append(s, l, d);
								let f = document.createElement("input");
								return f.type = "text", f.className = "ipe-disambiguation-assistant__target", f.placeholder = r("target"), f.setAttribute("aria-label", r("target")), f.setAttribute("list", u.id), t.append(o, f), c.append(t), {
									link: e,
									field: f
								};
							});
							w.replaceChildren(u, c), w.hidden = !1, T.setButtons([{
								label: r("back"),
								method: () => {
									!D && P() && I();
								}
							}, {
								label: r("draft"),
								className: "ipe-is-primary",
								method: () => void f()
							}]);
							async function f() {
								if (!n || !O || D || !P()) return;
								let e = [];
								for (let { link: t, field: n } of d) {
									if (!n.value.trim()) continue;
									let i = g(n.value);
									if (!i || i === O.title) {
										C(r("badTarget"), "warning");
										return;
									}
									e.push({
										link: t,
										target: i
									});
								}
								if (!e.length) {
									C(r("choose"), "warning");
									return;
								}
								F(!0);
								try {
									let i = e.map((e) => e.target), a = await l(t.api, i);
									if (!P()) return;
									if (!a || i.some((e) => !a.has(e))) {
										C(r("badTarget"), "warning");
										return;
									}
									let s = await t.quickEditUI.open({ pageId: n.pageid });
									if (!P()) return;
									if (!s || s.session.revision?.id !== n.revid || s.session.originalText !== n.text || s.getText() !== n.text) {
										C(r("changed"), "warning");
										return;
									}
									s.setText(o(n.text, e)), s.getSummary() === s.session.defaults.summary && s.setSummary(r("summary", { title: O.title })), T.close(), s.activateTab("diff");
								} catch {
									P() && C(r("failed"));
								} finally {
									F(!1);
								}
							}
						} catch {
							P() && C(r("failed"), "error");
						} finally {
							F(!1);
						}
					}
				}
			}
		});
	}
};
//#endregion
export { g as default };

//# sourceMappingURL=index.mjs.map