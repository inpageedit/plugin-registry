//#region src/index.ts
var e = "ipe-code-mirror--theming", t = {
	name: "code-mirror-v6",
	inject: ["quickEditUI", "theme"],
	apply: (t) => {
		t.set("plugin:code-mirror-v6", t.scope);
		let n;
		t.inject(["plugin:wiki-editor"], (e) => {
			n = e.get("plugin:wiki-editor");
		});
		let r = typeof CodeMirror6 == "function" ? Promise.resolve(CodeMirror6) : (async () => (await import(
			/* @vite-ignore */
			"https://cdn.jsdelivr.net/npm/@bhsd/codemirror-mediawiki@4/dist/mw.min.js"
)).CodeMirror)(), i = /* @__PURE__ */ new Map(), a = () => (localStorage.getItem("codemirror-mediawiki-theme") || "auto") === "auto", o = (e) => {
			a() && e.setTheme(t.theme.currentTheme);
		};
		t.on("theme/changed", () => {
			for (let [e, t] of i) e.isConnected ? o(t) : i.delete(e);
		}), t.on("quick-edit-ui/opened", async ({ textarea: t, session: { wikiPage: { contentmodel: s, ns: c, title: l } } }) => {
			let u = await r;
			if (!t.isConnected) return;
			let d = t.offsetHeight, f = a() ? t.parentElement : null;
			f?.classList.add(e);
			let p;
			try {
				p = await u.fromTextArea(t, s.toLowerCase(), {
					ns: c,
					page: l,
					extensions: n?.isActive ? ["wikiEditor"] : []
				}), p && (i.set(t, p), o(p));
			} finally {
				f?.classList.remove(e);
			}
			let m = p?.view, h = m?.dom.style.height;
			m?.dom.isConnected && h?.endsWith("px") && Number.parseFloat(h) < d && (m.dom.style.height = `${d}px`, m.requestMeasure());
		});
	}
};
//#endregion
export { t as default };

//# sourceMappingURL=index.mjs.map