var e = {
	title: "Toolbox layout",
	description: "Drag the toolbox's + button anywhere on the screen: it stays where you let go, and the buttons open towards the middle of the screen.",
	orderHint: "Drag ⠿ to reorder, or into the other list. The top of a list is the button farthest from the toggler; changes apply at once.",
	groups: {
		group1: "Column",
		group2: "Row"
	},
	drag: "Drag to move",
	color: "Button colour",
	notLoaded: "Not loaded",
	forget: "Forget",
	reset: "Reset layout",
	spread: "Spread out when there is room",
	spreadHelp: {
		off: "Buttons form an L, by the corner the toolbox is in.",
		on: "Along an edge with room on both sides, the two groups open to either side of the toggler; near a corner they form an L."
	},
	restoreColor: "Restore the default colour"
}, t = {
	title: "工具盒布局",
	description: "按住工具盒的 + 按钮可以拖到屏幕任意位置，松手就停在那里；按钮总是朝屏幕中间展开。",
	orderHint: "按住 ⠿ 拖动排序，也可以拖到另一组。列表最上面是离开关最远的按钮，改动立即生效。",
	groups: {
		group1: "竖排",
		group2: "横排"
	},
	drag: "拖动",
	color: "按钮颜色",
	notLoaded: "未加载",
	forget: "忘记",
	reset: "恢复默认布局",
	spread: "空间足够时摊开",
	spreadHelp: {
		off: "按所在角落排成 L 形。",
		on: "贴着一条边、两侧都放得下时，两组按钮分到开关两侧；靠近角落时仍排成 L 形。"
	},
	restoreColor: "恢复默认颜色"
}, n = {
	title: "工具盒佈局",
	description: "按住工具盒的 + 按鈕可以拖到螢幕任意位置，鬆手就停在那裡；按鈕總是朝螢幕中間展開。",
	orderHint: "按住 ⠿ 拖動排序，也可以拖到另一組。清單最上面是離開關最遠的按鈕，改動立即生效。",
	groups: {
		group1: "直排",
		group2: "橫排"
	},
	drag: "拖動",
	color: "按鈕顏色",
	notLoaded: "未載入",
	forget: "忘記",
	reset: "恢復預設佈局",
	spread: "空間足夠時攤開",
	spreadHelp: {
		off: "按所在角落排成 L 形。",
		on: "貼著一條邊、兩側都放得下時，兩組按鈕分到開關兩側；靠近角落時仍排成 L 形。"
	},
	restoreColor: "恢復預設顏色"
}, r = {
	stiffness: 1600,
	damping: 80
}, i = {
	stiffness: 400,
	damping: 40
};
function a(e, t, n, r) {
	let i = e.v + (r.stiffness * (t - e.x) - r.damping * e.v) * n;
	return {
		x: e.x + i * n,
		v: i
	};
}
function o(e, t) {
	return Math.abs(e.x - t) < .5 && Math.abs(e.v) < 20;
}
function s(e, t, n, r) {
	return `${t < r / 2 ? "top" : "bottom"}-${e < n / 2 ? "left" : "right"}`;
}
function c(e, t = .4, n = 24) {
	let r = 1 / 600, i = [], o = {
		x: 0,
		v: 0
	}, s = 0;
	for (let c = 0; c <= n; c++) {
		let l = t * c / n;
		for (; s < l;) o = a(o, 1, r, e), s += r;
		i.push(String(Math.round((c === n ? 1 : o.x) * 1e3) / 1e3));
	}
	return `linear(${i.join(", ")})`;
}
function l(e, t, n) {
	let r = new Map(t.map((e) => [e.id, e])), i = new Set(e.map((e) => e.id));
	return [...e.filter((e) => e.group === n).map((e) => ({
		...e,
		name: r.get(e.id)?.name ?? e.name,
		loaded: r.has(e.id)
	})), ...t.filter((e) => e.group === n && !i.has(e.id)).map((e) => ({
		...e,
		loaded: !0
	}))];
}
function u(e, t, n, r) {
	let i = Math.min(e.left, t - e.right);
	if (Math.min(e.top, n - e.bottom) <= i) {
		if (e.left >= r.group2 && t - e.right >= r.group1) return "row";
	} else if (e.top >= r.group1 && n - e.bottom >= r.group2) return "column";
}
function d(e) {
	let t = (t) => {
		let n = parseInt(e.slice(t, t + 2), 16) / 255;
		return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
	}, n = .2126 * t(1) + .7152 * t(3) + .0722 * t(5);
	return (n + .05) / .05 > 1.05 / (n + .05) ? "#000" : "#fff";
}
//#endregion
//#region src/spinner.ts
var f = 1500, p = 1.2, m = 6 * Math.PI, h = .05, g = 3e3, _ = 1.2, v = 40, y = {
	stiffness: 40,
	damping: 2 * Math.sqrt(40)
};
function b(e, t) {
	let n = 0, r = 0, i, o, s = 0, c = {
		x: 0,
		v: 0
	}, l, u = 0, d = 0, b = [], x = () => u !== 0;
	function S() {
		b = [...e.querySelectorAll(".ipe-toolbox__group")], e.classList.add("tbp-is-spinning"), c = {
			x: 0,
			v: 0
		}, l = void 0, d = performance.now(), u = requestAnimationFrame(w);
	}
	function C() {
		cancelAnimationFrame(u), u = 0;
		for (let e of b) e.style.rotate = "", e.style.transformOrigin = "";
		b = [], e.classList.remove("tbp-is-spinning");
	}
	function w(e) {
		let n = Math.min((e - d) / 1e3, 1 / 30);
		if (d = e, l === void 0) c = {
			x: c.x + c.v * n,
			v: c.v * Math.exp(-n / _)
		}, Math.abs(c.v) < v && (l = (c.v >= 0 ? Math.ceil(c.x / 360) : Math.floor(c.x / 360)) * 360);
		else {
			for (let e = 0; e < 4; e++) c = a(c, l, n / 4, y);
			if (Math.abs(c.x - l) < .5 && Math.abs(c.v) < 5) return C();
		}
		let r = t.offsetLeft + t.offsetWidth / 2, i = t.offsetTop + t.offsetHeight / 2;
		for (let e of b) e.style.transformOrigin = `${r - e.offsetLeft}px ${i - e.offsetTop}px`, e.style.rotate = `${c.x}deg`;
		u = requestAnimationFrame(w);
	}
	return {
		active: x,
		feed(e) {
			let t = {
				t: e.timeStamp,
				x: e.clientX,
				y: e.clientY
			}, a = i;
			if (i = t, !a) return;
			let u = (t.t - a.t) / 1e3;
			if (u < .004) return;
			let d = {
				x: (t.x - a.x) / u,
				y: (t.y - a.y) / u
			}, _ = o;
			if (o = _ ? {
				x: (_.x + d.x) / 2,
				y: (_.y + d.y) / 2
			} : d, !_) return;
			let v = Math.hypot(o.x, o.y), y = Math.hypot(o.x - _.x, o.y - _.y);
			if (s += _.x * o.y - _.y * o.x, !x()) {
				if (v < f) {
					let e = Math.max(0, n - u);
					r = n ? r * e / n : 0, n = e;
					return;
				}
				let e = Math.atan2(o.y, o.x) - Math.atan2(_.y, _.x);
				if (r += Math.abs(Math.atan2(Math.sin(e), Math.cos(e))), n += u, n < p || r < m) return;
				S();
			}
			l = void 0;
			let b = s < 0 ? -1 : 1;
			c.v = Math.max(-3e3, Math.min(g, c.v + b * h * y));
		},
		release() {
			n = 0, r = 0, s = 0, i = void 0, o = void 0;
		},
		dispose: C
	};
}
//#endregion
//#region src/index.ts
var x = "toolboxPlus", S = [
	"bottom-right",
	"bottom-left",
	"top-right",
	"top-left"
], C = 32, w = 8, ee = 5, T = {
	name: "toolbox-plus",
	inject: [
		"toolbox",
		"preferences",
		"i18n"
	],
	apply(f) {
		let p = f.toolbox;
		f.i18n.define(x, {
			en: e,
			"zh-hans": t,
			"zh-hant": n
		});
		let m = f.preferences.define(x, {
			schema: f.Schema.object({
				corner: f.Schema.union(S).default("bottom-right"),
				offsetX: f.Schema.natural().default(C),
				offsetY: f.Schema.natural().default(C),
				order: f.Schema.array(f.Schema.object({
					id: f.Schema.string().required(),
					group: f.Schema.union(["group1", "group2"]).required(),
					name: f.Schema.string().default("")
				})).default([]),
				colors: f.Schema.dict(f.Schema.string()).default({}),
				spread: f.Schema.boolean().default(!1)
			}),
			form: {
				category: "general",
				index: -69,
				title: ".title",
				description: ".description",
				fields: [{
					key: "spread",
					type: "boolean",
					label: ".spread",
					help: {
						false: ".spreadHelp.off",
						true: ".spreadHelp.on"
					}
				}]
			}
		}), h = [];
		function g(e) {
			for (let e of h) e();
			let t = {
				group1: 0,
				group2: 0
			};
			h = e.map(({ id: e, group: n }) => p.arrange(e, {
				group: n,
				index: -1e6 + t[n]++
			}));
		}
		f.effect(() => () => {
			for (let e of h) e();
		});
		let _ = matchMedia("(prefers-reduced-motion: reduce)"), v = c(i), y, T, E, D = m.get("corner"), O = {
			x: m.get("offsetX"),
			y: m.get("offsetY")
		};
		function k(e) {
			e.dataset.tbpCorner = D, e.style.setProperty("--tbp-x", `${O.x}px`), e.style.setProperty("--tbp-y", `${O.y}px`);
			let t = m.get("spread") ? A() : void 0;
			t ? e.dataset.tbpSpread = t : delete e.dataset.tbpSpread;
		}
		function A() {
			let e = P(), t = E.offsetWidth, n = parseFloat(getComputedStyle(y).fontSize), r = (e) => {
				let t = y.querySelectorAll(`.ipe-toolbox__group--${e} > .ipe-toolbox__item`).length;
				return t ? (t * 2.75 - .5 + .375) * n + w : 0;
			};
			return u({
				left: e.x,
				top: e.y,
				right: e.x + t,
				bottom: e.y + t
			}, innerWidth, innerHeight, {
				group1: r("group1"),
				group2: r("group2")
			});
		}
		let j, M = 0, N = 0;
		function P() {
			let e = y.style.translate;
			y.style.translate = "";
			let t = E.getBoundingClientRect();
			return y.style.translate = e, {
				x: t.left,
				y: t.top
			};
		}
		function F() {
			if (!j) return;
			let e = P();
			y.style.translate = `${j.x.x - e.x}px ${j.y.x - e.y}px`;
		}
		function I(e) {
			if (M = 0, !j) return;
			let t = Math.min((e - N) / 1e3, 1 / 30);
			N = e;
			for (let e = 0; e < 4; e++) j.x = a(j.x, j.target.x, t / 4, j.spring), j.y = a(j.y, j.target.y, t / 4, j.spring);
			if (j.spring === i && o(j.x, j.target.x) && o(j.y, j.target.y)) {
				R();
				return;
			}
			F(), M = requestAnimationFrame(I);
		}
		function L() {
			M ||= (N = performance.now(), requestAnimationFrame(I));
		}
		function R() {
			cancelAnimationFrame(M), M = 0, j = void 0, y.style.translate = "", y.classList.remove("tbp-is-moving");
		}
		function z(e, t) {
			let n = [...y.querySelectorAll(".ipe-toolbox__item")], r = E.getBoundingClientRect(), a = new Map(n.map((e) => [e, U(e, r)])), o = j ?? {
				x: {
					x: r.left,
					v: 0
				},
				y: {
					x: r.top,
					v: 0
				}
			};
			if (D = e, O = t, k(y), m.get("corner") !== e && m.set("corner", e), m.get("offsetX") !== t.x && m.set("offsetX", t.x), m.get("offsetY") !== t.y && m.set("offsetY", t.y), _.matches) return R();
			let s = P();
			j = {
				x: o.x,
				y: o.y,
				target: s,
				spring: i
			}, y.classList.add("tbp-is-moving"), F(), T?.active() || B(a), L();
		}
		function B(e) {
			let t = E.getBoundingClientRect();
			for (let [n, r] of e) {
				let e = U(n, t), i = r.x - e.x, a = r.y - e.y;
				Math.abs(i) < 1 && Math.abs(a) < 1 || n.animate([{ translate: `${i}px ${a}px` }, { translate: "0 0" }], {
					duration: 400,
					easing: v
				});
			}
		}
		function V() {
			if (!y || !E || j) return;
			let e = y.dataset.tbpSpread, t = E.getBoundingClientRect(), n = [...y.querySelectorAll(".ipe-toolbox__item")], r = new Map(n.map((e) => [e, U(e, t)]));
			k(y), y.dataset.tbpSpread !== e && !_.matches && !T?.active() && B(r);
		}
		let H = new MutationObserver(V);
		function U(e, t) {
			let n = e.getBoundingClientRect();
			return {
				x: n.left - t.left,
				y: n.top - t.top
			};
		}
		let W, G = !1;
		function K(e) {
			if (e.button !== 0 || !E?.contains(e.target)) return;
			let t = E.getBoundingClientRect();
			W = {
				id: e.pointerId,
				x: e.clientX,
				y: e.clientY,
				grabX: e.clientX - t.left,
				grabY: e.clientY - t.top,
				dragging: !1,
				target: {
					x: t.left,
					y: t.top
				}
			};
		}
		function q(e) {
			if (!(!W || e.pointerId !== W.id)) {
				if (!W.dragging) {
					if (Math.hypot(e.clientX - W.x, e.clientY - W.y) < ee) return;
					W.dragging = !0, E.setPointerCapture(e.pointerId);
					let t = E.getBoundingClientRect();
					j = {
						x: j?.x ?? {
							x: t.left,
							v: 0
						},
						y: j?.y ?? {
							x: t.top,
							v: 0
						},
						target: {
							x: t.left,
							y: t.top
						},
						spring: r
					}, j.spring = r, y.classList.add("tbp-is-moving", "tbp-is-dragging");
				}
				W.target = {
					x: e.clientX - W.grabX,
					y: e.clientY - W.grabY
				}, j.target = W.target, _.matches || T?.feed(e), _.matches ? (j.x = {
					x: j.target.x,
					v: 0
				}, j.y = {
					x: j.target.y,
					v: 0
				}, F()) : L();
			}
		}
		function J(e) {
			if (!W || e.pointerId !== W.id) return;
			let t = W;
			if (W = void 0, T?.release(), y.classList.remove("tbp-is-dragging"), !t.dragging) return;
			G = !0;
			let n = E.getBoundingClientRect(), r = Y(t.target.x, w, innerWidth - n.width - w), i = Y(t.target.y, w, innerHeight - n.height - w), a = s(r + n.width / 2, i + n.height / 2, innerWidth, innerHeight);
			z(a, {
				x: Math.round(a.endsWith("left") ? r : innerWidth - r - n.width),
				y: Math.round(a.startsWith("top") ? i : innerHeight - i - n.height)
			});
		}
		function Y(e, t, n) {
			return Math.min(Math.max(e, t), Math.max(t, n));
		}
		function X(e) {
			G && (G = !1, e.stopPropagation(), e.preventDefault());
		}
		function ne(e) {
			y = e, E = e.querySelector(".ipe-toolbox__toggler") ?? void 0, E && (T = b(e, E), k(e), H.observe(e, {
				childList: !0,
				subtree: !0
			}), addEventListener("resize", V), e.addEventListener("pointerdown", K), e.addEventListener("click", X, !0), addEventListener("pointermove", q), addEventListener("pointerup", J), addEventListener("pointercancel", J));
		}
		f.effect(() => {
			let e = requestAnimationFrame(() => p.container && ne(p.container));
			return () => {
				cancelAnimationFrame(e), y && (R(), T?.dispose(), H.disconnect(), removeEventListener("resize", V), delete y.dataset.tbpCorner, delete y.dataset.tbpSpread, y.style.removeProperty("--tbp-x"), y.style.removeProperty("--tbp-y"), y.removeEventListener("pointerdown", K), y.removeEventListener("click", X, !0), removeEventListener("pointermove", q), removeEventListener("pointerup", J), removeEventListener("pointercancel", J));
			};
		}), g(m.get("order")), m.watch("order", (e) => g(e ?? [])), m.watch("spread", V);
		let Z = document.createElement("style");
		document.head.append(Z), f.effect(() => () => Z.remove());
		function Q(e) {
			Z.textContent = Object.entries(e).map(([e, t]) => `#ipe-edit-toolbox .ipe-toolbox-btn[data-id="${CSS.escape(e)}"] { --ipe-toolbox-btn-color: ${t} !important; color: ${d(t)} !important; }`).join("\n");
		}
		let $ = () => m.get("colors");
		Q($()), m.watch("colors", () => Q($())), f.inject(["preferencesUI"], (e) => {
			e.preferencesUI.customPanel(x, (t) => {
				let n = document.createElement("div");
				n.className = "tbp-layout", t.append(n);
				let r = (e) => y?.querySelector(`.ipe-toolbox-btn[data-id="${CSS.escape(e)}"]`);
				function i(t) {
					let n = document.createElement("div");
					n.className = "tbp-row", n.classList.toggle("tbp-row--missing", !t.loaded), n.dataset.id = t.id, n.dataset.name = t.name ?? "";
					let i = document.createElement("span");
					i.className = "tbp-row__handle", i.textContent = "⠿", i.title = e.$(`${x}.drag`), i.addEventListener("pointerdown", (e) => s(e, n));
					let o = document.createElement("span");
					o.className = "tbp-row__icon";
					let c = t.loaded ? r(t.id) : void 0;
					c && (o.append(...[...c.childNodes].map((e) => e.cloneNode(!0))), o.style.setProperty("--ipe-toolbox-btn-color", getComputedStyle(c).getPropertyValue("--ipe-toolbox-btn-color")));
					let l = document.createElement("span");
					if (l.className = "tbp-row__name", l.textContent = t.name || t.id, n.append(i, o, l), c) {
						let r = document.createElement("input");
						r.type = "color", r.title = r.ariaLabel = e.$(`${x}.color`), r.value = te(getComputedStyle(c).getPropertyValue("--ipe-toolbox-btn-color"));
						let i = $()[t.id];
						i && (o.style.color = d(i)), r.addEventListener("input", () => {
							o.style.setProperty("--ipe-toolbox-btn-color", r.value), o.style.color = d(r.value), s.hidden = !1, m.set("colors", {
								...$(),
								[t.id]: r.value
							});
						});
						let s = document.createElement("button");
						s.type = "button", s.className = "tbp-row__restore", s.textContent = "↺", s.title = s.ariaLabel = e.$(`${x}.restoreColor`), s.hidden = !i, s.addEventListener("click", () => {
							let { [t.id]: e, ...n } = $();
							m.set("colors", n).then(a);
						}), n.append(s, r);
					} else {
						let r = document.createElement("span");
						r.className = "tbp-row__tag", r.textContent = e.$(`${x}.notLoaded`);
						let i = document.createElement("button");
						i.type = "button", i.className = "tbp-row__forget", i.textContent = e.$(`${x}.forget`), i.addEventListener("click", () => {
							let { [t.id]: e, ...n } = $();
							Promise.all([m.set("order", m.get("order").filter((e) => e.id !== t.id)), m.set("colors", n)]).then(a);
						}), n.append(r, i);
					}
					return n;
				}
				function a() {
					n.replaceChildren();
					let t = document.createElement("p");
					t.className = "tbp-layout__hint", t.textContent = e.$(`${x}.orderHint`);
					let r = document.createElement("div");
					r.className = "tbp-layout__columns";
					let o = p.buttons().map(({ id: e, group: t, tooltip: n }) => ({
						id: e,
						group: t,
						name: n
					}));
					for (let t of ["group1", "group2"]) {
						let n = document.createElement("div"), a = document.createElement("h4");
						a.textContent = e.$(`${x}.groups.${t}`);
						let s = document.createElement("div");
						s.className = "tbp-layout__list", s.dataset.group = t, s.append(...l(m.get("order"), o, t).map(i)), n.append(a, s), r.append(n);
					}
					let s = document.createElement("button");
					s.type = "button", s.className = "ipe-modal-btn tbp-layout__reset", s.textContent = e.$(`${x}.reset`), s.addEventListener("click", () => {
						y && z("bottom-right", {
							x: C,
							y: C
						}), Promise.all([m.set("order", []), m.set("colors", {})]).then(a);
					}), n.append(t, r, s);
				}
				function o() {
					let e = [];
					for (let t of n.querySelectorAll(".tbp-layout__list")) for (let n of t.querySelectorAll(".tbp-row")) e.push({
						id: n.dataset.id,
						group: t.dataset.group,
						name: n.dataset.name ?? ""
					});
					m.set("order", e);
				}
				function s(e, t) {
					if (e.button !== 0) return;
					e.preventDefault();
					let r = t.getBoundingClientRect(), i = e.clientY - r.top, a = e.clientX - r.left, s = t.cloneNode(!0);
					s.classList.add("tbp-row--lifted"), s.style.width = `${r.width}px`, document.body.append(s), t.classList.add("tbp-row--ghost");
					let c = [...n.querySelectorAll(".tbp-layout__list")], l = (e) => {
						s.style.left = `${e.clientX - a}px`, s.style.top = `${e.clientY - i}px`;
						let n = c.find((t) => {
							let n = t.getBoundingClientRect();
							return e.clientX >= n.left && e.clientX <= n.right && e.clientY >= n.top && e.clientY <= n.bottom;
						});
						for (let e of c) e.classList.toggle("tbp-layout__list--over", e === n);
						if (!n) return;
						let r = [...n.querySelectorAll(".tbp-row:not(.tbp-row--ghost)")].find((t) => {
							let n = t.getBoundingClientRect();
							return e.clientY < n.top + n.height / 2;
						});
						(r !== t.nextElementSibling || t.parentElement !== n) && n.insertBefore(t, r ?? null);
					}, u = () => {
						removeEventListener("pointermove", l), removeEventListener("pointerup", u), removeEventListener("pointercancel", u), s.remove(), t.classList.remove("tbp-row--ghost");
						for (let e of c) e.classList.remove("tbp-layout__list--over");
						o();
					};
					l(e), addEventListener("pointermove", l), addEventListener("pointerup", u), addEventListener("pointercancel", u);
				}
				return a(), () => n.remove();
			});
		});
	}
};
function te(e) {
	let t = document.createElement("span");
	t.style.color = e.trim() || "#9e9e9e", document.body.append(t);
	let [n = 0, r = 0, i = 0] = (getComputedStyle(t).color.match(/\d+(\.\d+)?/g) ?? []).map(Number);
	return t.remove(), `#${[
		n,
		r,
		i
	].map((e) => Math.round(e).toString(16).padStart(2, "0")).join("")}`;
}
//#endregion
export { T as default };

//# sourceMappingURL=index.mjs.map