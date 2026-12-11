// ===== PIX: pixel-art rasterizer with cel shading + outlines =====
// Draw a frame into a small buffer (facing right, origin at the feet).
const LIGHT = [-0.6, -0.8];
function hex(h) { return parseInt(h.slice(1), 16); }
function M(hi, base, sh, dk) { return { hi: hex(hi), base: hex(base), sh: hex(sh), dk: hex(dk || sh) }; }
function toneOf(m, nx, ny, flat) {
  if (flat) return m.base;
  const d = nx * LIGHT[0] + ny * LIGHT[1], l = Math.hypot(nx, ny);
  if (d > 0.42 && l > 0.25) return m.hi;
  if (d < -0.55 && l > 0.5) return m.dk;
  if (d < -0.18) return m.sh;
  return m.base;
}
class Pix {
  constructor(w, h, ox, oy, sc = 1) { this.w = w; this.h = h; this.ox = ox; this.oy = oy; this.sc = sc; this.c = new Int32Array(w * h).fill(-1); this.g = new Int16Array(w * h).fill(-1); this.o = new Int16Array(w * h).fill(-1); this.order = 0; this.groups = {}; this.noLine = new Uint8Array(w * h); }
  gid(name) { if (!(name in this.groups)) this.groups[name] = Object.keys(this.groups).length; return this.groups[name]; }
  put(x, y, col, grp, line = 1) { if (this.blk && grp === 'face' && !line) { const b = Math.round(this.sc); const X = Math.floor(x * this.sc + this.ox), Y = Math.floor(y * this.sc + this.oy); for (let j = 0; j < b; j++) for (let i = 0; i < b; i++) this.put0(X + i, Y + j, col, grp, line); return; } x = Math.floor(x * this.sc + this.ox); y = Math.floor(y * this.sc + this.oy); this.put0(x, y, col, grp, line); }
  put0(x, y, col, grp, line) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.c[i] = col; if (grp !== undefined) { this.g[i] = this.gid(grp); this.o[i] = this.order; this.noLine[i] = line ? 0 : 1; } }
  // generic shape fill: test(px,py) -> [inside, nx, ny]
  fill(grp, bb, test, mat, opt = {}) {
    this.order++; const sc = this.sc; const [x0, y0, x1, y1] = bb;
    for (let y = Math.floor(y0 * sc + this.oy); y <= Math.ceil(y1 * sc + this.oy); y++) for (let x = Math.floor(x0 * sc + this.ox); x <= Math.ceil(x1 * sc + this.ox); x++) {
      if (x < 0 || y < 0 || x >= this.w || y >= this.h) continue;
      const px = (x + 0.5 - this.ox) / sc, py = (y + 0.5 - this.oy) / sc; const r = test(px, py); if (!r) continue;
      let col = typeof mat === 'function' ? mat(px, py, r[1], r[2]) : toneOf(mat, r[1], r[2], opt.flat);
      if (col == null) continue; if (opt.tint) col = tint(col, opt.tint);
      const i = y * this.w + x; this.c[i] = col; this.g[i] = this.gid(grp); this.o[i] = this.order; this.noLine[i] = opt.noLine ? 1 : 0;
    }
  }
  ell(grp, cx, cy, rx, ry, mat, opt = {}) { const a = opt.rot || 0, ca = Math.cos(a), sa = Math.sin(a); const R = Math.max(rx, ry) + 1;
    this.fill(grp, [cx - R, cy - R, cx + R, cy + R], (x, y) => { const dx = x - cx, dy = y - cy; const u = (dx * ca + dy * sa) / rx, v = (-dx * sa + dy * ca) / ry; if (u * u + v * v > 1) return null; return [1, u * ca - v * sa, u * sa + v * ca]; }, mat, opt); }
  cap(grp, a, b, r, mat, opt = {}) { const r2 = opt.r2 !== undefined ? opt.r2 : r; const R = Math.max(r, r2) + 1;
    const vx = b[0] - a[0], vy = b[1] - a[1], L2 = vx * vx + vy * vy || 1e-6;
    this.fill(grp, [Math.min(a[0], b[0]) - R, Math.min(a[1], b[1]) - R, Math.max(a[0], b[0]) + R, Math.max(a[1], b[1]) + R], (x, y) => { let t = ((x - a[0]) * vx + (y - a[1]) * vy) / L2; t = Math.max(0, Math.min(1, t)); const qx = a[0] + vx * t, qy = a[1] + vy * t; const rr = r + (r2 - r) * t; const dx = x - qx, dy = y - qy; const d = Math.hypot(dx, dy); if (d > rr) return null; return [1, dx / rr, dy / rr]; }, mat, opt); }
  poly(grp, pts, mat, opt = {}) { let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of pts) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2 || 1, ry = (y1 - y0) / 2 || 1;
    this.fill(grp, [x0, y0, x1, y1], (x, y) => { let ins = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) ins = !ins; } return ins ? [1, (x - cx) / rx * 0.8, (y - cy) / ry * 0.8] : null; }, mat, opt); }
  line(a, b, col, grp, w = 1) { const n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) * 2 * this.sc)); for (let i = 0; i <= n; i++) { const t = i / n; const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; this.put(x, y, col, grp, 0); if (w > 1) this.put(x, y + 1, col, grp, 0); } }
  // outline pass: outer outline + inner lines between groups
  finish(OL = 0x170d1c, inner = true) {
    const { w, h, c, g, o } = this; const out = new Int32Array(c);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x;
      if (c[i] < 0) { if ((x > 0 && c[i - 1] >= 0 && !this.noLine[i - 1]) || (x < w - 1 && c[i + 1] >= 0 && !this.noLine[i + 1]) || (y > 0 && c[i - w] >= 0 && !this.noLine[i - w]) || (y < h - 1 && c[i + w] >= 0 && !this.noLine[i + w])) out[i] = OL; continue; }
      if (!inner || this.noLine[i]) continue;
      for (const j of [i - 1, i + 1, i - w, i + w]) { if (j < 0 || j >= w * h || c[j] < 0) continue; if (g[j] !== g[i] && o[j] < o[i] && !this.noLine[j]) { out[i] = mix(c[i], OL, 0.72); break; } } }
    this.c = out; return this;
  }
  toCanvas(cv, x = 0, y = 0) { const ctx = cv.getContext('2d'); const id = ctx.createImageData(this.w, this.h); for (let i = 0; i < this.c.length; i++) { const v = this.c[i]; if (v < 0) continue; id.data[i * 4] = v >> 16 & 255; id.data[i * 4 + 1] = v >> 8 & 255; id.data[i * 4 + 2] = v & 255; id.data[i * 4 + 3] = 255; } ctx.putImageData(id, x, y); }
}
function mix(a, b, t) { const r = (a >> 16 & 255) * (1 - t) + (b >> 16 & 255) * t, g = (a >> 8 & 255) * (1 - t) + (b >> 8 & 255) * t, bl = (a & 255) * (1 - t) + (b & 255) * t; return (r << 16) | (g << 8) | (bl | 0); }
function tint(c, t) { return mix(c, t[0], t[1]); }
const lerpN = (a, b, t) => a + (b - a) * t;
function lerpPose(A, B, t) { const o = {}; for (const k in A) { const a = A[k], b = B[k]; if (Array.isArray(a) && Array.isArray(b)) o[k] = a.map((v, i) => typeof v === 'number' ? lerpN(v, b[i], t) : v); else if (typeof a === 'number' && typeof b === 'number') o[k] = lerpN(a, b, t); else o[k] = t < 0.5 ? a : (b === undefined ? a : b); } for (const k in B) if (!(k in o)) o[k] = B[k]; return o; }
function ik2(a, t, l1, l2, bendSign) { const dx = t[0] - a[0], dy = t[1] - a[1]; let d = Math.hypot(dx, dy); const dd = Math.min(d, l1 + l2 - 0.01); const ang = Math.atan2(dy, dx); const cosA = (l1 * l1 + dd * dd - l2 * l2) / (2 * l1 * dd); const A = Math.acos(Math.max(-1, Math.min(1, cosA))) * bendSign; const e = [a[0] + Math.cos(ang + A) * l1, a[1] + Math.sin(ang + A) * l1]; const end = d > l1 + l2 ? [a[0] + Math.cos(ang) * (l1 + l2), a[1] + Math.sin(ang) * (l1 + l2)] : t; return [e, end]; }
const ease = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
// keyframed animation: keys [[time, pose]], returns pose at t
function keyAt(keys, t, loop) { const T = keys[keys.length - 1][0]; if (loop) t = ((t % T) + T) % T; else t = Math.min(t, T); for (let i = 0; i < keys.length - 1; i++) { const [ta, pa] = keys[i], [tb, pb] = keys[i + 1]; if (t >= ta && t <= tb) { const u = tb > ta ? (t - ta) / (tb - ta) : 0; return lerpPose(pa, pb, pb.step ? 0 : (pb.lin ? u : ease(u))); } } return keys[keys.length - 1][1]; }
