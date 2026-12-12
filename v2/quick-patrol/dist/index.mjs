//#region src/revision.ts
function e(e, t) {
	if (!Object.entries(e).some(([e, t]) => t !== void 0 && /^(?:from|to)text(?:-|$)/.test(e)) && typeof t == "number" && Number.isSafeInteger(t) && t > 0) return t;
}
function t(e) {
	return Array.isArray(e) ? e.some((e) => e?.module === "recentchanges" || e?.module === "query+recentchanges") : !!e && typeof e == "object" && "recentchanges" in e;
}
async function n(e, n, r, i) {
	let a = /* @__PURE__ */ new Set(), o = {};
	for (; r();) {
		let { data: s } = await e({
			action: "query",
			list: "recentchanges",
			rctitle: n.title,
			rcstart: n.timestamp,
			rcend: n.timestamp,
			rcdir: "older",
			rctype: "edit|new",
			rcshow: "unpatrolled",
			rcprop: i ? "ids|patrolled|userid|user" : "ids|patrolled",
			rclimit: 50,
			...o
		});
		if (!r() || t(s?.warnings)) return !1;
		let c = s?.query?.recentchanges?.find((e) => e.revid === n.revid);
		if (c) {
			if (i) {
				let { id: e, name: t } = i;
				if (!Number.isSafeInteger(e) || e < 0 || !Number.isSafeInteger(c.userid) || e === c.userid && (e !== 0 || !t || !c.user || t === c.user)) return !1;
			}
			let e = (e) => e === void 0 || e === !1;
			return (c.unpatrolled === !0 || c.unpatrolled === "") && e(c.patrolled) && e(c.autopatrolled);
		}
		let l = s?.continue;
		if (!l?.rccontinue || a.has(l.rccontinue)) return !1;
		a.add(l.rccontinue), o = l;
	}
	return !1;
}
var r = {
	patrol: "Mark as patrolled",
	working: "Marking…",
	success: "Marked revision {revision} as patrolled",
	failed: "Could not patrol revision {revision}",
	failedHint: "Check that this revision still appears in Recent changes and can be patrolled."
}, i = {
	patrol: "巡回済みにする",
	working: "巡回済みにしています…",
	success: "版 {revision} を巡回済みにしました",
	failed: "版 {revision} を巡回済みにできませんでした",
	failedHint: "この版が最近の更新に残っていて、巡回できることを確認してください。"
}, a = {
	patrol: "标记为已巡查",
	working: "正在标记…",
	success: "已将修订 {revision} 标记为已巡查",
	failed: "未能巡查修订 {revision}",
	failedHint: "请确认该修订仍在最近更改中，并且可以巡查。"
}, o = {
	patrol: "標記為已巡查",
	working: "標記中…",
	success: "已將修訂 {revision} 標記為已巡查",
	failed: "無法巡查修訂 {revision}",
	failedHint: "請確認該修訂仍在最近更改中，且可以巡查。"
}, s = "quick-patrol", c = {
	name: s,
	inject: [
		"quickDiffUI",
		"wiki",
		"api",
		"modal",
		"i18n"
	],
	apply(t) {
		let c = t.i18n.define(s, {
			en: r,
			ja: i,
			"zh-hans": a,
			"zh-hant": o
		}).then(() => !0, () => !1), l = (e, n) => t.$(`${s}.${e}`, { revision: n }), u = /* @__PURE__ */ new Map(), d = /* @__PURE__ */ new Set(), f = /* @__PURE__ */ new Set(), p = (e) => `${s}-${e.modalId}`, m = (e) => {
			e.removeButton(p(e)), !e.get$buttons("leftButtons").childElementCount && !e.get$buttons("rightButtons").childElementCount && (e.get$buttons().style.display = "none");
		}, h = !0;
		t.effect(() => () => {
			h = !1;
			for (let [e, { release: t }] of u) m(e), t();
			u.clear();
		}), t.on("quick-diff-ui/loaded", ({ modal: r, options: i, compare: a }) => {
			let o = u.get(r);
			o && (o.request = void 0, o.revid = void 0, m(r));
			let s = e(i, a.torevid), { totitle: g, totimestamp: _ } = a;
			if (!s || !g || !_ || f.has(s) || !t.wiki.hasRight("patrol") || r.isDestroyed) return;
			if (!o) {
				let e = r.on(r.Event.Destroy, () => {
					u.delete(r), e();
				});
				o = { release: e }, u.set(r, o);
			}
			let v = o.request = {}, y = r.get$content().firstElementChild, b = t.wiki.userInfo, x = t.wiki.hasRight("autopatrol"), S = () => h && !r.isDestroyed && !!y && u.get(r)?.request === v && r.get$content().firstElementChild === y && !f.has(s) && t.wiki.hasRight("patrol") && t.wiki.hasRight("autopatrol") === x && t.wiki.userInfo.id === b.id && t.wiki.userInfo.name === b.name;
			Promise.all([n((e) => t.api.get(e), {
				revid: s,
				title: g,
				timestamp: _
			}, S, x ? void 0 : b), c]).then(([e, n]) => {
				!e || !n || !S() || (o.revid = s, r.addButton({
					id: p(r),
					label: l("patrol"),
					side: "left",
					closeAfter: !1,
					async method() {
						let e = this;
						if (!(!S() || !e.isConnected || d.has(s))) {
							d.add(s), "disabled" in e && (e.disabled = !0), e.textContent = l("working");
							try {
								let { data: e } = await t.api.postWithToken("patrol", {
									action: "patrol",
									revid: s
								});
								if (!e?.patrol?.rcid) throw Error("Missing patrol result");
								if (f.add(s), !h) return;
								for (let [e, t] of u) t.revid === s && (m(e), t.revid = void 0);
								t.modal.notify("success", {
									title: l("success", s),
									closeAfter: 3e3
								});
							} catch {
								if (!h) return;
								e.isConnected && (e.textContent = l("patrol"), "disabled" in e && (e.disabled = !1)), t.modal.notify("error", {
									title: l("failed", s),
									content: l("failedHint"),
									closeAfter: 5e3
								});
							} finally {
								d.delete(s);
							}
						}
					}
				}));
			}).catch(() => {});
		});
	}
};
//#endregion
export { c as default };

//# sourceMappingURL=index.mjs.map