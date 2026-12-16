//#region src/categories.ts
var e = /[ _]+/g;
function t(t, n) {
	let r = t.indexOf(":");
	return r >= 0 && n.includes(t.slice(0, r).replace(e, " ").trim().toLowerCase()) ? r + 1 : 0;
}
function n(n, r) {
	let i = n.slice(t(n, r)).replace(e, " ").trim();
	return !i || /[\u0000-\u001f\u007f#<>[\]|{}]/.test(i) || /^\.{1,2}(?:\/|$)/.test(i) || new TextEncoder().encode(i).length > 255 || /(?:&#|&[a-z]+;|%[\da-f]{2})/i.test(i) ? "" : i;
}
function r(e, r) {
	let i = t(e, r), a = i ? e.slice(0, i) + (e.slice(i).match(/^\s*/)?.[0] ?? "") : "";
	return {
		term: n(e, r),
		prefix: a
	};
}
function i(e) {
	return !e.overwrite && (e.status === "queued" || e.status === "paused" || e.status === "error" && e.retryable);
}
function a(e, t) {
	if (!t) return e;
	let [n] = e;
	return n ? n.toUpperCase() + e.slice(n.length) : e;
}
function o(t, r, i, o) {
	let s = /* @__PURE__ */ new Set(), c = t.replace(/<!--[\s\S]*?-->|<(nowiki|pre|source|syntaxhighlight)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, "");
	for (let [, t, r] of c.matchAll(/\[\[\s*([^:\[\]\n|]+):([^\[\]\n|]+)(?:\|[^\[\]\n]*)?\]\]/g)) i.includes(t.replace(e, " ").trim().toLowerCase()) && s.add(a(n(r, []), o));
	let l = [];
	for (let e of r) {
		let t = n(e, []);
		if (!t) continue;
		let r = a(t, o);
		s.has(r) || (s.add(r), l.push(`[[Category:${t}]]`));
	}
	return l.length ? t + (t && !t.endsWith("\n") ? "\n" : "") + l.join("\n") : t;
}
var s = {
	label: "Categories",
	placeholder: "Type a category name",
	choose: "Select category",
	apply: "Add to selected files",
	remove: "Remove category",
	searchFailed: "Category search failed. You can still type a name.",
	lookupFailed: "Could not load category settings from the upload wiki.",
	invalid: "Enter a valid category name.",
	noFiles: "Select at least one new file that can be edited.",
	applied: "Added categories to {count} file(s).",
	unchanged: "No file description changed."
}, c = {
	label: "分类",
	placeholder: "输入分类名",
	choose: "选入分类",
	apply: "添加到所选文件",
	remove: "移除分类",
	searchFailed: "分类搜索失败，仍可手动输入名称。",
	lookupFailed: "无法读取上传站点的分类设置。",
	invalid: "请输入有效的分类名。",
	noFiles: "请至少选择一个可编辑的新文件。",
	applied: "已为 {count} 个文件添加分类。",
	unchanged: "未修改任何文件描述。"
}, l = {
	label: "分類",
	placeholder: "輸入分類名稱",
	choose: "選入分類",
	apply: "新增到所選檔案",
	remove: "移除分類",
	searchFailed: "分類搜尋失敗，仍可手動輸入名稱。",
	lookupFailed: "無法讀取上傳站點的分類設定。",
	invalid: "請輸入有效的分類名稱。",
	noFiles: "請至少選擇一個可編輯的新檔案。",
	applied: "已為 {count} 個檔案新增分類。",
	unchanged: "未修改任何檔案描述。"
}, u = "quick-upload-categories", d = 0, f = {
	name: u,
	inject: ["quickUploadUI"],
	apply(e) {
		let t = e.i18n.define(u, {
			en: s,
			"zh-hans": c,
			"zh-hant": l
		});
		e.on("quick-upload-ui/opened", (s) => {
			let c = s.slots.fileFields.ownerDocument, l = c.createElement("form");
			l.className = "ipe-upload-categories";
			let f = new AbortController(), { signal: p } = f, m, h, g = e.effect(() => () => {
				f.abort(), clearTimeout(m), h?.();
			});
			s.modal.on(s.modal.Event.Destroy, () => g()), Promise.resolve(t).then(() => {
				if (p.aborted) return;
				let t = (t, n) => e.$(`${u}.${t}`, { count: n }), f = c.createElement("label"), g = c.createElement("input"), _ = c.createElement("datalist");
				_.id = `ipe-upload-cats-${++d}`, g.type = "text", g.autocomplete = "off", g.setAttribute("list", _.id), g.placeholder = t("placeholder"), f.append(t("label"), g);
				let v = c.createElement("button");
				v.type = "submit", v.className = "ipe-modal-btn", v.textContent = t("choose");
				let y = c.createElement("button");
				y.type = "button", y.className = "ipe-modal-btn ipe-is-primary", y.textContent = t("apply");
				let b = c.createElement("div");
				b.className = "ipe-upload-categories__picked";
				let x = c.createElement("div");
				x.setAttribute("role", "status");
				let S = c.createElement("div");
				S.className = "ipe-upload-categories__controls", S.append(f, _, v, y), l.append(S, b, x);
				let C = [], w = 0, T, E = () => T ??= s.target.client.get({
					action: "query",
					meta: "siteinfo",
					siprop: "namespaces|namespacealiases"
				}).then(({ data: e }) => {
					let t = e?.query?.namespaces?.[14], n = [
						t?.name,
						t?.["*"],
						t?.canonical
					];
					for (let t of e?.query?.namespacealiases ?? []) t.id === 14 && n.push(t.alias ?? t["*"]);
					return {
						aliases: ["category", ...n.filter((e) => typeof e == "string").map((e) => e.replace(/[ _]+/g, " ").trim().toLowerCase())],
						firstLetter: t?.case !== "case-sensitive"
					};
				}).catch((e) => {
					throw T = void 0, e;
				}), D = () => {
					y.disabled = !C.length, b.replaceChildren(...C.map((e) => {
						let n = c.createElement("button");
						return n.type = "button", n.className = "ipe-modal-btn ipe-is-text", n.textContent = `${e} ×`, n.setAttribute("aria-label", `${t("remove")}: ${e}`), n.addEventListener("click", () => {
							C = C.filter((t) => t !== e), D(), g.focus();
						}), n;
					}));
				};
				g.addEventListener("input", () => {
					clearTimeout(m);
					let e = ++w;
					_.replaceChildren();
					let n = g.value;
					!n.trim() || p.aborted || (m = setTimeout(() => {
						(async () => {
							let t = n.includes(":") ? (await E()).aliases : [], { term: i, prefix: a } = r(n, t);
							if (!i || p.aborted || w !== e) return;
							let { data: o } = await s.target.client.get({
								action: "query",
								list: "allcategories",
								acprefix: i,
								aclimit: 10
							});
							p.aborted || w !== e || _.replaceChildren(...(o?.query?.allcategories ?? []).flatMap((e) => {
								let t = e.category ?? e["*"];
								if (!t) return [];
								let n = c.createElement("option");
								return n.value = a + t, [n];
							}));
						})().catch(() => {
							!p.aborted && w === e && (x.textContent = t("searchFailed"));
						});
					}, 250));
				}, { signal: p }), l.addEventListener("submit", (e) => {
					e.preventDefault();
					let r = g.value;
					r.trim() && (v.disabled = !0, E().then(({ aliases: e, firstLetter: i }) => {
						if (p.aborted) return;
						let o = n(r, e);
						if (!o) {
							x.textContent = t("invalid");
							return;
						}
						let s = a(o, i);
						C.some((e) => a(e, i) === s) || C.push(o), g.value === r && (g.value = ""), x.textContent = "", _.replaceChildren(), ++w, D(), g.focus();
					}).catch(() => {
						p.aborted || (x.textContent = t("lookupFailed"));
					}).finally(() => {
						v.disabled = !1;
					}));
				}, { signal: p }), y.addEventListener("click", () => {
					let e = 0, n = [...C], r = s.editableSelection().filter((e) => i(e.state()));
					if (!r.length) {
						x.textContent = t("noFiles");
						return;
					}
					E().then(({ aliases: a, firstLetter: c }) => {
						if (p.aborted) return;
						let l = new Set(s.editableSelection());
						for (let t of r) {
							if (!l.has(t)) continue;
							let r = t.state();
							if (!i(r)) continue;
							let { description: s } = r, u = o(s, n, a, c);
							u !== s && (t.update({ description: u }), e++);
						}
						x.textContent = e ? t("applied", e) : t("unchanged");
					}).catch(() => {
						p.aborted || (x.textContent = t("lookupFailed"));
					});
				}, { signal: p }), D(), h = e.mount(s.slots.fileFields, l);
			});
		});
	}
};
//#endregion
export { f as default };

//# sourceMappingURL=index.mjs.map