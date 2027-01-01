function e(e) {
	return e.action === "view" && [...e.params.keys()].every((e) => e === "title" || e === "variant");
}
function t(t) {
	let n = t.title, r;
	return n?.isSpecial("contributions") ? r = n.getMainDBKey().split("/").slice(1).join("/") || t.params.get("target") : n && [2, 3].includes(n.getNamespaceId()) && (e(t) || t.params.has("redlink")) && (r = n.getMainText()), r && !r.includes("/") ? r.replaceAll("_", " ") : null;
}
function n(e) {
	let t, n;
	return e.title?.isSpecial("diff") ? [, t, n] = e.title.getMainDBKey().split("/") : e.params.has("diff") && (t = e.params.get("oldid"), n = e.params.get("diff"), t || ([t, n] = [n, null])), !t || !/^\d+$/.test(t) ? null : (n ||= "prev", /^\d+$/.test(n) ? {
		fromrev: Number(t),
		torev: Number(n)
	} : n === "prev" || n === "next" || n === "cur" ? {
		fromrev: Number(t),
		torelative: n
	} : null);
}
//#endregion
//#region src/bridges.ts
var r = {
	name: "popover-quick-edit",
	inject: ["quickEditUI"],
	apply(e) {
		e.on("popover/action", ({ id: t, title: n }) => {
			if (t === "edit") return e.quickEditUI.open({ title: n }), !0;
		});
	}
}, i = {
	name: "popover-quick-usage",
	inject: ["quickUsageUI"],
	apply(e) {
		e.on("popover/action", ({ id: t, title: n }) => {
			if (t === "backlinks") return e.quickUsageUI.showBacklinks({ title: n }), !0;
		});
	}
}, a = {
	name: "popover-quick-diff",
	inject: ["quickDiffUI", "wikiTitle"],
	apply(e) {
		e.on("popover/action", ({ id: t, href: r }) => {
			if (t !== "diff") return;
			let i = e.wikiTitle.parseWikiLink(r), a = i && n(i);
			if (a) return e.quickDiffUI.open(a), !0;
		});
	}
};
//#endregion
//#region src/dom.ts
function o(e, t = {}, ...n) {
	let r = Object.assign(document.createElement(e), t);
	return r.append(...n.filter((e) => !!e)), r;
}
var s = {
	card: {
		open: "Open",
		openInNewTab: "Open in new tab",
		failed: "Could not load the preview."
	},
	actions: {
		edit: "Edit",
		history: "History",
		backlinks: "What links here",
		userPage: "User page",
		talk: "Talk",
		contributions: "Contributions",
		originalFile: "Original file",
		fileUsage: "File usage",
		editDescription: "Edit description",
		descriptionPage: "Description page",
		fullDiff: "Full diff"
	},
	page: {
		redirectsTo: "Redirects to {title}",
		editedBy: "Edited {time} by {user}",
		editProtected: "Editing limited to: {group}",
		moveProtected: "Moving limited to: {group}"
	},
	user: {
		comma: ", ",
		ip: "IP address, no account",
		noAccount: "No such account",
		edits: "{count} edits",
		registered: "Registered {time}",
		blocked: "Blocked",
		partiallyBlocked: "Partially blocked",
		blockedUntil: "until {time}",
		blockedForever: "no expiry",
		blockedBy: "by {user}"
	},
	file: {
		uploadedBy: "Uploaded {time} by {user}",
		fromRepository: "From {name}"
	},
	diff: {
		editedBy: "Edited {time} by {user}",
		sizeChange: "{size} bytes",
		noChanges: "No differences"
	},
	prefs: {
		title: "Popover",
		description: "Hovering a link in the page content opens a card with its title and ways to open it. The kinds of links switched on here also get a preview and actions.",
		page: "Page preview",
		user: "User info",
		file: "File info",
		diff: "Diff preview",
		diffHelp: "Needs Quick Diff to be on.",
		delay: "Delay before a card opens (ms)"
	}
}, c = {
	card: {
		open: "打开",
		openInNewTab: "在新标签页打开",
		failed: "预览加载失败。"
	},
	actions: {
		edit: "编辑",
		history: "历史",
		backlinks: "链入页面",
		userPage: "用户页",
		talk: "讨论页",
		contributions: "贡献",
		originalFile: "原始文件",
		fileUsage: "文件用途",
		editDescription: "编辑描述",
		descriptionPage: "描述页",
		fullDiff: "完整差异"
	},
	page: {
		redirectsTo: "重定向至 {title}",
		editedBy: "{user} 编辑于 {time}",
		editProtected: "编辑权限：{group}",
		moveProtected: "移动权限：{group}"
	},
	user: {
		comma: "、",
		ip: "IP 地址，没有账号",
		noAccount: "没有这个账号",
		edits: "{count} 次编辑",
		registered: "注册于 {time}",
		blocked: "已被封禁",
		partiallyBlocked: "已被部分封禁",
		blockedUntil: "至 {time}",
		blockedForever: "无限期",
		blockedBy: "操作者 {user}"
	},
	file: {
		uploadedBy: "{user} 上传于 {time}",
		fromRepository: "来自 {name}"
	},
	diff: {
		editedBy: "{user} 编辑于 {time}",
		sizeChange: "{size} 字节",
		noChanges: "没有差异"
	},
	prefs: {
		title: "Popover",
		description: "鼠标停在正文里的链接上时弹出卡片，显示标题和打开方式。下面开启的链接类型还有预览和操作。",
		page: "页面预览",
		user: "用户信息",
		file: "文件信息",
		diff: "差异预览",
		diffHelp: "需要启用「快速差异」。",
		delay: "停留多久后弹出（毫秒）"
	}
}, l = {
	card: {
		open: "開啟",
		openInNewTab: "在新分頁開啟",
		failed: "預覽載入失敗。"
	},
	actions: {
		edit: "編輯",
		history: "歷史",
		backlinks: "連入頁面",
		userPage: "使用者頁面",
		talk: "討論頁",
		contributions: "貢獻",
		originalFile: "原始檔案",
		fileUsage: "檔案用途",
		editDescription: "編輯描述",
		descriptionPage: "描述頁面",
		fullDiff: "完整差異"
	},
	page: {
		redirectsTo: "重新導向至 {title}",
		editedBy: "{user} 編輯於 {time}",
		editProtected: "編輯權限：{group}",
		moveProtected: "移動權限：{group}"
	},
	user: {
		comma: "、",
		ip: "IP 位址，沒有帳號",
		noAccount: "沒有這個帳號",
		edits: "{count} 次編輯",
		registered: "註冊於 {time}",
		blocked: "已被封鎖",
		partiallyBlocked: "已被部分封鎖",
		blockedUntil: "至 {time}",
		blockedForever: "無限期",
		blockedBy: "操作者 {user}"
	},
	file: {
		uploadedBy: "{user} 上傳於 {time}",
		fromRepository: "來自 {name}"
	},
	diff: {
		editedBy: "{user} 編輯於 {time}",
		sizeChange: "{size} 位元組",
		noChanges: "沒有差異"
	},
	prefs: {
		title: "Popover",
		description: "滑鼠停在正文裡的連結上時彈出卡片，顯示標題和開啟方式。下面開啟的連結類型還有預覽和操作。",
		page: "頁面預覽",
		user: "使用者資訊",
		file: "檔案資訊",
		diff: "差異預覽",
		diffHelp: "需要啟用「快速差異」。",
		delay: "停留多久後彈出（毫秒）"
	}
}, u = "popover", d = {
	en: s,
	"zh-hans": c,
	"zh-hant": l
};
function f(e, t) {
	return (n, r) => e.$(`${u}.${t}.${n}`, r);
}
//#endregion
//#region src/extensions/cached.ts
var p = 50;
function m(e, t) {
	let n = /* @__PURE__ */ new Map();
	return e.on("quick-edit/submitted", () => n.clear()), e.on("clear-cache", () => n.clear()), (e) => {
		let r = JSON.stringify(e), i = n.get(r);
		if (i) return i;
		let a = t(e);
		return n.set(r, a), a.catch(() => n.delete(r)), n.size > p && n.delete(n.keys().next().value), a;
	};
}
//#endregion
//#region src/extensions/content.ts
var h = new Intl.DateTimeFormat(void 0, {
	dateStyle: "medium",
	timeStyle: "short"
}), g = (e) => h.format(new Date(e)), _ = (e) => e.toLocaleString();
function v(e) {
	return e < 1024 ? `${e} B` : e < 1024 ** 2 ? `${(e / 1024).toFixed(1)} KB` : `${(e / 1024 ** 2).toFixed(1)} MB`;
}
function y(e) {
	let t = o("img", {
		alt: "",
		decoding: "async"
	}), n = o("div", { className: "ipe-popover__image" }, t);
	return t.onerror = () => n.remove(), t.src = e, n;
}
var b = (e) => o("p", { className: "ipe-popover__text" }, e), x = (...e) => o("ul", { className: "ipe-popover__facts" }, ...e.map((e) => e && o("li", {}, e))), S = {
	name: "popover-diff",
	inject: [
		"popover",
		"quickDiff",
		"wiki",
		"i18n"
	],
	apply(e) {
		let t = f(e, "diff"), r = f(e, "actions"), i = m(e, (t) => e.quickDiff.compare(t));
		e.popover.register({
			id: "diff",
			match(e) {
				let t = n(e);
				return t ? {
					page: e.title?.getPrefixedText() ?? e.params.get("title")?.replaceAll("_", " "),
					compare: t
				} : null;
			},
			async render({ page: n, compare: a }) {
				let s = await i(a), { fromrevid: c, torevid: l, totitle: u = "", fromsize: d = 0, tosize: f } = s, p = s.totimestamp && g(s.totimestamp), m = !s.touserhidden && s.touser, h = f === void 0 ? void 0 : f - d, _ = o("table", { className: "ipe-popover__diff" });
				return _.innerHTML = s.body, {
					body: [x(u !== n && u, p && (m ? t("editedBy", {
						time: p,
						user: m
					}) : p), !s.tocommenthidden && s.tocomment, h !== void 0 && t("sizeChange", { size: `${h > 0 ? "+" : ""}${h}` })), s.body ? _ : b(t("noChanges"))],
					actions: [{
						id: "diff",
						label: r("fullDiff"),
						href: e.getUrl(u, {
							...c && { oldid: c },
							diff: l
						}),
						title: u
					}, {
						id: "history",
						label: r("history"),
						href: e.getUrl(u, { action: "history" }),
						title: u
					}]
				};
			}
		});
	}
};
function C(e, t = 200) {
	let n = [...e.replace(/\s+/g, " ").trim()];
	return n.length > t ? `${n.slice(0, t).join("").trimEnd()}…` : n.join("");
}
var w = (e) => e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), T = (e) => e.map((e) => w(e).replace(/[ _]/g, "[ _]")).join("|");
function E(e, t, n) {
	for (let r; r !== e;) r = e, e = e.replace(t, n);
	return e;
}
function ee(e, t) {
	let n = e.slice(e.indexOf("|") + 1), r = /* @__PURE__ */ new Map();
	for (let e of n.split(";")) {
		let [, t, n] = /^\s*([a-z-]+)\s*:([\s\S]*)$/i.exec(e) ?? [];
		t && r.set(t.toLowerCase(), n.trim());
	}
	if (!r.size) return n;
	let i = t.find((e) => r.has(e.toLowerCase()));
	return i ? r.get(i.toLowerCase()) : [...r.values()][0];
}
var D = "", O = "", k = "";
function A(e, t) {
	let n = T([...t.fileNamespaces, ...t.categoryNamespaces]), r = e.replace(/[\u0001-\u0003]/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/<ref\b[^<>]*\/>/gi, "").replace(/<(ref|gallery|math|style|syntaxhighlight)\b[^<>]*>[\s\S]*?<\/\1\s*>/gi, "").replace(/-\{([^{}]*)\}-/g, (e, n) => ee(n, t.variants ?? []));
	return r = E(r, RegExp(`\\[\\[\\s*(?:${n})\\s*:[^\\[\\]]*\\]\\]|\\[\\[(?:[^\\[\\]|]*\\|)?([^\\[\\]]*)\\]\\]`, "gi"), (e, t) => t ?? ""), r = E(r, /\{\{([^{}]*)\}\}/g, (e, t) => {
		let n = t.split("|").slice(1).filter((e) => !e.includes("="));
		return D + (t.includes("\n") ? "" : n.at(-1)?.trim() ?? "") + O;
	}), r = r.split("\n").map((e) => {
		let t = E(e, /\u0001[^\u0001\u0002]*\u0002/g, () => k);
		return t.includes(k) && !t.replaceAll(k, "").trim() ? "" : e;
	}).join("\n").replace(/[\u0001-\u0003]/g, ""), C(r.replace(/^[ \t:]*\{\|[\s\S]*?^[ \t]*\|\}/gm, "").replace(/\[(?:https?:)?\/\/\S+ ?([^\]]*)\]/g, "$1").replace(/<[^<>]*>/g, "").replace(/'{2,}/g, "").replace(/__[A-Z]+__/g, "").replace(/^[=*#:;].*$/gm, "").replace(/&nbsp;/g, " ").replace(/[（(][\s，,；;、]*[)）]/g, ""));
}
function j(e, t) {
	let n = e.replace(/<!--[\s\S]*?-->/g, ""), r = /=[ \t]*([^|=\n[\]{}<>:]+\.(?:png|jpe?g|webp|gif|svg))[ \t]*(?=\n|\||\}|<|$)/i.exec(n);
	if (r) return r[1].trim();
	let i = RegExp(`\\[\\[\\s*(?:${T(t.fileNamespaces)})\\s*:([^\\[\\]|]+)((?:\\|(?:[^\\[\\]]|\\[\\[[^\\[\\]]*\\]\\])*)?)\\]\\]`, "gi"), a = /* @__PURE__ */ new Set([
		"thumb",
		"thumbnail",
		...t.thumbAliases ?? []
	]);
	for (let [, e, t] of n.matchAll(i)) {
		if (!/\.(?:png|jpe?g|webp|gif|svg)\s*$/i.test(e)) continue;
		let n = t.split("|").map((e) => e.trim());
		if (n.some((e) => {
			let t = /^(\d*)(?:x(\d+))?\s*px$/.exec(e);
			return t && Math.max(Number(t[1]), Number(t[2] ?? 0)) >= 200;
		}) || n.some((e) => a.has(e.split("=")[0]))) return e.trim();
	}
}
var M = 14, N = 828;
function P(e) {
	let t = (t) => {
		let { canonical: n, aliases: r = [] } = e.wiki.namespaceMap.find((e) => e.id === t) ?? {}, i = [
			e.wiki.namespaces[t]?.name,
			n,
			...r
		];
		return [...new Set(i)].filter((e) => !!e);
	};
	return {
		fileNamespaces: t(6),
		categoryNamespaces: t(M),
		variants: F(e),
		thumbAliases: e.wiki.magicWords.find(({ name: e }) => e === "img_thumbnail")?.aliases
	};
}
function F(e) {
	let { wgUserVariant: t, wgUserLanguage: n } = e.currentPage.pageContext;
	return [t, n].filter((e) => !!e);
}
function I(e, t) {
	return t !== N && !/\.(?:js|css|json)$/.test(e);
}
function L(e) {
	let t = e?.slots?.main;
	return t?.contentmodel === "wikitext" && t.content || "";
}
var R = class {
	constructor(e) {
		this.ctx = e, this.names = /* @__PURE__ */ new Map();
	}
	async get(e) {
		let t = e.filter((e) => e && !this.names.has(e));
		if (t.length) {
			let e = this.fetch(t);
			for (let n of t) this.names.set(n, e.then((e) => e.get(n) ?? n));
		}
		return Promise.all(e.map((e) => e && this.names.get(e)));
	}
	async fetch(e) {
		let t = /* @__PURE__ */ new Map();
		try {
			let { data: n } = await this.ctx.api.get({
				action: "query",
				meta: "allmessages",
				ammessages: [...new Set(e)].map((e) => `group-${e}`).join("|"),
				amlang: this.ctx.currentPage.pageContext.wgUserLanguage
			});
			for (let { name: e, content: r } of n?.query?.allmessages ?? []) r && t.set(e.slice(6), r);
		} catch {}
		return t;
	}
};
//#endregion
//#region src/extensions/file.ts
function z(e) {
	let { body: t } = new DOMParser().parseFromString(e, "text/html");
	for (let e of t.querySelectorAll("style, script")) e.remove();
	return t.textContent ?? "";
}
var B = {
	name: "popover-file",
	inject: [
		"popover",
		"api",
		"wiki",
		"currentPage",
		"i18n"
	],
	apply(t) {
		let n = f(t, "file"), r = f(t, "actions"), i = !1, a = m(t, async (e) => {
			let { data: n } = await t.api.get({
				action: "query",
				titles: e,
				redirects: 1,
				converttitles: 1,
				prop: i ? "imageinfo|extracts" : "imageinfo|extracts|revisions",
				iiprop: "url|size|mime|user|timestamp|extmetadata",
				iiextmetadatafilter: "ImageDescription",
				iiextmetadatalanguage: t.currentPage.pageContext.wgUserLanguage,
				iiurlwidth: 330,
				...!i && {
					rvprop: "content",
					rvslots: "main",
					rvsection: 0
				},
				exintro: 1,
				explaintext: 1,
				exchars: 200
			}), r = n?.query?.pages?.[0], a = r?.imageinfo?.[0];
			if (!a) return null;
			let o = a.extmetadata?.ImageDescription?.value;
			i ||= o !== void 0 || r.extract !== void 0;
			let { imagerepository: s } = r, c = t.wiki.fileRepos.find(({ name: e }) => e === s);
			return {
				title: r.title,
				hasPage: !r.missing,
				repository: s && s !== "local" ? c?.displayname || s : void 0,
				thumbnail: a.thumburl,
				description: C(z(String(o ?? ""))) || C(r.extract ?? "") || A(L(r.revisions?.[0]), P(t)),
				dimensions: a.width > 0 && a.height > 0 ? `${a.width} × ${a.height}` : void 0,
				size: a.size,
				mime: a.mime,
				uploader: a.user,
				uploaded: a.timestamp,
				url: a.url,
				descriptionUrl: a.descriptionurl
			};
		});
		t.popover.register({
			id: "file",
			match(t) {
				let n = t.title;
				return n?.getNamespaceId() === 6 && e(t) ? n.getPrefixedText() : null;
			},
			async render(e) {
				let i = await a(e);
				if (!i) return;
				let { title: o } = i, s = i.uploaded && g(i.uploaded), c = [];
				return i.url && c.push({
					id: "original-file",
					label: r("originalFile"),
					href: i.url,
					title: o
				}), c.push({
					id: "file-usage",
					label: r("fileUsage"),
					href: t.getUrl(`Special:WhatLinksHere/${o}`),
					title: o
				}), i.hasPage ? c.push({
					id: "history",
					label: r("history"),
					href: t.getUrl(o, { action: "history" }),
					title: o
				}, {
					id: "edit",
					label: r("editDescription"),
					href: t.getUrl(o, { action: "edit" }),
					title: o
				}) : i.descriptionUrl && c.push({
					id: "description-page",
					label: r("descriptionPage"),
					href: i.descriptionUrl,
					title: o
				}), {
					body: [
						...i.thumbnail ? [y(i.thumbnail)] : [],
						...i.description ? [b(i.description)] : [],
						x([
							i.dimensions,
							i.size !== void 0 && v(i.size),
							i.mime
						].filter(Boolean).join(" · "), s && (i.uploader ? n("uploadedBy", {
							time: s,
							user: i.uploader
						}) : s), i.repository && n("fromRepository", { name: i.repository }))
					],
					actions: c
				};
			}
		});
	}
}, V = 330, H = {
	name: "popover-page",
	inject: [
		"popover",
		"api",
		"wiki",
		"currentPage",
		"i18n"
	],
	apply(n) {
		let r = f(n, "page"), i = f(n, "actions"), a = new R(n), o = !1, s = !1, c = m(n, async ({ title: e, namespace: t }) => {
			let r = !(o && s) && I(e, t), { data: i } = await n.api.get({
				action: "query",
				titles: e,
				redirects: 1,
				converttitles: 1,
				prop: "info|revisions|extracts|pageimages",
				inprop: "protection",
				rvprop: r ? "timestamp|user|content" : "timestamp|user",
				...r && {
					rvslots: "main",
					rvsection: 0
				},
				exintro: 1,
				explaintext: 1,
				exchars: 200,
				piprop: "thumbnail",
				pithumbsize: V,
				pilicense: "any"
			}), c = i?.query, l = c?.pages?.[0];
			if (!l || l.missing || l.invalid) return null;
			o ||= l.extract !== void 0, s ||= !!l.thumbnail;
			let u = l.revisions?.[0], d = L(u), f = P(n), p = l.thumbnail ? void 0 : j(d, f), m = l.protection ?? [], h = ["edit", "move"].map((e) => m.find((t) => t.type === e)?.level), [g, _] = await a.get(h);
			return {
				title: l.title,
				redirected: !!c.redirects?.length,
				excerpt: C(l.extract ?? "") || A(d, f),
				image: l.thumbnail?.source ?? (p && n.getUrl(`Special:Redirect/file/${p}`, { width: V })),
				size: l.length,
				editor: u?.user,
				edited: u?.timestamp,
				edit: g,
				move: _
			};
		});
		n.popover.register({
			id: "page",
			match(n) {
				let r = n.title;
				if (!r || !e(n) || t(n)) return null;
				let i = r.getNamespaceId();
				return i < 0 || i === 6 ? null : {
					title: r.getPrefixedText(),
					namespace: i
				};
			},
			async render(e) {
				let t = await c(e);
				if (!t) return;
				let { title: a } = t, o = t.edited && g(t.edited);
				return {
					body: [
						...t.image ? [y(t.image)] : [],
						...t.excerpt ? [b(t.excerpt)] : [],
						x(t.redirected && r("redirectsTo", { title: a }), o && (t.editor ? r("editedBy", {
							time: o,
							user: t.editor
						}) : o), v(t.size), t.edit && r("editProtected", { group: t.edit }), t.move && t.move !== t.edit && r("moveProtected", { group: t.move }))
					],
					actions: [
						{
							id: "edit",
							label: i("edit"),
							href: n.getUrl(a, { action: "edit" }),
							title: a
						},
						{
							id: "history",
							label: i("history"),
							href: n.getUrl(a, { action: "history" }),
							title: a
						},
						{
							id: "backlinks",
							label: i("backlinks"),
							href: n.getUrl(`Special:WhatLinksHere/${a}`),
							title: a
						}
					]
				};
			}
		});
	}
}, U = /* @__PURE__ */ new Set(["*", "user"]), W = (e) => /^\d{1,3}(?:\.\d{1,3}){3}$/.test(e) || e.includes(":"), G = (e, t, n) => ({
	by: e,
	until: !t || /^(?:inf|never$)/.test(t) ? void 0 : t,
	partial: !!n
}), K = {
	name: "popover-user",
	inject: [
		"popover",
		"api",
		"wiki",
		"currentPage",
		"i18n"
	],
	apply(e) {
		let n = f(e, "user"), r = f(e, "actions"), i = new R(e), a = m(e, async (t) => {
			if (W(t)) {
				let { data: n } = await e.api.get({
					action: "query",
					list: "blocks",
					bkip: t,
					bkprop: "by|expiry|flags"
				}), r = n?.query?.blocks?.[0];
				return {
					ip: !0,
					groups: [],
					block: r && G(r.by, r.expiry, r.partial)
				};
			}
			let { data: n } = await e.api.get({
				action: "query",
				list: "users",
				ususers: t,
				usprop: "groups|editcount|registration|blockinfo"
			}), r = n?.query?.users?.[0];
			return !r || r.missing || r.invalid ? null : {
				ip: !1,
				groups: await i.get((r.groups ?? []).filter((e) => !U.has(e))),
				edits: r.editcount,
				registered: r.registration ?? void 0,
				block: r.blockid ? G(r.blockedby, r.blockexpiry, r.blockpartial) : void 0
			};
		}), s = ({ by: e, until: t, partial: r }) => o("span", { className: "ipe-popover__blocked" }, [
			n(r ? "partiallyBlocked" : "blocked"),
			t ? n("blockedUntil", { time: g(t) }) : n("blockedForever"),
			e && n("blockedBy", { user: e })
		].filter(Boolean).join(" · "));
		e.popover.register({
			id: "user",
			match: t,
			async render(t) {
				let i = await a(t), o = `User:${t}`, c = `User talk:${t}`, l = `Special:Contributions/${t}`;
				return {
					body: [i ? x(i.ip && n("ip"), i.groups.join(n("comma")), i.edits !== void 0 && n("edits", { count: _(i.edits) }), i.registered && n("registered", { time: g(i.registered) }), i.block && s(i.block)) : x(n("noAccount"))],
					actions: [
						{
							id: "user-page",
							label: r("userPage"),
							href: e.getUrl(o),
							title: o
						},
						{
							id: "talk",
							label: r("talk"),
							href: e.getUrl(c),
							title: c
						},
						{
							id: "contributions",
							label: r("contributions"),
							href: e.getUrl(l),
							title: l
						}
					]
				};
			}
		});
	}
}, q = "#mw-content-text", J = 250, Y = 6, X = 8, Z = 360, Q = class {
	constructor(e, t) {
		this.ctx = e, this.delay = t, this.providers = [], this.title = null, this.t = f(e, "card"), e.effect(() => {
			let e = new AbortController(), t = (t, n) => document.addEventListener(t, n, {
				capture: !0,
				signal: e.signal
			});
			return t("pointerover", (e) => {
				e.pointerType !== "touch" && this.enter(e.target, e);
			}), t("pointerout", (e) => {
				e.pointerType !== "touch" && !e.relatedTarget && this.leave();
			}), t("focusin", (e) => {
				let t = e.target;
				t instanceof Element && t.matches(":focus-visible") && this.enter(t);
			}), t("focusout", (e) => {
				this.target && !this.target.point && e.target === this.target.anchor && this.leave();
			}), t("click", (e) => {
				this.card?.el.contains(e.target) || this.dismiss();
			}), t("keydown", (e) => {
				e.key === "Escape" && this.dismiss();
			}), t("scroll", (e) => {
				e.target === document && this.close();
			}), () => {
				e.abort(), this.dismiss();
			};
		}), e.on("current-page/changed", () => this.dismiss());
	}
	add(e) {
		if (this.providers.some(({ id: t }) => t === e.id)) throw Error(`Popover provider "${e.id}" is already registered`);
		return this.providers.push(e), () => {
			this.providers.splice(this.providers.indexOf(e), 1), this.card?.providers.has(e) && this.dismiss();
		};
	}
	dismiss() {
		this.release(), this.close();
	}
	enter(e, t) {
		if (!(e instanceof Element)) return;
		if (this.card?.el.contains(e)) {
			this.keepOpen(), this.target !== this.card.target && this.release();
			return;
		}
		let n = e.closest("a[href]");
		if (n && n === this.target?.anchor || (this.leave(), !n?.closest(q))) return;
		let r = this.parse(n);
		if (!r) return;
		let i = {
			anchor: n,
			link: r,
			point: t && {
				x: t.x,
				y: t.y
			}
		};
		this.target = i, this.title = n.getAttribute("title"), n.removeAttribute("title"), this.card?.target.anchor === n ? this.keepOpen() : this.openTimer = setTimeout(() => this.open(i), this.delay());
	}
	leave() {
		this.release(), this.card && (this.closeTimer ??= setTimeout(() => this.close(), J));
	}
	keepOpen() {
		clearTimeout(this.closeTimer), this.closeTimer = void 0;
	}
	close() {
		this.keepOpen(), this.card?.remove(), this.card = void 0;
	}
	release() {
		clearTimeout(this.openTimer), this.title !== null && this.target?.anchor.setAttribute("title", this.title), this.title = null, this.target = void 0;
	}
	parse(e) {
		if (e.querySelector("img, video, audio") && !e.textContent?.trim() || !this.ctx.wikiTitle.validateHrefAttr(e.getAttribute("href")) || e.hash && e.pathname + e.search === location.pathname + location.search) return null;
		try {
			let t = this.ctx.wikiTitle.parseWikiLink(e.href);
			return t ? (t.action !== "view" || t.params.has("veaction")) && !t.params.has("redlink") ? null : t : null;
		} catch {
			return null;
		}
	}
	open(e) {
		let { anchor: t, link: n } = e;
		if (this.close(), !t.isConnected) return;
		let r = n.title?.getPrefixedText() || n.params.get("title")?.replaceAll("_", " ") || t.textContent?.trim() || t.href, i = o("div", { className: "ipe-popover__actions" }), a = o("div", { className: "ipe-ui ipe-popover" }, o("div", { className: "ipe-popover__title" }, r), o("div", { className: "ipe-popover__links" }, o("a", {
			href: t.href,
			textContent: this.t("open")
		}), o("a", {
			href: t.href,
			textContent: this.t("openInNewTab"),
			target: "_blank",
			rel: "noopener"
		})));
		a.setAttribute("role", "group"), a.setAttribute("aria-label", r);
		let s = /* @__PURE__ */ new Set();
		for (let e of this.providers) {
			let t = e.match(n);
			if (t === null) continue;
			s.add(e);
			let c = o("div", { className: "ipe-popover__body" });
			c.dataset.provider = e.id;
			let l = o("div", { className: "ipe-popover__action-group" });
			a.append(c), i.append(l), this.fill(e, t, c, l, r);
		}
		a.append(i), this.card = {
			target: e,
			el: a,
			providers: s,
			remove: this.ctx.mount(document.body, a)
		}, this.place(a, e);
	}
	async fill(e, t, n, r, i) {
		n.ariaBusy = "true";
		try {
			let a = await e.render(t);
			n.append(...a?.body ?? []), r.append(...(a?.actions ?? []).map((e) => this.action(e, i)));
		} catch (r) {
			this.ctx.logger("popover").debug(`"${e.id}" failed`, t, r), n.append(o("p", { className: "ipe-popover__failed" }, this.t("failed")));
		}
		n.ariaBusy = null;
	}
	action({ id: e, label: t, href: n, title: r }, i) {
		let a = o("a", {
			href: n,
			textContent: t
		});
		return a.dataset.action = e, a.addEventListener("click", (t) => {
			if (t.ctrlKey || t.metaKey || t.shiftKey || t.altKey) return;
			let a = {
				id: e,
				title: r ?? i,
				href: n,
				event: t
			};
			this.ctx.bail("popover/action", a) === !0 && (t.preventDefault(), this.dismiss());
		}), a;
	}
	place(e, { anchor: t, point: n }) {
		let r = [...t.getClientRects()], i = r.find((e) => n && n.y >= e.top - 1 && n.y <= e.bottom + 1) ?? r[0] ?? t.getBoundingClientRect(), { clientWidth: a, clientHeight: o } = document.documentElement, s = o - i.bottom - Y - X, c = i.top - Y - X, l = s < Z && c > s;
		e.style.maxHeight = `${Math.max(l ? c : s, 80)}px`, l ? e.style.bottom = `${o - i.top + Y}px` : e.style.top = `${i.bottom + Y}px`;
		let u = (n?.x ?? i.left) - 20;
		e.style.left = `${Math.max(X, Math.min(u, a - e.offsetWidth - X))}px`;
	}
}, te = {
	name: "popover-shell",
	inject: ["wikiTitle", "i18n"],
	apply(e, t) {
		let n = new Q(e, t.delay);
		e.set("popover", {
			ctx: e,
			register(e) {
				return this.ctx.effect(() => n.add(e));
			},
			[Symbol.for("cordis.tracker")]: {
				associate: "popover",
				property: "ctx"
			}
		});
	}
}, $ = {
	page: H,
	user: K,
	file: B,
	diff: S
}, ne = {
	name: "popover",
	inject: ["preferences", "i18n"],
	apply(e) {
		e.i18n.define(u, d);
		let { Schema: t } = e, n = e.preferences.define(u, {
			schema: t.object({
				page: t.boolean().default(!0),
				user: t.boolean().default(!0),
				file: t.boolean().default(!0),
				diff: t.boolean().default(!0),
				delay: t.natural().max(2e3).default(150)
			}),
			form: {
				category: "general",
				title: ".prefs.title",
				description: ".prefs.description",
				fields: [
					{
						key: "page",
						type: "boolean",
						label: ".prefs.page"
					},
					{
						key: "user",
						type: "boolean",
						label: ".prefs.user"
					},
					{
						key: "file",
						type: "boolean",
						label: ".prefs.file"
					},
					{
						key: "diff",
						type: "boolean",
						label: ".prefs.diff",
						help: ".prefs.diffHelp"
					},
					{
						key: "delay",
						type: "number",
						label: ".prefs.delay"
					}
				]
			}
		});
		e.plugin(te, { delay: () => n.get("delay") });
		for (let t of Object.keys($)) {
			let r, i = (n) => {
				r?.dispose(), r = n ? e.plugin($[t]) : void 0;
			};
			i(n.get(t)), n.watch(t, i);
		}
		e.plugin(r), e.plugin(i), e.plugin(a);
	}
};
//#endregion
export { ne as default };

//# sourceMappingURL=index.mjs.map