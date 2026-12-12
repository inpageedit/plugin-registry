var e = { show: "This page has an edit notice" }, t = { show: "このページには編集のお知らせがあります" }, n = { show: "此页面有编辑提示" }, r = { show: "此頁面有編輯提示" };
//#endregion
//#region src/notices.ts
function i(e, t, n) {
	let r = `editnotice-${t}`, i = /* @__PURE__ */ new Map([[r, "namespace"]]), a = (t === 0 ? e : e.slice(e.indexOf(":") + 1)).replaceAll(" ", "_");
	if (n) {
		let e = r;
		for (let t of a.split("/")) e += `-${t}`, i.set(e, "base");
	} else i.set(`${r}-${a.replaceAll("/", "-")}`, "page");
	return i;
}
function a(e) {
	return `mw-${e}`.replace(/[\x00-\x20!"#$%&'()*+,.\/:;<=>?@[\]^`{|}~\u00a0]/g, "_").replace(/_+/g, "_").replace(/_$/, "");
}
var o = /* @__PURE__ */ new Set([
	"unknown_action",
	"badvalue",
	"unrecognizedvalue"
]);
function s(e) {
	if (e?.code === "unknown_action") return !0;
	if (e?.code !== "badvalue" && e?.code !== "unrecognizedvalue") return !1;
	let t = e.firstError?.params, [n, r] = Array.isArray(t) ? t : [];
	return n || r ? n?.plaintext === "action" && r?.plaintext === "visualeditor" : /\bparameter\s+["']action["']\s*:\s*["']?visualeditor\b/i.test(e.message ?? "");
}
function c(e, t) {
	if (/^editnotice-\d+(?:-|$)/.test(e) || e === "flaggedrevs_editnotice") return !0;
	let n = document.createElement("template");
	return n.innerHTML = t, !!n.content.querySelector(".mw-editnotice");
}
async function l(e, { title: t, oldid: n, section: r }, i) {
	let { data: a } = await e.api.get({
		action: "visualeditor",
		paction: "metadata",
		errorformat: "raw",
		page: t,
		...n === void 0 ? {} : { oldid: n },
		...r === void 0 ? {} : { section: r }
	}, { signal: i }), o = a.visualeditor?.notices;
	if (!(!o || typeof o != "object")) return Object.entries(o).filter(([e, t]) => typeof t == "string" && t.trim() && c(e, t)).map(([, e]) => e).join("\n");
}
async function u(e, t, n) {
	let r = /* @__PURE__ */ new Map();
	for (let i = 0; i < t.length; i += 50) {
		let a = t.slice(i, i + 50).join("|"), o = /* @__PURE__ */ new Set(), s;
		do {
			if (n.aborted) return r;
			let t = {
				action: "query",
				meta: "allmessages",
				ammessages: a,
				...s
			}, i = new URLSearchParams(t).toString().length > 3e3 ? await e.api.post(t, { signal: n }) : await e.api.get(t, { signal: n });
			for (let e of i.data.query?.allmessages ?? []) r.set(e.name, e);
			if (s = i.data.continue, !s?.amfrom) break;
			if (o.has(s.amfrom)) throw Error("Repeated allmessages continuation");
			o.add(s.amfrom);
		} while (s);
	}
	return r;
}
async function d(e, { title: t, ns: n }, r) {
	let o = i(t, n, !!e.wiki.namespaces[n]?.subpages), s = await u(e, [...o.keys()], r), c = [];
	for (let [e, t] of o) {
		let n = s.get(e);
		if (!n || n.missing !== void 0 && n.missing !== !1) continue;
		let r = n.content ?? n["*"] ?? "";
		r.trim() && c.push(`<div class="mw-editnotice mw-editnotice-${t} ${a(e)}">\n${r}\n</div>`);
	}
	if (!c.length || r.aborted) return "";
	let l = (await e.api.post({
		action: "parse",
		text: c.join("\n\n"),
		title: t,
		contentmodel: "wikitext",
		prop: "text",
		preview: !0,
		disablelimitreport: !0,
		disableeditsection: !0,
		disabletoc: !0
	}, { signal: r })).data.parse?.text;
	return typeof l == "string" ? l : l?.["*"] ?? "";
}
function f(e) {
	let t = !1;
	return async (n, r) => {
		if (r.aborted) return "";
		if (!t) try {
			let t = await l(e, n, r);
			if (t !== void 0) return t;
		} catch (e) {
			let n = e;
			if (r.aborted || !o.has(n?.code ?? "")) throw e;
			s(n) && (t = !0);
		}
		return r.aborted ? "" : d(e, n, r);
	};
}
//#endregion
//#region src/index.ts
var p = {
	name: "edit-notice",
	inject: ["quickEditUI"],
	apply(i) {
		let a = i.i18n.define("editNotice", {
			en: e,
			ja: t,
			"zh-hans": n,
			"zh-hant": r
		}), o = /* @__PURE__ */ new Map(), s = f(i);
		function c(e) {
			let t = o.get(e);
			t && (o.delete(e), t.controller.abort(), t.unmount?.());
		}
		i.effect(() => () => {
			for (let e of o.keys()) c(e);
		}), i.on("quick-edit-ui/closed", ({ slots: e }) => c(e.notices)), i.on("quick-edit-ui/opened", ({ session: e, slots: t }) => {
			let n = t.notices, { title: r, ns: c } = e.wikiPage;
			if (o.has(n) || c < 0) return;
			let l = { controller: new AbortController() };
			o.set(n, l);
			let { signal: u } = l.controller;
			(async () => {
				let t = {
					title: r,
					ns: c,
					oldid: e.revision?.isOld ? e.revision.id : void 0,
					section: e.target.section
				}, [o] = await Promise.all([s(t, u), a]);
				if (!o || u.aborted || !n.isConnected) return;
				let { renderNotice: d } = await import("./render-BMFE8IAf.js");
				if (u.aborted || !n.isConnected) return;
				let f = d(o, e.id);
				if (!f) return;
				let p = document.createElement("details");
				p.className = "ipe-edit-notice";
				let m = document.createElement("summary");
				m.textContent = i.$("editNotice.show"), p.append(m, f), l.unmount = i.mount(n, p);
			})().catch((e) => {
				u.aborted || i.logger.warn("Could not load edit notices", e);
			}).finally(() => {
				!l.unmount && o.get(n) === l && o.delete(n);
			});
		});
	}
};
//#endregion
export { p as default };

//# sourceMappingURL=index.mjs.map