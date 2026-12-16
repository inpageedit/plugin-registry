//#region src/index.ts
var e = {
	name: "code-mirror-v6",
	inject: ["quickEditUI"],
	apply: (e) => {
		e.set("plugin:code-mirror-v6", e.scope);
		let t;
		e.inject(["plugin:wiki-editor"], (e) => {
			t = e.get("plugin:wiki-editor");
		});
		let n = typeof CodeMirror6 == "function" ? Promise.resolve(CodeMirror6) : (async () => (await import(
			/* @vite-ignore */
			"https://cdn.jsdelivr.net/npm/@bhsd/codemirror-mediawiki@4/dist/mw.min.js"
)).CodeMirror)();
		e.on("quick-edit-ui/opened", async ({ textarea: e, session: { wikiPage: { contentmodel: r, ns: i, title: a } } }) => {
			let o = await n;
			if (!e.isConnected) return;
			let s = e.offsetHeight, c = (await o.fromTextArea(e, r.toLowerCase(), {
				ns: i,
				page: a,
				extensions: t?.isActive ? ["wikiEditor"] : []
			}))?.view, l = c?.dom.style.height;
			c?.dom.isConnected && l?.endsWith("px") && Number.parseFloat(l) < s && (c.dom.style.height = `${s}px`, c.requestMeasure());
		});
	}
};
//#endregion
export { e as default };

//# sourceMappingURL=index.mjs.map