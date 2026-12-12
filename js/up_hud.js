// ===== Bênçãos no chão (votação andando em cima) + HUD de madeira =====
// ---------- altar de bênçãos ----------
function spawnAltar() { const ids = Object.keys(PERKS).filter(k => !(S.perks || []).includes(k)); const strong = ids.filter(k => PERKS[k].bad), mild = ids.filter(k => !PERKS[k].bad); const pick = a => a.splice(Math.floor(Math.random() * a.length), 1)[0];
  const opts = [pick(mild), pick(Math.random() < 0.5 ? strong : mild) || pick(mild), pick(strong) || pick(mild)].filter(Boolean); const x0 = S.SD.shopX - 380;
  S.altar = { items: opts.map((k, i) => ({ k, x: x0 + i * 125, y: FLOOR_H * 0.5 })), t: 0, first: 0, hold: 0, done: 0 }; addFx({ k: 'banner', txt: 'BÊNÇÃOS DO MICANCA! FIQUEM EM CIMA PRA VOTAR', col: '#ffd23a' }); AUD.file('din', 0.5); }
function updAltar(dt) { if (!S || S.altarDone) return; if (!S.altar) { if (S.lockX === null && !S.enemies.some(e => e.hp > 0) && S.camX + GW > S.SD.shopX - 240 && S.SD.shopX) spawnAltar(); return; }
  const A = S.altar; A.t += dt; const alive = S.players.filter(p => !p.down); const votes = A.items.map(() => 0); let standing = 0;
  for (const p of alive) { const i = A.items.findIndex(it => Math.abs(p.x - it.x) < 18 && Math.abs(p.y - it.y) < 12); p.vote = i; if (i >= 0) { votes[i]++; standing++; } } A.votes = votes;
  if (standing && !A.first) A.first = A.t; A.hold = standing === alive.length && alive.length ? A.hold + dt : 0;
  if (A.hold > 1.2 || (A.first && A.t - A.first > 12)) { const mx = Math.max(...votes); const best = votes.map((v, i) => i).filter(i => votes[i] === mx); const w = best[Math.floor(Math.random() * best.length)]; const it = A.items[w]; PFX.spawn('gp-epic2', it.x, it.y, { z: 30, sc: 1 }); PFX.spawn('shockwave-ring', it.x, it.y, { sc: 1.4, layer: 'back' }); applyPerk(it.k); S.altarDone = 1; S.altar = null; for (const p of S.players) p.vote = -1; } }
function drawAltar() { const A = S && S.altar; if (!A) return; for (const [i, it] of A.items.entries()) { const P = PERKS[it.k], x = it.x - S.camX, y = sy(it.y), bob = Math.sin(S.t * 3 + i) * 3;
    G.save(); G.globalCompositeOperation = 'lighter'; G.globalAlpha = 0.7; PFX.frame(G, 'loot-beam', x, y, S.t + i * 0.3, 1.0); G.restore(); glow(x, y - 22, 34, hexRgb(P.col), 0.45 + 0.15 * Math.sin(S.t * 6 + i)); G.fillStyle = 'rgba(0,0,0,0.35)'; G.beginPath(); G.ellipse(x, y + 1, 14, 4, 0, 0, 7); G.fill(); PFX.frame(G, P.ic, x, y - 26 + bob, S.t + i, 0.42);
    for (let k = 0; k < 4; k++) { const a = S.t * 2 + k * 1.57; G.fillStyle = P.col; G.fillRect(x + Math.cos(a) * 14, y - 20 + bob + Math.sin(a) * 6, 2, 2); }
    const w = 112, bx = x - w / 2, by = y - 96; G.fillStyle = 'rgba(12,8,20,0.82)'; G.fillRect(bx, by, w, P.bad ? 40 : 30); G.fillStyle = P.col; G.fillRect(bx, by, w, 2); T(P.n, x, by + 4, P.col, 8, 'center'); TW('+ ' + P.good, bx + 4, by + 14, w - 6, '#7affa0', 8, 9); if (P.bad) TW('- ' + P.bad, bx + 4, by + 30, w - 6, '#ff7a6a', 8, 9);
    const v = (A.votes || [])[i] || 0; for (let k = 0; k < v; k++) { G.fillStyle = '#ffd23a'; G.fillRect(x - v * 5 + k * 10, y + 8, 7, 7); } }
  S.players.forEach((p, pi) => { if (p.vote >= 0 && !p.down) T('P' + (pi + 1) + ' ✓', p.x - S.camX, sy(p.y) - 110, PCOL[pi], 8, 'center'); });
  const left = A.first ? Math.max(0, 12 - (A.t - A.first)) : null; T(left !== null ? 'Votação termina em ' + Math.ceil(left) + 's (ou quando todos estiverem em cima)' : 'Andem até uma bênção para votar', GW / 2, 64, '#fff', 8, 'center'); }
{ const _uh = updHelis, _dh = drawHelis; updHelis = function (dt) { _uh(dt); updAltar(dt); }; drawHelis = function () { _dh(); drawAltar(); }; }
// ---------- HUD de madeira ----------
const WOOD = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 64; const g = c.getContext('2d'); for (let y = 0; y < 64; y++) { const r = 92 + Math.sin(y * 0.9) * 8 + Math.sin(y * 0.23) * 10; g.fillStyle = `rgb(${r},${r * 0.62 | 0},${r * 0.34 | 0})`; g.fillRect(0, y, 256, 1); }
  for (let i = 0; i < 240; i++) { const x = Math.random() * 256, y = Math.random() * 64, l = 6 + Math.random() * 40; g.fillStyle = Math.random() < 0.5 ? 'rgba(40,20,6,0.35)' : 'rgba(170,110,60,0.2)'; g.fillRect(x, y, l, 1); }
  for (let i = 0; i < 4; i++) { const x = 30 + i * 60 + Math.random() * 20, y = 10 + Math.random() * 44; g.strokeStyle = 'rgba(40,18,4,0.6)'; g.beginPath(); g.ellipse(x, y, 5, 2.5, 0, 0, 7); g.stroke(); g.beginPath(); g.ellipse(x, y, 2.5, 1, 0, 0, 7); g.stroke(); }
  for (let y = 0; y < 64; y += 16) { g.fillStyle = 'rgba(20,8,0,0.55)'; g.fillRect(0, y, 256, 1); } return c; })();
function woodPanel(x, y, w, h, nails = 1) { G.save(); G.fillStyle = 'rgba(0,0,0,0.45)'; G.fillRect(x + 2, y + 2, w, h); const pat = G.createPattern(WOOD, 'repeat'); G.fillStyle = pat; G.translate(x, y); G.fillRect(0, 0, w, h); G.restore();
  G.fillStyle = 'rgba(255,220,160,0.18)'; G.fillRect(x, y, w, 1); G.fillStyle = 'rgba(0,0,0,0.5)'; G.fillRect(x, y + h - 1, w, 1); G.strokeStyle = '#2a1406'; G.lineWidth = 1; G.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1);
  if (nails) for (const [nx, ny] of [[x + 3, y + 3], [x + w - 5, y + 3], [x + 3, y + h - 5], [x + w - 5, y + h - 5]]) { G.fillStyle = '#4a4a52'; G.fillRect(nx, ny, 2, 2); G.fillStyle = '#c8ccd8'; G.fillRect(nx, ny, 1, 1); } }
function barFancy(x, y, w, h, k, c1, c2, back = '#1a0806') { G.fillStyle = '#0a0402'; G.fillRect(x - 1, y - 1, w + 2, h + 2); G.fillStyle = back; G.fillRect(x, y, w, h); const g = G.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, c1); g.addColorStop(1, c2); G.fillStyle = g; G.fillRect(x, y, w * clamp(k), h); G.fillStyle = 'rgba(255,255,255,0.28)'; G.fillRect(x, y, w * clamp(k), 1); G.fillStyle = 'rgba(0,0,0,0.35)'; for (let i = 1; i < 10; i++) G.fillRect(x + w * i / 10, y, 1, h); }
function lamp(x, y, t, seed) { const fl = 0.75 + 0.25 * Math.sin(t * 13 + seed) * Math.sin(t * 7.3 + seed * 2) + (hsh(Math.floor(t * 9) + seed) > 0.93 ? -0.5 : 0); glow(x, y + 3, 22, [255, 190, 90], 0.35 * fl); G.fillStyle = '#2a1a0a'; G.fillRect(x - 3, y - 4, 6, 2); G.fillStyle = `rgba(255,${190 + 40 * fl | 0},90,${0.6 + 0.4 * fl})`; G.fillRect(x - 2, y - 2, 4, 5); G.fillStyle = '#fff6c0'; G.fillRect(x - 1, y, 2, 2); }
drawHUD = function () { const st = S;
  const CMP = st.players.length > 4; if (CMP) drawHUDCompact(st); else st.players.forEach((p, i) => { const W = 116, x = 4 + i * 119, y = 3, D = CHARS[p.cid]; woodPanel(x, y, W, 40); lamp(x + W - 12, y + 3, st.t, i * 3.1);
    G.fillStyle = '#c8a040'; G.fillRect(x + 4, y + 5, 28, 28); G.fillStyle = '#2a1a3a'; G.fillRect(x + 5, y + 6, 26, 26); G.drawImage(charIcon(p.cid, p.skin, 26, p.form), x + 5, y + 6); G.fillStyle = PCOL[i]; G.fillRect(x + 4, y + 33, 28, 4); T('P' + (i + 1), x + 18, y + 33, '#000', 8, 'center');
    const hk = p.hp / p.maxhp; barFancy(x + 36, y + 6, 66, 7, hk, hk > 0.3 ? '#8aff7a' : '#ff8a7a', hk > 0.3 ? '#2aa83a' : '#c81a2a'); if (hk <= 0.3 && Math.floor(st.t * 4) % 2) { G.fillStyle = 'rgba(255,60,60,0.35)'; G.fillRect(x + 36, y + 6, 66, 7); }
    barFancy(x + 36, y + 16, 66, 4, p.sp / 100, p.sp >= 100 ? `hsl(${st.t * 400 % 360},90%,70%)` : '#d08aff', p.sp >= 100 ? `hsl(${st.t * 400 % 360 + 40},90%,45%)` : '#7a2ad8');
    const cm = p.chain > 0 ? 1 : (p.chainM || 0); for (let k = 0; k < 6; k++) { const on = cm >= (k + 1) / 6, cx = x + 37 + k * 8; G.strokeStyle = on ? (cm >= 1 && Math.floor(st.t * 6) % 2 ? '#fff6a0' : '#ffd040') : '#4a3a2a'; G.lineWidth = 1.5; G.beginPath(); G.ellipse(cx + 3, y + 25, 3.5, 2.2, 0, 0, 7); G.stroke(); }
    T(cm >= 1 && !(p.chain > 0) ? 'U!' : '', x + 88, y + 22, '#ffd040', 8);
    T(p.down ? 'CAÍDO' : p.sp >= 100 ? 'ESPECIAL!' : D.name.slice(0, 12), x + 36, y + 30, p.down ? '#ff5a5a' : p.sp >= 100 ? '#fff' : '#ffe8c0', 8); });
  st.players.forEach(p => drawGunHud(p));
  st.players.forEach(p => { if (p.cid === 'delicia' && p.st === 'barrage' && !p.down) { const sx = p.x - S.camX, yy = sy(p.y) - 96; const k = Math.min(1, (p.bar || 0) / 6); barFancy(sx - 20, yy, 40, 5, k, '#ff5ac8', '#b05aff'); T(k >= 1 ? 'RÁPIDO MÁXIMO!' : 'CARREGANDO', sx, yy - 11, k >= 1 ? '#ffd23a' : '#ff9ae0', 8, 'center'); } });
  st.players.forEach((p, i) => { if (p.held && !CMP) { const x = 4 + i * 119; woodPanel(x, 45, 116, 12, 0); T((Math.floor(S.t * 3) % 2 ? 'K: USAR ' : '') + ITEM_DEF[p.held].n, x + 4, 47, ITEM_DEF[p.held].col, 8); if (!p.down && !p.shopUI) { const sx = p.x - S.camX, yy = sy(p.y) - 100 * (CHARS[p.cid].size || 1); if (Math.floor(S.t * 3) % 2) { G.fillStyle = 'rgba(0,0,0,0.6)'; G.fillRect(sx - 22, yy - 2, 44, 11); T('APERTE K', sx - 19, yy, ITEM_DEF[p.held].col, 8); } } } if (p.chain > 0 && !CMP) T('CORRENTES ' + Math.ceil(p.chain), 4 + i * 119, 59, '#ffd040'); });
  if (st.chainEvt) drawChainsEvt(st);
  if (st.players.length < 4) { woodPanel(GW - 74, 3, 70, st.players.length === 1 ? 26 : 16); T('$ ' + (st.coins + SAVE.coins), GW - 68, 7, '#ffd23a'); if (st.players.length === 1) T('♥ x' + st.lives, GW - 68, 17, '#ff7a8a'); }
  else T('$ ' + (st.coins + SAVE.coins), GW - 6, 48, '#ffd23a', 8, 'right');
  if (st.perks && st.perks.length) st.perks.forEach((k, i) => { const P = PERKS[k]; PFX.frame(G, P.ic, GW - 12 - i * 14, GH - 32, st.t, 0.22); });
  T('P: PAUSA', GW - 6, GH - 10, 'rgba(255,255,255,0.35)', 8, 'right');
  const bss = st.enemies.filter(e => (e.boss || e.mini) && e.hp > 0 && !e.npc); bss.forEach((bs, i) => { const yy = GH - 22 - (bss.length - 1 - i) * 18; woodPanel(86, yy, 308, 17); lamp(92, yy + 2, st.t, 9 + i); lamp(388, yy + 2, st.t, 13 + i); const nm = (bs.boss ? bossName(bs.kind) : ENEMIES[bs.kind].name).slice(0, 17); T(nm, 100, yy + 5, bs.boss ? '#ffb0a0' : '#ffd0a0');
    if (bs.mount && bs.mount.hp > 0) { barFancy(200, yy + 5, 182, 8, bs.mount.hp / (bs.mount.max || bs.mount.hp), '#e8a05a', '#8a5a2a'); T('CAVALO', 204, yy + 5, '#3a1a08', 8); } else barFancy(200, yy + 5, 182, 8, bs.hp / bs.max, bs.boss ? '#ff6a7a' : '#ffb06a', bs.boss ? '#a8102a' : '#c8501a'); });
  drawShopsP(); if (!st.cine) drawSplash(); };
{ const _dc = drawCine; drawCine = function () { _dc(); drawSplash(); }; }

// HUD compacto (5 ou 6 jogadores): vidas agrupadas numa coluna do lado esquerdo
function drawHUDCompact(st) { const n = st.players.length, H = 23, W = 124, x = 2;
  st.players.forEach((p, i) => { const y = 3 + i * (H + 1), D = CHARS[p.cid], mine = typeof netIsMine === 'function' && netIsMine(p.dev);
    woodPanel(x, y, W, H, 0); G.fillStyle = PCOL[i]; G.fillRect(x + 2, y + 2, 3, H - 4);
    G.fillStyle = '#2a1a3a'; G.fillRect(x + 7, y + 3, 17, 17); G.drawImage(charIcon(p.cid, p.skin, 26, p.form), x + 7, y + 3, 17, 17);
    const hk = p.down ? 0 : p.hp / p.maxhp; barFancy(x + 27, y + 4, 54, 5, hk, hk > 0.3 ? '#8aff7a' : '#ff8a7a', hk > 0.3 ? '#2aa83a' : '#c81a2a');
    barFancy(x + 27, y + 11, 54, 3, p.sp / 100, p.sp >= 100 ? `hsl(${st.t * 400 % 360},90%,70%)` : '#d08aff', '#7a2ad8');
    const cm = p.chain > 0 ? 1 : (p.chainM || 0); G.fillStyle = '#3a2a1a'; G.fillRect(x + 27, y + 16, 54, 2); G.fillStyle = cm >= 1 ? (Math.floor(st.t * 6) % 2 ? '#fff6a0' : '#ffd040') : '#c89a30'; G.fillRect(x + 27, y + 16, 54 * Math.min(1, cm), 2);
    const nm = (typeof netNick === 'function' && netNick(p.dev)) || (D.name || '');
    T(p.down ? 'X' : p.held ? 'K' : p.sp >= 100 ? '!' : '', x + 86, y + 4, p.down ? '#ff5a5a' : p.held ? ITEM_DEF[p.held].col : '#fff', 8);
    T('P' + (i + 1), x + 98, y + 4, PCOL[i], 8); if (mine) { G.strokeStyle = '#fff'; G.lineWidth = 1; G.strokeRect(x + 0.5, y + 0.5, W - 1, H - 1); }
    G.save(); G.globalAlpha = 0.85; T(nm.slice(0, 4), x + 86, y + 13, '#ffe8c0', 8); G.restore(); }); }
