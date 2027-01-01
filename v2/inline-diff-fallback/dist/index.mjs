//#region src/layout.ts
var e = /* @__PURE__ */ new Set([
	"div",
	"span",
	"ins",
	"del",
	"br"
]);
function t(n, r) {
	for (let i of r.childNodes) if (i.nodeType === 3) n.appendChild(document.createTextNode(i.textContent ?? ""));
	else if (i.nodeType === 1) {
		let r = i.localName;
		if (!e.has(r)) return !1;
		let a = document.createElement(r);
		if (!t(a, i)) return !1;
		n.appendChild(a);
	}
	return !0;
}
function n(e) {
	if (!e) return "";
	let n = document.createElement("template");
	n.innerHTML = "<table><tbody></tbody></table>";
	let r = n.content.querySelector("table");
	if (r.tBodies[0].innerHTML = e, !r.rows.length) return;
	let i = document.createElement("div");
	i.className = "ipe-inline-diff-fallback";
	let a = (e, n, r) => {
		let a = document.createElement("div");
		a.className = `ipe-inline-diff-fallback-line mw-diff-inline-${n}`;
		let o = document.createElement("span");
		o.className = "ipe-inline-diff-fallback-marker", o.textContent = r;
		let s = document.createElement("div");
		return t(s, e) ? (a.append(o, s), i.append(a), !0) : !1;
	};
	for (let e of r.rows) {
		let t = [...e.cells];
		if (t.length && t.every((e) => e.classList.contains("diff-lineno"))) {
			let e = document.createElement("div");
			e.className = "mw-diff-inline-header", e.textContent = [...new Set(t.map((e) => e.textContent?.trim()).filter(Boolean))].join(" / "), i.append(e);
			continue;
		}
		if (t.some((e) => !e.matches(".diff-marker, .diff-empty, .diff-context, .diff-deletedline, .diff-addedline")) || t.some((e) => e.classList.contains("diff-marker") && e.childElementCount)) return;
		let n = t.find((e) => e.classList.contains("diff-deletedline")), r = t.find((e) => e.classList.contains("diff-addedline")), o = t.find((e) => e.classList.contains("diff-context"));
		if (n || r) {
			if (n && !a(n, "deleted", "−") || r && !a(r, "added", "+")) return;
		} else if (!o || !a(o, "context", "")) return;
	}
	return i.outerHTML;
}
//#endregion
//#region src/index.ts
var r = {
	name: "inline-diff-fallback",
	inject: ["quickDiffUI"],
	apply(e) {
		e.on.call(e, "quick-diff-ui/before-render", (e) => {
			let { requestedLayout: t, result: r } = e;
			if (t !== "inline" || r.layout !== "table" || !r.inlineUnavailable) return;
			let i = n(r.data.body);
			i !== void 0 && (e.result = {
				...r,
				data: {
					...r.data,
					body: i
				},
				layout: "inline",
				inlineUnavailable: !1
			});
		});
	}
};
//#endregion
export { r as default };

//# sourceMappingURL=index.mjs.map