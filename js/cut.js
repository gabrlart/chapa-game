// ===== CUTSCENES: detailed talking faces + pseudo-3D camera shots =====
// ---------- big face painter (pixel art, 96x96, outlined) ----------
const FACE = {
  chapa: { skin: SKIN_L2, jaw: 'fat', hair: 'buzz', hairM: M('#6a5a4a', '#3a2a20', '#1e1410'), stache: 0x2a1a12, eyes: 'closed', teeth: 'normal', mi: 'cig' },
  micanca: { skin: MAT.fur, ape: 1 },
  vini: { skin: SKIN_M2, jaw: 'tri', hair: 'messy', hairM: M('#4a4050', '#201a24', '#0e0a12'), stubble: 1, teeth: 'normal', scar: 1 },
  badalo: { skin: SKIN2, jaw: 'tri', hair: 'buzz', hairM: M('#5a4a5a', '#2a2026', '#16101a'), stubble: 1, teeth: 'normal' },
  buolho: { skin: SKIN_L2, jaw: 'fat', hair: 'buzz', hairM: M('#8a6a4a', '#5a4028', '#3a2814'), glasses: 1, teeth: 'normal' },
  moscou: { skin: SKIN_L2, jaw: 'round', hair: 'bald', beard: 0xe8e4dc, stache: 0xf4f0ea, teeth: 'rotten', blush: 1 },
  abilaba: { skin: SKIN_T2, jaw: 'tri', hair: 'long', hairM: M('#5a4a40', '#2a201a', '#16100c'), stache: 0x1a120c, stubble: 1, teeth: 'normal' },
  chacal: { skin: SKIN_T2, jaw: 'round', hair: 'buzz', hairM: M('#5a4a40', '#2a201a', '#16100c'), stache: 0x1a120c, big: 1, hat: 'sombrero', teeth: 'gold', mi: 'cigar' },
};
const FCACHE = {};
function bigFace(cid, ex = 'normal', mouth = 0, blink = 0) { const k = cid + ex + mouth + blink; if (FCACHE[k]) return FCACHE[k]; const C = FACE[cid] || FACE.chapa; const W = 96; const px = new Pix(W, W, 48, 56, 1); const SK = C.skin, ln = SK.dk;
  const flat = c => ({ hi: c, base: c, sh: c, dk: c });
  if (C.ape) { px.ell('fur', 0, -4, 34, 32, MAT.fur); px.ell('ear', -32, -2, 8, 9, MAT.furFace); px.ell('ear', 32, -2, 8, 9, MAT.furFace); px.ell('muz', 0, 12, 22, 16, MAT.furFace); px.ell('brow', 0, -10, 26, 7, MAT.fur);
    for (const sx of [-1, 1]) { px.ell('eye' + sx, sx * 10, -4, 6, ex === 'surprised' ? 6 : 4, flat(0xffffff)); px.ell('pup' + sx, sx * 10 + 1, -3, 2.6, 2.6, flat(0x1a0c06)); }
    px.ell('nos', -4, 6, 2, 1.4, flat(0x3a1a0c)); px.ell('nos', 4, 6, 2, 1.4, flat(0x3a1a0c)); const mo = mouth; if (mo) { px.ell('mo', 0, 18, 12, 2 + mo * 3, flat(0x3a0c0c)); px.cap('teeth', [-9, 16 - mo], [9, 16 - mo], 1.6, flat(0xfff6e0)); } else px.cap('mo', [-10, 18], [10, 18], 1, flat(0x3a1a0c)); px.finish(0x1a0e08); return (FCACHE[k] = toC(px, W)); }
  // neck + shoulders
  px.cap('neck', [0, 26], [0, 44], 14, SK); px.ell('shou', 0, 52, 44, 14, C.shirt || SK);
  // hair behind (long)
  if (C.hair === 'long') { px.cap('hairB', [-24, -10], [-30, 40], 12, C.hairM, { r2: 8 }); px.cap('hairB', [24, -10], [30, 40], 12, C.hairM, { r2: 8 }); }
  // head shape
  const fat = C.jaw === 'fat', tri = C.jaw === 'tri'; px.ell('head', 0, -4, fat ? 31 : 28, fat ? 32 : 31, SK);
  if (tri) px.poly('head', [[-28, -4], [28, -4], [24, 14], [8, 30], [-8, 30], [-24, 14]], SK); if (fat) { px.ell('cheek', -20, 10, 12, 12, SK); px.ell('cheek', 20, 10, 12, 12, SK); px.ell('chin2', 0, 30, 18, 8, SK); }
  px.ell('ear', -30, 0, 5, 8, SK); px.ell('ear', 30, 0, 5, 8, SK);
  // hair
  const hm = C.hairM; if (C.hair === 'bald') { px.put(-10, -28, 0xffffff, 'head', 0); px.put(-9, -28, 0xffffff, 'head', 0); px.put(-11, -27, 0xffffff, 'head', 0); }
  else if (hm) { px.order++; for (let y = -40; y <= -8; y++) for (let x = -34; x <= 34; x++) { const bump = C.hair === 'messy' || C.hair === 'long' ? Math.sin(Math.atan2(y + 6, x) * 9) * 3 : 0; if ((x / (31 + bump)) ** 2 + ((y + 6) / (32 + bump)) ** 2 > 1) continue; if (y > -16 + Math.abs(x) * (C.hair === 'buzz' ? 0.1 : 0.32) - (Math.abs(x) > 24 ? 12 : 0)) continue; px.put(x, y, (x + y * 3) % 7 === 0 ? hm.hi : (x * 2 + y) % 5 === 0 ? hm.sh : hm.base, 'hair'); } }
  // brows
  const angry = ex === 'angry' || ex === 'smirk', sur = ex === 'surprised', drunk = ex === 'drunk', bw = C.beard ? flat(0xd8d4cc) : flat(0x1a1010);
  px.cap('brow', [-20, angry ? -18 : sur ? -24 : -19], [-6, angry ? -13 : sur ? -24 : -19], 2.6, bw); px.cap('brow', [6, ex === 'smirk' ? -26 : angry ? -13 : sur ? -24 : -19], [20, ex === 'smirk' ? -24 : angry ? -18 : sur ? -24 : -19], 2.6, bw);
  // eyes
  for (const sx of [-1, 1]) { const cx = sx * 12, cy = -8; if (C.eyes === 'closed' && ex !== 'surprised' || blink) { px.cap('lid' + sx, [cx - 6, cy], [cx + 6, cy - 1], 1.2, flat(0x241210)); continue; }
    const ry = sur ? 6 : drunk ? 2.4 : angry ? 3.6 : 4.4; px.ell('ew' + sx, cx, cy, 7, ry, flat(drunk ? 0xffe0e0 : 0xffffff)); px.ell('ir' + sx, cx + 1, cy + (drunk ? 1 : 0), sur ? 2.6 : 3.4, Math.min(ry, 3.6), flat(0x4a2a14)); px.ell('pu' + sx, cx + 1, cy, sur ? 1.2 : 1.8, Math.min(ry, 2), flat(0x0c0606)); px.put(cx - 1, cy - 2, 0xffffff, 'ir' + sx, 0);
    px.cap('ul' + sx, [cx - 7, cy - ry + (drunk ? 1.5 : 0)], [cx + 7, cy - ry + (angry ? (sx < 0 ? 2 : -1) * -1 : 0) + (drunk ? 1.5 : 0)], drunk ? 2 : 1, flat(0x241210)); }
  if (C.glasses) for (const sx of [-1, 1]) { for (let a = 0; a < 6.28; a += 0.05) { px.put(sx * 12 + Math.cos(a) * 10, -8 + Math.sin(a) * 8, 0x141418, 'gl', 0); px.put(sx * 12 + Math.cos(a) * 9, -8 + Math.sin(a) * 7, 0x141418, 'gl', 0); } px.cap('glb', [-3, -9], [3, -9], 1, flat(0x141418)); }
  if (C.scar) px.cap('scar', [14, -20], [20, 2], 1, flat(0xc04a4a));
  // nose
  px.poly('nose', [[0, -6], [5, 8], [-4, 9]], SK); px.cap('nsh', [3, -2], [5, 7], 1, flat(SK.sh)); px.ell('nos', -2, 9, 1.6, 1, flat(SK.dk)); px.ell('nos', 3, 9, 1.6, 1, flat(SK.dk));
  if (C.blush || drunk) { px.ell('bl', -18, 8, 6, 3, flat(0xe87a6a)); px.ell('bl', 18, 8, 6, 3, flat(0xe87a6a)); }
  // mouth (0 closed .. 3 wide) with teeth
  const my = 19, mw = 11 + mouth * 1.5, mh = mouth * 3.2; if (mouth === 0) { if (ex === 'smirk' || ex === 'happy') px.cap('mo', [-9, my + 1], [9, my - 2], 1.2, flat(0x5a1a14)); else if (angry) px.cap('mo', [-9, my], [9, my], 1.4, flat(0x5a1a14)); else px.cap('mo', [-8, my], [8, my], 1.1, flat(0x7a3a2a)); }
  else { px.ell('mo', 0, my + mh * 0.4, mw, mh, flat(0x3a0808)); px.ell('tongue', 0, my + mh * 0.9, mw * 0.6, mh * 0.4, flat(0xc04050)); for (let x = -mw + 2; x <= mw - 2; x += 3) { const rot = C.teeth === 'rotten' && (Math.abs(x + 4) < 2 || Math.abs(x - 5) < 2); if (C.teeth === 'rotten' && Math.abs(x - 1) < 2) continue; const gold = C.teeth === 'gold' && Math.abs(x - 3) < 2; px.ell('tt', x, my - mh * 0.45, 1.3, Math.min(2.4, mh * 0.5), flat(gold ? 0xffd040 : rot ? 0x8a7a3a : 0xfff6e8)); } }
  if (C.stache) { const s = C.big ? 1.6 : 1; px.cap('st', [-14 * s, my - 4 + (C.big ? 6 : 1)], [0, my - 6], 3.2 * s, flat(C.stache)); px.cap('st', [0, my - 6], [14 * s, my - 4 + (C.big ? 6 : 1)], 3.2 * s, flat(C.stache)); }
  if (C.beard) { px.poly('beard', [[-27, 2], [-22, 26], [-10, 40], [0, 46], [10, 40], [22, 26], [27, 2], [14, 14], [9, my + mh + 2], [-9, my + mh + 2], [-14, 14]], (x, y) => ((x * 3 + y * 5) % 7 === 0 ? 0xffffff : (x + y) % 3 === 0 ? 0xc8c4bc : C.beard)); if (mouth) px.ell('mo2', 0, my + mh * 0.4, mw, mh, flat(0x3a0808)); }
  if (C.stubble) for (let x = -22; x <= 22; x += 3) for (let y = 12; y <= 30; y += 3) if ((x / 24) ** 2 + ((y - 10) / 22) ** 2 < 1 && !(Math.abs(x) < mw && Math.abs(y - my) < mh + 2)) px.put(x, y, SK.dk, 'stb', 0);
  if (C.mi === 'cig') { px.cap('cig', [8, my + 1], [26, my - 2], 1.4, flat(0xf4f0e6)); px.ell('emb', 27, my - 2, 1.6, 1.6, flat(0xff6a1a)); }
  if (C.mi === 'cigar') { px.cap('cg', [8, my + 2], [28, my - 1], 2.4, M('#8a5a2a', '#6a3a1a', '#4a2a10')); px.ell('emb', 29, my - 1, 2.2, 2.2, flat(0xff6a1a)); }
  if (C.hat === 'sombrero') { px.ell('hb', 0, -24, 58, 10, M('#f0d8a0', '#c8a060', '#8a6a34', '#5a4420')); px.ell('hc', 0, -40, 22, 16, M('#f0d8a0', '#c8a060', '#8a6a34', '#5a4420')); px.cap('hbd', [-21, -30], [21, -30], 3, MAT.red); for (let x = -52; x <= 52; x += 6) px.put(x, -18, 0xffd040, 'hb', 0); }
  if (C.extra) C.extra(px, flat, ex, mouth, my, mw, mh);
  px.finish(0x1e0f14); return (FCACHE[k] = toC(px, W)); }
function toC(px, W) { const c = document.createElement('canvas'); c.width = W; c.height = W; px.toCanvas(c); return c; }
// ---------- cutscene runner ----------
// beat: { d: seconds, draw(k, t, B), line?: [speaker, text, cid, expr] }
let CUT = null;
function playCut(id, onEnd) { const C = CUTS[id]; if (!C) { onEnd && onEnd(); return; } CUT = { id, beats: C(), i: 0, t: 0, ch: 0, onEnd, T: 0 }; FXR.hooks.flash = () => { }; }
function updCut(dt) { const C = CUT; if (!C) return; C.t += dt; C.T += dt; const B = C.beats[C.i]; if (!B) { const f = C.onEnd; CUT = null; f && f(); return; }
  if (KP.Enter || anyP('pst')) { C.i = C.beats.length; return; }
  if (B.line) { const L = B.line; const prev = Math.floor(C.ch); C.ch += dt * 34; const n = Math.floor(C.ch); if (n > prev && n <= L[1].length && L[1][n - 1] !== ' ' && n % 2 === 0) SFX.voice((SPEAKERS[L[0]] || {}).pitch || 160); if (anyP('pok') || anyP('pa')) { if (n < L[1].length) C.ch = 999; else if (C.t > 0.3) { C.i++; C.t = 0; C.ch = 0; SFX.sel(); } } }
  else if (C.t >= B.d) { C.i++; C.t = 0; C.ch = 0; } if (B.sfx && !B._s) { B._s = 1; B.sfx(); } }
function drawCut() { const C = CUT; if (!C) return; const B = C.beats[C.i]; if (!B) return; const k = B.line ? Math.min(1, C.t / (B.d || 2)) : C.t / B.d; G.save(); B.draw(k, C.T, C.t); G.restore();
  const bar = 26; G.fillStyle = '#000'; G.fillRect(0, 0, GW, bar); G.fillRect(0, GH - bar, GW, bar);
  if (B.line) { const L = B.line, sp = SPEAKERS[L[0]] || {}; const talk = Math.floor(C.ch) < L[1].length; const mo = talk ? [0, 1, 2, 3, 2, 1][Math.floor(C.T * 14) % 6] : 0; const fc = bigFace(L[2], L[3] || 'normal', mo, (C.T % 3.4) < 0.12 ? 1 : 0);
    G.fillStyle = 'rgba(0,0,0,0.82)'; G.fillRect(0, GH - 70, GW, 70); G.drawImage(fc, 4, GH - 104, 96, 96); T(L[0], 108, GH - 64, sp.col || '#fff'); TW(L[1].slice(0, Math.floor(C.ch)), 108, GH - 50, GW - 120, '#fff', 8, 12); if (!talk && Math.floor(C.T * 3) % 2) T('▼', GW - 18, GH - 14, '#ffd23a'); }
  T('ENTER pula', GW - 80, 9, '#666', 8); }
// ---------- shot helpers ----------
function sprAt(cid, an, t, x, y, s = 1, face = 1, skin = 0, alpha = 1) { const D = CHARS[cid] || ENEMIES[cid]; const L = D.skins ? D.skins[skin][1] : D.look; const f = frameOf(D, L, D.anims[an] ? an : 'idle', t, 'cut' + cid + skin); G.save(); G.globalAlpha = alpha; G.translate(x, y); G.scale(face * s, s); G.drawImage(f, -(f.nox ?? f.ox), -(f.noy ?? f.oy)); G.restore(); }
// cutscenes have no stage background: plain dark backdrop with a soft tinted spotlight per chapter
function stageBg(id, camX, t, zoom = 1, ox = 0, oy = 0) { const tint = (id || '1')[0] === '2' ? [70, 34, 20] : [40, 24, 70]; G.fillStyle = '#07060b'; G.fillRect(0, 0, GW, GH); const g = G.createRadialGradient(GW / 2 + ox * 0.3, GH * 0.62, 20, GW / 2, GH * 0.62, 300); g.addColorStop(0, `rgba(${tint},0.9)`); g.addColorStop(1, 'rgba(0,0,0,0)'); G.fillStyle = g; G.fillRect(0, 0, GW, GH); G.fillStyle = 'rgba(0,0,0,0.35)'; G.beginPath(); G.ellipse(GW / 2, GH - 30 + oy * 0.2, 200 * zoom, 18, 0, 0, 7); G.fill(); }
function shake(a) { if (SAVE.opt.shake) G.translate(rnd(-a, a), rnd(-a, a)); }
function vign(a = 0.5) { const g = G.createRadialGradient(GW / 2, GH / 2, 60, GW / 2, GH / 2, 300); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); G.fillStyle = g; G.fillRect(0, 0, GW, GH); }
function revolver3D(x, y, s, gold, ang = 0) { G.save(); G.translate(x, y); G.rotate(ang); G.scale(s, s); const c1 = gold ? '#ffd040' : '#6a7080', c2 = gold ? '#b08a18' : '#3a3e48'; G.fillStyle = c2; G.beginPath(); G.ellipse(0, 0, 30, 30, 0, 0, 7); G.fill(); G.fillStyle = c1; G.beginPath(); G.ellipse(0, 0, 26, 26, 0, 0, 7); G.fill(); G.fillStyle = '#0a0a0c'; G.beginPath(); G.ellipse(0, 0, 9, 9, 0, 0, 7); G.fill(); for (let i = 0; i < 6; i++) { const a = i * 1.047; G.fillStyle = c2; G.beginPath(); G.ellipse(Math.cos(a) * 17, Math.sin(a) * 17, 4, 4, 0, 0, 7); G.fill(); } G.fillStyle = 'rgba(255,255,255,0.5)'; G.fillRect(-18, -20, 10, 3); G.restore(); }
function sword3D(cx, cy, ang, len, t, spin) { const pts = [[0, -3], [len, -2], [len + 12, 0], [len, 2], [0, 3]]; const cs = Math.cos(spin), proj = p => { const x = p[0], y = p[1] * cs; return [cx + x * Math.cos(ang) - y * Math.sin(ang), cy + x * Math.sin(ang) + y * Math.cos(ang)]; };
  G.fillStyle = '#2a2a30'; const h0 = proj([-30, 0]), h1 = proj([0, 0]); G.lineWidth = 8; G.strokeStyle = '#1a1a1e'; G.beginPath(); G.moveTo(h0[0], h0[1]); G.lineTo(h1[0], h1[1]); G.stroke(); G.fillStyle = '#c8a040'; const g0 = proj([0, -10]), g1 = proj([0, 10]); G.lineWidth = 5; G.strokeStyle = '#c8a040'; G.beginPath(); G.moveTo(g0[0], g0[1]); G.lineTo(g1[0], g1[1]); G.stroke();
  const P2 = pts.map(proj); const gr = G.createLinearGradient(P2[0][0], P2[0][1], P2[2][0], P2[2][1]); gr.addColorStop(0, '#9aa4c0'); gr.addColorStop(0.5 + 0.4 * Math.sin(t * 3), '#ffffff'); gr.addColorStop(1, '#c8d0e8'); G.fillStyle = gr; G.beginPath(); P2.forEach((p, i) => i ? G.lineTo(p[0], p[1]) : G.moveTo(p[0], p[1])); G.fill(); G.strokeStyle = 'rgba(255,255,255,0.8)'; G.lineWidth = 1; const e0 = proj([4, -1]), e1 = proj([len, -1]); G.beginPath(); G.moveTo(e0[0], e0[1]); G.lineTo(e1[0], e1[1]); G.stroke(); }
// ---------- the cutscenes ----------
const CUTS = {
  intro: () => { const city = (k, t) => { stageBg('1-1', 0, t); vign(0.55); };
    return [
      { d: 2.4, draw: (k, t) => { city(k, t); T('ALGUM LUGAR DO MULTIVERSO...', GW / 2, 40, '#fff', 8, 'center'); sprAt('chapa', 'idleLong', 2.6 + t * 0.4, 200, 230, 1.3); } },
      { d: 1.6, sfx: () => { AUD.file('impact', 0.5); }, draw: (k, t) => { city(1, t); shake(4 * (1 - k)); sprAt('chapa', 'idle', t, 200, 230, 1.3); const r = 10 + k * 40; const g = G.createRadialGradient(330, 160, 2, 330, 160, r * 1.6); g.addColorStop(0, '#ffffff'); g.addColorStop(0.4, '#7af2ff'); g.addColorStop(1, 'rgba(120,80,255,0)'); G.fillStyle = g; G.beginPath(); G.ellipse(330, 160, r, r * 1.4, 0, 0, 7); G.fill(); if (k > 0.6) sprAt('micanca', 'idle', t, 330, 232, 1.3, -1, 0, (k - 0.6) / 0.4); } },
      { line: ['MICANCA', 'Ô Chapa! Chapa Charrador... o guerreiro mais forte do multiverso!', 'micanca', 'happy'], draw: (k, t) => { city(1, t); sprAt('chapa', 'idle', t, 200, 230, 1.3); sprAt('micanca', 'taunt', t, 330, 232, 1.3, -1); } },
      { line: ['CHAPA', 'Quem é você, macaco?', 'chapa', 'normal'], draw: (k, t) => { city(1, t); G.save(); G.translate(-120, -60); G.scale(1.5, 1.5); sprAt('chapa', 'idle', t, 200, 230, 1.3); G.restore(); } },
      { line: ['MICANCA', 'Micanca. Eu tô contratando. O multiverso tá um caos e eu preciso do mais forte.', 'micanca', 'normal'], draw: (k, t) => { city(1, t); G.save(); G.translate(-260, -60); G.scale(1.5, 1.5); sprAt('micanca', 'idle', t, 330, 232, 1.3, -1); G.restore(); } },
      { line: ['CHAPA', 'E quanto paga?', 'chapa', 'smirk'], draw: (k, t) => { city(1, t); sprAt('chapa', 'idle', t, 200, 230, 1.3); sprAt('micanca', 'idle', t, 330, 232, 1.3, -1); } },
      { line: ['MICANCA', 'Tem lanche.', 'micanca', 'happy'], draw: (k, t) => { city(1, t); sprAt('chapa', 'idle', t, 200, 230, 1.3); sprAt('micanca', 'idle', t, 330, 232, 1.3, -1); } },
      { line: ['CHAPA', '...Fechou.', 'chapa', 'happy'], draw: (k, t) => { city(1, t); sprAt('chapa', 'win', t, 200, 230, 1.3); sprAt('micanca', 'win', t, 330, 232, 1.3, -1); } },
    ]; },
  vini: () => { const L = S.SD.bossIntro; return [
    { d: 2.2, sfx: () => AUD.file('din', 0.5), draw: (k, t) => { G.fillStyle = '#0c0812'; G.fillRect(0, 0, GW, GH); const g = G.createRadialGradient(GW / 2, GH / 2, 10, GW / 2, GH / 2, 260); g.addColorStop(0, '#3a1a20'); g.addColorStop(1, '#06040a'); G.fillStyle = g; G.fillRect(0, 0, GW, GH); sword3D(80, 160, -0.18, 260, t, Math.sin(t * 1.4) * 0.9); const sx = 120 + ((t * 220) % 200); G.fillStyle = '#5a5a62'; G.fillRect(sx, 138, 30, 10); PFX.frame(G, 'forge-sparks', sx + 30, 150, t, 0.8); PFX.frame(G, 'forge-sparks', sx + 24, 150, t + 0.37, 0.6, -1); glow(sx + 30, 140, 30, [255, 200, 100], 0.5 + 0.3 * Math.abs(Math.sin(t * 9))); vign(0.6); } },
    { line: [L[0][0], L[0][1], 'vini', 'smirk'], draw: (k, t) => { G.fillStyle = '#0c0812'; G.fillRect(0, 0, GW, GH); sword3D(60, 190, -0.1, 300, t, 0.4 + Math.sin(t) * 0.2); sprAt('vini', 'idle', t, 330, 250, 1.8, -1); vign(0.5); } },
    { line: [L[1][0], L[1][1], 'vini', 'angry'], draw: (k, t) => { stageBg(S.id, S.camX, t, 1.1); const s = 0.4 + Math.min(1, k * 2) * 1.6; G.save(); G.translate(GW / 2, GH / 2); G.scale(s, s); for (let i = 0; i < 5; i++) { G.fillStyle = `rgba(255,255,255,${0.2 - i * 0.03})`; G.beginPath(); G.ellipse(0, 0, 30 + i * 8, 6 + i * 2, 0, 0, 7); G.fill(); } G.fillStyle = '#e8eef8'; G.beginPath(); G.moveTo(-40, -6); G.lineTo(40, -2); G.lineTo(56, 0); G.lineTo(40, 2); G.lineTo(-40, 6); G.fill(); G.restore(); glow(GW / 2 + 40 * s, GH / 2, 40, [255, 255, 255], 0.8); vign(0.6); } } ]; },
  badalo: () => { const L = S.SD.bossIntro; return [
    { d: 2.6, draw: (k, t) => { shake(1.5); G.fillStyle = '#1a0e2a'; G.fillRect(0, 0, GW, GH); const sky = G.createLinearGradient(0, 0, 0, GH); sky.addColorStop(0, '#5a2a8a'); sky.addColorStop(1, '#0a0618'); G.fillStyle = sky; G.fillRect(0, 0, GW, GH); for (let i = 0; i < 9; i++) { const side = i % 2 ? 1 : -1, x0 = GW / 2 + side * (40 + i * 26), w = 50; G.fillStyle = ['#24124a', '#1e0e3e', '#2a1656'][i % 3]; G.beginPath(); G.moveTo(x0, GH); G.lineTo(x0 + side * w, GH); G.lineTo(GW / 2 + side * (10 + i * 6), 30); G.lineTo(GW / 2 + side * (4 + i * 5), 30); G.fill(); for (let y = 60; y < GH; y += 14) { G.fillStyle = hsh(i * 9 + y) > 0.5 ? '#ffd98a' : '#3a2a5a'; const fx2 = lerp(GW / 2 + side * (6 + i * 5), x0, (y - 30) / (GH - 30)); G.fillRect(fx2 + side * 6, y, 4, 4); } } const fy = -40 + k * k * 200, fs = 0.3 + k * k * 1.4; if (k > 0.25) { G.save(); G.translate(GW / 2, fy); G.rotate(t * 3); G.scale(fs, fs); G.fillStyle = '#0a0612'; G.beginPath(); G.ellipse(0, 0, 18, 26, 0, 0, 7); G.fill(); G.fillRect(-40, -4, 80, 8); G.restore(); glow(GW / 2, fy, 40 * fs, [170, 90, 255], 0.6); } T('REC ●', 20, 34, Math.floor(t * 2) % 2 ? '#ff3a3a' : '#7a1a1a'); } },
    { d: 0.8, sfx: () => { AUD.file('impact', 0.7); SFX.boom(); }, draw: (k, t) => { G.fillStyle = `rgb(${255 - k * 200},${255 - k * 200},${255 - k * 150})`; G.fillRect(0, 0, GW, GH); } },
    { line: [L[0][0], L[0][1], 'badalo', 'smirk'], draw: (k, t) => { stageBg(S.id, S.camX, t, 1.2, 0, 30); sprAt('badalo', 'idle', t, GW / 2, 300, 2.2, -1); vign(0.5); } },
    { line: [L[1][0], L[1][1], 'badalo', 'smirk'], draw: (k, t) => { stageBg(S.id, S.camX, t, 1.4, 0, 50); G.save(); G.translate(GW / 2, 380); G.scale(3, 3); sprAt('badalo', 'taunt', t, 0, 0, 1, -1); G.restore(); vign(0.6); } } ]; },
  buolho: () => { const L = S.SD.bossIntro; return [
    { d: 2.4, sfx: () => SFX.boom(), draw: (k, t) => { const step = Math.floor(t * 1.6); shake(t % 0.62 < 0.15 ? 7 : 1); stageBg(S.id, S.camX, t, 1.3, 0, 40); G.fillStyle = 'rgba(0,0,0,0.3)'; G.fillRect(0, 0, GW, GH); for (let i = 0; i < 20; i++) { G.fillStyle = 'rgba(160,140,120,0.5)'; G.fillRect((i * 53 + t * 30) % GW, 200 + (i * 7) % 40 - (t % 0.62) * 30, 4, 3); } T('...', GW / 2, 60, '#fff', 16, 'center'); } },
    { d: 1.8, sfx: () => SFX.boom(), draw: (k, t) => { shake(k < 0.2 ? 8 : 2); stageBg(S.id, S.camX, t, 1.3, 0, 40); sprAt('buolho', 'walk', t, -40 + k * 260, 260, 1.9); } },
    { line: [L[0][0], L[0][1], 'buolho', 'angry'], draw: (k, t) => { stageBg(S.id, S.camX, t, 1.4, 0, 40); sprAt('buolho', 'idle', t, GW / 2, 300, 2.4, -1); } },
    { line: [L[1][0], L[1][1], 'buolho', 'happy'], draw: (k, t) => { stageBg(S.id, S.camX, t, 1.6, 0, 60); G.save(); G.translate(GW / 2, 420); G.scale(3.4, 3.4); const D = CHARS.buolho; const f = frameOf(D, D.skins[0][1], 'taunt', t, 'cutbuo'); G.drawImage(f, -(f.nox ?? f.ox), -(f.noy ?? f.oy)); G.restore(); T('*barriga treme*', GW / 2, 60, '#ffd040', 8, 'center'); } } ]; },
  moscou: () => { const L = S.SD.bossIntro; const women = (k, t, run) => { for (let i = 0; i < 4; i++) { const side = i % 2 ? 1 : -1, x = GW / 2 + side * (50 + i * 18) + (run ? side * k * 260 : 0), y = 220 + (i % 2) * 6; G.fillStyle = ['#ff5a9a', '#ffd040', '#5ac8ff', '#c05aff'][i]; G.beginPath(); G.moveTo(x - 10, y); G.lineTo(x + 10, y); G.lineTo(x + 4, y - 26); G.lineTo(x - 4, y - 26); G.fill(); G.fillStyle = '#f0c098'; G.beginPath(); G.arc(x, y - 32, 6, 0, 7); G.fill(); G.fillStyle = '#5a2a14'; G.fillRect(x - 6, y - 40, 12, 5); if (run && Math.floor(t * 8) % 2) T('AAH!', x - 12, y - 56, '#fff'); } };
    return [
    { d: 2.6, draw: (k, t) => { const y = lerp(-260, 0, ease(k)); stageBg(S.id, S.camX, t, 1.25, 0, 30); G.save(); G.translate(0, -y * 0.3); sprAt('moscou', 'idle', t, GW / 2, 330 + y, 2.6, -1); G.restore(); women(0, t, false); vign(0.5); } },
    { line: [L[0][0], L[0][1], 'moscou', 'drunk'], draw: (k, t) => { stageBg(S.id, S.camX, t, 1.25, 0, 30); sprAt('moscou', 'idle', t, GW / 2, 330, 2.6, -1); women(k, t, true); } },
    { line: [L[1][0], L[1][1], 'moscou', 'angry'], draw: (k, t) => { shake(3); stageBg(S.id, S.camX, t, 1.5, 0, 50); G.save(); G.translate(GW / 2, 430); G.scale(3.4, 3.4); sprAt('moscou', 'atk3', 0.15, 0, 0, 1, -1); G.restore(); vign(0.6); } },
    { d: 0.9, sfx: () => SFX.slash(), draw: (k, t) => { stageBg(S.id, S.camX, t, 1.25, 0, 30); sprAt('moscou', 'strong', 0.1, GW / 2, 330, 2.6, -1); const s = 0.3 + k * k * 8; G.save(); G.translate(GW / 2 + 40 * (1 - k), GH / 2); G.rotate(t * 10); G.scale(s, s); G.fillStyle = '#6ac08a'; G.fillRect(-6, -14, 12, 22); G.fillRect(-3, -22, 6, 8); G.fillStyle = 'rgba(255,255,255,0.6)'; G.fillRect(-4, -12, 2, 16); G.restore(); } },
    { d: 0.8, sfx: () => { SFX.box(); AUD.noise(0.3, 0.4, 2000); }, draw: (k, t) => { stageBg(S.id, S.camX, t, 1.25, 0, 30); G.strokeStyle = '#ffffff'; G.lineWidth = 2; for (let i = 0; i < 12; i++) { const a = i * 0.52; G.beginPath(); G.moveTo(GW / 2, GH / 2); let x = GW / 2, y = GH / 2; for (let j = 0; j < 5; j++) { x += Math.cos(a + rnd(-0.3, 0.3)) * 40; y += Math.sin(a + rnd(-0.3, 0.3)) * 40; G.lineTo(x, y); } G.stroke(); } G.fillStyle = 'rgba(160,255,200,0.15)'; G.fillRect(0, 0, GW, GH); } } ]; },
  abilaba: () => { const L = S.SD.bossIntro; return [
    { d: 2.2, draw: (k, t) => { stageBg(S.id, S.camX, t, 1.2); G.fillStyle = '#3a1a14'; G.beginPath(); G.moveTo(160, GH); G.lineTo(220, 110); G.lineTo(300, 110); G.lineTo(360, GH); G.fill(); for (let i = 0; i < 5; i++) PFX.frame(G, 'bk-smoke', 120 + i * 60 + ((t * 40 + i * 30) % 80), 90 + (i % 2) * 20, t + i * 0.3, 1.6 + (i % 3) * 0.3); sprAt('abilaba', 'idle', t, 260, 112, 1.1, -1); for (let i = 0; i < 8; i++) { G.strokeStyle = 'rgba(255,240,220,0.4)'; G.beginPath(); const y = 40 + i * 20 + Math.sin(t * 3 + i) * 4; G.moveTo((t * 300 + i * 90) % GW, y); G.lineTo((t * 300 + i * 90) % GW - 40, y); G.stroke(); } G.fillStyle = '#b02020'; for (let i = 0; i < 4; i++) G.fillRect(250 - i * 6 - Math.sin(t * 20 + i) * 3, 62 + i * 2 + Math.sin(t * 16 + i) * 2, 6, 3); } },
    { d: 1.6, sfx: () => SFX.slash(), draw: (k, t) => { const cam = ease(k) * 200; G.save(); G.translate(0, -cam); stageBg(S.id, S.camX, t, 1.2); G.fillStyle = '#3a1a14'; G.beginPath(); G.moveTo(160, GH + 300); G.lineTo(220, 110); G.lineTo(300, 110); G.lineTo(360, GH + 300); G.fill(); G.restore(); G.save(); G.translate(260, 112 + k * 140 - cam * 0.5); G.rotate(k * 12); sprAt('abilaba', 'roll', 0.2, 0, 0, 1.4, -1); G.restore(); } },
    { d: 0.9, sfx: () => SFX.boom(), draw: (k, t) => { shake(6 * (1 - k)); stageBg(S.id, S.camX, t, 1.3, 0, 30); sprAt('abilaba', k < 0.5 ? 'getUp' : 'idle', k * 0.7, GW / 2, 300, 2.4 - k * 0.2, -1); for (let i = 0; i < 16; i++) { G.fillStyle = `rgba(210,170,120,${0.6 * (1 - k)})`; G.fillRect(GW / 2 + Math.cos(i) * k * 160, 290 - Math.abs(Math.sin(i)) * k * 40, 8, 6); } } },
    { line: [L[0][0], L[0][1], 'abilaba', 'angry'], draw: (k, t) => { stageBg(S.id, S.camX, t, 1.3, 0, 30); G.save(); G.globalAlpha = 0.55; for (let i = 0; i < 7; i++) PFX.frame(G, 'bk-smoke', 40 + i * 70 + Math.sin(t + i) * 10, 170 + (i % 2) * 30 - ((t * 15) % 30), t + i * 0.21, 2.2); G.restore(); sprAt('abilaba', 'idle', t, GW / 2, 300, 2.2, -1); } },
    { line: [L[1][0], L[1][1], 'abilaba', 'surprised'], draw: (k, t) => { stageBg(S.id, S.camX, t, 1.3, 0, 30); sprAt('abilaba', 'idle', t, GW / 2, 300, 2.2, -1); } },
    { line: [L[2][0], L[2][1], 'abilaba', 'angry'], draw: (k, t) => { shake(2); stageBg(S.id, S.camX, t, 1.6, 0, 60); G.save(); G.translate(GW / 2, 420); G.scale(3.2, 3.2); sprAt('abilaba', 'taunt', t, 0, 0, 1, -1); G.restore(); vign(0.6); } } ]; },
  chacal: () => { const L = S.SD.bossIntro; const gang = (t) => { for (let i = 0; i < 6; i++) { const x = 60 + i * 72 + (i > 2 ? 40 : -20), D = ENEMIES['carabina' + (i % 3)]; if (i === 3) continue; G.save(); G.translate(x, 250); G.scale(i < 3 ? 1.4 : -1.4, 1.4); const f = frameOf(D, Object.assign({}, D.look, { goldGun: 1 }), 'idle', t + i, 'cutgang' + i); G.drawImage(f, -(f.nox ?? f.ox), -(f.noy ?? f.oy)); G.restore(); glow(x + 10, 190, 12, [255, 210, 80], 0.6); } };
    return [
    { d: 2.4, draw: (k, t) => { stageBg(S.id, S.camX, t, 1.2, 0, 20); gang(t); sprAt('chacal', 'idle', t, GW / 2, 260, 1.8, -1); const n = Math.min(3, Math.floor(k * 4)); for (let i = 0; i < n; i++) { G.fillStyle = '#6a3a1a'; G.fillRect(GW / 2 - 30 + i * 16, 262, 10, 3); glow(GW / 2 - 21 + i * 16, 263, 6, [255, 100, 30], 0.8); } T(['*fuuump*', '*fuuump*', '*fuuump*'][Math.min(2, n)], GW / 2 + 40, 110, '#ddd'); } },
    { d: 1.6, sfx: () => AUD.file('spray', 0.6), draw: (k, t) => { stageBg(S.id, S.camX, t, 1.5, 0, 40); sprAt('chacal', 'idle', t, GW / 2, 330, 2.6, -1); for (let i = 0; i < 40; i++) { const a = i * 0.7, r = k * (60 + i * 6); G.fillStyle = `rgba(220,220,210,${Math.min(0.85, k * 0.9)})`; G.beginPath(); G.arc(GW / 2 - 20 + Math.cos(a) * r, 130 + Math.sin(a) * r * 0.6, 10 + k * 30, 0, 7); G.fill(); } } },
    { line: [L[0][0], L[0][1], 'chacal', 'smirk'], draw: (k, t) => { stageBg(S.id, S.camX, t, 1.2, 0, 20); gang(t); sprAt('chacal', 'idle', t, GW / 2, 260, 1.8, -1); G.fillStyle = `rgba(220,220,210,${0.5 * (1 - k)})`; G.fillRect(0, 0, GW, GH); } },
    { line: [L[1][0], L[1][1], 'chacal', 'normal'], draw: (k, t) => { stageBg(S.id, S.camX, t, 1.5, 0, 50); G.save(); G.translate(GW / 2, 420); G.scale(3, 3); sprAt('chacal', 'idle', t, 0, 0, 1, -1); G.restore(); vign(0.5); } },
    { line: [L[2][0], L[2][1], 'chacal', 'angry'], draw: (k, t) => { stageBg(S.id, S.camX, t, 1.2, 0, 20); gang(t); sprAt('chacal', 'idle', t, GW / 2, 260, 1.8, -1); revolver3D(GW / 2 - 90, GH / 2 + 10, 0.6 + ease(k) * 1.6, true, -0.1); revolver3D(GW / 2 + 90, GH / 2 + 10, 0.6 + ease(k) * 1.6, true, 0.1); vign(0.6); } } ]; },
};
// ===== PRE-RENDERED (Blender) CUTSCENES: video + dialogue paused at the right moments =====
// t = seconds in the video where the line appears (video pauses until the player advances)
const VCUTS = {
  intro: { file: 'intro', lines: () => [[5.9, 'MICANCA', 'Ô Chapa! Chapa Charrador... o guerreiro mais forte do multiverso!', 'micanca', 'happy'], [7.5, 'CHAPA', 'Quem é você, macaco?', 'chapa', 'normal'], [8.4, 'MICANCA', 'Micanca. Eu tô contratando. O multiverso tá um caos e eu preciso do mais forte.', 'micanca', 'normal'], [8.9, 'CHAPA', 'E quanto paga?', 'chapa', 'smirk'], [9.3, 'MICANCA', 'Tem lanche.', 'micanca', 'happy'], [9.9, 'CHAPA', '...Fechou.', 'chapa', 'happy']] },
  vini: { file: 'vini', lines: () => bl([6.3, 7.4], 'vini', ['smirk', 'angry']) },
  badalo: { file: 'badalo', lines: () => bl([7.1, 8.5], 'badalo', ['smirk', 'smirk']) },
  buolho: { file: 'buolho', lines: () => bl([6.3, 7.6], 'buolho', ['angry', 'happy']) },
  moscou: { file: 'moscou', lines: () => bl([4.6, 5.9], 'moscou', ['drunk', 'angry']) },
  abilaba: { file: 'abilaba', lines: () => bl([1.8, 7.9, 8.6], 'abilaba', ['angry', 'surprised', 'angry']) },
  chacal: { file: 'chacal', lines: () => bl([5.9, 8.2, 9.6], 'chacal', ['smirk', 'normal', 'angry']) },
};
function bl(ts, cid, ex) { const L = S.SD.bossIntro; return L.map((l, i) => [ts[Math.min(i, ts.length - 1)] + (i >= ts.length ? 0.3 * (i - ts.length + 1) : 0), l[0], l[1], cid, ex[i] || 'normal']); }
const VID = {};
function vidOf(name) { if (VID[name]) return VID[name]; const v = document.createElement('video'); v.src = 'assets/cut/' + name + '.mp4'; v.preload = 'auto'; v.muted = true; v.playsInline = true; VID[name] = v; return v; }
let VC = null;
function playVCut(id, onEnd) { const D = VCUTS[id]; const v = vidOf(D.file); try { v.currentTime = 0; } catch (e) { } const lines = D.lines(); VC = { id, v, lines, li: 0, showing: null, ch: 0, t: 0, onEnd, failed: false }; v.onerror = () => { VC && (VC.failed = true); }; const p = v.play(); if (p && p.catch) p.catch(() => { }); }
function updVCut(dt) { const C = VC; if (!C) return false; C.t += dt; const v = C.v;
  if (C.failed || (C.t > 3 && v.readyState < 2)) { const f = C.onEnd; VC = null; if (CUTS[C.id]) _playCut0(C.id, f); else f && f(); return true; }
  if (KP.Enter || anyP('pst')) { v.pause(); const f = C.onEnd; VC = null; f && f(); return true; }
  if (C.showing) { const L = C.showing; const prev = Math.floor(C.ch); C.ch += dt * 34; const n = Math.floor(C.ch); if (n > prev && n <= L[2].length && L[2][n - 1] !== ' ' && n % 2 === 0) SFX.voice((SPEAKERS[L[1]] || {}).pitch || 160);
    if (anyP('pok') || anyP('pa')) { if (n < L[2].length) C.ch = 999; else { C.showing = null; C.ch = 0; SFX.sel(); if (!v.ended) { const p = v.play(); if (p && p.catch) p.catch(() => { }); } } } return true; }
  const nx = C.lines[C.li]; if (nx && (v.currentTime >= nx[0] || v.ended)) { C.showing = nx; C.li++; v.pause(); return true; }
  if (v.ended && !nx) { const f = C.onEnd; VC = null; f && f(); }
  return true; }
function drawVCut() { const C = VC; if (!C) return false; G.fillStyle = '#000'; G.fillRect(0, 0, GW, GH); if (C.v.readyState >= 2) G.drawImage(C.v, 0, 0, GW, GH);
  if (C.showing) { const L = C.showing, sp = SPEAKERS[L[1]] || {}; const talk = Math.floor(C.ch) < L[2].length; const mo = talk ? [0, 1, 2, 3, 2, 1][Math.floor(C.t * 14) % 6] : 0; const fc = bigFace(L[3], L[4] || 'normal', mo, (C.t % 3.4) < 0.12 ? 1 : 0);
    G.fillStyle = 'rgba(0,0,0,0.82)'; G.fillRect(0, GH - 70, GW, 70); G.drawImage(fc, 4, GH - 104, 96, 96); T(L[1], 108, GH - 64, sp.col || '#fff'); TW(L[2].slice(0, Math.floor(C.ch)), 108, GH - 50, GW - 120, '#fff', 8, 12); if (!talk && Math.floor(C.t * 3) % 2) T('▼', GW - 18, GH - 14, '#ffd23a'); }
  T('ENTER pula', GW - 80, 9, '#aaa', 8); return true; }
// route: prefer the video version when it exists
const _playCut0 = playCut;
playCut = function (id, onEnd) { if (VCUTS[id] && VCUT_READY[VCUTS[id].file]) return playVCut(id, onEnd); return _playCut0(id, onEnd); };
const _updCut0 = updCut; updCut = function (dt) { if (VC) return updVCut(dt); return _updCut0(dt); };
const _drawCut0 = drawCut; drawCut = function () { if (VC) return drawVCut(); return _drawCut0(); };
const VCUT_READY = {};
function probeVCuts() { for (const k of Object.keys(VCUTS).map(k => VCUTS[k].file).concat(['menu'])) fetch('assets/cut/' + k + '.mp4', { method: 'HEAD' }).then(r => { if (r.ok) VCUT_READY[k] = 1; }).catch(() => { }); }

