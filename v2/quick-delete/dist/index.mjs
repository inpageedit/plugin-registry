//#region ../../node_modules/.pnpm/jsx-dom@8.1.6/node_modules/jsx-dom/index.js
var e = Object.keys;
function t(e) {
	return typeof e == "boolean";
}
function n(e) {
	return e && typeof e.nodeType == "number";
}
function r(e) {
	return typeof e == "string";
}
function i(e) {
	return typeof e == "number";
}
function a(e) {
	return typeof e == "object" ? e !== null : o(e);
}
function o(e) {
	return typeof e == "function";
}
function s(e) {
	return !!(e && e.isComponent);
}
function c(e) {
	return a(e) && typeof e.length == "number" && typeof e.nodeType != "number";
}
function l(t, n) {
	if (t) for (let r of e(t)) n(t[r], r);
}
function u(e) {
	return a(e) && "current" in e;
}
var d = {
	animationIterationCount: 0,
	borderImageOutset: 0,
	borderImageSlice: 0,
	borderImageWidth: 0,
	boxFlex: 0,
	boxFlexGroup: 0,
	boxOrdinalGroup: 0,
	columnCount: 0,
	columns: 0,
	flex: 0,
	flexGrow: 0,
	flexPositive: 0,
	flexShrink: 0,
	flexNegative: 0,
	flexOrder: 0,
	gridArea: 0,
	gridRow: 0,
	gridRowEnd: 0,
	gridRowSpan: 0,
	gridRowStart: 0,
	gridColumn: 0,
	gridColumnEnd: 0,
	gridColumnSpan: 0,
	gridColumnStart: 0,
	fontWeight: 0,
	lineClamp: 0,
	lineHeight: 0,
	opacity: 0,
	order: 0,
	orphans: 0,
	tabSize: 0,
	widows: 0,
	zIndex: 0,
	zoom: 0,
	fillOpacity: 0,
	floodOpacity: 0,
	stopOpacity: 0,
	strokeDasharray: 0,
	strokeDashoffset: 0,
	strokeMiterlimit: 0,
	strokeOpacity: 0,
	strokeWidth: 0
};
function f(e, t) {
	return e + t.charAt(0).toUpperCase() + t.substring(1);
}
var p = [
	"Webkit",
	"ms",
	"Moz",
	"O"
];
e(d).forEach((e) => {
	p.forEach((t) => {
		d[f(t, e)] = 0;
	});
});
var m = Symbol.for("jsx-dom:type"), h = /*#__PURE__*/ (function(e) {
	return e.ShadowRoot = "ShadowRoot", e;
})(h || {});
function g(e) {
	return e != null && e[m] === h.ShadowRoot;
}
var _ = "http://www.w3.org/2000/svg", v = "http://www.w3.org/1999/xlink", y = "http://www.w3.org/XML/1998/namespace";
function b(e) {
	return !t(e) && e != null;
}
function x(t) {
	return Array.isArray(t) ? t.map(x).filter(Boolean).join(" ") : a(t) ? Symbol.iterator in t ? x(Array.from(t)) : e(t).filter((e) => t[e]).join(" ") : b(t) ? "" + t : "";
}
var S = {
	animate: 0,
	circle: 0,
	clipPath: 0,
	defs: 0,
	desc: 0,
	ellipse: 0,
	feBlend: 0,
	feColorMatrix: 0,
	feComponentTransfer: 0,
	feComposite: 0,
	feConvolveMatrix: 0,
	feDiffuseLighting: 0,
	feDisplacementMap: 0,
	feDistantLight: 0,
	feFlood: 0,
	feFuncA: 0,
	feFuncB: 0,
	feFuncG: 0,
	feFuncR: 0,
	feGaussianBlur: 0,
	feImage: 0,
	feMerge: 0,
	feMergeNode: 0,
	feMorphology: 0,
	feOffset: 0,
	fePointLight: 0,
	feSpecularLighting: 0,
	feSpotLight: 0,
	feTile: 0,
	feTurbulence: 0,
	filter: 0,
	foreignObject: 0,
	g: 0,
	image: 0,
	line: 0,
	linearGradient: 0,
	marker: 0,
	mask: 0,
	metadata: 0,
	path: 0,
	pattern: 0,
	polygon: 0,
	polyline: 0,
	radialGradient: 0,
	rect: 0,
	stop: 0,
	svg: 0,
	switch: 0,
	symbol: 0,
	text: 0,
	textPath: 0,
	tspan: 0,
	use: 0,
	view: 0
}, C = /^(a(ll|t|u)|base[FP]|c(al|lipPathU|on)|di|ed|ex|filter[RU]|g(lyphR|r)|ke|l(en|im)|ma(rker[HUW]|s)|n|pat|pr|point[^e]|re[^n]|s[puy]|st[^or]|ta|textL|vi|xC|y|z)/;
function w(e, t, n) {
	t = {
		...t,
		children: n
	};
	let r = new e(t), i = r.render();
	return "ref" in t && E(t.ref, r), i;
}
function T(e, t) {
	let { children: n, ...i } = t;
	!i.namespaceURI && S[e] === 0 && (i = {
		...i,
		namespaceURI: _
	});
	let c;
	if (r(e)) {
		if (c = i.namespaceURI ? document.createElementNS(i.namespaceURI, e) : document.createElement(e), F(i, c), D(n, c), c instanceof window.HTMLSelectElement && i.value != null) if (i.multiple === !0 && Array.isArray(i.value)) {
			let e = i.value.map((e) => String(e));
			c.querySelectorAll("option").forEach((t) => t.selected = e.includes(t.value));
		} else c.value = i.value;
		E(i.ref, c);
	} else if (o(e)) a(e.defaultProps) && (i = {
		...e.defaultProps,
		...i
	}), c = s(e) ? w(e, i, n) : e({
		...i,
		children: n
	});
	else throw TypeError(`Invalid JSX element type: ${e}`);
	return c;
}
function E(e, t) {
	u(e) ? e.current = t : o(e) && e(t);
}
function D(e, t) {
	if (c(e)) O(e, t);
	else if (r(e) || i(e)) k(document.createTextNode(e), t);
	else if (e === null) k(document.createComment(""), t);
	else if (n(e)) k(e, t);
	else if (g(e)) {
		let n = t.attachShadow(e.attr);
		D(e.children, n), E(e.ref, n);
	}
}
function O(e, t) {
	for (let n of [...e]) D(n, t);
	return t;
}
function k(e, t) {
	t instanceof window.HTMLTemplateElement ? t.content.appendChild(e) : t.appendChild(e);
}
function A(e, t) {
	return e.replace(/[A-Z]/g, (e) => t + e.toLowerCase());
}
function j(e, t) {
	t == null || t === !1 || (Array.isArray(t) ? t.forEach((t) => j(e, t)) : r(t) ? e.setAttribute("style", t) : a(t) && l(t, (t, n) => {
		n.indexOf("-") === 0 ? e.style.setProperty(n, t) : i(t) && d[n] !== 0 ? e.style[n] = t + "px" : e.style[n] = t;
	}));
}
function M(e, t, n) {
	switch (e) {
		case "xlinkActuate":
		case "xlinkArcrole":
		case "xlinkHref":
		case "xlinkRole":
		case "xlinkShow":
		case "xlinkTitle":
		case "xlinkType":
			P(n, v, A(e, ":"), t);
			return;
		case "xmlnsXlink":
			N(n, A(e, ":"), t);
			return;
		case "xmlBase":
		case "xmlLang":
		case "xmlSpace":
			P(n, y, A(e, ":"), t);
			return;
	}
	switch (e) {
		case "htmlFor":
			N(n, "for", t);
			return;
		case "dataset":
			l(t, (e, t) => {
				e != null && (n.dataset[t] = e);
			});
			return;
		case "innerHTML":
		case "innerText":
		case "textContent":
			b(t) && (n[e] = t);
			return;
		case "dangerouslySetInnerHTML":
			a(t) && (n.innerHTML = t.__html);
			return;
		case "value":
			if (t == null || n instanceof window.HTMLSelectElement) return;
			if (n instanceof window.HTMLTextAreaElement) {
				n.value = t;
				return;
			}
			break;
		case "spellCheck":
			n.spellcheck = t;
			return;
		case "class":
		case "className":
			o(t) ? t(n) : N(n, "class", x(t));
			return;
		case "ref":
		case "namespaceURI": return;
		case "style":
			j(n, t);
			return;
		case "on":
		case "onCapture":
			l(t, (t, r) => {
				n.addEventListener(r, t, e === "onCapture");
			});
			return;
	}
	if (o(t)) {
		if (e[0] === "o" && e[1] === "n") {
			let r = e.toLowerCase(), i = r.endsWith("capture");
			if (r === "ondoubleclick" ? r = "ondblclick" : i && r === "ondoubleclickcapture" && (r = "ondblclickcapture"), !i && n[r] === null) n[r] = t;
			else if (i) n.addEventListener(r.substring(2, r.length - 7), t, !0);
			else {
				let i;
				i = r in window ? r.substring(2) : r[2] + e.slice(3), n.addEventListener(i, t);
			}
		}
	} else a(t) ? n[e] = t : t === !0 ? N(n, e, "") : t !== !1 && t != null && (n instanceof SVGElement && !C.test(e) ? N(n, A(e, "-"), t) : N(n, e, t));
}
function N(e, t, n) {
	e.setAttribute(t, n);
}
function P(e, t, n, r) {
	e.setAttributeNS(t, n, r);
}
function F(t, n) {
	for (let r of e(t)) M(r, t[r], n);
	return n;
}
function I(e) {
	let t = new Text();
	Object.defineProperty(t, "toString", { value() {
		return this.textContent;
	} });
	function n(e) {
		t.textContent = e;
	}
	return e != null && n(e), [t, n];
}
var L = {
	title: "Batch Delete",
	noPermission: "No permission",
	preferencesTitle: "Quick delete options",
	defaultReason: "Default delete reason for quick delete",
	titlesHint: "Enter the titles of the pages you want to delete, one per line.",
	reasonHint: "Enter the reason for deletion.",
	deleteTalk: "Delete talk pages, if exists",
	delete: "Delete",
	deleting: "Deleting...",
	cancelHint: "Cancel will stop subsequent deletions (effective after the current request finishes).",
	progress: "Progress",
	remaining: "remaining",
	current: "Current",
	log: "Log (appended in time order)",
	cancelled: "Cancelled",
	delayInterrupted: "Delay interrupted; stopping subsequent deletions.",
	stopped: "Cancelled: subsequent deletions stopped (effective after the current request finishes).",
	result: "Deletion Result",
	deleted: "Deleted",
	unprocessed: "Unprocessed",
	retryPrefix: "Titles for",
	retryItems: "failed + unprocessed",
	retrySuffix: "items have been refilled into the input. Click Delete to retry.",
	failureDetails: "Failure details",
	unprocessedDetails: "Unprocessed (usually due to cancellation)"
}, R = {
	title: "一括削除",
	noPermission: "ページを削除する権限がありません。",
	preferencesTitle: "クイック削除の設定",
	defaultReason: "既定の削除理由",
	titlesHint: "削除するページ名を1行に1つずつ入力してください。",
	reasonHint: "削除理由を入力してください。",
	deleteTalk: "対応するノートページがあれば併せて削除する",
	delete: "削除",
	deleting: "削除中…",
	cancelHint: "キャンセルすると、現在のリクエストが完了した時点で以降の削除を中止します。",
	progress: "進捗",
	remaining: "残り",
	current: "現在のページ",
	log: "削除ログ（古い順）",
	cancelled: "キャンセルしました",
	delayInterrupted: "待機を中断しました。以降のページは削除しません。",
	stopped: "キャンセルしました。以降のページは削除しません。",
	result: "削除結果",
	deleted: "削除済み",
	unprocessed: "未処理",
	retryPrefix: "入力欄に",
	retryItems: "削除に失敗したページと未処理のページ",
	retrySuffix: "の名前を戻しました。「削除」をクリックすると再試行できます。",
	failureDetails: "失敗の詳細",
	unprocessedDetails: "未処理のページ（主にキャンセルによるもの）"
}, z = {
	title: "批量删除",
	noPermission: "你没有删除页面的权限。",
	preferencesTitle: "快速删除设置",
	defaultReason: "默认删除理由",
	titlesHint: "请输入要删除的页面标题，每行一个。",
	reasonHint: "请输入删除理由。",
	deleteTalk: "同时删除对应的讨论页（如果存在）",
	delete: "删除",
	deleting: "正在删除…",
	cancelHint: "点击取消后，当前请求完成时将停止后续删除。",
	progress: "进度",
	remaining: "剩余",
	current: "当前页面",
	log: "删除日志（按时间顺序）",
	cancelled: "已取消",
	delayInterrupted: "等待已中断，后续页面不会被删除。",
	stopped: "已取消，后续页面不会被删除。",
	result: "删除结果",
	deleted: "已删除",
	unprocessed: "未处理",
	retryPrefix: "已将",
	retryItems: "删除失败和未处理",
	retrySuffix: "的页面标题重新填入输入框。点击“删除”即可重试。",
	failureDetails: "失败详情",
	unprocessedDetails: "未处理的页面（通常因操作被取消）"
}, B = {
	title: "批次刪除",
	noPermission: "你沒有刪除頁面的權限。",
	preferencesTitle: "快速刪除設定",
	defaultReason: "預設刪除理由",
	titlesHint: "請輸入要刪除的頁面標題，每行一個。",
	reasonHint: "請輸入刪除理由。",
	deleteTalk: "同時刪除對應的討論頁（若有）",
	delete: "刪除",
	deleting: "正在刪除…",
	cancelHint: "按下取消後，目前的請求完成時將停止後續刪除。",
	progress: "進度",
	remaining: "剩餘",
	current: "目前頁面",
	log: "刪除日誌（按時間順序）",
	cancelled: "已取消",
	delayInterrupted: "等待已中斷，後續頁面不會被刪除。",
	stopped: "已取消，後續頁面不會被刪除。",
	result: "刪除結果",
	deleted: "已刪除",
	unprocessed: "未處理",
	retryPrefix: "已將",
	retryItems: "刪除失敗及未處理",
	retrySuffix: "的頁面標題重新填入輸入框。按一下「刪除」即可重試。",
	failureDetails: "失敗詳情",
	unprocessedDetails: "未處理的頁面（通常因操作被取消）"
}, V = () => {
	let e = /* @__PURE__ */ Error("Aborted");
	return e.name = "AbortError", e;
}, H = (e) => new Promise((t) => setTimeout(t, e)), U = (e, t) => t ? t.aborted ? Promise.reject(V()) : new Promise((n, r) => {
	let i = setTimeout(() => {
		t.removeEventListener("abort", a), n();
	}, e), a = () => {
		clearTimeout(i), t.removeEventListener("abort", a), r(V());
	};
	t.addEventListener("abort", a, { once: !0 });
}) : H(e), W = (e) => e.object({ reason: e.string().default("[IPE-NEXT] Quick delete") }), G = class {
	static {
		this.inject = ["modal", "currentPage"];
	}
	constructor(e) {
		this.ctx = e, this._modal = null, e.set("quickDelete", this), e.i18n.define("quickDelete", {
			en: L,
			ja: R,
			"zh-hans": z,
			"zh-hant": B
		}), this.prefs = e.preferences.define("quickDelete", {
			schema: W(e.Schema),
			form: {
				category: "editor",
				title: ".preferencesTitle",
				fields: [{
					key: "reason",
					type: "text",
					label: ".defaultReason"
				}]
			}
		}), e.inject(["toolbox"], (e) => this.injectToolbox(e)), e.inject(["analytics"], (e) => {
			e.on("quick-delete/delete-one", (t) => {
				e.analytics.addEvent("quick-delete", "delete-one", t.wikiPage.title);
			});
		});
	}
	showModal(e) {
		this._modal && this._modal.close(), e = {
			titles: [],
			deleteReason: this.prefs.get("reason") || "",
			...e
		}, this.ctx.emit("quick-delete/init-options", { options: e });
		let t = this.ctx.modal.show({
			title: this.ctx.$(".title"),
			sizeClass: "dialog"
		}), n = /* @__PURE__ */ T("textarea", {
			name: "titles",
			id: "titles",
			rows: 10,
			placeholder: this.ctx.$(".titlesHint"),
			children: [e.titles.join("\n"), "\n"]
		}), r = /* @__PURE__ */ T("form", {
			className: "ipe-quickDelete-modal",
			style: {
				display: "grid",
				gap: "1rem"
			},
			children: [
				/* @__PURE__ */ T("div", {
					className: "ipe-input-box",
					children: [/* @__PURE__ */ T("label", {
						htmlFor: "titles",
						children: this.ctx.$(".titlesHint")
					}), n]
				}),
				/* @__PURE__ */ T("div", {
					className: "ipe-input-box",
					children: [/* @__PURE__ */ T("label", {
						htmlFor: "reason",
						children: this.ctx.$("std.reason")
					}), /* @__PURE__ */ T("input", {
						type: "text",
						name: "reason",
						id: "reason",
						value: e.deleteReason,
						placeholder: this.ctx.$(".reasonHint")
					})]
				}),
				/* @__PURE__ */ T("div", {
					className: "ipe-input-box",
					children: /* @__PURE__ */ T("label", {
						className: "ipe-checkbox",
						children: [/* @__PURE__ */ T("input", {
							type: "checkbox",
							id: "deletetalk",
							name: "deletetalk"
						}), /* @__PURE__ */ T("span", { children: this.ctx.$(".deleteTalk") })]
					})
				})
			]
		});
		return t.setContent(r), t.setButtons([{
			label: this.ctx.$("std.cancel"),
			method: () => {
				t.close();
			}
		}, {
			label: this.ctx.$(".delete"),
			className: "ipe-is-danger",
			method: async () => {
				let e = new FormData(r), i = e.get("titles"), a = e.get("reason"), o = e.get("deletetalk") === "on", s = Array.from(new Set(i.split("\n").map((e) => e.trim()).filter(Boolean)));
				n.value = s.join("\n") + "\n";
				let c = s.length;
				if (c === 0) return;
				t.setLoadingState(!0);
				let l = new AbortController(), u = [], d = [], f = !1, p = this.ctx.modal.show({
					title: this.ctx.$(".deleting"),
					closeIcon: !1,
					outSideClose: !1,
					sizeClass: "dialog",
					buttons: [{
						id: "abort-delete-button",
						label: this.ctx.$("std.cancel"),
						className: "ipe-is-danger ipe-is-text",
						method: () => {
							f = !0, l.abort();
						}
					}]
				}), [m, h] = I("0"), [g, _] = I("-"), [v, y] = I("0"), [b, x] = I("0"), [S, C] = I(c.toString()), [w, E] = I(this.ctx.$(".cancelHint")), D = /* @__PURE__ */ T("ul", { style: { margin: "0.25rem 0 0 1.25rem" } }), O = (e, t, n) => {
					let r = /* @__PURE__ */ T("li", { children: [
						/* @__PURE__ */ T("span", {
							style: { color: e === "success" ? "var(--ipe-color-success)" : e === "fail" ? "var(--ipe-color-danger)" : "var(--ipe-color-muted)" },
							children: e === "success" ? "✔ " : e === "fail" ? "✖ " : "• "
						}),
						/* @__PURE__ */ T("strong", { children: t }),
						n ? /* @__PURE__ */ T("span", { children: [" — ", n] }) : null
					] });
					D.appendChild(r);
				};
				p.setContent(/* @__PURE__ */ T("div", {
					className: "ipe-prose",
					style: {
						display: "grid",
						gap: "0.75rem"
					},
					children: [
						/* @__PURE__ */ T("div", { children: [
							/* @__PURE__ */ T("div", { children: [
								this.ctx.$(".progress"),
								" ",
								/* @__PURE__ */ T("strong", { children: m }),
								" /",
								" ",
								/* @__PURE__ */ T("strong", { children: c }),
								" (",
								this.ctx.$(".remaining"),
								" ",
								/* @__PURE__ */ T("strong", { children: S }),
								")"
							] }),
							/* @__PURE__ */ T("div", {
								style: "margin-top: 0.25rem;",
								children: [
									this.ctx.$(".current"),
									": ",
									/* @__PURE__ */ T("code", { children: g })
								]
							}),
							/* @__PURE__ */ T("div", {
								style: "margin-top: 0.25rem; color: var(--ipe-color-muted);",
								children: w
							})
						] }),
						/* @__PURE__ */ T("div", {
							style: "display: flex; gap: 1rem; flex-wrap: wrap;",
							children: [/* @__PURE__ */ T("div", { children: [
								this.ctx.$("std.success"),
								":",
								" ",
								/* @__PURE__ */ T("strong", {
									style: "color: var(--ipe-color-success);",
									children: v
								})
							] }), /* @__PURE__ */ T("div", { children: [
								this.ctx.$("std.failed"),
								":",
								" ",
								/* @__PURE__ */ T("strong", {
									style: "color: var(--ipe-color-danger);",
									children: b
								})
							] })]
						}),
						/* @__PURE__ */ T("div", { children: [/* @__PURE__ */ T("div", {
							style: "color: var(--ipe-color-muted);",
							children: [this.ctx.$(".log"), ":"]
						}), D] })
					]
				}));
				let k = s.slice();
				for (C(k.length.toString()); k.length;) {
					let e = k[0];
					if (_(e), l.signal.aborted) break;
					try {
						await this.deleteOne(e, a, o), u.push(e), y(u.length.toString()), O("success", e);
					} catch (t) {
						d.push({
							title: e,
							error: t
						}), x(d.length.toString()), O("fail", e, t?.message || String(t));
					} finally {
						k.shift(), h((c - k.length).toString()), C(k.length.toString());
					}
					if (k.length) try {
						await U(1e3, l.signal);
					} catch {
						O("info", this.ctx.$(".cancelled"), this.ctx.$(".delayInterrupted"));
						break;
					}
				}
				let A = k.slice(), j = Array.from(/* @__PURE__ */ new Set([...d.map((e) => e.title), ...A]));
				n.value = j.join("\n") + (j.length ? "\n" : ""), t.setLoadingState(!1), p.setTitle(this.ctx.$(".result")), p.removeButton("abort-delete-button"), f && E(this.ctx.$(".stopped")), p.setContent(/* @__PURE__ */ T("div", {
					className: "ipe-prose",
					style: {
						display: "grid",
						gap: "0.75rem"
					},
					children: [
						/* @__PURE__ */ T("div", {
							style: "display: flex; gap: 1rem; flex-wrap: wrap;",
							children: [
								/* @__PURE__ */ T("div", { children: [
									this.ctx.$(".deleted"),
									":",
									" ",
									/* @__PURE__ */ T("strong", {
										style: "color: var(--ipe-color-success);",
										children: u.length
									})
								] }),
								/* @__PURE__ */ T("div", { children: [
									this.ctx.$("std.failed"),
									":",
									" ",
									/* @__PURE__ */ T("strong", {
										style: "color: var(--ipe-color-danger);",
										children: d.length
									})
								] }),
								/* @__PURE__ */ T("div", { children: [
									this.ctx.$(".unprocessed"),
									":",
									" ",
									/* @__PURE__ */ T("strong", {
										style: "color: var(--ipe-color-warning);",
										children: A.length
									})
								] })
							]
						}),
						d.length || A.length ? /* @__PURE__ */ T("div", {
							style: "color: var(--ipe-color-muted);",
							children: [
								this.ctx.$(".retryPrefix"),
								" ",
								/* @__PURE__ */ T("strong", { children: this.ctx.$(".retryItems") }),
								" ",
								this.ctx.$(".retrySuffix")
							]
						}) : null,
						d.length ? /* @__PURE__ */ T("div", { children: [/* @__PURE__ */ T("div", {
							style: "color: var(--ipe-color-danger);",
							children: [this.ctx.$(".failureDetails"), ":"]
						}), /* @__PURE__ */ T("ul", {
							style: { margin: "0.25rem 0 0 1.25rem" },
							children: d.map(({ title: e, error: t }) => /* @__PURE__ */ T("li", { children: [/* @__PURE__ */ T("strong", { children: e }), /* @__PURE__ */ T("div", {
								style: "color: var(--ipe-color-muted);",
								children: t?.message || String(t)
							})] }, e))
						})] }) : null,
						A.length ? /* @__PURE__ */ T("div", { children: [/* @__PURE__ */ T("div", {
							style: "color: var(--ipe-color-warning);",
							children: [this.ctx.$(".unprocessedDetails"), ":"]
						}), /* @__PURE__ */ T("ul", {
							style: { margin: "0.25rem 0 0 1.25rem" },
							children: A.map((e) => /* @__PURE__ */ T("li", { children: /* @__PURE__ */ T("strong", { children: e }) }, e))
						})] }) : null
					]
				})), p.setButtons([{
					label: this.ctx.$("std.ok"),
					className: "ipe-is-primary",
					method: () => {
						p.close();
					}
				}]);
			}
		}]), this.ctx.emit("quick-delete/show-modal", {
			modal: t,
			options: e
		}), this._modal = t, t.on(t.Event.Close, () => {
			this._modal = null;
		}), t;
	}
	async deleteOne(e, t, n) {
		let r = this.ctx.wikiPage.newBlankPage({ title: e }), i = await r.delete(t, { deletetalk: n });
		return this.ctx.emit("quick-delete/delete-one", {
			wikiPage: r,
			reason: t,
			deletetalk: n
		}), i;
	}
	injectToolbox(e) {
		let t = this.ctx.currentPage.wikiTitle, n = this.ctx.wiki.hasRight("delete"), r = t && t.getNamespaceId() >= 0;
		e.toolbox.addButton({
			id: "quick-delete",
			group: "group2",
			icon: /* @__PURE__ */ T("svg", {
				xmlns: "http://www.w3.org/2000/svg",
				width: "24",
				height: "24",
				viewBox: "0 0 24 24",
				fill: "none",
				stroke: "currentColor",
				"stroke-width": "2",
				"stroke-linecap": "round",
				"stroke-linejoin": "round",
				class: "ipe-icon ipe-icon--trash",
				children: [
					/* @__PURE__ */ T("path", {
						stroke: "none",
						d: "M0 0h24v24H0z",
						fill: "none"
					}),
					/* @__PURE__ */ T("path", { d: "M4 7l16 0" }),
					/* @__PURE__ */ T("path", { d: "M10 11l0 6" }),
					/* @__PURE__ */ T("path", { d: "M14 11l0 6" }),
					/* @__PURE__ */ T("path", { d: "M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2 -2l1 -12" }),
					/* @__PURE__ */ T("path", { d: "M9 7v-3a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v3" })
				]
			}),
			disabled: !n,
			tooltip: () => this.ctx.$(n ? ".title" : ".noPermission"),
			onClick: () => {
				this.showModal({ titles: t && r ? [t.getPrefixedText()] : [] });
			}
		});
	}
};
//#endregion
export { G as PluginQuickDelete };

//# sourceMappingURL=index.mjs.map