//#region src/index.ts
var e = "ipe-revision-usage:";
function t(e) {
	let t = e.session.revision;
	if (!e.session.page.isNew && t?.isOld && Number.isSafeInteger(t.id) && t.id > 0) return t.id;
}
function n(e) {
	let t = e.imageinfo?.[0];
	return {
		title: e.title,
		filename: e.title.slice(e.title.indexOf(":") + 1),
		missing: !t,
		fileUrl: t?.url,
		thumbUrl: t?.thumburl,
		mime: t?.mime,
		size: t?.size,
		width: t?.width || void 0,
		height: t?.height || void 0
	};
}
function r(e, t, n) {
	let { signal: r } = n.lifetime;
	return n.parse ??= (async () => {
		let { data: n } = await e.api.get({
			action: "parse",
			oldid: t,
			prop: "templates|images",
			formatversion: 2
		}, { signal: r });
		r.throwIfAborted();
		let i = n.parse;
		if (!Array.isArray(i?.templates) || !Array.isArray(i.images)) throw Error("Missing revision usage in parse response");
		return {
			templates: [...new Map(i.templates.map((e) => [e.title, e])).values()],
			images: [...new Set(i.images)].sort()
		};
	})().catch((e) => {
		throw n.parse = void 0, e;
	});
}
async function i(t, i, a, o, s) {
	let { images: c } = await r(t, i, a), l = o ? Number(o.slice(19)) : 0, u = Number.isSafeInteger(s) && s > 0 ? Math.min(s, 50) : 50;
	if (!Number.isSafeInteger(l) || l < 0 || o && !o.startsWith(e)) throw Error("Invalid revision usage cursor");
	let d = c.slice(l, l + u).map((e) => `File:${e}`);
	if (!d.length) return { files: [] };
	let { signal: f } = a.lifetime, { data: p } = await t.api.post({
		action: "query",
		titles: d.join("|"),
		prop: "imageinfo",
		iiprop: "url|mime|size",
		iiurlwidth: 320,
		iilimit: 1,
		formatversion: 2
	}, { signal: f });
	if (f.throwIfAborted(), !Array.isArray(p.query?.pages)) throw Error("Missing image metadata in query response");
	let m = p.query.pages.map(n), h = (e) => e.filename.replaceAll(" ", "_");
	return m.sort((e, t) => h(e) < h(t) ? -1 : +(h(e) > h(t))), {
		files: m,
		cursor: l + u < c.length ? e + (l + u) : void 0
	};
}
var a = {
	name: "revision-usage",
	inject: [
		"quickEditUI",
		"quickUsage",
		"api"
	],
	apply(e) {
		let n = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new WeakMap();
		e.on("quick-edit-ui/opened", (r) => {
			let i, o = e.effect(() => {
				function e() {
					if (i === void 0) return;
					let e = n.get(i);
					e && --e.users === 0 && (e.lifetime.abort(), n.delete(i));
				}
				function o() {
					let a = t(r);
					if (a === i || (e(), i = a, a === void 0)) return;
					let o = n.get(a) ?? {
						users: 0,
						lifetime: new AbortController()
					};
					o.users++, n.set(a, o);
				}
				return a.set(r, o), o(), () => {
					a.delete(r), e();
				};
			});
			r.modal.on(r.modal.Event.Destroy, () => void o());
		}), e.on("quick-edit-ui/conflict", (e) => a.get(e)?.()), e.on.call(e, "quick-usage/load", (t) => {
			let a = t.target.revision, o = a === void 0 ? void 0 : n.get(a);
			a === void 0 || !o || (t.kind === "templates" ? t.load = async () => (await r(e, a, o)).templates : t.kind === "images" ? t.load = async () => (await r(e, a, o)).images.map((e) => ({
				ns: 6,
				title: `File:${e}`
			})) : t.kind === "files" && (t.load = () => i(e, a, o, t.cursor, t.limit)));
		});
	}
};
//#endregion
export { a as default };

//# sourceMappingURL=index.mjs.map