function e() {
	let e = "http://www.w3.org/2000/svg", t = document.createElementNS(e, "svg");
	t.classList.add("ipe-icon", "ipe-icon--gamepad"), t.setAttribute("viewBox", "0 0 24 24"), t.setAttribute("width", "24"), t.setAttribute("height", "24"), t.setAttribute("fill", "currentColor"), t.setAttribute("aria-hidden", "true");
	let n = document.createElementNS(e, "path");
	return n.setAttribute("fill-rule", "evenodd"), n.setAttribute("d", "\n  M7 5h10q4 0 5 6l1 5c.8 4.5-3.7 5.5-6 2l-1.5-2h-7L7 18C4.7 21.5.2 20.5 1 16l1-5q1-6 5-6\n  M6 8h2v2h2v2H8v2H6v-2H4v-2h2z\n  M16.5 9.5a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0\n  M13.5 12.5a1.25 1.25 0 1 0 2.5 0 1.25 1.25 0 1 0-2.5 0\n"), t.append(n), t;
}
//#endregion
//#region src/registry.ts
function t(e) {
	let t = /* @__PURE__ */ new Map();
	function n(n) {
		let { id: r } = n;
		if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r)) throw Error("Invalid arcade game id: " + r);
		if (t.has(r)) throw Error("Duplicate arcade game: " + r);
		return t.set(r, n), e(), () => {
			t.get(r) === n && (t.delete(r), e());
		};
	}
	return {
		register: n,
		games: t
	};
}
//#endregion
//#region src/fish.ts
var n = {
	en: {
		title: "Big Fish, Little Fish",
		rules: "Steer the gold fish with arrow keys, or tap and drag in the water. Eat 12 smaller fish to win. Avoid bigger fish!",
		start: "Start swimming",
		again: "Play again",
		progress: "Fish eaten: {count}/{goal}",
		won: "You ate {count} fish and won!",
		lost: "A bigger fish ate you! Fish eaten: {count}."
	},
	"zh-hans": {
		title: "大鱼吃小鱼",
		rules: "用方向键控制金色小鱼，也可以点击水面或拖动。吃掉 12 条小鱼就赢，别被大鱼吃掉！",
		start: "开始游泳",
		again: "再玩一次",
		progress: "已吃掉：{count}/{goal} 条鱼",
		won: "吃掉了 {count} 条鱼，你赢了！",
		lost: "被大鱼吃掉了！这次吃了 {count} 条鱼。"
	},
	"zh-hant": {
		title: "大魚吃小魚",
		rules: "用方向鍵控制金色小魚，也可以點擊水面或拖曳。吃掉 12 條小魚就贏，別被大魚吃掉！",
		start: "開始游泳",
		again: "再玩一次",
		progress: "已吃掉：{count}/{goal} 條魚",
		won: "吃掉了 {count} 條魚，你贏了！",
		lost: "被大魚吃掉了！這次吃了 {count} 條魚。"
	}
}, r = 480, i = 300, a = 12, o = [
	"ArrowLeft",
	"ArrowRight",
	"ArrowUp",
	"ArrowDown"
];
function s(e) {
	if (e.outcome) return;
	let { player: t } = e, n = e.fish.filter((e) => Math.hypot(e.x - t.x, e.y - t.y) < (e.radius + t.radius) * .85);
	if (n.some((e) => e.radius > t.radius)) {
		e.outcome = "lost";
		return;
	}
	let r = n.filter((e) => e.radius < t.radius);
	r.length && (e.fish = e.fish.filter((e) => !r.includes(e)), e.eaten += r.length, t.radius += r.length * 1.65, e.eaten >= a && (e.outcome = "won"));
}
function c(e, t) {
	let n = e % 2 ? -1 : 1, a = e % 4 == 3 ? 33 + Math.random() * 10 : 7 + Math.random() * 14;
	return {
		x: n === 1 ? -a * 2 : r + a * 2,
		y: a * 2 + Math.random() * (i - a * 4),
		radius: a,
		vx: n * (25 + Math.random() * 38 + Math.min(t.radius, 40) * .65)
	};
}
function l() {
	return {
		player: {
			x: r / 2,
			y: i / 2,
			radius: 16,
			vx: 1
		},
		fish: [
			{
				x: 120,
				y: 100,
				radius: 9,
				vx: 37
			},
			{
				x: 345,
				y: 190,
				radius: 11,
				vx: -32
			},
			{
				x: 68,
				y: 220,
				radius: 32,
				vx: 52
			},
			{
				x: 465,
				y: 68,
				radius: 21,
				vx: -44
			}
		],
		eaten: 0
	};
}
function u(e) {
	return {
		id: "arcade-fish",
		title: () => e("title"),
		mount(t, n) {
			let u = document.createElement("canvas");
			u.className = "ipe-arcade__fish", u.width = r * 2, u.height = i * 2, u.tabIndex = 0, u.setAttribute("role", "group"), u.setAttribute("aria-label", e("rules"));
			let d = u.getContext("2d");
			if (!d) throw Error("Canvas 2D unavailable");
			d.scale(2, 2);
			let f = document.createElement("p");
			f.textContent = e("rules");
			let p = document.createElement("p");
			p.className = "ipe-arcade__counters", p.setAttribute("role", "status");
			let m = document.createElement("button");
			m.type = "button", m.textContent = e("start"), t.append(f, u, p, m);
			let h = d.createLinearGradient(0, 0, r * .24, i);
			h.addColorStop(0, "#157589"), h.addColorStop(1, "#09223e");
			let g = l(), _, v, y = .75, b = 0, x, S, C = /* @__PURE__ */ new Set(), w = { signal: n };
			function T(e, t, n = !1) {
				d && (d.save(), d.translate(e.x, e.y), d.scale(e.radius * Math.sign(e.vx), e.radius), d.fillStyle = t, d.strokeStyle = n ? "#fff7d5" : "#122744", d.lineWidth = .1, d.beginPath(), d.moveTo(-.64, 0), d.lineTo(-1.5, -.54), d.lineTo(-1.44, .52), d.closePath(), d.fill(), d.stroke(), d.beginPath(), d.ellipse(0, 0, 1, .65, 0, 0, Math.PI * 2), d.fill(), d.stroke(), d.fillStyle = "#f8ffff", d.beginPath(), d.arc(.48, -.17, .21, 0, Math.PI * 2), d.fill(), d.fillStyle = "#14223a", d.beginPath(), d.arc(.55, -.17, .105, 0, Math.PI * 2), d.fill(), d.restore());
			}
			function E() {
				if (d) {
					d.fillStyle = h, d.fillRect(0, 0, r, i), d.strokeStyle = "#a8fbff35";
					for (let e = 0; e < 15; e++) d.beginPath(), d.arc((e * 97 + 30) % r, (e * 61 + 37) % i, 2 + e % 4, 0, Math.PI * 2), d.stroke();
					for (let e of g.fish) T(e, e.radius < g.player.radius ? "#59ddbc" : "#ff8294");
					T(g.player, "#ffc45c", !0);
				}
			}
			function D() {
				p.textContent = e("progress", {
					count: Math.min(g.eaten, a),
					goal: a
				});
			}
			function O(t) {
				if (_ = void 0, n.aborted) return;
				let o = Math.min(.04, (t - (v ?? t)) / 1e3);
				v = t;
				let { player: l } = g, d = Number(C.has("ArrowRight")) - Number(C.has("ArrowLeft")), f = Number(C.has("ArrowDown")) - Number(C.has("ArrowUp"));
				x && !C.size && (d = x.x - l.x, f = x.y - l.y);
				let h = Math.hypot(d, f);
				if (h) {
					let e = x ? Math.min(h, 156 * o) : 156 * o, t = l.radius;
					l.x = Math.min(r - t, Math.max(t, l.x + d / h * e)), l.y = Math.min(i - t, Math.max(t, l.y + f / h * e)), d && (l.vx = Math.sign(d));
				}
				for (let e of g.fish) e.x += e.vx * o;
				g.fish = g.fish.filter((e) => e.vx > 0 ? e.x < r + e.radius * 2 : e.x > -e.radius * 2), y -= o, y <= 0 && (g.fish.push(c(b++, l)), y = .85);
				let S = g.eaten;
				s(g), E(), g.outcome ? (p.textContent = e(g.outcome, { count: Math.min(g.eaten, a) }), m.disabled = !1, m.textContent = e("again"), document.activeElement === u && m.focus({ preventScroll: !0 })) : (S !== g.eaten && D(), _ = requestAnimationFrame(O));
			}
			m.addEventListener("click", () => {
				g = l(), v = void 0, y = .75, b = 0, x = void 0, S = void 0, C.clear(), m.disabled = !0, E(), D(), u.focus({ preventScroll: !0 }), _ = requestAnimationFrame(O);
			}, w), u.addEventListener("keydown", (e) => {
				m.disabled && o.includes(e.key) && (e.preventDefault(), x = void 0, C.add(e.key));
			}, w), u.addEventListener("keyup", (e) => C.delete(e.key), w), u.addEventListener("blur", () => {
				C.clear(), x = void 0;
			}, w);
			function k(e) {
				let t = u.getBoundingClientRect();
				x = {
					x: (e.clientX - t.left) / t.width * r,
					y: (e.clientY - t.top) / t.height * i
				};
			}
			u.addEventListener("pointerdown", (e) => {
				!m.disabled || e.button !== 0 || S !== void 0 || (u.focus({ preventScroll: !0 }), u.setPointerCapture(e.pointerId), S = e.pointerId, C.clear(), k(e));
			}, w), u.addEventListener("pointermove", (e) => {
				e.pointerId === S && k(e);
			}, w), u.addEventListener("lostpointercapture", (e) => {
				e.pointerId === S && (S = void 0);
			}, w), n.addEventListener("abort", () => {
				_ !== void 0 && cancelAnimationFrame(_), C.clear();
			}, { once: !0 }), E(), D();
		}
	};
}
//#endregion
//#region src/whack.ts
var d = 9, f = 3e4, p = 850, m = [
	"edit",
	"preview",
	"diff"
];
function h(e, t = Math.random) {
	let n = Array.from({ length: d }, (e, t) => t).filter((t) => t !== e), r = n[Math.floor(t() * n.length)], i = Math.floor(t() * (d - 1));
	return {
		target: r,
		trap: t() < .45 ? i < r ? i : i + 1 : -1,
		action: m[Math.floor(t() * m.length)]
	};
}
function g(e) {
	return {
		id: "arcade-whack",
		title: () => e("whack"),
		mount(t, n) {
			let r = document.createElement("p");
			r.textContent = e("instructions");
			let i = document.createElement("p");
			i.className = "ipe-arcade__counters";
			let a = document.createElement("p");
			a.setAttribute("role", "status");
			let o = document.createElement("button");
			o.type = "button", o.textContent = e("start");
			let s = document.createElement("div");
			s.className = "ipe-arcade__grid";
			let c = Array.from({ length: d }, (e, t) => {
				let r = document.createElement("button");
				return r.type = "button", r.addEventListener("click", () => T(t), { signal: n }), s.append(r), r;
			});
			t.append(r, i, o, s, a);
			let l = 0, u = 0, m, g, _, v = !1, y = !1;
			function b() {
				let t = e("counters", {
					score: l,
					seconds: u ? Math.ceil(Math.max(0, u - performance.now()) / 1e3) : 0
				});
				i.textContent !== t && (i.textContent = t);
			}
			function x() {
				b(), c.forEach((t, n) => {
					let r = _?.target === n && !v ? _.action : _?.trap === n && !y ? "submit" : void 0;
					t.textContent = r ? e(r) : String(n + 1), t.dataset.kind = r === "submit" ? "trap" : r ? "target" : "", t.setAttribute("aria-label", r ? e(r) + ", " + (n + 1) : e("cell", { number: n + 1 })), t.disabled = !u;
				});
			}
			function S() {
				u = 0, _ = void 0, clearInterval(m), clearInterval(g);
			}
			function C() {
				u && (performance.now() >= u ? (S(), o.disabled = !1, o.textContent = e("again"), s.contains(document.activeElement) && o.focus({ preventScroll: !0 }), a.textContent = e("finished", { score: l }), x()) : b());
			}
			function w() {
				if (!u || performance.now() >= u) return C();
				_ = h(_?.target ?? -1), v = y = !1, x();
			}
			function T(e) {
				if (!u || performance.now() >= u) return C();
				e === _?.target && !v ? (v = !0, l++) : e === _?.trap && !y && (y = !0, l = Math.max(0, l - 1)), x();
			}
			o.addEventListener("click", () => {
				u || (l = 0, u = performance.now() + f, a.textContent = "", o.disabled = !0, w(), c[0]?.focus({ preventScroll: !0 }), m = setInterval(w, p), g = setInterval(C, 100));
			}, { signal: n }), s.addEventListener("keydown", (e) => {
				!/^[1-9]$/.test(e.key) || e.repeat || e.ctrlKey || e.altKey || e.metaKey || (e.preventDefault(), T(Number(e.key) - 1));
			}, { signal: n }), n.addEventListener("abort", S, { once: !0 }), x();
		}
	};
}
var _ = {
	title: "Wiki Match",
	instructions: "Swap two neighboring tiles to line up at least three. Click or tap, or use the arrow keys and Enter.",
	reset: "New game",
	score: "Score: {score}",
	moves: "Moves left: {moves}",
	end: "Game over.",
	invalid: "That swap did not make a match.",
	shuffle: "No matches left. Board reshuffled.",
	tile: "Tile {number}: {name}",
	circle: "circle",
	diamond: "diamond",
	triangle: "triangle",
	square: "square",
	star: "star"
}, v = {
	title: "维基消消乐",
	instructions: "交换相邻的两块棋子，让至少三块相同棋子连成一条线。可点击、触摸，或用方向键与回车。",
	reset: "新游戏",
	score: "得分：{score}",
	moves: "剩余步数：{moves}",
	end: "游戏结束。",
	invalid: "这次交换没有形成消除。",
	shuffle: "已无可用交换，棋盘已重排。",
	tile: "棋子 {number}：{name}",
	circle: "圆形",
	diamond: "菱形",
	triangle: "三角形",
	square: "正方形",
	star: "星形"
}, y = {
	title: "維基消消樂",
	instructions: "交換相鄰的兩顆棋子，讓至少三顆相同棋子連成一條線。可點擊、觸碰，或用方向鍵與 Enter。",
	reset: "新遊戲",
	score: "得分：{score}",
	moves: "剩餘步數：{moves}",
	end: "遊戲結束。",
	invalid: "這次交換沒有形成消除。",
	shuffle: "已無可用交換，棋盤已重排。",
	tile: "棋子 {number}：{name}",
	circle: "圓形",
	diamond: "菱形",
	triangle: "三角形",
	square: "正方形",
	star: "星形"
}, b = 5, x = 20, S = 36, C = [
	"●",
	"◆",
	"▲",
	"■",
	"★"
], w = {
	en: _,
	"zh-hans": v,
	"zh-hant": y
}, T = [
	"circle",
	"diamond",
	"triangle",
	"square",
	"star"
];
function E(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of [1, 6]) for (let r = 0; r < 6; r++) {
		let i = n === 1 ? r * 6 : r;
		for (let r = 0; r < 6;) {
			let a = r + 1;
			for (; a < 6 && e[i + a * n] === e[i + r * n];) a++;
			if (a - r >= 3) for (let e = r; e < a; e++) t.add(i + e * n);
			r = a;
		}
	}
	return t;
}
function D(e, t) {
	return Math.abs(Math.floor(e / 6) - Math.floor(t / 6)) + Math.abs(e % 6 - t % 6) === 1;
}
function O(e, t, n) {
	let r = e[t];
	e[t] = e[n], e[n] = r;
}
function k(e) {
	let t = [...e];
	for (let n = 0; n < S; n++) for (let r of [n + 1, n + 6]) {
		if (r >= S || !D(n, r) || e[n] === e[r]) continue;
		O(t, n, r);
		let i = E(t).size > 0;
		if (O(t, n, r), i) return !0;
	}
	return !1;
}
function A(e) {
	let t = [];
	for (let n = 0; n < S; n++) {
		let r = Array.from({ length: b }, (e, t) => t).filter((e) => !(n % 6 >= 2 && t[n - 1] === e && t[n - 2] === e) && !(n >= 12 && t[n - 6] === e && t[n - 12] === e));
		t.push(r[Math.floor(e() * r.length)]);
	}
	return t;
}
function j(e = Math.random) {
	for (let t = 0; t < 20; t++) {
		let t = A(e);
		if (k(t)) return t;
	}
	return [
		0,
		1,
		0,
		3,
		4,
		2,
		3,
		0,
		2,
		4,
		1,
		0,
		4,
		3,
		1,
		0,
		2,
		4,
		1,
		2,
		4,
		3,
		0,
		1,
		3,
		0,
		2,
		1,
		4,
		3,
		2,
		4,
		3,
		0,
		2,
		0
	];
}
function M(e, t, n, r = Math.random) {
	if (!Number.isInteger(t) || !Number.isInteger(n) || t < 0 || t >= S || n < 0 || n >= S || !D(t, n) || e[t] === e[n]) return;
	let i = [...e];
	O(i, t, n);
	let a = E(i);
	if (!a.size) return;
	let o = 0;
	for (let e = 0; a.size && e < 20; e++) {
		o += a.size;
		for (let e = 0; e < 6; e++) {
			let t = 5;
			for (let n = 5; n >= 0; n--) {
				let r = n * 6 + e;
				a.has(r) || (i[t-- * 6 + e] = i[r]);
			}
			for (; t >= 0;) i[t-- * 6 + e] = Math.floor(r() * b);
		}
		a = E(i);
	}
	let s = !!a.size || !k(i);
	return {
		board: s ? j(r) : i,
		points: o,
		reshuffled: s
	};
}
function N(e) {
	return {
		id: "arcade-match3",
		title: () => e("title"),
		mount(t, n) {
			let r = document.createElement("div");
			r.className = "ipe-match3";
			let i = document.createElement("p");
			i.textContent = e("instructions");
			let a = document.createElement("p"), o = document.createElement("button");
			o.type = "button", o.textContent = e("reset");
			let s = document.createElement("div");
			s.className = "ipe-match3__grid", s.setAttribute("role", "group"), s.setAttribute("aria-label", e("title"));
			let c = document.createElement("p");
			c.setAttribute("role", "status"), r.append(i, a, o, s, c), t.append(r);
			let l = j(), u = 0, d = x, f, p = 0, m = Array.from({ length: S }, (e, t) => {
				let r = document.createElement("button");
				return r.type = "button", r.addEventListener("click", () => _(t), { signal: n }), r.addEventListener("focus", () => h(t), { signal: n }), s.append(r), r;
			});
			function h(e) {
				m[p].tabIndex = -1, p = e, m[p].tabIndex = 0;
			}
			function g(t = "") {
				a.textContent = `${e("score", { score: u })} · ${e("moves", { moves: d })}`, c.textContent = [t, d ? "" : `${e("end")} ${e("score", { score: u })}`].filter(Boolean).join(" "), !d && s.contains(document.activeElement) && o.focus(), m.forEach((t, n) => {
					let r = l[n];
					t.textContent = C[r], t.dataset.color = String(r), t.setAttribute("aria-label", e("tile", {
						number: n + 1,
						name: e(T[r])
					})), t.setAttribute("aria-pressed", String(f === n)), t.tabIndex = n === p ? 0 : -1, t.disabled = !d;
				});
			}
			function _(t) {
				if (!d) return;
				if (f === t || f === void 0 || !D(f, t)) {
					f = f === t ? void 0 : t, g();
					return;
				}
				let n = M(l, f, t);
				if (f = void 0, !n) return g(e("invalid"));
				l = n.board, u += n.points, d--, g(n.reshuffled ? e("shuffle") : "");
			}
			o.addEventListener("click", () => {
				l = j(), u = 0, d = x, f = void 0, g();
			}, { signal: n }), s.addEventListener("keydown", (e) => {
				let t = getComputedStyle(s).direction === "rtl", n = e.key === "ArrowUp" ? -6 : e.key === "ArrowDown" ? 6 : e.key === "ArrowLeft" ? t ? 1 : -1 : e.key === "ArrowRight" ? t ? -1 : 1 : 0;
				if (!n) return;
				e.preventDefault();
				let r = p + n;
				r >= 0 && r < S && D(p, r) && m[r].focus({ preventScroll: !0 });
			}, { signal: n }), g();
		}
	};
}
var P = {
	zumaTitle: "Marble Trail (Zuma)",
	zumaStart: "Start",
	zumaRetry: "Play again",
	zumaRules: "Tap or click the track to shoot. On the board, use arrow keys to aim and Enter or Space to shoot. Line up three matching marbles before the chain reaches the gate.",
	zumaCleared: "Cleared",
	zumaWon: "Trail clear!",
	zumaLost: "The chain reached the gate.",
	zumaCurrent: "Current marble",
	zumaNext: "Next marble"
}, F = {
	zumaTitle: "弹珠轨道（祖马）",
	zumaStart: "开始",
	zumaRetry: "再玩一次",
	zumaRules: "点击或轻触轨道发射。聚焦棋盘时，用方向键瞄准，按回车或空格发射。让三个相同弹珠相连，别让弹珠抵达终点。",
	zumaCleared: "已消除",
	zumaWon: "轨道清空！",
	zumaLost: "弹珠到达终点了。",
	zumaCurrent: "当前弹珠",
	zumaNext: "下一颗"
}, I = {
	zumaTitle: "彈珠軌道（祖馬）",
	zumaStart: "開始",
	zumaRetry: "再玩一次",
	zumaRules: "點擊或輕觸軌道發射。聚焦棋盤時，用方向鍵瞄準，按 Enter 或空白鍵發射。讓三個相同彈珠相連，別讓彈珠抵達終點。",
	zumaCleared: "已消除",
	zumaWon: "軌道清空！",
	zumaLost: "彈珠抵達終點了。",
	zumaCurrent: "目前彈珠",
	zumaNext: "下一顆"
}, L = [
	"#b93b57",
	"#2362a7",
	"#178273",
	"#a85814"
], R = [
	"●",
	"◆",
	"▲",
	"■"
], z = 14, B = 11, V = 6.1, H = 8, U = {
	x: 153,
	y: 108
}, W = "M 12 22 H 236 Q 295 22 295 82 V 137 Q 295 192 241 192 H 76 Q 30 192 30 147 V 100 Q 30 60 68 60 H 211 Q 253 60 253 101 V 132 Q 253 156 226 156 H 119", G = "http://www.w3.org/2000/svg";
function K(e, t = {}) {
	let n = document.createElementNS(G, e);
	for (let [e, r] of Object.entries(t)) n.setAttribute(e, String(r));
	return n;
}
function ee(e, t, n) {
	let r = [...e];
	r.splice(t, 0, n);
	function i(e) {
		let t = e, n = e + 1;
		for (; t > 0 && r[t - 1] === r[e];) t--;
		for (; n < r.length && r[n] === r[e];) n++;
		return {
			first: t,
			last: n
		};
	}
	let { first: a, last: o } = i(t), s = 0;
	for (; o - a >= 3;) {
		let e = o - a;
		if (s += e, r.splice(a, e), a === 0 || a >= r.length || r[a - 1] !== r[a]) break;
		({first: a, last: o} = i(a));
	}
	return {
		chain: r,
		cleared: s
	};
}
function te() {
	let e = [];
	for (let t = 0; t < 28; t++) {
		let n = e[t - 1], r = L.map((e, t) => t).filter((r) => r !== n || r !== e[t - 2]);
		e.push(q(r));
	}
	return e;
}
function q(e) {
	return e[Math.floor(Math.random() * e.length)];
}
var J = {
	en: P,
	"zh-hans": F,
	"zh-hant": I
};
function Y(e) {
	return {
		id: "arcade-zuma",
		title: () => e("zumaTitle"),
		mount(t, n) {
			let r = e("zumaTitle"), i = e("zumaStart"), a = e("zumaRetry"), o = e("zumaRules"), s = e("zumaCleared"), c = e("zumaWon"), l = e("zumaLost"), u = e("zumaCurrent"), d = e("zumaNext"), f = document.createElement("div");
			f.className = "ipe-arcade-zuma";
			let p = document.createElement("p");
			p.textContent = o;
			let m = document.createElement("button");
			m.type = "button", m.textContent = i;
			let h = document.createElement("p");
			h.setAttribute("role", "status");
			let g = K("svg", {
				viewBox: "0 0 308 208",
				tabindex: 0,
				role: "group",
				"aria-label": r
			}), _ = K("path", {
				d: W,
				class: "ipe-arcade-zuma__rail"
			}), v = K("circle", {
				cx: 119,
				cy: 156,
				r: 9,
				class: "ipe-arcade-zuma__gate"
			}), y = K("line", {
				opacity: 0,
				class: "ipe-arcade-zuma__shot"
			}), b = K("circle", {
				r: 9,
				opacity: 0,
				class: "ipe-arcade-zuma__aim"
			}), x = K("g"), S = w();
			g.append(_, v, y, b, x, S.group), f.append(p, m, g, h), t.append(f);
			let C = _.getTotalLength();
			function w() {
				let e = K("g"), t = K("circle", { r: V }), n = K("text", {
					y: .25,
					"text-anchor": "middle",
					"dominant-baseline": "central",
					"aria-hidden": "true"
				});
				return e.append(t, n), {
					group: e,
					dot: t,
					label: n
				};
			}
			function T(e, t, n, r) {
				e.group.setAttribute("transform", `translate(${n} ${r})`), e.dot.setAttribute("fill", L[t]), e.label.textContent = R[t];
			}
			let E = [], D = 0, O = 0, k = 0, A = 0, j = !1, M = 0, N = 0, P = -Infinity, F = -1, I = [];
			function G(e = "") {
				h.textContent = e || `${s}: ${k} · ${u}: ${R[D]} · ${d}: ${R[O]}`;
			}
			function J() {
				return E.map((e, t) => ({
					color: e,
					i: t,
					distance: A - z * t
				})).filter((e) => e.distance >= 0 && e.distance <= C).map((e) => ({
					...e,
					point: _.getPointAtLength(e.distance)
				}));
			}
			function Y(e) {
				let t = J();
				for (; I.length < t.length;) {
					let e = w();
					I.push(e), x.append(e.group);
				}
				I.forEach((e, n) => {
					let r = t[n];
					e.group.setAttribute("display", r ? "inline" : "none"), r && T(e, r.color, r.point.x, r.point.y);
				});
				let n = t.find((e) => e.i === F);
				b.setAttribute("opacity", n ? "1" : "0"), n && (b.setAttribute("cx", String(n.point.x)), b.setAttribute("cy", String(n.point.y))), y.setAttribute("opacity", e - P < 110 ? "0.85" : "0"), T(S, D, U.x, U.y);
			}
			function X(e) {
				j = !1, cancelAnimationFrame(M), m.disabled = !1, m.textContent = a, F = -1, Y(Infinity), G(`${e} ${s}: ${k}`), document.activeElement === g && m.focus({ preventScroll: !0 });
			}
			function Z(e) {
				if (!(!j || n.aborted)) {
					if (A += Math.max(0, Math.min(80, e - N)) / 1e3 * B, N = e, A >= C) return X(l);
					Y(e), M = requestAnimationFrame(Z);
				}
			}
			function Q(e, t) {
				let n = performance.now();
				if (!j || n - P < 125) return;
				let r = e - U.x, i = t - U.y, a = Math.hypot(r, i);
				if (a < 1) return;
				let o = r / a, s = i / a, l, u = 420;
				for (let e of J()) {
					let t = e.point.x - U.x, n = e.point.y - U.y, r = t * o + n * s, i = t * s - n * o;
					if (r <= 0 || Math.abs(i) > H) continue;
					let a = r - Math.sqrt(H ** 2 - i ** 2);
					a < u && (u = a, l = e);
				}
				if (P = n, y.setAttribute("x1", String(U.x)), y.setAttribute("y1", String(U.y)), y.setAttribute("x2", String(U.x + o * u)), y.setAttribute("y2", String(U.y + s * u)), y.setAttribute("stroke", L[D]), l) {
					let e = _.getPointAtLength(Math.min(C, l.distance + 2)), t = _.getPointAtLength(Math.max(0, l.distance - 2)), n = U.x + o * u - l.point.x, r = U.y + s * u - l.point.y, i = l.i + +(n * (e.x - t.x) + r * (e.y - t.y) < 0), a = ee(E, i, D);
					if (E = a.chain, k += a.cleared, !E.length) return X(c);
					A = Math.max(0, A - Math.max(0, a.cleared - 1) * z), F = -1;
				}
				D = E.includes(O) ? O : q(E), O = q([...new Set(E)]), G(), Y(n);
			}
			return m.addEventListener("click", () => {
				j || n.aborted || (j = !0, k = 0, E = te(), A = 270, D = q([...new Set(E.slice(0, 20))]), O = q([...new Set(E.slice(0, 20))]), m.disabled = !0, N = performance.now(), P = -Infinity, G(), Y(N), g.focus({ preventScroll: !0 }), M = requestAnimationFrame(Z));
			}, { signal: n }), g.addEventListener("pointerup", (e) => {
				if (e.button !== 0) return;
				let t = g.getScreenCTM();
				if (!t) return;
				let n = g.createSVGPoint();
				n.x = e.clientX, n.y = e.clientY;
				let { x: r, y: i } = n.matrixTransform(t.inverse());
				F = -1, Q(r, i);
			}, { signal: n }), g.addEventListener("keydown", (e) => {
				if (!j || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
				let t = J();
				if (!t.length) return;
				let n = t.findIndex((e) => e.i === F);
				if ([
					"ArrowLeft",
					"ArrowRight",
					"ArrowUp",
					"ArrowDown"
				].includes(e.key)) {
					e.preventDefault();
					let r = e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 1;
					F = t[n < 0 ? 0 : (n + r + t.length) % t.length].i, Y(performance.now());
				} else if (e.key === "Enter" || e.key === " ") {
					e.preventDefault();
					let { x: r, y: i } = (t[n] ?? t[0]).point;
					Q(r, i);
				}
			}, { signal: n }), Y(0), () => {
				j = !1, cancelAnimationFrame(M);
			};
		}
	};
}
var X = {
	title: "IPE Arcade",
	whack: "Button Whack",
	back: "Back to games",
	error: "This game could not be opened.",
	instructions: "Hit the Edit, Preview, or Diff buttons. Avoid Submit. Click, tap, or use 1–9 while focused on the board.",
	start: "Start 30-second game",
	again: "Play again",
	edit: "Edit",
	preview: "Preview",
	diff: "Diff",
	submit: "Submit",
	cell: "Slot {number}",
	counters: "Score: {score} · Time: {seconds}s",
	finished: "Time is up! Final score: {score}."
}, Z = {
	title: "IPE 游戏厅",
	whack: "按钮打地鼠",
	back: "返回游戏列表",
	error: "无法打开这个游戏。",
	instructions: "点亮起的「编辑」「预览」或「差异」，别点「提交」。可以点击、触摸，或者聚焦棋盘后按 1–9。",
	start: "开始 30 秒挑战",
	again: "再玩一次",
	edit: "编辑",
	preview: "预览",
	diff: "差异",
	submit: "提交",
	cell: "第 {number} 格",
	counters: "得分：{score} · 剩余 {seconds} 秒",
	finished: "时间到！最终得分：{score}。"
}, Q = {
	title: "IPE 遊戲廳",
	whack: "按鈕打地鼠",
	back: "回到遊戲清單",
	error: "無法開啟這個遊戲。",
	instructions: "點亮起的「編輯」「預覽」或「差異」，別點「提交」。可點擊、觸碰，或聚焦棋盤後按 1–9。",
	start: "開始 30 秒挑戰",
	again: "再玩一次",
	edit: "編輯",
	preview: "預覽",
	diff: "差異",
	submit: "提交",
	cell: "第 {number} 格",
	counters: "得分：{score} · 剩餘 {seconds} 秒",
	finished: "時間到！最終得分：{score}。"
}, $ = "arcade", ne = {
	name: $,
	inject: ["toolbox", "modal"],
	apply(r) {
		let i = (e, t) => r.$(`${$}.${e}`, t), a = Promise.all([
			r.i18n.define($, {
				en: X,
				"zh-hans": Z,
				"zh-hant": Q
			}),
			r.i18n.define("arcadeFish", n),
			r.i18n.define("arcadeMatch3", w),
			r.i18n.define("arcadeZuma", J)
		]).then(() => !0, (e) => (r.logger.warn("Could not load arcade messages", e), !1)), o = !0, s, c, { register: l, games: d } = t(() => s?.());
		l(u((e, t) => r.$("arcadeFish." + e, t))), l(g(i)), l(N((e, t) => r.$("arcadeMatch3." + e, t))), l(Y((e) => r.$("arcadeZuma." + e))), r.set("ipeArcade", { register: l }), r.effect(() => () => {
			o = !1, c?.();
		}), r.toolbox.addButton({
			id: $,
			icon: e(),
			tooltip: () => i("title"),
			async onClick() {
				if (!await a || !o || c) return;
				let e = document.createElement("div");
				e.className = "ipe-arcade";
				let t;
				function n() {
					if (!t) return;
					let { controller: e, dispose: n } = t;
					t = void 0, e.abort();
					try {
						n?.();
					} catch (e) {
						r.logger.warn("Could not dispose an arcade game", e);
					}
				}
				function l(e, t) {
					let n = document.createElement("button");
					return n.type = "button", n.textContent = e, n.addEventListener("click", t), n;
				}
				function u(t = !1) {
					n();
					let i = document.createElement("div");
					i.className = "ipe-arcade__menu";
					for (let e of d.values()) {
						let t = e.id;
						try {
							t = (typeof e.title == "function" ? e.title() : e.title) || e.id;
						} catch (e) {
							r.logger.warn("Could not read arcade game title", e);
						}
						i.append(l(t, () => f(e)));
					}
					e.replaceChildren(i), t && i.firstElementChild instanceof HTMLElement && i.firstElementChild.focus({ preventScroll: !0 });
				}
				function f(a) {
					if (!o || d.get(a.id) !== a) return;
					n();
					let s = new AbortController(), c = {
						game: a,
						controller: s
					};
					t = c;
					let f = l(i("back"), () => u(!0)), p = document.createElement("div");
					e.replaceChildren(f, p), f.focus({ preventScroll: !0 });
					try {
						let e = a.mount(p, s.signal);
						typeof e == "function" && (s.signal.aborted ? e() : c.dispose = e);
					} catch (e) {
						r.logger.warn("Could not open arcade game", e), t === c && (n(), p.textContent = i("error"));
					}
				}
				u();
				let p = r.modal.show({
					title: i("title"),
					content: e,
					center: !0,
					sizeClass: "medium"
				}), m = () => {
					s = void 0, c = void 0, n();
				};
				s = () => {
					(!t || d.get(t.game.id) !== t.game) && u(!!t);
				};
				let h = () => {
					m(), p.isDestroyed || p.close();
				};
				c = h;
				let g = () => {
					c === h && m();
				};
				p.on(p.Event.Close, g), p.on(p.Event.Destroy, g);
			}
		});
	}
};
//#endregion
export { ne as default };

//# sourceMappingURL=index.mjs.map