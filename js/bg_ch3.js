// ===== CHAPTER 3 backgrounds: Miguelense (São Miguel dos Campos) =====
// 3-1 cidade colorida (boteco/praça da igreja) · 3-2 mesma cidade atacada por robôs · 3-3 Palácio do Planalto
const MIG_PAL = [['#f4c84a', '#c89a2a', '#8a6a14'], ['#5ac8e8', '#3a98b8', '#1a6a8a'], ['#f08aa8', '#c0607a', '#8a3a50'], ['#8ad86a', '#5aa84a', '#3a7a2a'], ['#f8f0e0', '#d0c4ac', '#9a8a70'], ['#ff8a4a', '#d0602a', '#8a3a14'], ['#b08ae8', '#8060c0', '#503a8a'], ['#e85a4a', '#b83a2a', '#7a2014']];
function migHouse(g, x, base, w, h, pal, kind, broken, seed, S) { const top = base - h; const dk = broken ? 0.55 : 1;
  const col = c => broken ? shadeHex(c, dk) : c;
  g.fillStyle = col(pal[0]); g.fillRect(x, top, w, h); g.fillStyle = col(pal[1]); g.fillRect(x + w - 4, top, 4, h); g.fillRect(x, base - 6, w, 6); g.fillStyle = col(pal[2]); g.fillRect(x, top, w, 3);
  // platibanda (colonial parapet)
  g.fillStyle = col(pal[0]); g.fillRect(x - 2, top - 8, w + 4, 8); g.fillStyle = col(pal[2]); g.fillRect(x - 2, top - 8, w + 4, 2); g.fillRect(x - 2, top - 1, w + 4, 1);
  if (seed % 2) { g.fillStyle = col(pal[1]); g.beginPath(); g.moveTo(x + w / 2 - 10, top - 8); g.quadraticCurveTo(x + w / 2, top - 18, x + w / 2 + 10, top - 8); g.fill(); }
  // door + windows
  const doors = kind === 'boteco' ? 3 : 1; const dw = 12, dh = 26;
  for (let i = 0; i < doors; i++) { const dx = kind === 'boteco' ? x + 6 + i * (dw + 6) : x + Math.floor(w / 2) - 6; g.fillStyle = kind === 'boteco' ? (broken ? '#1a0a06' : '#3a2010') : col('#6a3a1a'); g.fillRect(dx, base - dh, dw, dh); g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(dx, base - dh, 2, dh);
    if (kind === 'boteco' && !broken) { g.fillStyle = '#ffd890'; g.fillRect(dx + 2, base - dh + 3, dw - 4, 10); S.glows.push({ x: dx + dw / 2, y: base - dh + 8, c: '#ffc860', r: 16 }); } }
  if (kind !== 'boteco') for (const wx of [x + 5, x + w - 17]) { if (wx + 12 > x + Math.floor(w / 2) - 6 && wx < x + Math.floor(w / 2) + 6) continue; g.fillStyle = broken ? '#0e0606' : '#2a4a6a'; g.fillRect(wx, top + 12, 11, 14); g.fillStyle = col('#ffffff'); g.fillRect(wx - 1, top + 11, 13, 1); g.fillRect(wx - 1, top + 26, 13, 2); g.fillStyle = col(pal[2]); g.fillRect(wx + 5, top + 12, 1, 14);
    if (!broken && hsh(seed + wx) > 0.6) { g.fillStyle = '#5aa84a'; g.fillRect(wx - 1, top + 24, 13, 3); g.fillStyle = '#ff5a8a'; g.fillRect(wx + 2, top + 23, 2, 2); g.fillRect(wx + 7, top + 23, 2, 2); } }
  if (kind === 'boteco') { // awning + sign
    for (let i = 0; i < w; i += 6) { g.fillStyle = (i / 6) % 2 ? col('#ffffff') : col('#e83a2a'); g.beginPath(); g.moveTo(x + i, top + 4); g.lineTo(x + i + 6, top + 4); g.lineTo(x + i + 6, top + 12); g.lineTo(x + i + 3, top + 14); g.lineTo(x + i, top + 12); g.fill(); }
    g.fillStyle = broken ? '#2a1a10' : '#1a3a8a'; g.fillRect(x + 4, top - 7, w - 8, 9); pixText(g, 'BOTECO', x + w / 2 - 18, top - 6, broken ? '#8a6a3a' : '#ffd040', 6); }
  if (kind === 'padaria') { g.fillStyle = col('#7a3a1a'); g.fillRect(x + 4, top - 7, w - 8, 9); pixText(g, 'PADARIA', x + w / 2 - 21, top - 6, '#fff0c0', 6); }
  if (kind === 'farmacia') { g.fillStyle = col('#2a8a4a'); g.fillRect(x + w - 14, top + 2, 10, 10); g.fillStyle = '#fff'; g.fillRect(x + w - 10, top + 4, 2, 6); g.fillRect(x + w - 12, top + 6, 6, 2); }
  if (broken) { g.fillStyle = '#140808'; g.beginPath(); g.moveTo(x + w * 0.3, top - 8); g.lineTo(x + w * 0.5, top + 14); g.lineTo(x + w * 0.75, top - 2); g.lineTo(x + w * 0.9, top - 8); g.fill(); g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 3, top + 30, w * 0.4, 18); if (seed % 2 === 0) S.fires.push({ x: x + w * 0.5, y: top + 4 }); } }
function shadeHex(c, k) { const n = parseInt(c.slice(1), 16); const r = Math.floor(((n >> 16) & 255) * k), gg = Math.floor(((n >> 8) & 255) * k), b = Math.floor((n & 255) * k * 0.9); return 'rgb(' + r + ',' + gg + ',' + b + ')'; }
function migChurch(g, x, base, broken) { const W = broken ? '#8a7a6a' : '#fbf6ea', D = broken ? '#5a4a3a' : '#d8cfb8', B = broken ? '#3a2a1a' : '#4a8ad8';
  g.fillStyle = W; g.fillRect(x, base - 92, 70, 92); g.fillStyle = D; g.fillRect(x + 64, base - 92, 6, 92);
  g.fillStyle = W; g.beginPath(); g.moveTo(x - 4, base - 92); g.lineTo(x + 35, base - 120); g.lineTo(x + 74, base - 92); g.fill(); g.fillStyle = D; g.fillRect(x - 4, base - 93, 78, 2);
  for (const tx of [x - 14, x + 70]) { g.fillStyle = W; g.fillRect(tx, base - 132, 18, 132); g.fillStyle = D; g.fillRect(tx + 14, base - 132, 4, 132); g.fillStyle = B; g.beginPath(); g.moveTo(tx - 2, base - 132); g.lineTo(tx + 9, base - 156); g.lineTo(tx + 20, base - 132); g.fill(); g.fillStyle = '#2a1a10'; g.beginPath(); g.arc(tx + 9, base - 112, 5, Math.PI, 0); g.fill(); g.fillRect(tx + 4, base - 112, 10, 8); g.fillStyle = '#d8a030'; g.fillRect(tx + 7, base - 110, 4, 4); g.fillStyle = '#ffd040'; g.fillRect(tx + 8, base - 166, 2, 10); g.fillRect(tx + 5, base - 162, 8, 2); }
  g.fillStyle = '#5a2a14'; g.beginPath(); g.moveTo(x + 24, base); g.lineTo(x + 24, base - 30); g.arc(x + 35, base - 30, 11, Math.PI, 0); g.lineTo(x + 46, base); g.fill(); g.fillStyle = '#3a1a0a'; g.fillRect(x + 34, base - 40, 2, 40);
  g.fillStyle = B; g.beginPath(); g.arc(x + 35, base - 70, 8, 0, 7); g.fill(); g.fillStyle = W; g.fillRect(x + 34, base - 78, 2, 16); g.fillRect(x + 27, base - 71, 16, 2);
  g.fillStyle = '#ffd040'; g.fillRect(x + 34, base - 136, 2, 14); g.fillRect(x + 30, base - 132, 10, 2); if (broken) { g.fillStyle = '#1a0a06'; g.fillRect(x + 50, base - 100, 20, 18); g.fillRect(x - 14, base - 160, 10, 30); } }
function migMid(len, broken, S) { const [c, g] = cnv(len, 240); const base = 236; let x = 0, i = 0; const kinds = ['casa', 'boteco', 'casa', 'padaria', 'casa', 'farmacia', 'casa', 'casa'];
  while (x < len) { if (i % 7 === 3) { // praça + igreja
      g.fillStyle = broken ? '#2a1a0e' : '#d8c090'; g.fillRect(x, base - 6, 150, 6); migChurch(g, x + 40, base - 6, broken);
      for (const tx of [x + 6, x + 132]) { g.fillStyle = broken ? '#2a1a10' : '#6a4a2a'; g.fillRect(tx + 4, base - 40, 4, 34); g.fillStyle = broken ? '#1a2010' : '#3a8a3a'; g.beginPath(); g.arc(tx + 6, base - 46, 14, 0, 7); g.fill(); g.fillStyle = broken ? '#2a3a18' : '#5aaa4a'; g.beginPath(); g.arc(tx + 2, base - 50, 7, 0, 7); g.fill(); }
      x += 160; i++; continue; }
    const k = kinds[i % kinds.length], w = k === 'boteco' ? 66 : 44 + Math.floor(hsh(i * 3.7) * 26), h = 46 + Math.floor(hsh(i * 1.3) * 24);
    migHouse(g, x, base, w, h, MIG_PAL[(i * 3 + 1) % MIG_PAL.length], k, broken, i, S); x += w;
    if (i % 4 === 1) { g.fillStyle = broken ? '#1a1410' : '#5a5a62'; g.fillRect(x + 4, base - 110, 3, 110); g.fillRect(x - 6, base - 106, 22, 2); x += 12; }
    x += Math.floor(hsh(i + 5) * 4); i++; }
  // fios de poste
  g.strokeStyle = 'rgba(20,20,26,0.7)'; g.lineWidth = 1; for (let k = 0; k < 2; k++) { g.beginPath(); for (let q = 0; q <= len; q += 60) g.lineTo(q, base - 104 + k * 3 + Math.sin(q * 0.05) * 2 + (q % 120 ? 6 : 0)); g.stroke(); }
  return c; }
function fusca(g, x, y, col, broken) { g.fillStyle = col; g.beginPath(); g.ellipse(x + 22, y - 10, 22, 12, 0, Math.PI, 0); g.fill(); g.fillRect(x, y - 10, 44, 6); g.fillStyle = broken ? '#0a0606' : '#9ad8ff'; g.beginPath(); g.ellipse(x + 22, y - 14, 13, 6, 0, Math.PI, 0); g.fill(); g.fillStyle = col; g.fillRect(x + 21, y - 21, 2, 8); g.fillStyle = '#1a1a1e'; for (const wx of [x + 9, x + 35]) { g.beginPath(); g.arc(wx, y - 3, 5, 0, 7); g.fill(); g.fillStyle = '#c8c8d0'; g.fillRect(wx - 1, y - 4, 2, 2); g.fillStyle = '#1a1a1e'; } g.fillStyle = '#fff6c0'; g.fillRect(x + 42, y - 10, 2, 3); }
function plasticTable(g, x, y, col) { g.fillStyle = col; g.fillRect(x, y - 14, 20, 3); g.fillRect(x + 2, y - 11, 2, 11); g.fillRect(x + 16, y - 11, 2, 11); g.fillStyle = shadeHex(col, 0.8); for (const cx of [x - 8, x + 24]) { g.fillRect(cx, y - 18, 3, 8); g.fillRect(cx, y - 10, 8, 2); g.fillRect(cx, y - 8, 1, 8); g.fillRect(cx + 7, y - 8, 1, 8); } g.fillStyle = '#c8701a'; g.fillRect(x + 6, y - 20, 3, 6); g.fillStyle = '#fff'; g.fillRect(x + 6, y - 21, 3, 1); }
function planaltoMid(len, S) { const [c, g] = cnv(len, 240); const base = 236; let x = 0, i = 0;
  while (x < len) { const w = 420; // palácio: laje fina sobre colunas "Alvorada"
    g.fillStyle = '#e8eef4'; g.fillRect(x + 20, base - 90, w - 40, 5); g.fillRect(x + 20, base - 8, w - 40, 4); g.fillStyle = '#2a3a4a'; g.fillRect(x + 40, base - 84, w - 80, 76); for (let k = 0; k < 18; k++) { g.fillStyle = (k % 2) ? '#4a6a8a' : '#3a5a7a'; g.fillRect(x + 44 + k * 19, base - 80, 15, 68); g.fillStyle = 'rgba(255,220,160,0.18)'; g.fillRect(x + 44 + k * 19, base - 80, 15, 4); }
    for (let k = 0; k < 9; k++) { const cx = x + 36 + k * 44; g.fillStyle = '#f8fbff'; g.beginPath(); g.moveTo(cx, base - 85); g.quadraticCurveTo(cx + 12, base - 50, cx, base - 8); g.lineTo(cx + 6, base - 8); g.quadraticCurveTo(cx + 18, base - 50, cx + 10, base - 85); g.fill(); g.fillStyle = '#c8d4e0'; g.fillRect(cx + 7, base - 80, 2, 70); }
    g.fillStyle = '#d0d8e0'; g.fillRect(x + 140, base - 30, 140, 4); g.fillRect(x + 150, base - 26, 4, 18); g.fillRect(x + 266, base - 26, 4, 18); // rampa
    // bandeira
    const fx = x + w + 18; g.fillStyle = '#d8d8e0'; g.fillRect(fx, base - 150, 2, 150); S.flags.push({ x: fx + 2, y: base - 150 });
    x += w + 60; i++; }
  return c; }
function congressFar(len) { const [c, g] = cnv(len, 120); for (let x = 0; x < len; x += 520) { g.fillStyle = '#7a8aa8'; g.fillRect(x + 200, 20, 12, 100); g.fillRect(x + 216, 20, 12, 100); g.fillRect(x + 140, 96, 160, 24); g.beginPath(); g.arc(x + 160, 98, 22, Math.PI, 0); g.fill(); g.beginPath(); g.arc(x + 280, 82, 22, 0, Math.PI); g.fill(); g.fillStyle = '#8a9ab8'; g.fillRect(x + 196, 70, 36, 4); for (let k = 0; k < 6; k++) { g.fillStyle = '#6a7a98'; g.fillRect(x + 10 + k * 22, 70 + (k % 3) * 6, 16, 50); } } return c; }
function makeMig(id) { const S = { id, mig: 1, len: 2600, lights: [], glows: [], fires: [], flags: [] }; const broken = id === '3-2', plan = id === '3-3';
  const [sky, sg] = cnv(GW, FLOOR_Y + 10); const gr = sg.createLinearGradient(0, 0, 0, FLOOR_Y);
  if (broken) { gr.addColorStop(0, '#1a0a2a'); gr.addColorStop(0.5, '#7a1a3a'); gr.addColorStop(1, '#ff6a2a'); } else if (plan) { gr.addColorStop(0, '#2a3a8a'); gr.addColorStop(0.55, '#e8708a'); gr.addColorStop(1, '#ffc070'); } else { gr.addColorStop(0, '#3a8ae8'); gr.addColorStop(0.6, '#8ad0f8'); gr.addColorStop(1, '#ffe8b0'); }
  sg.fillStyle = gr; sg.fillRect(0, 0, GW, FLOOR_Y + 10); S.sky = sky; S.cl1 = cloudLayer(960, 90, broken, 11, 7);
  S.hills = mesaRow(1400, broken ? '#2a0e1a' : plan ? '#8a5a7a' : '#6aa85a', 23); S.far = plan ? congressFar(1560) : null;
  S.mid = plan ? planaltoMid(2400, S) : migMid(2400, broken, S); S.midW = 2400;
  const [near, ng] = cnv(2400, 80);
  if (plan) { ng.fillStyle = '#c8ccd4'; ng.fillRect(0, 70, 2400, 10); ng.fillStyle = '#a8acb4'; ng.fillRect(0, 70, 2400, 1); for (let i = 0; i < 12; i++) { const x = i * 200 + 30; // tanque estacionado + espelho d'água
      ng.fillStyle = '#4a5a3a'; ng.fillRect(x, 58, 46, 12); ng.fillRect(x + 10, 50, 22, 9); ng.fillRect(x + 30, 53, 26, 3); ng.fillStyle = '#2a3020'; for (let k = 0; k < 5; k++) { ng.beginPath(); ng.arc(x + 5 + k * 9, 70, 4, 0, 7); ng.fill(); } ng.fillStyle = '#5a7a9a'; ng.fillRect(x + 90, 72, 80, 4); ng.fillStyle = 'rgba(255,255,255,0.3)'; ng.fillRect(x + 96, 72, 30, 1); } }
  else { ng.fillStyle = broken ? '#3a2a24' : '#b8b0a4'; ng.fillRect(0, 70, 2400, 10); ng.fillStyle = broken ? '#2a1a14' : '#9a9286'; ng.fillRect(0, 70, 2400, 2); // calçada
    const cols = ['#e83a2a', '#3a8ae8', '#ffd040', '#5ac85a']; for (let i = 0; i < 12; i++) { const x = i * 200 + 20; if (i % 2 === 0) fusca(ng, x, 72, broken ? '#3a2a22' : cols[i / 2 % 4], broken); else { plasticTable(ng, x + 10, 72, broken ? '#5a4a3a' : '#e8e0d0'); plasticTable(ng, x + 60, 72, broken ? '#5a2a1a' : '#e83a2a'); }
      if (broken && i % 3 === 0) { ng.fillStyle = '#1a1010'; ng.fillRect(x + 120, 60, 30, 12); ng.fillRect(x + 126, 54, 10, 8); } } }
  S.near = near;
  const [floor, fg] = cnv(64, FLOOR_H); for (let y = 0; y < FLOOR_H; y++) { const k = y / FLOOR_H; fg.fillStyle = plan ? `rgb(${230 - k * 40},${226 - k * 40},${220 - k * 36})` : broken ? `rgb(${80 - k * 30},${64 - k * 24},${60 - k * 22})` : `rgb(${150 - k * 40},${142 - k * 38},${136 - k * 34})`; fg.fillRect(0, y, 64, 1); }
  if (plan) { fg.fillStyle = 'rgba(0,0,0,0.08)'; for (let y = 0; y < FLOOR_H; y += 18) fg.fillRect(0, y, 64, 1); for (let y = 0; y < FLOOR_H; y += 18) fg.fillRect((y / 18) % 2 ? 0 : 32, y, 1, 18); }
  else { for (let y = 2; y < FLOOR_H; y += 8) for (let x = ((y / 8) % 2) * 4; x < 64; x += 8) { fg.fillStyle = 'rgba(0,0,0,0.13)'; fg.fillRect(x, y, 7, 1); fg.fillRect(x, y, 1, 6); fg.fillStyle = 'rgba(255,255,255,0.06)'; fg.fillRect(x + 1, y + 1, 5, 1); } } // paralelepípedo
  if (broken) for (let i = 0; i < 20; i++) { fg.fillStyle = 'rgba(0,0,0,0.3)'; fg.fillRect(hsh(i) * 60, hsh(i + 3) * FLOOR_H, 4, 2); }
  S.floor = floor; STAGES[id] = S; return S; }
function drawMech(g, x, y, s, t, col) { const st = Math.sin(t * 2) * 3 * s; g.fillStyle = col; g.fillRect(x - 6 * s + st, y - 30 * s, 4 * s, 30 * s); g.fillRect(x + 2 * s - st, y - 30 * s, 4 * s, 30 * s); g.fillRect(x - 12 * s, y - 52 * s, 24 * s, 22 * s); g.fillRect(x - 18 * s, y - 50 * s, 6 * s, 18 * s); g.fillRect(x + 12 * s, y - 50 * s, 6 * s, 18 * s); g.fillRect(x - 5 * s, y - 60 * s, 10 * s, 8 * s); g.fillStyle = Math.floor(t * 3) % 2 ? '#ff3a2a' : '#ffd040'; g.fillRect(x - 3 * s, y - 57 * s, 6 * s, 2 * s); }
function drawHeli(g, x, y, t, dir) { g.fillStyle = '#2a3a2a'; g.beginPath(); g.ellipse(x, y, 12, 5, 0, 0, 7); g.fill(); g.fillRect(x - dir * 26, y - 2, 16, 2); g.fillRect(x - dir * 28, y - 6, 3, 6); g.fillStyle = 'rgba(30,40,30,0.8)'; const r = 18 * Math.abs(Math.cos(t * 30)); g.fillRect(x - r, y - 7, r * 2, 1); g.fillStyle = '#9ad8ff'; g.fillRect(x + dir * 5, y - 2, 4, 2); }
function drawBRFlag(g, x, y, t) { for (let i = 0; i < 24; i++) { const w = Math.sin(t * 4 - i * 0.4) * 1.5; g.fillStyle = '#1a9a4a'; g.fillRect(x + i, y + w, 1, 16); } g.fillStyle = '#ffd040'; g.beginPath(); g.moveTo(x + 3, y + 8); g.lineTo(x + 12, y + 2); g.lineTo(x + 21, y + 8); g.lineTo(x + 12, y + 14); g.fill(); g.fillStyle = '#1a3ab0'; g.beginPath(); g.arc(x + 12, y + 8, 3.5, 0, 7); g.fill(); }
function drawMigBack(S, g, camX, t) { const broken = S.id === '3-2', plan = S.id === '3-3'; g.drawImage(S.sky, 0, 0);
  const sx = 380 - camX * 0.01, sy0 = broken ? 70 : plan ? 104 : 40; const sgr = g.createRadialGradient(sx, sy0, 4, sx, sy0, 90); sgr.addColorStop(0, broken ? 'rgba(255,90,60,0.5)' : 'rgba(255,250,200,0.7)'); sgr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sgr; g.fillRect(sx - 90, sy0 - 90, 180, 180); g.fillStyle = broken ? '#ff5a3a' : '#fffad0'; g.beginPath(); g.arc(sx, sy0, broken ? 12 : 14, 0, 7); g.fill();
  tileX(g, S.cl1, camX * 0.05 + t * 4, 1, 14);
  tileX(g, S.hills, camX, 0.08, FLOOR_Y - 120);
  if (broken) { for (let i = 0; i < 4; i++) { const x = ((i * 260 - camX * 0.15 + t * 6) % 1040 + 1040) % 1040 - 80; drawMech(g, x, FLOOR_Y - 40, 1.3 + (i % 2) * 0.4, t + i, '#2a1430'); } for (let i = 0; i < 5; i++) { const x = ((i * 190 + t * (30 + i * 8)) % (GW + 80)) - 40, y = 30 + i * 14 + Math.sin(t * 2 + i) * 6; g.fillStyle = '#1a1a22'; g.fillRect(x - 5, y, 10, 3); g.fillRect(x - 7, y - 1, 3, 1); g.fillRect(x + 4, y - 1, 3, 1); g.fillStyle = Math.floor(t * 6 + i) % 2 ? '#ff2a2a' : '#5affff'; g.fillRect(x - 1, y + 3, 2, 1); } }
  if (plan) { tileX(g, S.far, camX, 0.14, FLOOR_Y - 140); for (let i = 0; i < 3; i++) { const dir = i % 2 ? -1 : 1, x = ((dir * t * (40 + i * 10) + i * 200) % (GW + 120) + GW + 120) % (GW + 120) - 60; drawHeli(g, x, 30 + i * 18 + Math.sin(t + i) * 4, t + i, dir); } }
  const mX = camX * 0.4; tileX(g, S.mid, camX, 0.4, FLOOR_Y - 236); const wrap = v => { let q = ((v - mX) % S.midW + S.midW) % S.midW; return q > GW + 60 ? q - S.midW : q; };
  if (!broken && !plan) for (const L of S.glows) { const x = wrap(L.x); if (x < -40 || x > GW + 40) continue; glowAt(g, x, FLOOR_Y - 236 + L.y, L.r, L.c, 0.25); }
  if (broken) { for (const f of S.fires) { const x = wrap(f.x); if (x < -20 || x > GW + 20) continue; fireAt(g, x, FLOOR_Y - 236 + f.y, t + f.x); glowAt(g, x, FLOOR_Y - 236 + f.y - 6, 30, '#ff7a2a', 0.45); } for (let i = 0; i < 6; i++) { const x = Math.floor(((i * 140 - camX * 0.3) % 840 + 840) % 840) - 60; smokeCol(g, x, 110, t + i); } }
  if (plan) for (const f of S.flags) { const x = wrap(f.x); if (x < -30 || x > GW + 10) continue; drawBRFlag(g, x, FLOOR_Y - 236 + f.y, t); }
  const hz = g.createLinearGradient(0, FLOOR_Y - 60, 0, FLOOR_Y); hz.addColorStop(0, 'rgba(0,0,0,0)'); hz.addColorStop(1, broken ? 'rgba(255,60,40,0.22)' : plan ? 'rgba(255,190,140,0.2)' : 'rgba(255,240,200,0.18)'); g.fillStyle = hz; g.fillRect(0, FLOOR_Y - 60, GW, 60);
  tileX(g, S.near, camX, 1, FLOOR_Y - 80); tileX(g, S.floor, camX, 1, FLOOR_Y);
  if (broken) for (let i = 0; i < 8; i++) { const x = Math.floor(((i * 330 + 120 - camX) % 2640 + 2640) % 2640) - 60; if (x > GW) continue; fireAt(g, x + 20, FLOOR_Y + 30 + (i % 3) * 22, t + i); } }
function drawMigFront(S, g, camX, t) { const broken = S.id === '3-2', plan = S.id === '3-3';
  for (let i = 0; i < 8; i++) { const x = Math.floor(((i * 700 + 200 - camX * 1.25) % 5600 + 5600) % 5600) - 60; if (x > GW + 10) continue; if (plan) { g.fillStyle = '#c8ccd4'; g.fillRect(x, GH - 40, 4, 40); g.fillStyle = '#e8eef4'; g.fillRect(x - 8, GH - 42, 20, 3); } else { g.fillStyle = broken ? '#1a1410' : '#3a3a42'; g.fillRect(x, GH - 70, 4, 70); g.fillStyle = broken ? '#2a1a10' : '#ffd040'; g.fillRect(x - 4, GH - 72, 12, 3); } }
  g.fillStyle = broken ? 'rgba(255,60,30,0.08)' : plan ? 'rgba(255,140,120,0.05)' : 'rgba(255,230,160,0.04)'; g.fillRect(0, 0, GW, GH); }
