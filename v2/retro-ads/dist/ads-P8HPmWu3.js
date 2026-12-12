//#region src/wall.ts
function e(e) {
	let t = document.createElement("div");
	t.className = "ipe-retro-ads-wall";
	for (let { src: n, alt: r, layout: i } of e) {
		let e = document.createElement("img");
		e.src = n, e.alt = r, e.className = `ipe-retro-ads-${i}`, e.draggable = !1, t.append(e);
	}
	return t;
}
//#endregion
//#region src/ads.ts
var t = (e) => e.replace(/[&<>]/g, (e) => ({
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;"
})[e]);
function n(e) {
	let { layout: n, ink: r, paper: i } = e, a = n === "banner" || n === "ticker", o = n === "ticker" ? 1100 : a ? 720 : 320, s = n === "ticker" ? 102 : a ? 138 : 480, c = (e, n, r, i, a, o = 900) => `<text x="${n}" y="${r}" text-anchor="middle" font-size="${i}" fill="${a}" font-weight="${o}">${t(e)}</text>`, l = (e, t) => `<rect x="30" y="${t - 23}" width="260" height="38" rx="5" fill="${r}" stroke="#fff8d5" stroke-width="2"/>${c(e, 160, t + 2, 16, "#180c16")}`, u = (e, n, r, i, a, o, s = 4) => `<text x="${n}" y="${r}" text-anchor="middle" font-size="${i}" font-weight="900"
      fill="${a}" stroke="${o}" stroke-width="${s}" paint-order="stroke fill"
      stroke-linejoin="round">${t(e)}</text>`, d = (e, t, n, r, i) => Array.from({ length: 2 * i }, (a, o) => {
		let s = Math.PI * o / i - Math.PI / 2, c = o % 2 ? r : n;
		return `${(e + Math.cos(s) * c).toFixed(1)},${(t + Math.sin(s) * c).toFixed(1)}`;
	}).join(" "), f;
	if (a) {
		let t = o / 2;
		f = `<rect x="7" y="7" width="${o - 14}" height="${s - 14}" fill="url(#glow)" stroke="${r}" stroke-width="2"/>
      ${c(e.eyebrow, t, 28, 14, r)}
      ${c(e.headline, t, n === "ticker" ? 67 : 78, n === "ticker" ? 39 : 42, "#fffdf2")}
      ${c(e.lines[0], t, s - 16, 15, r)}`;
	} else f = n === "window" ? `<rect x="8" y="18" width="304" height="444" rx="6" fill="#ebe9d8" stroke="#2f69ed" stroke-width="5"/>
      <path d="M8 23h304v42H8z" fill="#1c4bc5"/>
      ${c(e.eyebrow, 146, 51, 15, "#fff")}
      <rect x="280" y="31" width="23" height="22" rx="3" fill="#bd3c2b"/>${c("×", 291.5, 48, 16, "#fff")}
      <path d="m160 93 52 94H108z" fill="#ffe341" stroke="#231e10" stroke-width="4"/>
      ${c("!", 160, 176, 53, "#231e10")}
      ${c(e.headline, 160, 230, e.headline.length > 20 ? 17 : 22, "#8c1e20")}
      ${e.lines.map((e, t) => c(e, 160, 275 + t * 25, 15, "#252121", 500)).join("")}
      ${l(e.button, 362)}
      <rect x="30" y="390" width="260" height="38" fill="#dfddcd" stroke="#827f70"/>
      ${c(e.cancel ?? "", 160, 415, 15, "#242128", 600)}` : e.creative === "relay" ? `<rect x="4" y="4" width="312" height="472" fill="#0f43c4" stroke="#fff200" stroke-width="5"/>
      <path d="M7 66h306v236H7z" fill="#0659e7"/><path d="M8 202l305-65v28L8 234zM8 255l305-60v13L8 271z" fill="#72fbff" opacity=".42"/>
      <path d="M7 7h306v41H7zM7 343h306v67H7z" fill="#eb102f"/>
      <path d="M7 310h306v32H7zM7 411h306v62H7z" fill="#ffe443"/>
      ${u(e.eyebrow, 160, 35, 19, "#fff870", "#971424", 3)}
      ${u(e.headline, 160, 111, 39, "#fff", "#07176c", 6)}
      <g transform="rotate(-9 158 215)">
        ${u("24H", 153, 247, 115, "#fff000", "#102984", 11)}
        <path d="M40 274h240v6H40z" fill="#fd41cd"/>
      </g>
      <g transform="rotate(11 266 163)">
        <polygon points="${d(266, 163, 49, 33, 12)}" fill="#ff2376" stroke="#fff565" stroke-width="3"/>
        ${u(e.stamp ?? "", 266, 169, 17, "#fff", "#ad0048", 3)}
      </g>
      ${c(e.lines[0], 160, 332, 16, "#07145c")}
      ${u(e.lines[1], 160, 385, 18, "#fff9aa", "#93241e", 3)}
      ${u(e.button, 160, 451, 32, "#e8171e", "#fff", 5)}` : e.creative === "quant" ? `<rect x="5" y="5" width="310" height="470" fill="#051a15" stroke="#6cff20" stroke-width="4"/>
      <path d="M11 12h298v38H11zM11 311h298v27H11z" fill="#133e08"/>
      <path d="M15 177H305M15 202H305M15 227H305M15 252H305M15 277H305M15 302H305
        M32 168v142M68 168v142M104 168v142M140 168v142M176 168v142M212 168v142M248 168v142M284 168v142" stroke="#326336" stroke-width="1"/>
      <path d="M17 293l33-18 25 7 21-39 28 8 21-20 24 10 33-32 21 4 18-24 32 5 28-22"
        fill="none" stroke="#94ff13" stroke-width="5"/><path d="M17 290l28-14 24 12 26-14 32 9 17-20 31 0 25 15 26-34 26 9 25-15 25 4"
        fill="none" stroke="#ff3377" stroke-width="2"/>
      ${c(e.eyebrow, 160, 37, 16, "#acff6d")}
      ${u(e.headline, 160, 110, 41, "#fff523", "#143b11", 7)}
      <path d="M28 123l19 8c8-10 24-11 37 4-13 15-29 14-37 4l-19 8 5-12z" fill="#5df879"/>
      <circle cx="72" cy="133" r="2" fill="#051a15"/>
      ${c("▲  +1029.00%", 190, 149, 21, "#6cff20")}
      <g transform="rotate(-8 95 212)">
        <rect x="25" y="195" width="140" height="32" fill="#a80051" stroke="#ffed56" stroke-width="2"/>
        ${u(e.stamp ?? "", 95, 217, 15, "#fff", "#86003b", 3)}
      </g>
      ${c("FISH  ▲ 88.88　　IPE  ▲ 520.00", 160, 331, 15, "#a4ff72")}
      ${c(e.lines[0], 160, 362, 17, "#fff")}
      ${c(e.lines[1], 160, 387, 16, "#fff8a8")}
      <rect x="18" y="402" width="284" height="56" rx="5" fill="#d4ff20" stroke="#fff" stroke-width="3"/>
      ${u(e.button, 160, 441, 27, "#1c2001", "#fff", 3)}` : `<rect x="5" y="5" width="310" height="470" fill="#950d04" stroke="#ffec40" stroke-width="5"/>
      <polygon points="${d(160, 230, 245, 30, 16)}" fill="#ffcf18" opacity=".8"/>
      <rect x="9" y="17" width="302" height="38" fill="#4e0035" stroke="#ffe562" stroke-width="2"/>
      ${u(e.eyebrow, 160, 42, 16, "#fff7ac", "#ae2410", 3)}
      <g transform="rotate(-5 160 105)">
        ${u(e.headline, 160, 117, e.headline.length > 15 ? 23 : 28, "#fff205", "#53000a", 6)}
      </g>
      <g fill="#ffa91e" stroke="#fff162" stroke-width="3">
        <ellipse cx="40" cy="191" rx="18" ry="29" transform="rotate(-27 40 191)"/>
        <ellipse cx="278" cy="179" rx="17" ry="27" transform="rotate(31 278 179)"/>
        <ellipse cx="275" cy="268" rx="24" ry="15" transform="rotate(-19 275 268)"/>
      </g>
      <ellipse cx="160" cy="221" rx="77" ry="79" fill="#ffac08" stroke="#fff371" stroke-width="8"/>
      <ellipse cx="160" cy="221" rx="62" ry="64" fill="#ef6112" stroke="#ffe246" stroke-width="4" stroke-dasharray="5 3"/>
      ${u("0", 160, 257, 103, "#fff858", "#a71405", 9)}
      <g transform="rotate(9 245 147)">
        <rect x="177" y="130" width="130" height="31" fill="#7d006a" stroke="#fff05a" stroke-width="2"/>
        ${c(e.stamp ?? "", 242, 151, 15, "#fff")}
      </g>
      <rect x="10" y="314" width="300" height="63" fill="#491002" stroke="#ffd32a" stroke-width="2"/>
      ${c(e.lines[0], 160, 340, 18, "#ffea49")}
      ${c(e.lines[1], 160, 364, 15, "#fff")}
      <path d="M23 399h274l10 16-10 47H23l-10-17z" fill="#ffeb16" stroke="#fff9b0" stroke-width="4"/>
      ${u(e.button, 160, 441, 25, "#b52006", "#fff", 4)}`;
	let p = `<svg xmlns="http://www.w3.org/2000/svg" width="${o}" height="${s}" viewBox="0 0 ${o} ${s}" font-family="Noto Sans CJK SC, Noto Sans CJK TC, sans-serif">
    <defs>
      <linearGradient id="glow" x1="0%" x2="100%" y1="100%" y2="0%"><stop stop-color="#100920"/><stop offset="1" stop-color="${i}"/></linearGradient>
      <pattern id="lines" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1.5h5" stroke="#fff" stroke-opacity=".13"/></pattern>
    </defs>
    <rect width="${o}" height="${s}" fill="${i}"/>
    <rect width="${o}" height="${s}" fill="url(#lines)"/>
    ${f}
  </svg>`;
	return {
		src: `data:image/svg+xml,${encodeURIComponent(p)}`,
		alt: [
			e.headline,
			...e.lines,
			e.button,
			e.cancel
		].filter(Boolean).join(" · "),
		layout: n
	};
}
function r(t, r) {
	let i = [
		{
			layout: "banner",
			paper: "#0a0431",
			ink: "#65fff3",
			eyebrow: t("ads.crack.brow"),
			headline: t("ads.crack.title"),
			lines: [t("ads.crack.note")],
			button: ""
		},
		{
			layout: "banner",
			paper: "#8e2107",
			ink: "#fff065",
			eyebrow: t("ads.promax.brow"),
			headline: t("ads.promax.title"),
			lines: [t("ads.promax.note")],
			button: ""
		},
		{
			layout: "column",
			paper: "#1c64a9",
			ink: "#8ae9ff",
			creative: "relay",
			stamp: t("ads.relay.stamp"),
			eyebrow: t("ads.relay.brow"),
			headline: t("ads.relay.title"),
			lines: [t("ads.relay.line1"), t("ads.relay.line2")],
			button: t("ads.relay.button")
		},
		{
			layout: "column",
			paper: "#035849",
			ink: "#bdffb5",
			creative: "quant",
			stamp: t("ads.quant.stamp"),
			eyebrow: t("ads.quant.brow"),
			headline: t("ads.quant.title"),
			lines: [t("ads.quant.line1"), t("ads.quant.line2")],
			button: t("ads.quant.button")
		},
		{
			layout: "column",
			paper: "#a82509",
			ink: "#ffcc55",
			creative: "trade",
			stamp: t("ads.trade.stamp"),
			eyebrow: t("ads.trade.brow"),
			headline: t("ads.trade.title"),
			lines: [t("ads.trade.line1"), t("ads.trade.line2")],
			button: t("ads.trade.button")
		},
		{
			layout: "window",
			paper: "#122879",
			ink: "#8fef5b",
			eyebrow: t("ads.system.brow"),
			headline: t("ads.system.title"),
			lines: [t("ads.system.line1"), t("ads.system.line2")],
			button: t("ads.system.button"),
			cancel: t("ads.system.cancel")
		}
	];
	return i.splice(2, 0, {
		layout: "ticker",
		paper: r === "moegirl" ? "#733558" : "#461566",
		ink: r === "moegirl" ? "#ffd5f7" : "#ffe760",
		eyebrow: t(`ads.${r}.brow`),
		headline: t(`ads.${r}.title`),
		lines: [t(`ads.${r}.note`)],
		button: ""
	}), e(i.map(n));
}
//#endregion
export { r as makeAdWall };

//# sourceMappingURL=ads-P8HPmWu3.js.map