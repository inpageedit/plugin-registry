function e() {
	let e = "http://www.w3.org/2000/svg", t = document.createElementNS(e, "svg");
	t.classList.add("ipe-icon", "ipe-icon--heart"), t.setAttribute("viewBox", "0 0 24 24"), t.setAttribute("width", "24"), t.setAttribute("height", "24"), t.setAttribute("fill", "currentColor"), t.setAttribute("aria-hidden", "true");
	let n = document.createElementNS(e, "path");
	return n.setAttribute("fill-rule", "evenodd"), n.setAttribute("d", "\n  M12 5.6C8 1 1.5 3.5 1.5 9c0 4.5 4.8 8.4 9.5 11.7a1.7 1.7 0 0 0 2 0C17.7 17.4 22.5 13.5 22.5 9 22.5 3.5 16 1 12 5.6Z\n"), t.append(n), t;
}
var t = {
	title: "Quick Thank",
	page: "Page title",
	query: "Look up",
	diff: "Quick Diff",
	thank: "Thank",
	all: "Thank all!",
	confirm: "Send thanks for {count} revisions? Each may notify its editor.",
	cancel: "Cancel",
	loading: "Loading…",
	empty: "No eligible recent revisions.",
	invalidTitle: "Enter a valid wiki page title, not a virtual page.",
	failed: "Could not complete the request.",
	batchStopped: "Confirmed thanks: {count}. Sending stopped at revision #{revision}; no further thanks were sent.",
	done: "Thanked",
	forbidden: "Log in to send thanks.",
	send: "Confirm and send"
}, n = {
	title: "クイック感謝",
	page: "ページ名",
	query: "検索",
	diff: "クイック差分",
	thank: "感謝する",
	all: "まとめて感謝！",
	confirm: "{count} 件の版に感謝しますか？編集者に通知される場合があります。",
	cancel: "キャンセル",
	loading: "処理中…",
	empty: "感謝できる最近の版はありません。",
	invalidTitle: "仮想ページではなく、有効なウィキページ名を入力してください。",
	failed: "リクエストを完了できませんでした。",
	batchStopped: "感謝を確認できた版：{count} 件。版 #{revision} で停止し、それ以降は送信していません。",
	done: "感謝済み",
	forbidden: "感謝を送るにはログインしてください。",
	send: "確認して送信"
}, r = {
	title: "快速感谢",
	page: "页面标题",
	query: "查询",
	diff: "快速差异",
	thank: "感谢",
	all: "我特么谢谢宁！",
	confirm: "确定感谢这 {count} 个修订？每次感谢都可能通知编辑者。",
	cancel: "取消",
	loading: "处理中…",
	empty: "最近没有可感谢的修订。",
	invalidTitle: "请输入有效的维基页面标题，不要输入虚拟页面。",
	failed: "请求未能完成。",
	batchStopped: "已确认发送 {count} 次感谢。在修订 #{revision} 处停止，未发送后续感谢。",
	done: "已感谢",
	forbidden: "请登录后再发送感谢。",
	send: "确认发送"
}, i = {
	title: "快速感謝",
	page: "頁面標題",
	query: "查詢",
	diff: "快速差異",
	thank: "感謝",
	all: "我特麼謝謝寧！",
	confirm: "確定感謝這 {count} 個修訂？每次感謝都可能通知編輯者。",
	cancel: "取消",
	loading: "處理中…",
	empty: "最近沒有可感謝的修訂。",
	invalidTitle: "請輸入有效的維基頁面標題，不要輸入虛擬頁面。",
	failed: "請求未能完成。",
	batchStopped: "已確認傳送 {count} 次感謝。在修訂 #{revision} 處停止，未傳送後續感謝。",
	done: "已感謝",
	forbidden: "請登入後再傳送感謝。",
	send: "確認傳送"
}, a = "quick-thank", o = 10, s = {
	name: a,
	inject: [
		"toolbox",
		"currentPage",
		"quickDiffUI",
		"wiki",
		"api",
		"modal",
		"i18n"
	],
	apply(s) {
		let c = s.i18n.define(a, {
			en: t,
			ja: n,
			"zh-hans": r,
			"zh-hant": i
		}).then(() => !0, () => !1), l = (e, t = {}) => s.$(`${a}.${e}`, t), u = /* @__PURE__ */ new Set(), d = /* @__PURE__ */ new Set(), f = !0, p = !1;
		s.effect(() => () => {
			f = !1;
		}), s.toolbox.addButton({
			id: a,
			icon: e(),
			tooltip: () => l("title"),
			async onClick() {
				if (!await c || !f || p) return;
				let { id: e, name: t } = s.wiki.userInfo;
				if (!e || !t) {
					s.modal.notify("info", {
						title: l("forbidden"),
						closeAfter: 3e3
					});
					return;
				}
				let n = document.createElement("form");
				n.style.cssText = "display:flex;flex-direction:column;gap:1rem";
				let r = document.createElement("div");
				r.style.cssText = "display:flex;gap:8px;align-items:center";
				let i = document.createElement("input");
				i.required = !0, i.style.flex = "1", i.setAttribute("aria-label", l("page")), i.placeholder = l("page"), i.value = s.currentPage.wikiTitle?.getPrefixedText() || "";
				let a = document.createElement("button");
				a.type = "submit", a.className = "ipe-modal-btn ipe-is-primary", a.textContent = l("query"), r.append(i, a);
				let m = document.createElement("p");
				m.setAttribute("role", "status"), m.style.margin = "0", m.hidden = !0;
				let h = (e) => {
					m.textContent = e, m.hidden = !e;
				}, g = document.createElement("p");
				g.style.margin = "0", g.hidden = !0;
				let _ = document.createElement("ul");
				_.style.cssText = "margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px;max-height:45vh;overflow:auto", _.hidden = !0, n.append(r, m, g, _);
				let v = s.modal.show({
					title: l("title"),
					content: n,
					center: !0,
					sizeClass: "smallToMedium"
				});
				p = !0;
				let y = !1, b = !1, x, S, C = [], w = () => {
					y || (y = !0, p = !1);
				};
				v.on(v.Event.Close, w), v.on(v.Event.Destroy, w);
				let T = () => f && !y && s.wiki.userInfo.id === e && s.wiki.userInfo.name === t, E = (t) => `${e}:${t.revid}`, D = (n) => !!n.user && !!n.userid && n.userid !== e && n.user !== t && !u.has(E(n)), O = (e, t, n, r = !1) => {
					let i = document.createElement("button");
					return i.type = "button", i.className = n, i.textContent = e, i.disabled = r, i.addEventListener("click", t), i;
				}, k = () => {
					if (!T()) return;
					a.disabled = i.disabled = b || !!S, _.replaceChildren();
					for (let e of C) {
						let t = document.createElement("li");
						t.style.cssText = "display:flex;align-items:center;gap:8px;flex-wrap:wrap";
						let n = document.createElement("span");
						if (n.style.cssText = "flex:1;min-width:0;overflow-wrap:anywhere", n.textContent = [
							`#${e.revid}`,
							e.user,
							e.comment
						].filter(Boolean).join(" · "), n.title = e.timestamp || "", t.append(n), e.parentid && t.append(O(l("diff"), () => {
							T() && s.quickDiffUI.open({
								fromrev: e.parentid,
								torev: e.revid
							});
						}, "ipe-modal-btn ipe-is-small")), u.has(E(e))) {
							let e = document.createElement("span");
							e.style.cssText = "color:var(--ipe-color-muted);font-size:13px", e.textContent = l("done"), t.append(e);
						} else D(e) && t.append(O(l("thank"), () => void A([e]), "ipe-modal-btn ipe-is-small ipe-is-primary", b || !!S));
						_.append(t);
					}
					_.hidden = !C.length, S ? (g.textContent = l("confirm", { count: S.length }), g.hidden = !1) : (g.textContent = "", g.hidden = !0);
					let e = S ? "confirm" : C.some(D) ? "all" : "empty";
					x !== e && (x = e, v.setButtons(e === "confirm" ? [{
						label: l("cancel"),
						method: () => {
							S = void 0, k();
						}
					}, {
						label: l("send"),
						className: "ipe-is-primary",
						method: () => {
							S && A(S);
						}
					}] : e === "all" ? [{
						label: l("all"),
						className: "ipe-is-primary",
						method: () => {
							if (!T() || b) return;
							let e = C.filter(D);
							e.length && (S = e, k());
						}
					}] : []));
					for (let e of v.get$buttons().querySelectorAll("button")) e.disabled = b;
				};
				async function A(e) {
					if (b || !T()) return;
					b = !0, S = void 0, h(l("loading")), k();
					let n = 0;
					try {
						for (let r of e) {
							if (!T()) break;
							let i = E(r);
							if (!(!D(r) || d.has(i))) {
								d.add(i);
								try {
									let { data: e } = await s.api.postWithToken("csrf", {
										action: "thank",
										rev: r.revid,
										source: "diff",
										assert: "user",
										assertuser: t
									}, { shouldRetry: () => !1 });
									if (e?.result?.success !== 1) throw Error("Missing Thanks result");
									u.add(i), n++;
								} catch {
									T() && h(e.length > 1 ? l("batchStopped", {
										count: n,
										revision: r.revid
									}) : l("failed"));
									return;
								} finally {
									d.delete(i);
								}
							}
						}
						T() && h("");
					} finally {
						b = !1, k();
					}
				}
				async function j() {
					let e = i.value.trim();
					if (b || S || !T() || !e) return;
					let t = !1;
					if (!e.includes("|")) try {
						t = s.wikiTitle.newTitle(e).getNamespaceId() >= 0;
					} catch {}
					if (!t) {
						C = [], h(l("invalidTitle")), k();
						return;
					}
					b = !0, C = [], h(l("loading")), k();
					try {
						let { data: t } = await s.api.get({
							action: "query",
							prop: "revisions",
							titles: e,
							rvprop: "ids|user|userid|comment|timestamp",
							rvlimit: o,
							formatversion: 2
						});
						if (!T()) return;
						let n = /* @__PURE__ */ new Map();
						for (let e of t?.query?.pages?.[0]?.revisions?.slice(0, o) ?? []) Number.isSafeInteger(e.revid) && e.revid > 0 && n.set(e.revid, e);
						C = [...n.values()], h(C.some(D) ? "" : l("empty"));
					} catch {
						T() && h(l("failed"));
					} finally {
						b = !1, k();
					}
				}
				i.addEventListener("input", () => {
					C = [], h(""), k();
				}), n.addEventListener("submit", (e) => {
					e.preventDefault(), j();
				}), i.value && j();
			}
		});
	}
};
//#endregion
export { s as default };

//# sourceMappingURL=index.mjs.map