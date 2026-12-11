// ===== BACKGROUNDS — Cidade Futurista (chapter 1), native 480x270 pixel art =====
const GW = 480, GH = 270, FLOOR_Y = 158, FLOOR_H = 108;
function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
function hsh(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); }
const NEON = ['#ff3ad2', '#3af2ff', '#ffd23a', '#8a5aff', '#3aff8a', '#ff5a3a'];
function pixText(g, s, x, y, col, sz = 8) { g.font = `${sz}px "Press Start 2P", monospace`; g.fillStyle = col; g.textBaseline = 'top'; g.fillText(s, x, y); }
function posterInto(g, img, x, y, w, h) { if (!img) { g.fillStyle = '#3a2a5a'; g.fillRect(x, y, w, h); return; } const [c, cg] = cnv(w, h); cg.imageSmoothingEnabled = true; const s = Math.max(w / img.width, h / img.height); cg.drawImage(img, (w - img.width * s) / 2, 0, img.width * s, img.height * s); g.drawImage(c, x, y); }
// building row generator
function buildingRow(len, h0, h1, cols, seed, opt = {}) {
  const [c, g] = cnv(len, 220); let x = 0, i = 0;
  while (x < len) { const w = 30 + Math.floor(hsh(seed + i) * 50), h = h0 + Math.floor(hsh(seed + i * 3 + 1) * (h1 - h0)); const col = cols[i % cols.length];
    g.fillStyle = col; g.fillRect(x, 220 - h, w, h); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(x + w - 4, 220 - h, 4, h);
    if (opt.broken && hsh(seed + i * 7) > 0.4) { g.clearRect(x + w * 0.4, 220 - h - 2, w * 0.6, 10 + hsh(i) * 20); for (let k = 0; k < 6; k++) g.clearRect(x + w * 0.4 + hsh(i + k) * w * 0.6, 220 - h + 8 + k * 3, 4, 4); }
    for (let y = 220 - h + 6; y < 214; y += 7) for (let xx = x + 3; xx < x + w - 6; xx += 6) if (hsh(xx * 1.3 + y * 7.1 + seed) > (opt.broken ? 0.75 : 0.5)) { g.fillStyle = hsh(xx + y) > 0.7 ? '#7af2ff' : '#ffd98a'; g.fillRect(xx, y, 3, 3); }
    if (opt.antenna && hsh(i + seed) > 0.6) { g.fillStyle = col; g.fillRect(x + w / 2, 220 - h - 14, 2, 14); }
    x += w + (opt.gap ? Math.floor(hsh(i + 9) * 8) : 0); i++; }
  return c;
}

// ---------- 3-plane city: unique buildings ----------
const BPAL = [['#3a2a6a', '#5a48a0', '#22184a'], ['#24406a', '#3e6aa0', '#142a4a'], ['#4a2a5a', '#7a4a8a', '#2a1638'], ['#2a4a5a', '#4a7a8a', '#18303a'], ['#5a3a4a', '#8a5a6a', '#3a2232'], ['#303050', '#50508a', '#1c1c34']];
const BPAL_B = [['#4a2a26', '#6a3e34', '#2a1614'], ['#3a2a2a', '#5a403a', '#221616'], ['#4a3424', '#6e4e34', '#2a1c12']];
function rectL(g, x, y, w, h, p) { g.fillStyle = p[0]; g.fillRect(x, y, w, h); g.fillStyle = p[1]; g.fillRect(x, y, Math.max(2, Math.floor(w * 0.18)), h); g.fillStyle = p[2]; g.fillRect(x + w - Math.max(3, Math.floor(w * 0.22)), y, Math.max(3, Math.floor(w * 0.22)), h); g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(x, y, w, 1); }
function winGrid(g, x, y, w, h, sx, sy, ww, wh, seed, on, cols) { for (let yy = y; yy < y + h - wh; yy += sy) for (let xx = x; xx < x + w - ww; xx += sx) { const r = hsh(xx * 0.71 + yy * 3.3 + seed); g.fillStyle = r < on ? cols[Math.floor(hsh(xx + yy * 2 + seed) * cols.length)] : 'rgba(0,0,0,0.35)'; g.fillRect(xx, yy, ww, wh); } }
function drawBuilding(g, x, base, w, h, type, p, broken, seed, IMG, S) {
  const top = base - h; const warm = broken ? ['#ff8a3a', '#5a2a1a'] : ['#ffd98a', '#7af2ff', '#ff9ad8', '#fff2c0'];
  const on = broken ? 0.12 : 0.45; const neon = NEON[seed % 6];
  if (type === 0) { rectL(g, x, top, w, h, p); for (let xx = x + 3; xx < x + w; xx += 4) { g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(xx, top, 1, h); } winGrid(g, x + 2, top + 6, w - 4, h - 8, 4, 5, 2, 3, seed, on * 0.8, warm); g.fillStyle = p[2]; g.fillRect(x + w / 2 - 1, top - 22, 2, 22); g.fillRect(x + w / 2 - 4, top - 6, 8, 6); S.blinks.push({ x: x + w / 2, y: top - 23, c: '#ff3a3a' }); g.fillStyle = neon; g.fillRect(x, top + 3, w, 1); }
  else if (type === 1) { const t2 = [[0, 0.55], [0.12, 0.3], [0.26, 0.15]]; let yy = base; for (const [inset, frac] of t2) { const hh = Math.floor(h * frac), ww = Math.floor(w * (1 - inset * 2)); rectL(g, x + Math.floor(w * inset), yy - hh, ww, hh, p); for (let k = x + Math.floor(w * inset) + 3; k < x + Math.floor(w * inset) + ww - 2; k += 5) { g.fillStyle = p[2]; g.fillRect(k, yy - hh + 2, 1, hh - 2); } winGrid(g, x + Math.floor(w * inset) + 4, yy - hh + 4, ww - 6, hh - 4, 5, 6, 2, 3, seed + yy, on, warm); g.fillStyle = '#ffe9a0'; g.fillRect(x + Math.floor(w * inset), yy - hh, ww, 1); yy -= hh; } g.fillStyle = p[1]; g.beginPath(); g.moveTo(x + w / 2 - 6, yy); g.lineTo(x + w / 2, yy - 18); g.lineTo(x + w / 2 + 6, yy); g.fill(); S.beams.push({ x: x + w / 2, y: yy - 16 }); }
  else if (type === 2) { rectL(g, x, top, w, h, p); for (let yy = top + 8; yy < base - 4; yy += 11) { winGrid(g, x + 3, yy, w - 6, 6, 7, 11, 4, 5, seed + yy, on, warm); g.fillStyle = p[2]; g.fillRect(x - 1, yy + 6, w + 2, 2); g.fillStyle = 'rgba(200,200,220,0.35)'; for (let k = x; k < x + w; k += 3) g.fillRect(k, yy + 3, 1, 3); if (hsh(seed + yy) > 0.5) { g.fillStyle = '#8a8aa0'; g.fillRect(x + w - 8, yy + 1, 5, 4); } } g.fillStyle = '#5a4a3a'; g.fillRect(x + 6, top - 12, 10, 10); g.fillStyle = '#7a6a5a'; g.fillRect(x + 6, top - 12, 10, 2); g.fillStyle = '#2a2020'; g.fillRect(x + 7, top - 2, 2, 2); g.fillRect(x + 13, top - 2, 2, 2); g.fillStyle = p[2]; g.fillRect(x + w - 10, top - 16, 1, 16); g.fillRect(x + w - 13, top - 12, 7, 1); }
  else if (type === 3) { rectL(g, x, top + 16, w, h - 16, p); winGrid(g, x + 4, top + 24, w - 8, h - 26, 6, 7, 3, 3, seed, on, warm); g.fillStyle = p[1]; g.beginPath(); g.ellipse(x + w / 2, top + 16, w / 2 - 2, 16, 0, Math.PI, 0); g.fill(); g.fillStyle = p[2]; g.beginPath(); g.ellipse(x + w / 2 + 4, top + 16, w / 2 - 8, 13, 0, Math.PI, 0); g.fill(); g.strokeStyle = 'rgba(255,255,255,0.25)'; for (let k = -2; k <= 2; k++) { g.beginPath(); g.ellipse(x + w / 2, top + 16, Math.abs(k) * (w / 6), 16, 0, Math.PI, 0); g.stroke(); } g.fillStyle = neon; g.fillRect(x + 2, top + 16, w - 4, 2); S.glows.push({ x: x + w / 2, y: top + 16, c: neon, r: w * 0.7 }); }
  else if (type === 4) { const cx = x + w / 2, ww = Math.floor(w * 0.6); rectL(g, cx - ww / 2, top, ww, h, p); winGrid(g, cx - ww / 2 + 3, top + 4, ww - 6, h - 6, 4, 4, 2, 2, seed, on * 0.7, warm); for (let yy = top + 10; yy < base - 10; yy += 22) { g.fillStyle = neon; g.fillRect(cx - ww / 2 - 4, yy, ww + 8, 2); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(cx - ww / 2 - 4, yy, 4, 2); S.glows.push({ x: cx, y: yy, c: neon, r: ww }); } g.fillStyle = '#c8c8d8'; g.beginPath(); g.ellipse(cx, top - 6, 8, 4, -0.3, 0, 7); g.fill(); g.fillRect(cx - 1, top - 6, 2, 6); }
  else if (type === 5) { rectL(g, x, top, w, h, p); winGrid(g, x + 3, top + 4, w - 6, h - 6, 5, 6, 3, 3, seed, on, warm); const bw = Math.min(46, w + 10), bh = 50, bx = x + w / 2 - bw / 2, by = top - bh - 6; g.fillStyle = '#0a0612'; g.fillRect(bx - 3, by - 3, bw + 6, bh + 6); g.fillRect(bx + 6, by + bh, 3, 9); g.fillRect(bx + bw - 9, by + bh, 3, 9); const posters = ['SIMAO RAPIDO', 'CIGANOMAN', 'MR DELICIA', 'VINISHOT', 'BADALO MAN', 'BUOLHO', 'CHAPA', 'MICANCA']; posterInto(g, IMG[posters[seed % 8]], bx, by, bw, bh); g.fillStyle = neon; g.fillRect(bx - 3, by - 3, bw + 6, 2); g.fillRect(bx - 3, by + bh + 1, bw + 6, 2); S.glows.push({ x: bx + bw / 2, y: by + bh / 2, c: neon, r: 50 }); if (broken) { g.fillStyle = '#100606'; g.fillRect(bx + bw * 0.4, by + 8, bw * 0.3, bh * 0.5); } }
  else if (type === 6) { const ww = Math.floor(w * 0.38); rectL(g, x, top + 10, ww, h - 10, p); rectL(g, x + w - ww, top, ww, h, p); winGrid(g, x + 2, top + 14, ww - 4, h - 16, 4, 5, 2, 3, seed, on, warm); winGrid(g, x + w - ww + 2, top + 4, ww - 4, h - 6, 4, 5, 2, 3, seed + 3, on, warm); const by = top + h * 0.35; g.fillStyle = p[2]; g.fillRect(x + ww, by, w - ww * 2, 8); g.fillStyle = '#9af2ff'; g.fillRect(x + ww, by + 2, w - ww * 2, 3); }
  else { rectL(g, x, top + 12, w, h - 12, p); winGrid(g, x + 3, top + 18, w - 6, h - 20, 5, 6, 3, 3, seed, on, warm); g.fillStyle = p[1]; g.beginPath(); g.moveTo(x, top + 12); g.lineTo(x + w / 2, top - 10); g.lineTo(x + w, top + 12); g.fill(); g.fillStyle = p[2]; g.beginPath(); g.moveTo(x + w / 2, top - 10); g.lineTo(x + w, top + 12); g.lineTo(x + w / 2 + 2, top + 12); g.fill(); S.holos.push({ x: x + w / 2, y: top - 30, c: neon, txt: ['HERÓIS', 'NEON', 'MECH', 'HQ', 'DATA', 'BAR'][seed % 6] }); }
  // rooftop neon sign / ad
  if (!broken && hsh(seed * 3.3) > 0.55 && type !== 5) { const words = ['CYBER', 'HQ', 'NEON', 'BAR', 'HERÓIS', 'MECH', 'DATA', 'AURA']; const wd = words[seed % 8]; g.fillStyle = '#0a0612'; g.fillRect(x + 2, top + 10, wd.length * 8 + 4, 12); pixText(g, wd, x + 4, top + 12, neon, 8); S.glows.push({ x: x + 4 + wd.length * 4, y: top + 16, c: neon, r: 26 }); }
  if (broken) { // damage: holes, cracks, beams, fires
    for (let k = 0; k < 3; k++) { const hx = x + hsh(seed + k) * (w - 10), hy = top + hsh(seed + k * 2) * h * 0.6, hw = 6 + hsh(seed + k * 5) * 14; g.fillStyle = '#120606'; g.beginPath(); g.moveTo(hx, hy); g.lineTo(hx + hw, hy + 2); g.lineTo(hx + hw * 0.7, hy + hw * 0.8); g.lineTo(hx + 2, hy + hw * 0.6); g.fill(); g.strokeStyle = '#6a5a4a'; g.beginPath(); g.moveTo(hx + 2, hy + 3); g.lineTo(hx + hw - 2, hy + hw * 0.5); g.stroke(); if (hsh(seed + k * 9) > 0.5) S.fires.push({ x: hx + hw / 2, y: hy + hw * 0.5 }); }
    g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(x - 2, top - 30); g.lineTo(x + w + 2, top - 30); g.lineTo(x + w + 2, top + 6 + hsh(seed) * 20); for (let k = 6; k >= 0; k--) g.lineTo(x + w * k / 6, top + 2 + hsh(seed + k) * 24); g.fill(); g.globalCompositeOperation = 'source-over'; }
}
function cityMid(len, broken, IMG, S) { const [c, g] = cnv(len, 240); const base = 236; let x = 0, i = 0; while (x < len) { const w = 34 + Math.floor(hsh(i * 7.7 + 3) * 40), h = 92 + Math.floor(hsh(i * 3.1 + 1) * 62), type = (i * 5 + Math.floor(hsh(i) * 3)) % 8; const pal = broken ? BPAL_B[i % 3] : BPAL[(i * 7) % 6]; drawBuilding(g, x, base, w, h, type, pal, broken, i, IMG, S); x += w + 4 + Math.floor(hsh(i + 9) * 10); i++; } return c; }
function citySkyline(len, broken) { const [c, g] = cnv(len, 120); let x = 0, i = 0; while (x < len) { const w = 14 + hsh(i + 50) * 30, h = 30 + hsh(i + 70) * 80; g.fillStyle = broken ? '#3a1416' : '#2a1650'; g.fillRect(x, 120 - h, w, h); if (hsh(i) > 0.6) g.fillRect(x + w / 2, 120 - h - 10, 1, 10); for (let y = 120 - h + 4; y < 118; y += 5) for (let xx = x + 2; xx < x + w - 2; xx += 4) if (hsh(xx * 2.1 + y) > 0.82) { g.fillStyle = broken ? '#ff7a3a' : '#c8a0ff'; g.fillRect(xx, y, 1, 1); } x += w + 1; i++; } return c; }
function cloudLayer(w, h, broken, seed, dens) { const [c, g] = cnv(w, h); for (let i = 0; i < dens; i++) { const cx = hsh(seed + i) * w, cy = 10 + hsh(seed + i * 2) * (h - 20), r = 8 + hsh(seed + i * 3) * 18; const cols = broken ? ['#5a2a2a', '#8a3a2a', '#c86a3a'] : ['#4a2a7a', '#7a4aa0', '#d88ac8']; for (let k = 0; k < 6; k++) { const ox = (k - 2.5) * r * 0.55, oy = -Math.abs(Math.sin(k * 1.7)) * r * 0.4, rr = r * (0.55 + hsh(i + k) * 0.35); g.fillStyle = cols[0]; g.beginPath(); g.ellipse(cx + ox, cy + oy + 3, rr, rr * 0.6, 0, 0, 7); g.fill(); g.fillStyle = cols[1]; g.beginPath(); g.ellipse(cx + ox - 1, cy + oy, rr * 0.9, rr * 0.5, 0, 0, 7); g.fill(); g.fillStyle = cols[2]; g.beginPath(); g.ellipse(cx + ox - 3, cy + oy - 2, rr * 0.5, rr * 0.25, 0, 0, 7); g.fill(); } } return c; }
function drawHero(g, x, y, col, t, dir) { g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(dir, 1); const gl = g.createRadialGradient(0, 0, 0, 0, 0, 14); gl.addColorStop(0, col + 'aa'); gl.addColorStop(1, col + '00'); g.fillStyle = gl; g.fillRect(-14, -14, 28, 28); for (let k = 1; k < 8; k++) { g.fillStyle = col + Math.floor(200 - k * 24).toString(16).padStart(2, '0'); g.fillRect(-4 - k * 5, -1 + Math.sin(t * 6 - k) * 1, 5, 2); } g.fillStyle = '#d23a3a'; g.fillRect(-7, -3 + Math.sin(t * 10), 6, 3); g.fillStyle = '#1a1a2a'; g.fillRect(-2, -2, 8, 3); g.fillStyle = '#f0c090'; g.fillRect(6, -3, 3, 3); g.fillRect(8, -1, 2, 1); g.restore(); }
const STAGES = {};
function makeStage(id, IMG) {
  if (STAGES[id]) return STAGES[id]; if (id[0] === '2') return makeWest(id); if (id[0] === '3') return makeMig(id);
  const S = { id, len: 2600, lights: [] };
  const broken = id === '1-2', lair = id === '1-3';
  // sky
  const [sky, sg] = cnv(GW, FLOOR_Y + 10);
  const grad = sg.createLinearGradient(0, 0, 0, FLOOR_Y);
  if (lair) { grad.addColorStop(0, '#0a0a14'); grad.addColorStop(1, '#1a1a2a'); } else if (broken) { grad.addColorStop(0, '#2a0a10'); grad.addColorStop(0.6, '#8a2a1a'); grad.addColorStop(1, '#e86a2a'); } else { grad.addColorStop(0, '#0a0420'); grad.addColorStop(0.6, '#3a1260'); grad.addColorStop(1, '#a03a8a'); }
  sg.fillStyle = grad; sg.fillRect(0, 0, GW, FLOOR_Y + 10);
  // dither bands for 8-bit look
  for (let y = 0; y < FLOOR_Y; y += 2) for (let x = (y / 2) % 2; x < GW; x += 2) if (hsh(x * 3 + y) > 0.92) { sg.fillStyle = 'rgba(255,255,255,0.06)'; sg.fillRect(x, y, 1, 1); }
  S.sky = sky;
  if (!lair) {
    S.blinks = []; S.beams = []; S.glows = []; S.holos = []; S.fires = [];
    S.skyline = citySkyline(1600, broken); S.cl1 = cloudLayer(960, 90, broken, 3, 9); S.cl2 = cloudLayer(1200, 110, broken, 17, 7);
    S.mid = cityMid(2400, broken, IMG, S); S.midW = 2400;
    // near storefront wall (fight plane)
    const [near, ng] = cnv(2400, 80); for (let i = 0; i < 12; i++) { const x = i * 200; ng.fillStyle = ['#3a2a5a', '#2e2448', '#40305e'][i % 3]; ng.fillRect(x, 0, 200, 80); ng.fillStyle = 'rgba(255,255,255,0.06)'; for (let k = 0; k < 80; k += 6) ng.fillRect(x, k, 200, 1); ng.fillStyle = '#120a1e'; ng.fillRect(x + 12, 26, 70, 54); ng.fillStyle = 'rgba(255,200,120,0.35)'; ng.fillRect(x + 100, 30, 80, 34); ng.fillStyle = 'rgba(255,255,255,0.25)'; ng.fillRect(x + 104, 32, 2, 30); ng.fillRect(x + 110, 32, 1, 30);
      const aw = NEON[i % 6]; for (let k = 0; k < 9; k++) { ng.fillStyle = k % 2 ? aw : '#f0f0f0'; ng.beginPath(); ng.moveTo(x + 96 + k * 10, 22); ng.lineTo(x + 106 + k * 10, 22); ng.lineTo(x + 108 + k * 10, 30); ng.lineTo(x + 94 + k * 10, 30); ng.fill(); } ng.fillStyle = NEON[i % 6]; ng.fillRect(x + 6, 8, 188, 3); pixText(ng, ['LANCHONETE', 'BARBEARIA', 'TABACARIA', 'ACADEMIA', 'CAPAS & CIA', 'FLIPERAMA'][i % 6], x + 100, 12, '#fff', 8); ng.fillStyle = '#0a0612'; ng.fillRect(x, 76, 200, 4);
      if (broken) { ng.fillStyle = '#0a0606'; ng.fillRect(x + 110 + (i % 3) * 10, 32, 30, 30); ng.fillStyle = '#5a3a2a'; ng.fillRect(x + 20, 70, 40, 10); } }
    S.near = near;
  } else {
    const [mid, mg] = cnv(3600, 220); for (let x = 0; x < 3600; x += 40) { mg.fillStyle = (x / 40) % 2 ? '#2a2a3a' : '#24243a'; mg.fillRect(x, 0, 40, 220); mg.fillStyle = '#16162a'; mg.fillRect(x, 0, 2, 220); for (let y = 20; y < 220; y += 30) { mg.fillStyle = '#3a3a52'; mg.fillRect(x + 4, y, 32, 2); mg.fillRect(x + 4, y + 2, 2, 2); mg.fillRect(x + 34, y + 2, 2, 2); } }
    for (let i = 0; i < 30; i++) { const x = i * 120 + 20; mg.fillStyle = '#5a5a72'; mg.fillRect(x, 30, 6, 190); mg.fillRect(x, 30, 60, 6); if (i % 3 === 0) { mg.fillStyle = '#0a1a1a'; mg.fillRect(x + 20, 60, 50, 36); mg.fillStyle = '#3aff8a'; for (let k = 0; k < 5; k++) mg.fillRect(x + 24, 66 + k * 6, 10 + hsh(i + k) * 30, 2); } if (i % 4 === 1) { mg.fillStyle = '#1a3a2a'; mg.fillRect(x + 30, 110, 16, 70); mg.fillStyle = '#3aff6a'; mg.fillRect(x + 33, 114, 10, 62); S.lights.push({ x: x + 38, y: 140, c: '#3aff6a', f: 0, par: 0.5, r: 40 }); } }
    pixText(mg, 'BASE SECRETA', 1250, 40, '#ff3a3a', 8); pixText(mg, 'NÃO ENTRE', 2400, 40, '#ffd23a', 8);
    S.mid = mid; const [far] = cnv(3000, 220); S.far = far; const [near, ng] = cnv(2400, 80); for (let x = 0; x < 2400; x += 24) { ng.fillStyle = (x / 24) % 2 ? '#3a3a4e' : '#323246'; ng.fillRect(x, 0, 24, 80); ng.fillStyle = '#ffd23a'; if ((x / 24) % 8 < 4) ng.fillRect(x, 70, 24, 6); ng.fillStyle = '#1a1a26'; ng.fillRect(x, 66, 24, 2); } S.near = near;
  }
  // floor tiles
  const [floor, fg] = cnv(64, FLOOR_H); for (let y = 0; y < FLOOR_H; y++) { const k = y / FLOOR_H; fg.fillStyle = lair ? `rgb(${40 + k * 10},${40 + k * 10},${56 + k * 6})` : broken ? `rgb(${60 - k * 20},${44 - k * 14},${44 - k * 14})` : `rgb(${52 - k * 18},${44 - k * 16},${72 - k * 24})`; fg.fillRect(0, y, 64, 1); }
  fg.fillStyle = 'rgba(255,255,255,0.07)'; for (let y = 0; y < FLOOR_H; y += 18) fg.fillRect(0, y, 64, 1); fg.fillRect(0, 0, 1, FLOOR_H);
  if (!lair) { fg.fillStyle = 'rgba(255,220,90,0.5)'; fg.fillRect(8, 56, 28, 3); }
  S.floor = floor;
  S.draw = (g, camX, t) => drawStageBack(S, g, camX, t);
  S.drawFront = (g, camX, t) => drawStageFront(S, g, camX, t);
  STAGES[id] = S; return S;
}
function tileX(g, img, camX, f, y) { const w = img.width; let x = -Math.floor((camX * f) % w); if (x > 0) x -= w; for (; x < GW; x += w) g.drawImage(img, x, y); }
function drawStageBack(S, g, camX, t) { if (S.west) return drawWestBack(S, g, camX, t); if (S.mig) return drawMigBack(S, g, camX, t);
  const broken = S.id === '1-2', lair = S.id === '1-3';
  g.drawImage(S.sky, 0, 0);
  if (!lair) { // ---- PLANE 3: sky, clouds, flying heroes ----
    for (let i = 0; i < 50; i++) { if (Math.sin(t * 2.3 + i * 1.7) > 0.2) { g.fillStyle = i % 7 ? '#fff' : '#ffd8f8'; g.fillRect(Math.floor((i * 97 - camX * 0.02) % GW + GW) % GW, (i * 37) % 70, 1, 1); } }
    const mx = 370 - camX * 0.01; const mg = g.createRadialGradient(mx, 34, 2, mx, 34, 60); mg.addColorStop(0, broken ? 'rgba(255,160,80,0.5)' : 'rgba(255,220,240,0.45)'); mg.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = mg; g.fillRect(mx - 60, 0, 120, 100); g.fillStyle = broken ? '#ffb07a' : '#fff0e0'; g.beginPath(); g.arc(mx, 34, 13, 0, 7); g.fill(); g.fillStyle = broken ? '#e8803a' : '#e8d4d8'; g.fillRect(mx - 5, 28, 4, 4); g.fillRect(mx + 3, 36, 3, 3);
    tileX(g, S.cl2, camX * 0.03 + t * 3, 1, 4);
    // flying heroes (slow)
    const HC = ['#3af2ff', '#ffd23a', '#ff3ad2', '#7aff8a']; for (let i = 0; i < 3; i++) { const sp = 14 + i * 5, dir = i % 2 ? -1 : 1, span = GW + 120; let x = ((t * sp + i * 230) % span) - 60; if (dir < 0) x = GW - x; const y = 26 + i * 22 + Math.sin(t * 0.8 + i * 2) * 8; drawHero(g, x - camX * 0.04 * dir, y, HC[i], t, dir); }
    tileX(g, S.cl1, camX * 0.07 + t * 7, 1, 30);
    tileX(g, S.skyline, camX, 0.12, FLOOR_Y - 150);
    // ---- PLANE 2: buildings (slower) ----
    const mX = camX * 0.4; tileX(g, S.mid, camX, 0.4, FLOOR_Y - 236);
    const wrap = v => { let q = ((v - mX) % S.midW + S.midW) % S.midW; return q > GW + 60 ? q - S.midW : q; };
    for (const L of S.glows) { const x = wrap(L.x); if (x < -60 || x > GW + 60) continue; glowAt(g, x, FLOOR_Y - 236 + L.y, L.r, L.c, 0.25 + 0.08 * Math.sin(t * 3 + L.x)); }
    for (const b of S.blinks) { const x = wrap(b.x); if (x < -5 || x > GW + 5) continue; if (Math.sin(t * 4 + b.x) > 0) { g.fillStyle = b.c; g.fillRect(x - 1, FLOOR_Y - 236 + b.y, 2, 2); glowAt(g, x, FLOOR_Y - 236 + b.y, 8, b.c, 0.6); } }
    for (const b of S.beams) { const x = wrap(b.x); if (x < -80 || x > GW + 80) continue; const a = Math.sin(t * 0.7 + b.x) * 0.5; g.save(); g.translate(x, FLOOR_Y - 236 + b.y); g.rotate(a); const gr = g.createLinearGradient(0, 0, 0, -120); gr.addColorStop(0, 'rgba(255,240,200,0.28)'); gr.addColorStop(1, 'rgba(255,240,200,0)'); g.fillStyle = gr; g.beginPath(); g.moveTo(-2, 0); g.lineTo(2, 0); g.lineTo(14, -120); g.lineTo(-14, -120); g.fill(); g.restore(); }
    for (const h of S.holos) { const x = wrap(h.x); if (x < -40 || x > GW + 40) continue; const y = FLOOR_Y - 236 + h.y + Math.sin(t * 2 + h.x) * 2; if (Math.random() > 0.04) { g.globalAlpha = 0.75; pixText(g, h.txt, x - h.txt.length * 4, y, h.c); g.globalAlpha = 1; glowAt(g, x, y + 4, 30, h.c, 0.25); } }
    if (broken) { for (const f of S.fires) { const x = wrap(f.x); if (x < -20 || x > GW + 20) continue; fireAt(g, x, FLOOR_Y - 236 + f.y, t + f.x); glowAt(g, x, FLOOR_Y - 236 + f.y - 6, 22, '#ff7a2a', 0.35); } for (let i = 0; i < 6; i++) { const x = Math.floor(((i * 140 - camX * 0.3) % 840 + 840) % 840) - 60; smokeCol(g, x, 120, t + i); } }
    // atmospheric haze between planes
    const hz = g.createLinearGradient(0, FLOOR_Y - 60, 0, FLOOR_Y); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(1, broken ? 'rgba(255,90,40,0.18)' : 'rgba(200,80,255,0.16)'); g.fillStyle = hz; g.fillRect(0, FLOOR_Y - 60, GW, 60);
  } else {
    tileX(g, S.mid, camX, 0.45, FLOOR_Y - 220);
    for (const L of S.lights) { const x = L.x - camX * L.par; const xx = ((x % 3600) + 3600) % 3600; if (xx > GW + 40) continue; glowAt(g, xx + 20, L.y, L.r || 34, L.c, 0.33); }
  }
  // ---- PLANE 1: fight plane ----
  tileX(g, S.near, camX, 1, FLOOR_Y - 80);

  // floor
  tileX(g, S.floor, camX, 1, FLOOR_Y);
  // floor perspective lines (3D)
  g.strokeStyle = lair ? 'rgba(255,210,60,0.12)' : 'rgba(160,120,255,0.12)'; g.lineWidth = 1; for (let x = -((camX) % 48); x < GW + 60; x += 48) { g.beginPath(); g.moveTo(x, FLOOR_Y); g.lineTo(x - 40, GH); g.stroke(); }
  if (broken) { for (let i = 0; i < 8; i++) { const x = Math.floor(((i * 330 + 120 - camX) % 2640 + 2640) % 2640) - 60; if (x > GW) continue; g.fillStyle = '#2a1414'; g.fillRect(x, FLOOR_Y + 30 + (i % 3) * 22, 30, 8); g.fillStyle = '#5a3a2a'; g.fillRect(x + 4, FLOOR_Y + 26 + (i % 3) * 22, 10, 6); fireAt(g, x + 20, FLOOR_Y + 30 + (i % 3) * 22, t + i); } }
  if (lair) { for (let i = 0; i < 6; i++) { const x = Math.floor(((i * 420 + 200 - camX * 0.9) % 2520 + 2520) % 2520) - 40; if (x > GW) continue; const k = (t * 1.4 + i) % 2; if (k < 1) { g.fillStyle = `rgba(230,240,255,${0.5 * (1 - k)})`; g.fillRect(x + Math.sin(t * 5 + i) * 2, FLOOR_Y - 60 - k * 40, 8 + k * 10, 8 + k * 8); } } }
}
function drawStageFront(S, g, camX, t) { if (S.west) return drawWestFront(S, g, camX, t); if (S.mig) return drawMigFront(S, g, camX, t);
  // foreground poles/lamps (parallax > 1)
  for (let i = 0; i < 12; i++) { const x = Math.floor(((i * 520 + 300 - camX * 1.25) % 6240 + 6240) % 6240) - 60; if (x > GW + 10) continue; g.fillStyle = '#0a0612'; g.fillRect(x, GH - 60, 6, 60); g.fillRect(x - 10, GH - 64, 26, 6); if (S.id !== '1-3') { g.fillStyle = 'rgba(255,230,160,0.12)'; g.beginPath(); g.moveTo(x - 6, GH - 58); g.lineTo(x + 12, GH - 58); g.lineTo(x + 40, GH); g.lineTo(x - 34, GH); g.fill(); } }
  // color grade
  g.fillStyle = S.id === '1-2' ? 'rgba(255,80,20,0.06)' : S.id === '1-3' ? 'rgba(40,255,120,0.04)' : 'rgba(120,40,255,0.05)'; g.fillRect(0, 0, GW, GH);
}
function smokeCol(g, x, y, t) { for (let k = 0; k < 8; k++) { const a = (t * 0.3 + k / 8) % 1; g.fillStyle = `rgba(40,20,20,${0.5 * (1 - a)})`; const r = 6 + a * 18; g.fillRect(x + Math.sin(a * 6 + k) * 6 - r / 2, y - a * 100 - r / 2, r, r); } }
function fireAt(g, x, y, t) { for (let k = 0; k < 6; k++) { const a = (t * 2 + k / 6) % 1; g.fillStyle = a < 0.3 ? '#fff0a0' : a < 0.6 ? '#ffa020' : '#e83a1a'; const r = 5 - a * 4; g.fillRect(x + Math.sin(t * 9 + k) * 3 - r / 2, y - a * 16 - r / 2, r, r); } }

function glowAt(g, x, y, r, c, a) { if (a <= 0) return; const gr = g.createRadialGradient(x, y, 0, x, y, r); const al = Math.round(clamp(a, 0, 1) * 255).toString(16).padStart(2, '0'); gr.addColorStop(0, c + al); gr.addColorStop(1, c + '00'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); }
// ===== WESTERN (chapter 2) =====
function westFacade(g, x, base, w, h, kind, broken, seed, S) { const wood = [['#a8743e', '#7a5028', '#4e3218'], ['#c89a5a', '#946a36', '#5e4220'], ['#8a6a5a', '#604638', '#3a2a20'], ['#b85a3a', '#843a22', '#521e10']][seed % 4];
  const top = base - h; g.fillStyle = wood[1]; g.fillRect(x, top, w, h); for (let yy = top + 3; yy < base; yy += 4) { g.fillStyle = wood[2]; g.fillRect(x, yy, w, 1); } g.fillStyle = wood[0]; g.fillRect(x, top, 2, h); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(x + w - 4, top, 4, h);
  // false front crown
  g.fillStyle = wood[1]; if (seed % 3 === 0) { g.beginPath(); g.moveTo(x - 2, top); g.lineTo(x + w / 2, top - 12); g.lineTo(x + w + 2, top); g.fill(); } else { g.fillRect(x + 4, top - 8, w - 8, 8); g.fillStyle = wood[0]; g.fillRect(x + 4, top - 8, w - 8, 2); }
  const names = { saloon: 'SALOON', bank: 'BANK', sheriff: 'XERIFE', hotel: 'HOTEL', store: 'ARMAZÉM', barber: 'BARBEIRO', cachaca: 'CACHAÇARIA', jail: 'CADEIA' }; const nm = names[kind];
  if (nm) { g.fillStyle = '#2a1a0c'; g.fillRect(x + w / 2 - nm.length * 4 - 3, top + 4, nm.length * 8 + 6, 11); pixText(g, nm, x + w / 2 - nm.length * 4, top + 6, kind === 'saloon' ? '#ffd040' : '#f0e0c0', 8); }
  // windows / doors
  for (let i = 0; i < Math.floor(w / 16); i++) { const wx = x + 5 + i * 16, wy = top + 20; g.fillStyle = broken ? '#1a0a06' : (hsh(seed + i) > 0.5 ? '#ffd88a' : '#3a2a20'); g.fillRect(wx, wy, 9, 11); g.fillStyle = wood[2]; g.fillRect(wx + 4, wy, 1, 11); g.fillRect(wx, wy + 5, 9, 1); if (!broken && hsh(seed + i) > 0.5) S.glows.push({ x: wx + 4, y: wy + 5, c: '#ffb040', r: 14 }); }
  if (kind === 'saloon') { g.fillStyle = '#5a3a1a'; g.fillRect(x + w / 2 - 8, base - 22, 16, 22); g.fillStyle = '#c89a5a'; g.fillRect(x + w / 2 - 7, base - 18, 6, 10); g.fillRect(x + w / 2 + 1, base - 18, 6, 10); }
  // balcony / porch roof
  g.fillStyle = wood[2]; g.fillRect(x - 3, base - 30, w + 6, 3); for (let px2 = x; px2 <= x + w; px2 += 12) g.fillRect(px2, base - 30, 2, 30);
  if (broken) { g.fillStyle = '#120806'; for (let k = 0; k < 3; k++) { const hx = x + hsh(seed + k) * (w - 12), hy = top + hsh(seed + k * 3) * h * 0.6; g.fillRect(hx, hy, 8 + hsh(k) * 10, 6 + hsh(k + 1) * 8); if (hsh(seed + k * 7) > 0.4) S.fires.push({ x: hx + 5, y: hy + 4 }); } g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(x - 2, top - 20); g.lineTo(x + w + 4, top - 20); g.lineTo(x + w + 4, top + 8 + hsh(seed) * 16); for (let k = 5; k >= 0; k--) g.lineTo(x + w * k / 5, top + hsh(seed + k) * 20); g.fill(); g.globalCompositeOperation = 'source-over'; }
}
function westMid(len, broken, hac, S) { const [c, g] = cnv(len, 240); const base = 236; let x = 0, i = 0; const kinds = ['saloon', 'bank', 'store', 'sheriff', 'hotel', 'cachaca', 'barber', 'jail'];
  while (x < len) { if (hac) { // adobe hacienda pieces
      const w = 60 + Math.floor(hsh(i + 3) * 50), h = 50 + Math.floor(hsh(i) * 40), top = base - h; g.fillStyle = '#d8a070'; g.fillRect(x, top, w, h); g.fillStyle = '#e8c090'; g.fillRect(x, top, w, 3); g.fillStyle = '#b07848'; g.fillRect(x + w - 5, top, 5, h);
      for (let a = x + 6; a < x + w - 16; a += 20) { g.fillStyle = '#3a1e10'; g.beginPath(); g.moveTo(a, base); g.lineTo(a, base - 22); g.arc(a + 7, base - 22, 7, Math.PI, 0); g.lineTo(a + 14, base); g.fill(); }
      g.fillStyle = '#a84a2a'; for (let r = x - 2; r < x + w + 2; r += 4) { g.fillRect(r, top - 4, 3, 4); } if (i % 3 === 1) { g.fillStyle = '#ffd040'; g.fillRect(x + w / 2 - 6, top - 26, 12, 22); g.fillStyle = '#c8a020'; g.fillRect(x + w / 2 - 9, top - 30, 18, 4); S.glows.push({ x: x + w / 2, y: top - 14, c: '#ffd040', r: 30 }); }
      x += w + 20 + Math.floor(hsh(i + 9) * 30); // agave + cactus gap
      for (let k = 0; k < 3; k++) { const ax = x - 18 + k * 7; g.fillStyle = '#4a8a6a'; for (let l = -2; l <= 2; l++) { g.beginPath(); g.moveTo(ax, base); g.lineTo(ax + l * 4, base - 10 - Math.abs(l) * -2); g.lineTo(ax + 1, base); g.fill(); } }
      i++; continue; }
    const w = 50 + Math.floor(hsh(i * 3.7) * 40), h = 60 + Math.floor(hsh(i * 1.3) * 50); westFacade(g, x, base, w, h, kinds[(i * 5 + 1) % kinds.length], broken, i, S);
    x += w; if (i % 3 === 2) { // water tower / windmill
      const tx = x + 8; g.fillStyle = broken ? '#2a1a12' : '#6a4a2a'; for (const lx of [0, 22]) g.fillRect(tx + lx, base - 70, 3, 70); g.fillRect(tx - 4, base - 100, 34, 30); g.fillStyle = broken ? '#1a0e08' : '#8a6038'; g.fillRect(tx - 4, base - 100, 34, 3); x += 44; }
    x += 6 + Math.floor(hsh(i + 5) * 10); i++; }
  return c; }
function mesaRow(len, col, seed) { const [c, g] = cnv(len, 120); g.fillStyle = col; let x = 0, i = 0; while (x < len) { const w = 60 + hsh(seed + i) * 120, h = 30 + hsh(seed + i * 2) * 60; g.beginPath(); g.moveTo(x, 120); g.lineTo(x + 10, 120 - h); g.lineTo(x + w - 10, 120 - h); g.lineTo(x + w, 120); g.fill(); g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 10, 120 - h, w - 20, 2); g.fillStyle = col; x += w + hsh(i) * 80; i++; } return c; }
function makeWest(id) { const S = { id, west: 1, len: 2600, lights: [], blinks: [], beams: [], glows: [], holos: [], fires: [] }; const broken = id === '2-2', hac = id === '2-3';
  const [sky, sg] = cnv(GW, FLOOR_Y + 10); const gr = sg.createLinearGradient(0, 0, 0, FLOOR_Y);
  if (broken) { gr.addColorStop(0, '#1a0608'); gr.addColorStop(0.6, '#6a1a10'); gr.addColorStop(1, '#e8602a'); } else if (hac) { gr.addColorStop(0, '#2a1a4a'); gr.addColorStop(0.5, '#c8506a'); gr.addColorStop(1, '#ffb060'); } else { gr.addColorStop(0, '#4a6ac8'); gr.addColorStop(0.55, '#f0a060'); gr.addColorStop(1, '#ffe0a0'); }
  sg.fillStyle = gr; sg.fillRect(0, 0, GW, FLOOR_Y + 10); S.sky = sky;
  S.mesaF = mesaRow(1400, broken ? '#3a1410' : hac ? '#7a3a4a' : '#c87a5a', 7); S.mesaN = mesaRow(1600, broken ? '#2a0e0a' : hac ? '#5a2a3a' : '#a85a3a', 19);
  S.cl1 = cloudLayer(960, 90, broken, 3, 6); S.mid = westMid(2400, broken, hac, S); S.midW = 2400;
  const [near, ng] = cnv(2400, 80); const pl = hac ? ['#c89068', '#b8805a'] : ['#8a5a30', '#7a4e28'];
  if (hac) { for (let x = 0; x < 2400; x += 6) { ng.fillStyle = pl[(x / 6) % 2]; ng.fillRect(x, 50, 6, 30); } ng.fillStyle = '#e8b888'; ng.fillRect(0, 48, 2400, 3); for (let i = 0; i < 16; i++) { const x = i * 150 + 20; ng.fillStyle = '#3a1e10'; ng.fillRect(x + 20, 58, 40, 22); ng.fillStyle = '#ffb060'; ng.fillRect(x + 26, 62, 28, 8); ng.fillStyle = '#2a6a2a'; ng.fillRect(x + 100, 40, 6, 40); ng.fillRect(x + 94, 50, 6, 3); ng.fillRect(x + 106, 46, 6, 3); } }
  else { for (let x = 0; x < 2400; x += 6) { ng.fillStyle = pl[(x / 6) % 2]; ng.fillRect(x, 68, 6, 12); } ng.fillStyle = 'rgba(0,0,0,0.3)'; ng.fillRect(0, 68, 2400, 1); ng.fillRect(0, 74, 2400, 1);
    for (let i = 0; i < 16; i++) { const x = i * 150 + 20; ng.fillStyle = '#5a3418'; ng.fillRect(x, 50, 60, 3); ng.fillRect(x + 4, 50, 3, 30); ng.fillRect(x + 53, 50, 3, 30); ng.fillStyle = '#6a4a2a'; ng.beginPath(); ng.ellipse(x + 90, 66, 8, 11, 0, 0, 7); ng.fill(); ng.fillStyle = '#3a2210'; ng.fillRect(x + 82, 60, 16, 2); ng.fillRect(x + 82, 71, 16, 2); if (broken) { ng.fillStyle = '#1a0a06'; ng.fillRect(x + 112, 60, 20, 20); ng.fillStyle = '#ff6a2a'; ng.fillRect(x + 118, 56, 4, 4); } } } S.near = near;
  const [floor, fg] = cnv(64, FLOOR_H); for (let y = 0; y < FLOOR_H; y++) { const k = y / FLOOR_H; fg.fillStyle = broken ? `rgb(${120 - k * 40},${70 - k * 24},${44 - k * 14})` : hac ? `rgb(${210 - k * 40},${150 - k * 30},${104 - k * 20})` : `rgb(${214 - k * 44},${168 - k * 40},${112 - k * 30})`; fg.fillRect(0, y, 64, 1); }
  for (let i = 0; i < 40; i++) { fg.fillStyle = 'rgba(0,0,0,0.1)'; fg.fillRect(hsh(i) * 64, hsh(i + 3) * FLOOR_H, 2, 1); fg.fillStyle = 'rgba(255,255,255,0.1)'; fg.fillRect(hsh(i + 7) * 64, hsh(i + 9) * FLOOR_H, 1, 1); } fg.fillStyle = 'rgba(80,40,10,0.25)'; fg.fillRect(0, 40, 64, 2); fg.fillRect(0, 70, 64, 2); S.floor = floor;
  STAGES[id] = S; return S; }
function drawWestBack(S, g, camX, t) { const broken = S.id === '2-2', hac = S.id === '2-3'; g.drawImage(S.sky, 0, 0);
  const sx = 120 - camX * 0.01, sy0 = broken ? 70 : hac ? 96 : 104; const sgr = g.createRadialGradient(sx, sy0, 4, sx, sy0, 90); sgr.addColorStop(0, broken ? 'rgba(255,120,60,0.6)' : 'rgba(255,240,180,0.7)'); sgr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sgr; g.fillRect(sx - 90, sy0 - 90, 180, 180); g.fillStyle = broken ? '#ff7a3a' : '#fff4c0'; g.beginPath(); g.arc(sx, sy0, broken ? 10 : 16, 0, 7); g.fill();
  if (broken || hac) for (let i = 0; i < 30; i++) if (Math.sin(t * 2 + i) > 0.3) { g.fillStyle = '#fff'; g.fillRect((i * 97 - camX * 0.02 + 4800) % GW, (i * 37) % 60, 1, 1); }
  tileX(g, S.cl1, camX * 0.05 + t * 5, 1, 20);
  for (let i = 0; i < 3; i++) { const x = ((t * (8 + i * 3) + i * 170) % (GW + 60)) - 30, y = 30 + i * 12 + Math.sin(t + i) * 4, f = Math.sin(t * 6 + i) * 2; g.fillStyle = '#1a1010'; g.fillRect(x - 4, y - f, 4, 1); g.fillRect(x, y, 2, 1); g.fillRect(x + 2, y - f, 4, 1); }
  tileX(g, S.mesaF, camX, 0.06, FLOOR_Y - 150); tileX(g, S.mesaN, camX, 0.12, FLOOR_Y - 128);
  const mX = camX * 0.4; tileX(g, S.mid, camX, 0.4, FLOOR_Y - 236); const wrap = v => { let q = ((v - mX) % S.midW + S.midW) % S.midW; return q > GW + 60 ? q - S.midW : q; };
  for (const L of S.glows) { const x = wrap(L.x); if (x < -40 || x > GW + 40) continue; glowAt(g, x, FLOOR_Y - 236 + L.y, L.r, L.c, 0.3 + 0.08 * Math.sin(t * 3 + L.x)); }
  if (broken) { for (const f of S.fires) { const x = wrap(f.x); if (x < -20 || x > GW + 20) continue; fireAt(g, x, FLOOR_Y - 236 + f.y, t + f.x); glowAt(g, x, FLOOR_Y - 236 + f.y - 6, 26, '#ff7a2a', 0.4); } for (let i = 0; i < 6; i++) { const x = Math.floor(((i * 140 - camX * 0.3) % 840 + 840) % 840) - 60; smokeCol(g, x, 120, t + i); } }
  const hz = g.createLinearGradient(0, FLOOR_Y - 60, 0, FLOOR_Y); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(1, broken ? 'rgba(255,90,40,0.2)' : 'rgba(255,200,140,0.22)'); g.fillStyle = hz; g.fillRect(0, FLOOR_Y - 60, GW, 60);
  tileX(g, S.near, camX, 1, FLOOR_Y - 80); tileX(g, S.floor, camX, 1, FLOOR_Y);
  g.strokeStyle = 'rgba(90,50,20,0.18)'; for (let x = -((camX) % 48); x < GW + 60; x += 48) { g.beginPath(); g.moveTo(x, FLOOR_Y); g.lineTo(x - 40, GH); g.stroke(); }
  for (let i = 0; i < 4; i++) { const x = ((i * 600 + t * 30) % 2400) - camX * 1; const xx = ((x % 2400) + 2400) % 2400 - 100; if (xx > GW) continue; const k = (t * 2 + i) % 1; g.fillStyle = 'rgba(200,150,90,0.25)'; for (let j = 0; j < 6; j++) g.fillRect(xx + Math.sin(t * 9 + j) * (4 + j * 2), FLOOR_Y + 60 - j * 8, 6 + j * 2, 3); }
  if (broken) for (let i = 0; i < 8; i++) { const x = Math.floor(((i * 330 + 120 - camX) % 2640 + 2640) % 2640) - 60; if (x > GW) continue; fireAt(g, x + 20, FLOOR_Y + 30 + (i % 3) * 22, t + i); }
}
function drawWestFront(S, g, camX, t) { for (let i = 0; i < 10; i++) { const x = Math.floor(((i * 620 + 300 - camX * 1.25) % 6200 + 6200) % 6200) - 60; if (x > GW + 10) continue; g.fillStyle = '#1a3a1a'; g.fillRect(x, GH - 46, 8, 46); g.fillRect(x - 8, GH - 34, 8, 4); g.fillRect(x - 8, GH - 44, 4, 12); g.fillRect(x + 8, GH - 28, 8, 4); g.fillRect(x + 12, GH - 38, 4, 12); g.fillStyle = '#2a5a2a'; g.fillRect(x + 1, GH - 46, 2, 46); }
  g.fillStyle = S.id === '2-2' ? 'rgba(255,80,20,0.07)' : S.id === '2-3' ? 'rgba(255,90,140,0.05)' : 'rgba(255,170,60,0.06)'; g.fillRect(0, 0, GW, GH); }
