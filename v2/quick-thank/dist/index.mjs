var e = {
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
	failed: "Could not complete the request.",
	batchStopped: "Confirmed thanks: {count}. Sending stopped at revision #{revision}; no further thanks were sent.",
	done: "Thanked",
	forbidden: "Log in to send thanks.",
	send: "Confirm and send"
}, t = {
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
	failed: "リクエストを完了できませんでした。",
	batchStopped: "感謝を確認できた版：{count} 件。版 #{revision} で停止し、それ以降は送信していません。",
	done: "感謝済み",
	forbidden: "感謝を送るにはログインしてください。",
	send: "確認して送信"
}, n = {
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
	failed: "请求未能完成。",
	batchStopped: "已确认发送 {count} 次感谢。在修订 #{revision} 处停止，未发送后续感谢。",
	done: "已感谢",
	forbidden: "请登录后再发送感谢。",
	send: "确认发送"
}, r = {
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
	failed: "請求未能完成。",
	batchStopped: "已確認傳送 {count} 次感謝。在修訂 #{revision} 處停止，未傳送後續感謝。",
	done: "已感謝",
	forbidden: "請登入後再傳送感謝。",
	send: "確認傳送"
}, i = "quick-thank", a = 10, o = {
	name: i,
	inject: [
		"toolbox",
		"currentPage",
		"quickDiffUI",
		"wiki",
		"api",
		"modal",
		"i18n"
	],
	apply(o) {
		let s = o.i18n.define(i, {
			en: e,
			ja: t,
			"zh-hans": n,
			"zh-hant": r
		}).then(() => !0, () => !1), c = (e, t = {}) => o.$(`${i}.${e}`, t), l = /* @__PURE__ */ new Set(), u = /* @__PURE__ */ new Set(), d = !0, f = !1;
		o.effect(() => () => {
			d = !1;
		}), o.toolbox.addButton({
			id: i,
			icon: "🙏",
			tooltip: () => c("title"),
			async onClick() {
				if (!await s || !d || f) return;
				let { id: e, name: t } = o.wiki.userInfo;
				if (!e || !t) {
					o.modal.notify("info", {
						title: c("forbidden"),
						closeAfter: 3e3
					});
					return;
				}
				let n = document.createElement("form"), r = document.createElement("input");
				r.required = !0, r.setAttribute("aria-label", c("page")), r.placeholder = c("page"), r.value = o.currentPage.wikiTitle?.getPrefixedText() || "";
				let i = document.createElement("button");
				i.type = "submit", i.textContent = c("query");
				let p = document.createElement("p");
				p.setAttribute("role", "status");
				let m = document.createElement("ul"), h = document.createElement("div");
				n.append(r, " ", i, p, m, h);
				let g = o.modal.show({
					title: c("title"),
					content: n,
					center: !0
				});
				f = !0;
				let _ = !1, v = !1, y, b = [], x = () => {
					_ || (_ = !0, f = !1);
				};
				g.on(g.Event.Close, x), g.on(g.Event.Destroy, x);
				let S = () => d && !_ && o.wiki.userInfo.id === e && o.wiki.userInfo.name === t, C = (t) => `${e}:${t.revid}`, w = (n) => !!n.user && !!n.userid && n.userid !== e && n.user !== t && !l.has(C(n)), T = (e, t, n = !1) => {
					let r = document.createElement("button");
					return r.type = "button", r.textContent = e, r.disabled = n, r.addEventListener("click", t), r;
				}, E = () => {
					if (S()) {
						i.disabled = r.disabled = v || !!y, m.replaceChildren(), h.replaceChildren();
						for (let e of b) {
							let t = document.createElement("li"), n = document.createElement("span");
							n.textContent = [
								`#${e.revid}`,
								e.user,
								e.comment
							].filter(Boolean).join(" · "), n.title = e.timestamp || "", t.append(n, " "), e.parentid && t.append(T(c("diff"), () => {
								S() && o.quickDiffUI.open({
									fromrev: e.parentid,
									torev: e.revid
								});
							}), " "), l.has(C(e)) ? t.append(c("done")) : w(e) && t.append(T(c("thank"), () => void D([e]), v || !!y)), m.append(t);
						}
						if (y) {
							let e = y;
							h.append(c("confirm", { count: e.length }), " ", T(c("send"), () => void D(e)), " ", T(c("cancel"), () => {
								y = void 0, E();
							}));
						} else {
							let e = b.filter(w);
							e.length && h.append(T(c("all"), () => {
								!S() || v || (y = e, E());
							}, v));
						}
					}
				};
				async function D(e) {
					if (v || !S()) return;
					v = !0, y = void 0, p.textContent = c("loading"), E();
					let n = 0;
					try {
						for (let r of e) {
							if (!S()) break;
							let i = C(r);
							if (!(!w(r) || u.has(i))) {
								u.add(i);
								try {
									let { data: e } = await o.api.postWithToken("csrf", {
										action: "thank",
										rev: r.revid,
										source: "diff",
										assert: "user",
										assertuser: t
									}, { shouldRetry: () => !1 });
									if (e?.result?.success !== 1) throw Error("Missing Thanks result");
									l.add(i), n++;
								} catch {
									S() && (p.textContent = e.length > 1 ? c("batchStopped", {
										count: n,
										revision: r.revid
									}) : c("failed"));
									return;
								} finally {
									u.delete(i);
								}
							}
						}
						S() && (p.textContent = "");
					} finally {
						v = !1, E();
					}
				}
				async function O() {
					let e = r.value.trim();
					if (!(v || y || !S() || !e)) {
						if (e.includes("|")) {
							b = [], p.textContent = c("failed"), E();
							return;
						}
						v = !0, b = [], p.textContent = c("loading"), E();
						try {
							let { data: t } = await o.api.get({
								action: "query",
								prop: "revisions",
								titles: e,
								rvprop: "ids|user|userid|comment|timestamp",
								rvlimit: a,
								formatversion: 2
							});
							if (!S()) return;
							let n = /* @__PURE__ */ new Map();
							for (let e of t?.query?.pages?.[0]?.revisions?.slice(0, a) ?? []) Number.isSafeInteger(e.revid) && e.revid > 0 && n.set(e.revid, e);
							b = [...n.values()], p.textContent = b.some(w) ? "" : c("empty");
						} catch {
							S() && (p.textContent = c("failed"));
						} finally {
							v = !1, E();
						}
					}
				}
				r.addEventListener("input", () => {
					b = [], p.textContent = "", E();
				}), n.addEventListener("submit", (e) => {
					e.preventDefault(), O();
				}), r.value && O();
			}
		});
	}
};
//#endregion
export { o as default };

//# sourceMappingURL=index.mjs.map