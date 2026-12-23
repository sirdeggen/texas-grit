// The Texas Grit picture for the app icon, the favicon and the hub tile: one list of flat shapes, written once and used by the
// icon script (raster) and by meta.js (SVG). A burnt-orange sun with paper rays over a turquoise hill, a black mesquite and a lone gold star.
const N = '#14173F'; const K = '#0B0D2B'; const O = '#C9531C'; const T = '#19A9A3'; const G = '#F2C85B'; const OC = '#DDA03A'; const PA = '#F7F1E3'; const RU = '#8D3414'; const IN = '#2B3178'; const SK = '#F2D0B1'; const HAIR = '#E2BD5F';
const circle = (cx, cy, r, fill) => ({ t: 'c', cx, cy, r, fill });
const poly = (pts, fill) => ({ t: 'p', pts, fill });
const rrect = (x, y, w, h, r, fill) => ({ t: 'r', x, y, w, h, r, fill });
const star = (cx, cy, R, r, n, fill, rot = 0) => { const pts = []; for (let i = 0; i < n * 2; i++) { const a = rot - Math.PI / 2 + (i * Math.PI) / n; const k = i % 2 ? r : R; pts.push([cx + Math.cos(a) * k, cy + Math.sin(a) * k]); } return poly(pts, fill); };
const wedge = (cx, cy, r0, r1, a, w, fill) => poly([[cx + Math.cos(a - w) * r0, cy + Math.sin(a - w) * r0], [cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1], [cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1], [cx + Math.cos(a + w) * r0, cy + Math.sin(a + w) * r0]], fill);
const arc = (cx, cy, r, w, a0, a1, fill) => { const pts = []; const n = 24; for (let i = 0; i <= n; i++) { const a = a0 + ((a1 - a0) * i) / n; pts.push([cx + Math.cos(a) * (r + w / 2), cy + Math.sin(a) * (r + w / 2)]); } for (let i = n; i >= 0; i--) { const a = a0 + ((a1 - a0) * i) / n; pts.push([cx + Math.cos(a) * (r - w / 2), cy + Math.sin(a) * (r - w / 2)]); } return poly(pts, fill); };
const mesquite = (x, y, s) => [poly([[x - 2 * s, y], [x - 1.2 * s, y - 20 * s], [x - 6 * s, y - 30 * s], [x - 4.4 * s, y - 31 * s], [x - 0.6 * s, y - 25 * s], [x + 3 * s, y - 33 * s], [x + 5 * s, y - 32 * s], [x + 1 * s, y - 20 * s], [x + 2 * s, y]], K), circle(x - 9 * s, y - 33 * s, 7 * s, K), circle(x - 1 * s, y - 38 * s, 8 * s, K), circle(x + 8 * s, y - 35 * s, 7 * s, K), circle(x - 15 * s, y - 29 * s, 5 * s, K), circle(x + 14 * s, y - 30 * s, 5 * s, K)];

/** Square art on a 100 x 100 grid. `maskable` keeps the art in the central 80 % on a full-bleed Night ink square. */
export function iconShapes({ maskable = false } = {}) {
  const out = [maskable ? rrect(0, 0, 100, 100, 0, N) : rrect(0, 0, 100, 100, 22, N)];
  const k = maskable ? 0.8 : 1; const cx = 50; const cy = 54; const X = (x) => cx + (x - cx) * k; const Y = (y) => cy + (y - cy) * k; const R = (r) => r * k;
  const sx = 52; const sy = 58; out.push(circle(X(sx), Y(sy), R(30), G));
  out.push(circle(X(50), Y(56), R(30), O));
  for (let i = 0; i < 12; i++) out.push(wedge(X(50), Y(56), R(34), R(i % 2 ? 42 : 47), (i / 12) * Math.PI * 2 + 0.1, 0.07, PA));
  out.push(arc(X(50), Y(56), R(36), R(1.6), 0, Math.PI * 2, OC)); out.push(arc(X(50), Y(56), R(22), R(1.6), 0.4, 4.2, PA));
  out.push(poly([[X(0), Y(74)], [X(18), Y(70)], [X(44), Y(73)], [X(70), Y(69)], [X(100), Y(73)], [X(100), Y(100)], [X(0), Y(100)]], T));
  out.push(poly([[X(14), Y(82)], [X(30), Y(81)], [X(30), Y(83)], [X(14), Y(84)]], PA), poly([[X(52), Y(88)], [X(72), Y(87)], [X(72), Y(89)], [X(52), Y(90)]], PA), poly([[X(78), Y(79)], [X(92), Y(78)], [X(92), Y(80)], [X(78), Y(81)]], PA));
  out.push(...mesquite(X(21), Y(88), k)); out.push(star(X(81), Y(21), R(8), R(3.2), 5, G));
  return out;
}
/** Wide art on 160 x 150 for the hub tile, with Audrey's wide hat and golden ponytail in front of the sun. */
export function tileShapes() {
  const out = [rrect(0, 0, 160, 150, 26, N), circle(82, 92, 52, G), circle(80, 90, 52, O)];
  for (let i = 0; i < 14; i++) out.push(wedge(80, 90, 57, i % 2 ? 68 : 76, (i / 14) * Math.PI * 2 + 0.1, 0.06, PA));
  out.push(arc(80, 90, 60, 2.2, 0, Math.PI * 2, OC), arc(80, 90, 38, 2.2, 0.4, 4.4, PA));
  out.push(poly([[0, 118], [34, 111], [78, 116], [120, 110], [160, 116], [160, 150], [0, 150]], T)); out.push(poly([[20, 130], [48, 128], [48, 131], [20, 133]], PA), poly([[100, 138], [134, 136], [134, 139], [100, 141]], PA));
  out.push(...mesquite(22, 132, 1.5)); out.push(star(136, 30, 12, 4.8, 5, G));
  // Audrey: a golden ponytail, a round face, a wide Ochre hat with an Indigo band
  out.push(poly([[104, 86], [118, 90], [124, 112], [116, 126], [110, 112], [106, 98]], HAIR), circle(94, 100, 17, N), circle(94, 100, 15, SK), circle(88, 100, 2.2, N), circle(100, 100, 2.2, N), poly([[88, 108], [94, 111], [100, 108], [94, 113]], N), circle(83, 104, 3, '#EC7A2C'), circle(105, 104, 3, '#EC7A2C'));
  out.push(poly([[74, 90], [78, 70], [110, 70], [114, 90]], OC), poly([[74, 88], [114, 88], [114, 83], [74, 83]], IN), { t: 'e', cx: 94, cy: 90, rx: 34, ry: 6, fill: OC }, { t: 'e', cx: 94, cy: 92, rx: 34, ry: 5, fill: RU });
  out.push({ t: 'e', cx: 94, cy: 90, rx: 34, ry: 5.4, fill: OC }); out.push(poly([[74, 140], [80, 120], [108, 120], [114, 140], [94, 148]], '#C9531C'), poly([[84, 122], [94, 134], [104, 122]], T));
  return out;
}
const f = (n) => Math.round(n * 100) / 100;
export function toSvg(shapes, w, h, { vb = `0 0 ${w} ${h}`, label = true } = {}) {
  const el = (s) => { if (s.t === 'c') return `<circle cx="${f(s.cx)}" cy="${f(s.cy)}" r="${f(s.r)}" fill="${s.fill}"/>`; if (s.t === 'e') return `<ellipse cx="${s.cx}" cy="${s.cy}" rx="${s.rx}" ry="${s.ry}" fill="${s.fill}"/>`; if (s.t === 'r') return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.r}" fill="${s.fill}"/>`; return `<polygon points="${s.pts.map((p) => `${f(p[0])},${f(p[1])}`).join(' ')}" fill="${s.fill}"/>`; };
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${h}"${label ? ' role="img" aria-label="Texas Grit"' : ' aria-hidden="true"'}>${shapes.map(el).join('')}</svg>`;
}
/** Shapes as polygons only (for the raster script): circles, ellipses and rounded rectangles become many-sided. */
export function toPolygons(shapes) { const out = []; for (const s of shapes) { if (s.t === 'p') out.push({ pts: s.pts, fill: s.fill }); else if (s.t === 'c') out.push({ pts: Array.from({ length: 72 }, (_, i) => [s.cx + Math.cos((i / 72) * Math.PI * 2) * s.r, s.cy + Math.sin((i / 72) * Math.PI * 2) * s.r]), fill: s.fill }); else if (s.t === 'e') out.push({ pts: Array.from({ length: 72 }, (_, i) => [s.cx + Math.cos((i / 72) * Math.PI * 2) * s.rx, s.cy + Math.sin((i / 72) * Math.PI * 2) * s.ry]), fill: s.fill }); else if (s.t === 'r') { const r = Math.min(s.r, s.w / 2, s.h / 2); const pts = []; const corner = (cx, cy, a0) => { for (let i = 0; i <= 8; i++) { const a = a0 + (i / 8) * (Math.PI / 2); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); } }; corner(s.x + s.w - r, s.y + r, -Math.PI / 2); corner(s.x + s.w - r, s.y + s.h - r, 0); corner(s.x + r, s.y + s.h - r, Math.PI / 2); corner(s.x + r, s.y + r, Math.PI); out.push({ pts, fill: s.fill }); } } return out; }
