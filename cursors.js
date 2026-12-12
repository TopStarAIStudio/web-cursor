// Cursor themes shared by the content script and the popup.
// `var` (not const) so the file can be safely injected twice into the same page.
// Each theme: a normal cursor, a pointer cursor (links/buttons), and a palette
// for the click effects. Designs use a 32x32 viewBox; hx/hy is the click point.
//
// Style: "sticker" — dark outer contour + white rim + glossy gradient fill,
// so every cursor stays readable on both light and dark pages.

var WC_INK = "#1e1033";

function wcStar4(cx, cy, r) {
  const k = r * 0.2;
  return `M${cx} ${cy - r} Q${cx + k} ${cy - k} ${cx + r} ${cy} Q${cx + k} ${cy + k} ${cx} ${cy + r} ` +
    `Q${cx - k} ${cy + k} ${cx - r} ${cy} Q${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
}

function wcStar5(cx, cy, r, inner) {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 ? inner : r;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    d += (i ? "L" : "M") + (cx + Math.cos(a) * rad).toFixed(2) + " " + (cy + Math.sin(a) * rad).toFixed(2) + " ";
  }
  return d + "Z";
}

function wcGrad(stops, id = "g", x1 = 0, y1 = 0, x2 = 1, y2 = 1) {
  const s = stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join("");
  return `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${s}</linearGradient>`;
}

var WC_DEFS =
  `<filter id="s" x="-30%" y="-30%" width="160%" height="160%">` +
  `<feDropShadow dx="0" dy="1.3" stdDeviation="1" flood-color="#000" flood-opacity=".35"/></filter>` +
  `<filter id="glow" x="-60%" y="-60%" width="220%" height="220%">` +
  `<feGaussianBlur stdDeviation="1.3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`;

function wcSvg(body, defs) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><defs>${WC_DEFS}${defs || ""}</defs>${body}</svg>`;
}

// Draw the shape defined as #k (markup without fill/stroke) as a sticker:
// ink contour, white rim, gradient fill. The caller puts <g id="k"> in <defs>.
function wcSticker(_shape, fill, rim = 1.8) {
  return `<use href="#k" fill="${WC_INK}" stroke="${WC_INK}" stroke-width="${rim + 2.2}" stroke-linejoin="round" stroke-linecap="round" filter="url(#s)"/>` +
    `<use href="#k" fill="${fill}" stroke="#fff" stroke-width="${rim}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
function wcStickerSvg(shape, fill, defs, top, rim) {
  return wcSvg(wcSticker(shape, fill, rim) + (top || ""), `<g id="k">${shape}</g>` + (defs || ""));
}

// Small sticker sparkle used as the "hover" badge on pointer variants.
function wcBadge(cx, cy, r, color) {
  return `<path d="${wcStar4(cx, cy, r)}" fill="${color}" stroke="${WC_INK}" stroke-width="1.1" stroke-linejoin="round"/>` +
    `<path d="${wcStar4(cx, cy, r * 0.4)}" fill="#fff"/>`;
}

// ---------------- Shapes ----------------

var WC_ARROW =
  "M4.5 3.6 L4.5 23.8 Q4.5 25 5.5 24.3 L10.2 20.4 L13.6 27.5 Q14.1 28.5 15.1 28.1 L17.1 27.2 " +
  "Q18.1 26.7 17.6 25.7 L14.3 18.8 L20.4 18.8 Q21.6 18.7 20.8 17.9 L6.2 3 Q4.5 2.1 4.5 3.6 Z";

function wcArrow(stops, badge) {
  return wcStickerSvg(
    `<path d="${WC_ARROW}"/>`, "url(#g)", wcGrad(stops),
    `<path d="M6.8 7.6 L6.8 17.4" stroke="#fff" stroke-opacity=".7" stroke-width="1.5" stroke-linecap="round"/>` +
    (badge ? wcBadge(25, 7, 5.2, badge) : "")
  );
}

function wcBlossom(outer, center, pointer) {
  const petal = "M16 16 C11.2 12.6 10.8 6 13.7 4 L16 6 L18.3 4 C21.2 6 20.8 12.6 16 16 Z";
  const rot = pointer ? 36 : 0;
  let petals = "";
  for (let i = 0; i < 5; i++) petals += `<path d="${petal}" transform="rotate(${i * 72 + rot} 16 16)"/>`;
  let stamens = "";
  for (let i = 0; i < 5; i++) {
    const a = ((i * 72 + rot + 36) * Math.PI) / 180 - Math.PI / 2;
    stamens += `<circle cx="${(16 + Math.cos(a) * 4.4).toFixed(2)}" cy="${(16 + Math.sin(a) * 4.4).toFixed(2)}" r="1.05" fill="${center}"/>`;
  }
  return wcStickerSvg(
    petals, "url(#r)",
    `<radialGradient id="r" gradientUnits="userSpaceOnUse" cx="16" cy="16" r="12">` +
    `<stop offset="0" stop-color="#fff"/><stop offset=".4" stop-color="#ffe4f0"/><stop offset="1" stop-color="${outer}"/></radialGradient>`,
    `<circle cx="16" cy="16" r="2.5" fill="${center}" stroke="#fff" stroke-width=".9"/>${stamens}` +
    (pointer ? wcBadge(27, 5, 4.2, "#fde047") : ""),
    1.4
  );
}

function wcCrescentPath(ax, ay, ar, bx, by, br) {
  const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
  const a = (ar * ar - br * br + d * d) / (2 * d);
  const h = Math.sqrt(ar * ar - a * a);
  const mx = ax + (a * dx) / d, my = ay + (a * dy) / d;
  const p1 = [mx + (h * dy) / d, my - (h * dx) / d];
  const p2 = [mx - (h * dy) / d, my + (h * dx) / d];
  const f = (p) => p.map((v) => v.toFixed(2)).join(" ");
  return { d: `M${f(p1)} A${ar} ${ar} 0 1 0 ${f(p2)} A${br} ${br} 0 0 1 ${f(p1)} Z`, p1, p2 };
}
var WC_MOON = wcCrescentPath(15.5, 16.5, 11.8, 22, 10, 9.6);

function wcMoon(stops, star, pointer) {
  return wcStickerSvg(
    `<path d="${WC_MOON.d}"/>`, "url(#g)", wcGrad(stops),
    `<circle cx="9.8" cy="19.5" r="1.7" fill="#b45309" fill-opacity=".18"/>` +
    `<circle cx="13.5" cy="24.4" r="1.2" fill="#b45309" fill-opacity=".18"/>` +
    `<path d="M7.6 12.5 Q6.6 16.5 8.2 20.2" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="1.4" stroke-linecap="round"/>` +
    (pointer ? wcBadge(24, 10.5, 5, star) : wcBadge(23.5, 10.5, 3.8, star)) +
    `<circle cx="28" cy="17" r="1.2" fill="#fff" stroke="${WC_INK}" stroke-width=".6"/>`
  );
}

function wcRing(stops, pointer) {
  const body = pointer
    ? `<circle cx="16" cy="16" r="8" fill="${WC_INK}" fill-opacity=".55" stroke="${WC_INK}" stroke-width="5"/>` +
      `<circle cx="16" cy="16" r="8" fill="${stops[0]}" fill-opacity=".3" stroke="url(#g)" stroke-width="2.6" filter="url(#glow)"/>` +
      `<path d="${wcStar4(16, 16, 5.4)}" fill="#fff"/>`
    : `<circle cx="16" cy="16" r="11" fill="none" stroke="${WC_INK}" stroke-opacity=".75" stroke-width="5"/>` +
      `<circle cx="16" cy="16" r="11" fill="none" stroke="url(#g)" stroke-width="2.6" filter="url(#glow)"/>` +
      `<circle cx="16" cy="16" r="2.8" fill="#fff" stroke="${WC_INK}" stroke-width="1.2"/>`;
  return wcSvg(body, wcGrad(stops));
}

function wcWand(starStops, pointer) {
  return wcSvg(
    `<line x1="12" y1="12" x2="28" y2="28" stroke="${WC_INK}" stroke-width="5.4" stroke-linecap="round" filter="url(#s)"/>` +
    `<line x1="12" y1="12" x2="28" y2="28" stroke="url(#w)" stroke-width="3" stroke-linecap="round"/>` +
    `<line x1="24.5" y1="24.5" x2="28" y2="28" stroke="#fff" stroke-width="3" stroke-linecap="round"/>` +
    wcSticker(`<path d="${wcStar5(10.5, 10.5, 8.8, 4.1)}"/>`, "url(#g)", 1.5) +
    `<path d="M8 6.8 L9.6 5.6" stroke="#fff" stroke-width="1.3" stroke-linecap="round"/>` +
    (pointer ? wcBadge(24, 6, 3.6, "#fff") + wcBadge(5.5, 23, 2.8, "#f9a8d4") : ""),
    `<g id="k"><path d="${wcStar5(10.5, 10.5, 8.8, 4.1)}"/></g>` + wcGrad(starStops) + wcGrad(["#c084fc", "#6d28d9"], "w")
  );
}

var WC_HEART = "M16 27 C7 21 3.6 15.8 3.6 11.5 A6.1 6.1 0 0 1 16 8.6 A6.1 6.1 0 0 1 28.4 11.5 C28.4 15.8 25 21 16 27 Z";
function wcHeart(stops, pointer) {
  return wcStickerSvg(
    `<path d="${WC_HEART}"/>`, "url(#g)", wcGrad(stops),
    `<ellipse cx="9.6" cy="11.6" rx="2.6" ry="1.6" transform="rotate(-35 9.6 11.6)" fill="#fff" fill-opacity=".85"/>` +
    `<circle cx="12.6" cy="9.6" r=".9" fill="#fff" fill-opacity=".85"/>` +
    (pointer ? wcBadge(26.5, 5.5, 4.4, "#fde047") : "")
  );
}

function wcPaw(stops, pointer) {
  const t = pointer ? `transform="rotate(-14 16 17)"` : "";
  const shape =
    `<g ${t}>` +
    `<path d="M16 15.2 C21.2 15.2 25 20.4 23.6 24.3 C22.4 27.6 19.3 26.5 16 26.5 C12.7 26.5 9.6 27.6 8.4 24.3 C7 20.4 10.8 15.2 16 15.2 Z"/>` +
    `<ellipse cx="7" cy="13.4" rx="2.8" ry="3.5" transform="rotate(-22 7 13.4)"/>` +
    `<ellipse cx="12.3" cy="8.1" rx="2.9" ry="3.7" transform="rotate(-6 12.3 8.1)"/>` +
    `<ellipse cx="19.7" cy="8.1" rx="2.9" ry="3.7" transform="rotate(6 19.7 8.1)"/>` +
    `<ellipse cx="25" cy="13.4" rx="2.8" ry="3.5" transform="rotate(22 25 13.4)"/></g>`;
  return wcStickerSvg(
    shape, "url(#g)", wcGrad(stops),
    `<g ${t}><ellipse cx="13" cy="19" rx="1.7" ry="1.05" fill="#fff" fill-opacity=".8"/>` +
    `<ellipse cx="11.4" cy="6.6" rx=".9" ry=".6" fill="#fff" fill-opacity=".8"/>` +
    `<ellipse cx="18.8" cy="6.6" rx=".9" ry=".6" fill="#fff" fill-opacity=".8"/></g>` +
    (pointer ? wcBadge(27, 26.5, 4, "#fde047") : ""),
    1.5
  );
}

function wcKatana(bladeStops, glow) {
  const blade = "M3.5 3.5 L8 5 L22.4 19.4 L19.4 22.4 L5 8 Z";
  return wcSvg(
    (glow ? `<path d="${blade}" fill="${glow}" stroke="${glow}" stroke-width="3" filter="url(#glow)" opacity=".85"/>` : "") +
    wcSticker(`<path d="${blade}"/>`, "url(#g)", 1.3) +
    `<path d="M5.6 5.6 L20.6 20.6" stroke="#fff" stroke-width="1" stroke-opacity=".95"/>` +
    `<ellipse cx="21.6" cy="21.6" rx="2" ry="5.2" transform="rotate(-45 21.6 21.6)" fill="#fbbf24" stroke="${WC_INK}" stroke-width="1.2"/>` +
    `<line x1="23.4" y1="23.4" x2="28.6" y2="28.6" stroke="${WC_INK}" stroke-width="5" stroke-linecap="round"/>` +
    `<line x1="23.4" y1="23.4" x2="28.6" y2="28.6" stroke="#8b5cf6" stroke-width="3" stroke-linecap="round"/>` +
    `<line x1="23.4" y1="23.4" x2="28.6" y2="28.6" stroke="#fff" stroke-width="3" stroke-linecap="butt" stroke-dasharray=".8 1.6" stroke-opacity=".8"/>`,
    `<g id="k"><path d="${blade}"/></g>` + wcGrad(bladeStops)
  );
}

function wcBolt(stops, pointer) {
  return wcStickerSvg(
    `<path d="M9.5 2.5 L25.5 20.2 L16.8 20.2 L20.5 29.5 L5.8 14.7 L13.4 14.7 Z"/>`, "url(#g)", wcGrad(stops),
    `<path d="M11 6.2 L14.6 10.4" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-opacity=".85"/>` +
    (pointer ? wcBadge(25.5, 6, 4, "#fff") : ""),
    1.6
  );
}

// ---------------- Themes ----------------

var WEB_CURSORS = {
  aurora: {
    label: "Aurora Arrow",
    palette: ["#a78bfa", "#f472b6", "#22d3ee", "#fde68a"],
    normal: { svg: wcArrow(["#c4b5fd", "#f472b6", "#22d3ee"]), hx: 5, hy: 4 },
    pointer: { svg: wcArrow(["#c4b5fd", "#f472b6", "#22d3ee"], "#fde047"), hx: 5, hy: 4 },
  },
  sakura: {
    label: "Sakura",
    palette: ["#f9a8d4", "#fbcfe8", "#f472b6", "#ffffff"],
    normal: { svg: wcBlossom("#f472b6", "#f59e0b"), hx: 16, hy: 16 },
    pointer: { svg: wcBlossom("#ec4899", "#f59e0b", true), hx: 16, hy: 16 },
  },
  moon: {
    label: "Moon",
    palette: ["#fde68a", "#c4b5fd", "#93c5fd", "#ffffff"],
    normal: { svg: wcMoon(["#fffbeb", "#fde047", "#f59e0b"], "#c4b5fd"), hx: Math.round(WC_MOON.p1[0]), hy: Math.round(WC_MOON.p1[1]) },
    pointer: { svg: wcMoon(["#fffbeb", "#fde047", "#f59e0b"], "#93c5fd", true), hx: Math.round(WC_MOON.p1[0]), hy: Math.round(WC_MOON.p1[1]) },
  },
  neon: {
    label: "Neon",
    palette: ["#22d3ee", "#e879f9", "#a3e635", "#ffffff"],
    normal: { svg: wcRing(["#22d3ee", "#e879f9"]), hx: 16, hy: 16 },
    pointer: { svg: wcRing(["#e879f9", "#22d3ee"], true), hx: 16, hy: 16 },
  },
  wand: {
    label: "Magic Wand",
    palette: ["#fde047", "#c084fc", "#f9a8d4", "#ffffff"],
    normal: { svg: wcWand(["#fffbeb", "#fde047", "#f59e0b"]), hx: 10, hy: 10 },
    pointer: { svg: wcWand(["#fdf2f8", "#f9a8d4", "#ec4899"], true), hx: 10, hy: 10 },
  },
  heart: {
    label: "Kawaii Heart",
    palette: ["#fb7185", "#f9a8d4", "#fda4af", "#ffffff"],
    normal: { svg: wcHeart(["#fecdd3", "#fb7185", "#e11d48"]), hx: 16, hy: 16 },
    pointer: { svg: wcHeart(["#fce7f3", "#f472b6", "#db2777"], true), hx: 16, hy: 16 },
  },
  paw: {
    label: "Cat Paw",
    palette: ["#fdba74", "#f9a8d4", "#fde68a", "#ffffff"],
    normal: { svg: wcPaw(["#fff1f2", "#fda4af", "#f472b6"]), hx: 16, hy: 16 },
    pointer: { svg: wcPaw(["#fff7ed", "#fdba74", "#fb923c"], true), hx: 16, hy: 16 },
  },
  katana: {
    label: "Katana",
    palette: ["#e2e8f0", "#93c5fd", "#f43f5e", "#ffffff"],
    normal: { svg: wcKatana(["#ffffff", "#e2e8f0", "#94a3b8"]), hx: 4, hy: 4 },
    pointer: { svg: wcKatana(["#ffffff", "#fecdd3", "#fb7185"], "#f43f5e"), hx: 4, hy: 4 },
  },
  bolt: {
    label: "Lightning",
    palette: ["#fde047", "#facc15", "#38bdf8", "#ffffff"],
    normal: { svg: wcBolt(["#fefce8", "#fde047", "#f59e0b"]), hx: 10, hy: 3 },
    pointer: { svg: wcBolt(["#f0f9ff", "#38bdf8", "#6366f1"], true), hx: 10, hy: 3 },
  },
};

var WEB_CURSOR_EFFECTS = {
  sparkle: "✦ Sparkle",
  burst3d: "◆ Starburst 3D",
  sakura: "❀ Sakura",
  hearts: "♥ Hearts",
  none: "Off",
};

var WEB_CURSOR_SIZES = { 32: "S", 40: "M", 48: "L" };

var WEB_CURSOR_DEFAULTS = { enabled: true, cursor: "aurora", effect: "sparkle", trail: true, size: 32 };

function webCursorTheme(key) {
  return WEB_CURSORS[key] || WEB_CURSORS[WEB_CURSOR_DEFAULTS.cursor];
}

function webCursorDataUrl(variant, size = 32) {
  const svg = variant.svg.replace('width="32" height="32"', `width="${size}" height="${size}"`);
  return "data:image/svg+xml," + encodeURIComponent(svg);
}

function webCursorValue(variant, size, fallback) {
  const k = size / 32;
  return `url("${webCursorDataUrl(variant, size)}") ${Math.round(variant.hx * k)} ${Math.round(variant.hy * k)}, ${fallback}`;
}

function webCursorCss(theme, size) {
  size = WEB_CURSOR_SIZES[size] ? +size : 32;
  const normal = webCursorValue(theme.normal, size, "auto");
  const pointer = webCursorValue(theme.pointer, size, "pointer");
  return `
    html, body, *, *::before, *::after { cursor: ${normal} !important; }
    a, a *, button, button *, [role="button"], [role="button"] *, [role="link"], [role="tab"],
    [role="menuitem"], [role="option"], label, select, summary, [onclick],
    input[type="submit"], input[type="button"], input[type="reset"], input[type="checkbox"],
    input[type="radio"], input[type="file"], input[type="range"], input[type="color"] {
      cursor: ${pointer} !important;
    }
    input:not([type]), input[type="text"], input[type="search"], input[type="email"],
    input[type="password"], input[type="url"], input[type="number"], input[type="tel"],
    textarea, [contenteditable=""], [contenteditable="true"], [contenteditable="true"] * {
      cursor: text !important;
    }
  `;
}
