const index = {
  name: "wiki-editor",
  inject: ["quickEditUI"],
  apply(ctx) {
    ctx.set("plugin:wiki-editor", ctx.scope);
    let pluginCodeMirror;
    ctx.inject(["plugin:code-mirror-v6"], (ctx2) => {
      pluginCodeMirror = ctx2.get("plugin:code-mirror-v6");
    });
    ctx.on("quick-edit-ui/opened", async ({ textarea }) => {
      if (pluginCodeMirror?.isActive) {
        return;
      }
      const registered = !!mw.loader.getState("ext.wikiEditor");
      if (!textarea || !registered) {
        return;
      }
      if (typeof window.mw?.addWikiEditor === "function") {
        window.mw.addWikiEditor($(textarea));
      } else {
        mw.loader.load(["ext.wikiEditor"]);
      }
    });
  }
};

export { index as default };
