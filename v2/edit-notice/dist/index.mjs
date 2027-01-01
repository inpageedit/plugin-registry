var e = {
	show: "This page has an edit notice",
	hint: "This page has an edit notice. Click to read it.",
	title: "Edit notice"
}, t = {
	show: "このページには編集のお知らせがあります",
	hint: "このページには編集のお知らせがあります。クリックして確認",
	title: "編集のお知らせ"
}, n = {
	show: "此页面有编辑提示",
	hint: "此页面有编辑提示，点击查看",
	title: "编辑提示"
}, r = {
	show: "此頁面有編輯提示",
	hint: "此頁面有編輯提示，點擊查看",
	title: "編輯提示"
};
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
var p = 6e3, m = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 12a9 9 0 1 0 18 0a9 9 0 0 0 -18 0\"/><path d=\"M12 8v4\"/><path d=\"M12 16h.01\"/></svg>", h = {
	name: "edit-notice",
	inject: ["quickEditUI", "modal"],
	apply(i) {
		let a = i.i18n.define("editNotice", {
			en: e,
			ja: t,
			"zh-hans": n,
			"zh-hant": r
		}), o = /* @__PURE__ */ new Map(), s = f(i);
		function c(e) {
			let t = i.$("editNotice.show"), n = document.createElement("span");
			n.className = "ipe-edit-notice";
			let r = document.createElement("button");
			r.type = "button", r.className = "ipe-quick-edit__tab-action ipe-edit-notice__button", r.setAttribute("aria-label", t), r.setAttribute("aria-haspopup", "dialog"), r.innerHTML = m;
			let a = document.createElement("span");
			a.className = "ipe-edit-notice__tip", a.setAttribute("role", "status"), a.textContent = i.$("editNotice.hint"), n.append(r, a);
			let o = l(), s = document.createElement("div");
			s.className = "ipe-edit-notice__body", s.style.background = o.background, s.style.color = o.color, s.style.colorScheme = o.scheme, s.append(e);
			let c;
			r.addEventListener("click", () => {
				d(), !(c && !c.isDestroyed) && (c = i.modal.show({
					title: i.$("editNotice.title"),
					content: s,
					sizeClass: "medium",
					center: !0
				}));
			});
			let u = setTimeout(d, p);
			function d() {
				clearTimeout(u), n.classList.remove("is-announced"), removeEventListener("pointerdown", d, !0);
			}
			n.classList.add("is-announced"), addEventListener("pointerdown", d, !0);
			function f() {
				d(), c && !c.isDestroyed && c.close();
			}
			return {
				wrap: n,
				dispose: f
			};
		}
		function l() {
			let e = document.querySelector("#mw-content-text") ?? document.body, t = "";
			for (; e && !t;) {
				let n = getComputedStyle(e).backgroundColor;
				n && n !== "transparent" && !/^rgba\(.*,\s*0\)$/.test(n) && (t = n), e = e.parentElement;
			}
			let n = document.querySelector("#mw-content-text") ?? document.body;
			return {
				background: t || "Canvas",
				color: getComputedStyle(n).color,
				scheme: getComputedStyle(document.documentElement).colorScheme || "normal"
			};
		}
		function u(e) {
			let t = o.get(e);
			t && (o.delete(e), t.controller.abort(), t.unmount?.());
		}
		i.effect(() => () => {
			for (let e of o.keys()) u(e);
		}), i.on("quick-edit-ui/closed", ({ slots: e }) => u(e.tabActions)), i.on("quick-edit-ui/opened", ({ session: e, slots: t }) => {
			let n = t.tabActions, { title: r, ns: l } = e.wikiPage;
			if (o.has(n) || l < 0) return;
			let u = { controller: new AbortController() };
			o.set(n, u);
			let { signal: d } = u.controller;
			(async () => {
				let o = {
					title: r,
					ns: l,
					oldid: e.revision?.isOld ? e.revision.id : void 0,
					section: e.target.section
				}, [f] = await Promise.all([s(o, d), a]);
				if (!f || d.aborted || !n.isConnected) return;
				let { renderNotice: p } = await import("./render-BMFE8IAf.js");
				if (d.aborted || !n.isConnected) return;
				let m = p(f, e.id);
				if (!m) return;
				let h = c(m), g = i.mount(t.tabActions, h.wrap);
				u.unmount = () => {
					g(), h.dispose();
				};
			})().catch((e) => {
				d.aborted || i.logger.warn("Could not load edit notices", e);
			}).finally(() => {
				!u.unmount && o.get(n) === u && o.delete(n);
			});
		});
	}
};
//#endregion
export { h as default };

//# sourceMappingURL=index.mjs.map