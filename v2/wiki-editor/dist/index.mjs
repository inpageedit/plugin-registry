//#region src/index.ts
var e = {
	name: "wiki-editor",
	inject: ["quickEditUI"],
	apply(e) {
		e.set("plugin:wiki-editor", e.scope);
		let t;
		e.inject(["plugin:code-mirror-v6"], (e) => {
			t = e.get("plugin:code-mirror-v6");
		}), e.on("quick-edit-ui/opened", async ({ textarea: e }) => {
			if (t?.isActive) return;
			let n = !!mw.loader.getState("ext.wikiEditor");
			!e || !n || (typeof window.mw?.addWikiEditor == "function" ? window.mw.addWikiEditor($(e)) : mw.loader.load(["ext.wikiEditor"]));
		});
	}
};
//#endregion
export { e as default };

//# sourceMappingURL=index.mjs.map