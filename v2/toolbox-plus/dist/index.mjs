var e = {
	title: "Toolbox layout",
	description: "Drag the toolbox's + button anywhere on the screen: it stays where you let go, and the buttons open towards the middle of the screen. Hold any other button to move it to another place.",
	orderHint: "Drag ⠿ to reorder, or into the other list. The top of a list is the button farthest from the toggler; changes apply at once.",
	groups: {
		group1: {
			column: "Column (group 1)",
			row: "Row (group 1)"
		},
		group2: {
			column: "Column (group 2)",
			row: "Row (group 2)"
		}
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
	alwaysShow: "Always show",
	restoreColor: "Restore the default colour"
}, t = {
	title: "工具盒布局",
	description: "按住工具盒的 + 按钮可以拖到屏幕任意位置，松手就停在那里；按钮总是朝屏幕中间展开。长按其他按钮可以调整顺序。",
	orderHint: "按住 ⠿ 拖动排序，也可以拖到另一组。列表最上面是离开关最远的按钮，改动立即生效。",
	groups: {
		group1: {
			column: "竖排（第一组）",
			row: "横排（第一组）"
		},
		group2: {
			column: "竖排（第二组）",
			row: "横排（第二组）"
		}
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
	alwaysShow: "始终显示",
	restoreColor: "恢复默认颜色"
}, n = {
	title: "工具盒佈局",
	description: "按住工具盒的 + 按鈕可以拖到螢幕任意位置，鬆手就停在那裡；按鈕總是朝螢幕中間展開。長按其他按鈕可以調整順序。",
	orderHint: "按住 ⠿ 拖動排序，也可以拖到另一組。清單最上面是離開關最遠的按鈕，改動立即生效。",
	groups: {
		group1: {
			column: "直排（第一組）",
			row: "橫排（第一組）"
		},
		group2: {
			column: "直排（第二組）",
			row: "橫排（第二組）"
		}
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
	alwaysShow: "始終顯示",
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
function u(e, t, n, r, i) {
	let a = [...l(e, t, "group1"), ...l(e, t, "group2")], o = a.find((e) => e.id === n), s = a.filter((e) => e !== o);
	if (o) {
		let e = s.filter((e) => e.group === r && e.loaded), t = e[e.length - i];
		s.splice(t ? s.indexOf(t) : s.length, 0, {
			...o,
			group: r
		});
	}
	return s.map(({ id: e, group: t, name: n = "" }) => ({
		id: e,
		group: t,
		name: n
	}));
}
function d(e, t) {
	return t === "row" ? {
		group1: {
			x: 1,
			y: 0
		},
		group2: {
			x: -1,
			y: 0
		}
	} : t === "column" ? {
		group1: {
			x: 0,
			y: -1
		},
		group2: {
			x: 0,
			y: 1
		}
	} : {
		group1: {
			x: 0,
			y: e.startsWith("top") ? 1 : -1
		},
		group2: {
			x: e.endsWith("left") ? 1 : -1,
			y: 0
		}
	};
}
function f(e, t, n, r) {
	let i = Math.min(e.left, t - e.right);
	if (Math.min(e.top, n - e.bottom) <= i) {
		if (e.left >= r.group2 && t - e.right >= r.group1) return "row";
	} else if (e.top >= r.group1 && n - e.bottom >= r.group2) return "column";
}
function p(e, t, n, r = 8) {
	return e.right > e.left && e.bottom > e.top && e.left >= r && e.top >= r && e.right <= t - r && e.bottom <= n - r;
}
function m(e) {
	let t = (t) => {
		let n = parseInt(e.slice(t, t + 2), 16) / 255;
		return n <= .04045 ? n / 12.92 : ((n + .055) / 1.055) ** 2.4;
	}, n = .2126 * t(1) + .7152 * t(3) + .0722 * t(5);
	return (n + .05) / .05 > 1.05 / (n + .05) ? "#000" : "#fff";
}
//#endregion
//#region src/mochi.ts
var h = 18, g = {
	stiffness: 170,
	damping: 8
}, _ = {
	stiffness: 320,
	damping: 13
}, v = {
	stiffness: 300,
	damping: 24
}, y = 650, b = 200, x = .06, S = 1.7, C = 27;
function w(e, t, n) {
	let r = getComputedStyle(e), i = r.getPropertyValue("--ipe-toolbox-btn-color"), o = e.offsetWidth / 2 / h, s = document.createElement("div");
	s.className = "tbp-mochi", s.style.setProperty("--ipe-toolbox-btn-color", i), s.style.color = r.color;
	let c = document.createElementNS("http://www.w3.org/2000/svg", "svg");
	c.classList.add("tbp-mochi__body");
	let l = document.createElementNS("http://www.w3.org/2000/svg", "path");
	c.append(l);
	let u = document.createElement("div");
	u.className = "tbp-mochi__shade";
	let d = document.createElement("div");
	d.className = "tbp-mochi__icon", d.append(...[...e.childNodes].map((e) => e.cloneNode(!0))), u.append(d), s.append(c, u);
	let f = t, p = t, m, w = {
		x: 0,
		v: 0
	}, T = {
		x: +!!n,
		v: 0
	}, E, D = 0, O = 0, k = 0;
	function A() {
		let e = E ? Math.min(Math.max((E.until - O) / b, 0), 1) : 1, t = m ? p.x - m.x.x : 0, n = x * Math.sin(k / S * 2 * Math.PI), r = e * (.65 * Math.tanh(t / o / 36) + n), i = e * Math.max(T.x, 0), a = 1 + e * w.x / (2 * h), c = 1 / Math.sqrt(a), f = 7 * i, g = -18 - 4 * i, _ = g + (h + f) * a, v = Math.sin(r), y = Math.cos(r), C = (e, t) => [(e * y - (t - g) * v) * o, (g + e * v + (t - g) * y) * o], D = [];
		for (let e = 0; e < 72; e++) {
			let t = e / 72 * 2 * Math.PI, n = Math.min(t, 2 * Math.PI - t), r = h + f * Math.exp(-((n / .32) ** 2)), o = 1 - .09 * i * Math.cos(t), [s, l] = C(Math.sin(t) * r * c * o, _ - Math.cos(t) * r * a);
			D.push(`${s.toFixed(2)} ${l.toFixed(2)}`);
		}
		l.setAttribute("d", `M${D.join("L")}Z`);
		let [A, j] = C(0, _);
		u.style.translate = `${A}px ${j}px`, d.style.transform = `rotate(${r}rad) scale(${c}, ${a})`, s.style.translate = `${p.x}px ${p.y - (4 + 5 * e * T.x) * o}px`, s.style.setProperty("--tbp-drop", `${(2 + 9 * i) * o}px`);
	}
	function j() {
		p = {
			x: t.x + (f.x - t.x) * T.x,
			y: t.y + (f.y + C * o - t.y) * T.x
		};
	}
	function M(e) {
		k += (e - O) / 1e3;
		let t = Math.min((e - O) / 1e3, 1 / 30);
		O = e, m ??= {
			x: {
				x: p.x,
				v: 0
			},
			y: {
				x: p.y,
				v: 0
			}
		};
		for (let e = 0; e < 4; e++) {
			E ? (E.x = a(E.x, E.to.x, t / 4, v), E.y = a(E.y, E.to.y, t / 4, v), p = {
				x: E.x.x,
				y: E.y.x
			}) : j(), m.x = a(m.x, p.x, t / 4, g), m.y = a(m.y, p.y, t / 4, g);
			let e = E ? 0 : 8 * Math.tanh((m.y.x - p.y) / o / 24);
			w = a(w, e, t / 4, _), T = a(T, +!E, t / 4, _);
		}
		E && !E.squashed && E.until - e < y - 120 && (E.squashed = !0, w = {
			...w,
			v: w.v - 190
		}), A(), D = requestAnimationFrame(M);
	}
	return {
		el: s,
		move(e) {
			f = e, n ? (j(), A()) : D ||= (w = {
				x: 0,
				v: 170
			}, O = performance.now(), A(), requestAnimationFrame(M));
		},
		async land(e) {
			n || (E = {
				to: e,
				x: {
					x: p.x,
					v: 0
				},
				y: {
					x: p.y,
					v: 0
				},
				until: performance.now() + y,
				squashed: !1
			}, await new Promise((e) => setTimeout(e, 680)));
		},
		remove() {
			cancelAnimationFrame(D), s.remove();
		}
	};
}
//#endregion
//#region src/sort.ts
var T = 500, E = 8, D = 6, O = {
	stiffness: 300,
	damping: 16
}, k = 600;
function A(e, t) {
	let n, r, i = !1;
	function a(t) {
		let n = t.offsetWidth / 2, r = t.offsetHeight / 2;
		for (let i = t; i !== e; i = i.offsetParent) n += i.offsetLeft, r += i.offsetTop;
		return {
			x: n,
			y: r
		};
	}
	function o(e, t) {
		let n = t.cloneNode();
		n.style.width = `${t.offsetWidth}px`, n.style.height = `${t.offsetHeight}px`, e.append(n);
		let r = a(n);
		return n.remove(), r;
	}
	function s(n, r, i) {
		let s = t.directions(), l = parseFloat(getComputedStyle(e).fontSize), u = ["group1", "group2"].map((t) => {
			let n = e.querySelector(`.ipe-toolbox__group--${t}`), i = [...n.querySelectorAll(".ipe-toolbox__item")].reverse();
			return {
				group: t,
				dir: s[t],
				first: i[0] ? a(i[0]) : o(n, r),
				items: i
			};
		}), d = r.offsetWidth + .5 * l, f = u.find((e) => e.items.includes(r)), p = {
			group: f.group,
			rank: f.items.indexOf(r)
		}, m = u.map((e) => ({
			...e,
			items: e.items.filter((e) => e !== r)
		})), h = ({ group: e, rank: t }) => {
			let { first: n, dir: r } = u.find((t) => t.group === e);
			return {
				x: n.x + r.x * t * d,
				y: n.y + r.y * t * d
			};
		}, g = r.querySelector(".ipe-toolbox-btn"), _ = getComputedStyle(g).getPropertyValue("--ipe-toolbox-btn-color"), v = document.createElement("div");
		v.className = "tbp-slot", v.style.setProperty("--ipe-toolbox-btn-color", _);
		let y = w(g, a(r), t.reducedMotion()), b = e.getBoundingClientRect(), x = p, S = c(O, k / 1e3, 40);
		e.style.setProperty("--tbp-bounce", `${k}ms ${S}`), e.classList.add("tbp-is-sorting"), r.classList.add("tbp-is-away"), e.append(v, y.el), e.setPointerCapture(n);
		let C = (e) => `${e.x}px ${e.y}px`;
		function T() {
			v.style.translate = C(h(x));
			for (let { group: e, items: t } of m) t.forEach((t, n) => {
				let r = e === x.group && n >= x.rank ? n + 1 : n, i = h({
					group: e,
					rank: r
				}), o = a(t);
				t.style.translate = `${i.x - o.x}px ${i.y - o.y}px`;
			});
		}
		function E(e) {
			let t = {
				x: e.x - b.left,
				y: e.y - b.top
			};
			y.move(t);
			let n = (e) => Math.hypot(h(e).x - t.x, h(e).y - t.y), [r] = m.map(({ group: e, dir: n, first: r, items: i }) => {
				let a = ((t.x - r.x) * n.x + (t.y - r.y) * n.y) / d;
				return {
					group: e,
					rank: Math.min(Math.max(Math.round(a), 0), i.length)
				};
			}).sort((e, t) => n(e) - n(t));
			!r || n(r) + D > n(x) || (x = r, T());
		}
		function A() {
			let t = [...e.querySelectorAll(".ipe-toolbox__item")];
			for (let e of t) e.style.transition = "none", e.style.translate = "";
			r.classList.remove("tbp-is-away"), e.classList.remove("tbp-is-sorting"), e.style.removeProperty("--tbp-bounce"), v.remove(), y.remove(), e.offsetWidth;
			for (let e of t) e.style.transition = "";
		}
		async function j(n) {
			n && (x = p, T()), await y.land(h(x)), !(x.group === p.group && x.rank === p.rank) && await new Promise((n) => {
				let i = new MutationObserver(() => o()), a = setTimeout(() => o(), 500), o = () => {
					clearTimeout(a), i.disconnect(), n();
				};
				i.observe(e, {
					childList: !0,
					subtree: !0
				}), t.drop(r.dataset.id, x);
			});
		}
		return T(), E(i), {
			pointer: n,
			landing: !1,
			move: E,
			land: j,
			clear: A
		};
	}
	function l() {
		clearTimeout(n?.timer), n = void 0;
	}
	function u(e) {
		if (i = !1, e.button !== 0 || n || r || t.busy()) return;
		let a = e.target.closest(".ipe-toolbox__item");
		if (!a) return;
		let o = {
			x: e.clientX,
			y: e.clientY
		};
		n = {
			pointer: e.pointerId,
			item: a,
			at: o,
			from: o,
			timer: window.setTimeout(() => {
				let { pointer: e, item: i, at: a } = n;
				l(), i.isConnected && !t.busy() && (r = s(e, i, a));
			}, T)
		};
	}
	function d(e) {
		let t = {
			x: e.clientX,
			y: e.clientY
		};
		n?.pointer === e.pointerId ? (n.at = t, Math.hypot(t.x - n.from.x, t.y - n.from.y) > E && l()) : r?.pointer === e.pointerId && !r.landing && r.move(t);
	}
	function f(e) {
		if (n?.pointer === e.pointerId && l(), r?.pointer !== e.pointerId || r.landing) return;
		let { land: t, clear: a } = r;
		r.landing = !0, i = !0, t(e.type === "pointercancel").finally(() => {
			a(), r = void 0;
		});
	}
	function p(e) {
		!i || !e.detail || (i = !1, e.stopPropagation(), e.preventDefault());
	}
	function m(e) {
		(n || r) && e.preventDefault();
	}
	return e.addEventListener("pointerdown", u), e.addEventListener("click", p, !0), e.addEventListener("contextmenu", m), addEventListener("pointermove", d), addEventListener("pointerup", f), addEventListener("pointercancel", f), {
		active: () => !!r,
		dispose() {
			l(), r?.clear(), r = void 0, e.removeEventListener("pointerdown", u), e.removeEventListener("click", p, !0), e.removeEventListener("contextmenu", m), removeEventListener("pointermove", d), removeEventListener("pointerup", f), removeEventListener("pointercancel", f);
		}
	};
}
//#endregion
//#region src/spinner.ts
var j = 1500, M = 1.2, N = 6 * Math.PI, P = .05, F = 3e3, I = 1.2, L = 40, R = {
	stiffness: 40,
	damping: 2 * Math.sqrt(40)
};
function ee(e, t) {
	let n = 0, r = 0, i, o, s = 0, c = {
		x: 0,
		v: 0
	}, l, u = 0, d = 0, f = [], p = () => u !== 0;
	function m() {
		f = [...e.querySelectorAll(".ipe-toolbox__group")], e.classList.add("tbp-is-spinning"), c = {
			x: 0,
			v: 0
		}, l = void 0, d = performance.now(), u = requestAnimationFrame(g);
	}
	function h() {
		cancelAnimationFrame(u), u = 0;
		for (let e of f) e.style.rotate = "", e.style.transformOrigin = "";
		f = [], e.classList.remove("tbp-is-spinning");
	}
	function g(e) {
		let n = Math.min((e - d) / 1e3, 1 / 30);
		if (d = e, l === void 0) c = {
			x: c.x + c.v * n,
			v: c.v * Math.exp(-n / I)
		}, Math.abs(c.v) < L && (l = (c.v >= 0 ? Math.ceil(c.x / 360) : Math.floor(c.x / 360)) * 360);
		else {
			for (let e = 0; e < 4; e++) c = a(c, l, n / 4, R);
			if (Math.abs(c.x - l) < .5 && Math.abs(c.v) < 5) return h();
		}
		let r = t.offsetLeft + t.offsetWidth / 2, i = t.offsetTop + t.offsetHeight / 2;
		for (let e of f) e.style.transformOrigin = `${r - e.offsetLeft}px ${i - e.offsetTop}px`, e.style.rotate = `${c.x}deg`;
		u = requestAnimationFrame(g);
	}
	return {
		active: p,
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
			}, f = o;
			if (o = f ? {
				x: (f.x + d.x) / 2,
				y: (f.y + d.y) / 2
			} : d, !f) return;
			let h = Math.hypot(o.x, o.y), g = Math.hypot(o.x - f.x, o.y - f.y);
			if (s += f.x * o.y - f.y * o.x, !p()) {
				if (h < j) {
					let e = Math.max(0, n - u);
					r = n ? r * e / n : 0, n = e;
					return;
				}
				let e = Math.atan2(o.y, o.x) - Math.atan2(f.y, f.x);
				if (r += Math.abs(Math.atan2(Math.sin(e), Math.cos(e))), n += u, n < M || r < N) return;
				m();
			}
			l = void 0;
			let _ = s < 0 ? -1 : 1;
			c.v = Math.max(-3e3, Math.min(F, c.v + _ * P * g));
		},
		release() {
			n = 0, r = 0, s = 0, i = void 0, o = void 0;
		},
		dispose: h
	};
}
//#endregion
//#region src/index.ts
var z = "toolboxPlus", B = {
	group1: "alwaysShowVertical",
	group2: "alwaysShowHorizontal"
}, te = [
	"bottom-right",
	"bottom-left",
	"top-right",
	"top-left"
], V = 32, H = 8, ne = 5, U = {
	name: "toolbox-plus",
	inject: [
		"toolbox",
		"preferences",
		"i18n"
	],
	apply(h) {
		let g = h.toolbox;
		h.i18n.define(z, {
			en: e,
			"zh-hans": t,
			"zh-hant": n
		});
		let _ = h.preferences.define(z, {
			schema: h.Schema.object({
				corner: h.Schema.union(te).default("bottom-right"),
				offsetX: h.Schema.natural().default(V),
				offsetY: h.Schema.natural().default(V),
				order: h.Schema.array(h.Schema.object({
					id: h.Schema.string().required(),
					group: h.Schema.union(["group1", "group2"]).required(),
					name: h.Schema.string().default("")
				})).default([]),
				colors: h.Schema.dict(h.Schema.string()).default({}),
				spread: h.Schema.boolean().default(!1),
				alwaysShowVertical: h.Schema.boolean().default(!1),
				alwaysShowHorizontal: h.Schema.boolean().default(!1)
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
		}), v = [];
		function y(e) {
			for (let e of v) e();
			let t = {
				group1: 0,
				group2: 0
			};
			v = e.map(({ id: e, group: n }) => g.arrange(e, {
				group: n,
				index: -1e6 + t[n]++
			}));
		}
		h.effect(() => () => {
			for (let e of v) e();
		});
		let b = matchMedia("(prefers-reduced-motion: reduce)"), x = c(i), S, C, w, T, E = _.get("corner"), D = {
			x: _.get("offsetX"),
			y: _.get("offsetY")
		};
		function O(e) {
			e.dataset.tbpCorner = E, e.style.setProperty("--tbp-x", `${D.x}px`), e.style.setProperty("--tbp-y", `${D.y}px`);
			let t = _.get("spread") ? M() : void 0;
			t ? e.dataset.tbpSpread = t : delete e.dataset.tbpSpread, j(e);
			for (let e of document.querySelectorAll(".tbp-layout__title")) e.textContent = k(e.dataset.group);
		}
		function k(e) {
			let t = S?.dataset.tbpSpread ?? (e === "group1" ? "column" : "row");
			return h.$(`${z}.groups.${e}.${t}`);
		}
		function j(e) {
			let t = [];
			_.get("alwaysShowVertical") && t.push("group1"), _.get("alwaysShowHorizontal") && t.push("group2");
			let n = [];
			if (t.length) {
				let r = e.style.translate;
				e.style.translate = "";
				try {
					for (let r of t) {
						let t = e.querySelector(`.ipe-toolbox__group--${r}`);
						t && p(t.getBoundingClientRect(), innerWidth, innerHeight, H) && n.push(r);
					}
				} finally {
					e.style.translate = r;
				}
			}
			n.length ? e.dataset.tbpPinned = n.join(" ") : delete e.dataset.tbpPinned;
		}
		function M() {
			let e = I(), t = T.offsetWidth, n = parseFloat(getComputedStyle(S).fontSize), r = (e) => {
				let t = S.querySelectorAll(`.ipe-toolbox__group--${e} > .ipe-toolbox__item`).length;
				return t ? (t * 2.75 - .5 + .375) * n + H : 0;
			};
			return f({
				left: e.x,
				top: e.y,
				right: e.x + t,
				bottom: e.y + t
			}, innerWidth, innerHeight, {
				group1: r("group1"),
				group2: r("group2")
			});
		}
		let N, P = 0, F = 0;
		function I() {
			let e = S.style.translate;
			S.style.translate = "";
			let t = T.getBoundingClientRect();
			return S.style.translate = e, {
				x: t.left,
				y: t.top
			};
		}
		function L() {
			if (!N) return;
			let e = I();
			S.style.translate = `${N.x.x - e.x}px ${N.y.x - e.y}px`;
		}
		function R(e) {
			if (P = 0, !N) return;
			let t = Math.min((e - F) / 1e3, 1 / 30);
			F = e;
			for (let e = 0; e < 4; e++) N.x = a(N.x, N.target.x, t / 4, N.spring), N.y = a(N.y, N.target.y, t / 4, N.spring);
			if (N.spring === i && o(N.x, N.target.x) && o(N.y, N.target.y)) {
				W(), q();
				return;
			}
			L(), P = requestAnimationFrame(R);
		}
		function U() {
			P ||= (F = performance.now(), requestAnimationFrame(R));
		}
		function W() {
			cancelAnimationFrame(P), P = 0, N = void 0, S.style.translate = "", S.classList.remove("tbp-is-moving");
		}
		function G(e, t) {
			let n = [...S.querySelectorAll(".ipe-toolbox__item")], r = T.getBoundingClientRect(), a = new Map(n.map((e) => [e, J(e, r)])), o = N ?? {
				x: {
					x: r.left,
					v: 0
				},
				y: {
					x: r.top,
					v: 0
				}
			};
			if (E = e, D = t, O(S), _.get("corner") !== e && _.set("corner", e), _.get("offsetX") !== t.x && _.set("offsetX", t.x), _.get("offsetY") !== t.y && _.set("offsetY", t.y), b.matches) return W();
			let s = I();
			N = {
				x: o.x,
				y: o.y,
				target: s,
				spring: i
			}, S.classList.add("tbp-is-moving"), L(), C?.active() || K(a), U();
		}
		function K(e) {
			let t = T.getBoundingClientRect();
			for (let [n, r] of e) {
				let e = J(n, t), i = r.x - e.x, a = r.y - e.y;
				Math.abs(i) < 1 && Math.abs(a) < 1 || n.animate([{ translate: `${i}px ${a}px` }, { translate: "0 0" }], {
					duration: 400,
					easing: x
				});
			}
		}
		function q() {
			if (!S || !T || N || w?.active()) return;
			let e = S.dataset.tbpSpread, t = T.getBoundingClientRect(), n = [...S.querySelectorAll(".ipe-toolbox__item")], r = new Map(n.map((e) => [e, J(e, t)]));
			O(S), S.dataset.tbpSpread !== e && !b.matches && !C?.active() && K(r);
		}
		let ie = new MutationObserver(q);
		function J(e, t) {
			let n = e.getBoundingClientRect();
			return {
				x: n.left - t.left,
				y: n.top - t.top
			};
		}
		let Y, X = !1;
		function ae(e) {
			if (e.button !== 0 || !T?.contains(e.target)) return;
			let t = T.getBoundingClientRect();
			Y = {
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
		function oe(e) {
			if (!(!Y || e.pointerId !== Y.id)) {
				if (!Y.dragging) {
					if (Math.hypot(e.clientX - Y.x, e.clientY - Y.y) < ne) return;
					Y.dragging = !0, T.setPointerCapture(e.pointerId);
					let t = T.getBoundingClientRect();
					N = {
						x: N?.x ?? {
							x: t.left,
							v: 0
						},
						y: N?.y ?? {
							x: t.top,
							v: 0
						},
						target: {
							x: t.left,
							y: t.top
						},
						spring: r
					}, N.spring = r, S.classList.add("tbp-is-moving", "tbp-is-dragging");
				}
				Y.target = {
					x: e.clientX - Y.grabX,
					y: e.clientY - Y.grabY
				}, N.target = Y.target, b.matches || C?.feed(e), b.matches ? (N.x = {
					x: N.target.x,
					v: 0
				}, N.y = {
					x: N.target.y,
					v: 0
				}, L()) : U();
			}
		}
		function Z(e) {
			if (!Y || e.pointerId !== Y.id) return;
			let t = Y;
			if (Y = void 0, C?.release(), S.classList.remove("tbp-is-dragging"), !t.dragging) return;
			X = !0;
			let n = T.getBoundingClientRect(), r = se(t.target.x, H, innerWidth - n.width - H), i = se(t.target.y, H, innerHeight - n.height - H), a = s(r + n.width / 2, i + n.height / 2, innerWidth, innerHeight);
			G(a, {
				x: Math.round(a.endsWith("left") ? r : innerWidth - r - n.width),
				y: Math.round(a.startsWith("top") ? i : innerHeight - i - n.height)
			});
		}
		function se(e, t, n) {
			return Math.min(Math.max(e, t), Math.max(t, n));
		}
		function ce(e) {
			X && (X = !1, e.stopPropagation(), e.preventDefault());
		}
		function le(e) {
			S = e, T = e.querySelector(".ipe-toolbox__toggler") ?? void 0, T && (C = ee(e, T), w = A(e, {
				directions: () => d(E, e.dataset.tbpSpread),
				busy: () => !!N || !!C?.active(),
				reducedMotion: () => b.matches,
				drop(e, { group: t, rank: n }) {
					let r = g.buttons().map(({ id: e, group: t, tooltip: n }) => ({
						id: e,
						group: t,
						name: n
					}));
					_.set("order", u(_.get("order"), r, e, t, n));
				}
			}), O(e), ie.observe(e, {
				childList: !0,
				subtree: !0
			}), addEventListener("resize", q), e.addEventListener("pointerdown", ae), e.addEventListener("click", ce, !0), addEventListener("pointermove", oe), addEventListener("pointerup", Z), addEventListener("pointercancel", Z));
		}
		h.effect(() => {
			let e = requestAnimationFrame(() => g.container && le(g.container));
			return () => {
				cancelAnimationFrame(e), S && (W(), C?.dispose(), w?.dispose(), ie.disconnect(), removeEventListener("resize", q), delete S.dataset.tbpCorner, delete S.dataset.tbpSpread, delete S.dataset.tbpPinned, S.style.removeProperty("--tbp-x"), S.style.removeProperty("--tbp-y"), S.removeEventListener("pointerdown", ae), S.removeEventListener("click", ce, !0), removeEventListener("pointermove", oe), removeEventListener("pointerup", Z), removeEventListener("pointercancel", Z));
			};
		}), y(_.get("order")), _.watch("order", (e) => y(e ?? [])), _.watch("spread", q), _.watch("alwaysShowVertical", q), _.watch("alwaysShowHorizontal", q);
		let Q = document.createElement("style");
		document.head.append(Q), h.effect(() => () => Q.remove());
		function ue(e) {
			Q.textContent = Object.entries(e).map(([e, t]) => `#ipe-edit-toolbox .ipe-toolbox-btn[data-id="${CSS.escape(e)}"] { --ipe-toolbox-btn-color: ${t} !important; color: ${m(t)} !important; }`).join("\n");
		}
		let $ = () => _.get("colors");
		ue($()), _.watch("colors", () => ue($())), h.inject(["preferencesUI"], (e) => {
			e.preferencesUI.customPanel(z, (t) => {
				let n = document.createElement("div");
				n.className = "tbp-layout", t.append(n);
				let r = (e) => S?.querySelector(`.ipe-toolbox-btn[data-id="${CSS.escape(e)}"]`);
				function i(t) {
					let n = document.createElement("div");
					n.className = "tbp-row", n.classList.toggle("tbp-row--missing", !t.loaded), n.dataset.id = t.id, n.dataset.name = t.name ?? "";
					let i = document.createElement("span");
					i.className = "tbp-row__handle", i.textContent = "⠿", i.title = e.$(`${z}.drag`), i.addEventListener("pointerdown", (e) => s(e, n));
					let o = document.createElement("span");
					o.className = "tbp-row__icon";
					let c = t.loaded ? r(t.id) : void 0;
					c && (o.append(...[...c.childNodes].map((e) => e.cloneNode(!0))), o.style.setProperty("--ipe-toolbox-btn-color", getComputedStyle(c).getPropertyValue("--ipe-toolbox-btn-color")));
					let l = document.createElement("span");
					if (l.className = "tbp-row__name", l.textContent = t.name || t.id, n.append(i, o, l), c) {
						let r = document.createElement("input");
						r.type = "color", r.title = r.ariaLabel = e.$(`${z}.color`), r.value = re(getComputedStyle(c).getPropertyValue("--ipe-toolbox-btn-color"));
						let i = $()[t.id];
						i && (o.style.color = m(i)), r.addEventListener("input", () => {
							o.style.setProperty("--ipe-toolbox-btn-color", r.value), o.style.color = m(r.value), s.hidden = !1, _.set("colors", {
								...$(),
								[t.id]: r.value
							});
						});
						let s = document.createElement("button");
						s.type = "button", s.className = "tbp-row__restore", s.textContent = "↺", s.title = s.ariaLabel = e.$(`${z}.restoreColor`), s.hidden = !i, s.addEventListener("click", () => {
							let { [t.id]: e, ...n } = $();
							_.set("colors", n).then(a);
						}), n.append(s, r);
					} else {
						let r = document.createElement("span");
						r.className = "tbp-row__tag", r.textContent = e.$(`${z}.notLoaded`);
						let i = document.createElement("button");
						i.type = "button", i.className = "tbp-row__forget", i.textContent = e.$(`${z}.forget`), i.addEventListener("click", () => {
							let { [t.id]: e, ...n } = $();
							Promise.all([_.set("order", _.get("order").filter((e) => e.id !== t.id)), _.set("colors", n)]).then(a);
						}), n.append(r, i);
					}
					return n;
				}
				function a() {
					n.replaceChildren();
					let t = document.createElement("p");
					t.className = "tbp-layout__hint", t.textContent = e.$(`${z}.orderHint`);
					let r = document.createElement("div");
					r.className = "tbp-layout__columns";
					let o = g.buttons().map(({ id: e, group: t, tooltip: n }) => ({
						id: e,
						group: t,
						name: n
					}));
					for (let t of ["group1", "group2"]) {
						let n = document.createElement("div"), a = document.createElement("h4");
						a.className = "tbp-layout__title", a.dataset.group = t, a.textContent = k(t);
						let s = document.createElement("input");
						s.type = "checkbox", s.checked = _.get(B[t]), s.addEventListener("change", () => void _.set(B[t], s.checked));
						let c = document.createElement("label");
						c.className = "tbp-layout__always", c.append(s, e.$(`${z}.alwaysShow`));
						let u = document.createElement("div");
						u.className = "tbp-layout__head", u.append(a, c);
						let d = document.createElement("div");
						d.className = "tbp-layout__list", d.dataset.group = t, d.append(...l(_.get("order"), o, t).map(i)), n.append(u, d), r.append(n);
					}
					let s = document.createElement("button");
					s.type = "button", s.className = "ipe-modal-btn tbp-layout__reset", s.textContent = e.$(`${z}.reset`), s.addEventListener("click", () => {
						S && G("bottom-right", {
							x: V,
							y: V
						}), Promise.all([
							_.set("order", []),
							_.set("colors", {}),
							_.set("alwaysShowVertical", !1),
							_.set("alwaysShowHorizontal", !1)
						]).then(a);
					}), n.append(t, r, s);
				}
				function o() {
					let e = [];
					for (let t of n.querySelectorAll(".tbp-layout__list")) for (let n of t.querySelectorAll(".tbp-row")) e.push({
						id: n.dataset.id,
						group: t.dataset.group,
						name: n.dataset.name ?? ""
					});
					_.set("order", e);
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
function re(e) {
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
export { U as default };

//# sourceMappingURL=index.mjs.map