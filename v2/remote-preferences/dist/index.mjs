var e = {
	title: "Remote preferences",
	url: "HTTPS JSON URL",
	help: "Use a trusted, public HTTPS URL. Supported settings are locked after InPageEdit starts. Clear the URL to disable this feature. Reload the page after changing the URL."
}, t = {
	title: "远程首选项",
	url: "HTTPS JSON 地址",
	help: "请使用可信、公开的 HTTPS 地址。InPageEdit 启动后会锁定受支持的设置。清空地址可关闭此功能。改动地址后请刷新页面。"
}, n = {
	title: "遠端偏好設定",
	url: "HTTPS JSON 網址",
	help: "請使用可信、公開的 HTTPS 網址。InPageEdit 啟動後會鎖定支援的設定。清空網址可關閉此功能。變更網址後請重新載入頁面。"
}, r = (e) => typeof e == "string", i = (e) => typeof e == "boolean", a = (...e) => (t) => typeof t == "string" && e.includes(t), o = /* @__PURE__ */ new Map([
	["theme.theme", a("auto", "light", "dark", "site")],
	["quickEdit.summary", r],
	["quickEdit.summaryOldRevision", r],
	["quickEdit.minor", i],
	["quickEdit.watchlist", a("nochange", "preferences", "watch", "unwatch")],
	["quickEditUI.floatingWindow", i],
	["quickEditUI.outSideClose", i],
	["quickEditUI.editFont", r],
	["quickDiffUI.layout", a("preferences", "table", "inline")],
	["quickMove.reason", r],
	["quickMove.movetalk", i],
	["quickMove.movesubpages", i]
]), s = 256 * 1024;
function c(e) {
	let t = new URL(e);
	if (t.protocol !== "https:" || t.username || t.password || t.hash) throw TypeError("Expected a direct HTTPS URL without credentials or a fragment");
	return t;
}
function l(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) throw TypeError("Expected a JSON object");
	let t = {};
	for (let [n, r] of Object.entries(e)) {
		let e = o.get(n);
		if (e) {
			if (!e(r)) throw TypeError("Invalid value for a supported preference");
			t[n] = r;
		}
	}
	return t;
}
function u(e) {
	let t = /* @__PURE__ */ new Map();
	for (let [n, r] of Object.entries(e)) {
		let e = n.indexOf("."), i = n.slice(0, e), a = t.get(i) ?? {};
		a[n.slice(e + 1)] = r, t.set(i, a);
	}
	return t;
}
async function d(e, t) {
	let n = await fetch(e.href, {
		credentials: "omit",
		redirect: "error",
		referrerPolicy: "no-referrer",
		cache: "no-cache",
		signal: AbortSignal.any([t, AbortSignal.timeout(2500)])
	});
	if (!n.ok) throw Error("Remote preferences request failed");
	let r = n.body?.getReader();
	if (!r) throw TypeError("Missing response body");
	let i = new TextDecoder("utf-8", { fatal: !0 }), a = 0, o = [];
	try {
		for (;;) {
			let e = await r.read();
			if (e.done) break;
			if (a += e.value.byteLength, a > s) throw RangeError("Remote preferences response is too large");
			o.push(i.decode(e.value, { stream: !0 }));
		}
		return o.push(i.decode()), l(JSON.parse(o.join("")));
	} catch (e) {
		throw r.cancel().catch(() => {}), e;
	} finally {
		r.releaseLock();
	}
}
//#endregion
//#region src/index.ts
var f = "remotePreferences", p = {
	name: "remote-preferences",
	inject: [
		"preferences",
		"storage",
		"i18n",
		"wiki"
	],
	apply(r) {
		r.i18n.define(f, {
			en: e,
			"zh-hans": t,
			"zh-hant": n
		});
		let i = r.preferences.define(f, {
			schema: r.Schema.object({ url: r.Schema.string().default("") }),
			form: {
				category: "general",
				title: ".title",
				fields: [{
					key: "url",
					type: "text",
					label: ".url",
					help: ".help"
				}]
			}
		}).get("url").trim();
		if (!i) return;
		let a = new AbortController();
		r.effect(() => () => a.abort()), o().catch(() => r.logger(f).warn("Could not load remote preferences"));
		async function o() {
			let e = c(i), t = r.wiki.userInfo, n = JSON.stringify([
				t.id,
				t.name,
				e.href
			]), o = r.storage.createDatabase(f, { version: 1 }), s = r.storage.createDatabase("remotePreferences-retry", { ttl: 6e4 }), { signal: p } = a, m = await o.getEntry(n).catch(() => void 0), h;
			if (m) try {
				h = l(m.value);
			} catch {}
			let g = (e) => {
				if (!p.aborted) for (let [t, n] of u(e)) r.preferences.lock(t, n);
			};
			if (!(h && (g(h), m && Date.now() - m.time < 9e5)) && !(p.aborted || await s.get(n).catch(() => void 0))) try {
				let t = await d(e, p);
				if (p.aborted) return;
				h || g(t), await o.set(n, t).catch(() => {});
			} catch (e) {
				if (p.aborted) return;
				if (await s.set(n, !0).catch(() => {}), !h) throw e;
			}
		}
	}
};
//#endregion
export { p as default };

//# sourceMappingURL=index.mjs.map