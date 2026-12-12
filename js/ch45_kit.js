// ===== Jogáveis novos: golpes, especiais, desbloqueio, salão =====
// Cid é desenhado direto da folha de sprites do lobisomem
{ const _fo = frameOf; frameOf = function (D, look, an, t, key, sizeMul = 1) { if (!D.sheetChar) return _fo(D, look, an, t, key, sizeMul); const A0 = D.anims[an] || D.anims.idle; const n = CID_ROWS[A0.row][1]; let i = Math.floor(t * A0.fps); i = A0.loop ? ((i % n) + n) % n : Math.min(n - 1, Math.max(0, i)); const sh = (look && look.sheet) || 'black'; const k = 'cid|' + sh + '|' + A0.row + '|' + i + '|' + sizeMul; let c = SPR[k]; if (c) return c;
    const sc = 1.1 * sizeMul; c = document.createElement('canvas'); c.width = Math.ceil(128 * sc * RES); c.height = Math.ceil(128 * sc * RES); c.ox = Math.round(64 * sc); c.oy = Math.round(126 * sc); c.res = RES; const im = CID_SHEETS[sh]; if (im) { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, i * 128, CID_ROWS[A0.row][0] * 128, 128, 128, 0, 0, c.width, c.height); SPR[k] = c; } return c; }; }
IMG_NAMES.push('THAIGO', 'ALEMAO', 'XIXO FORCE', 'CID');
GUNS.alemao = { ammo: 10, reload: 1.0, name: 'PISTOLA ALEMÃ', spr: 'glock' };
Object.assign(KIT, {
  thaigo: { atk: [{ t: 0.12, reach: 46, dmg: 9 }, { t: 0.12, reach: 48, dmg: 10 }, { t: 0.2, reach: 52, dmg: 15, heavy: 1 }], strong: { t: 0.22, flyKick: 1, dmg: 24 } },
  alemao: { atk: [{ proj: 'bullet', t: 0.07, dmg: 8 }, { t: 0.14, reach: 40, dmg: 10 }, { proj: 'bullet', t: 0.07, dmg: 8, dbl: 1 }], strong: { t: 0.28, shotgun: 1, dmg: 30 } },
  xixoforce: { slash: 1, atk: [{ t: 0.14, reach: 50, dmg: 10, slash: 1 }, { t: 0.14, reach: 50, dmg: 10, slash: 1 }, { t: 0.24, reach: 56, dmg: 16, heavy: 1, slash: 1 }], strong: { t: 0.32, forcePush: 1, dmg: 18 } },
  cid: { atk: [{ t: 0.16, reach: 40, dmg: 9 }, { t: 0.12, reach: 40, dmg: 9 }, { t: 0.2, reach: 46, dmg: 14, heavy: 1 }], strong: { t: 0.15, pounce: 1, dmg: 20 } },
});
const XF_LOCK = { thaigo: '5-1', xixoforce: '5-2', alemao: '5-3' };
CHARS.cid.secret = 1;
{ const _clr = charLockReason; charLockReason = function (cid) { if (XF_LOCK[cid]) return SAVE.cleared[XF_LOCK[cid]] ? '' : 'VENÇA A FASE ' + XF_LOCK[cid]; return _clr(cid); }; }
HUB_SECRET_TXT.cid = 'Derrote o ADILSON (fase 3-1) em menos de 30 segundos';
HUB_NPC.push({ cid: 'thaigo', x: 150, y: 196, face: 1, line: 'Thaigo na área. Quem vai levar o primeiro chute?' }, { cid: 'alemao', x: 320, y: 196, face: -1, line: 'Alemão chegou. Organizado e armado.' }, { cid: 'xixoforce', x: 412, y: 248, face: -1, line: 'O Xixo agora tem a Força. E a Força tem o Xixo.' }, { cid: 'cid', x: 108, y: 250, face: 1, line: 'AUF! AUF!' });
Object.assign(SPEAKERS, { THAIGO: { img: 'THAIGO', pitch: 150, col: '#ff5a5a' }, 'ALEMÃO': { img: 'ALEMAO', pitch: 110, col: '#c8d0e0' }, 'XIXO FORCE': { img: 'XIXO FORCE', pitch: 92, col: '#ffc040' }, CID: { img: 'CID', pitch: 70, col: '#ff9a3a' } });
Object.assign(SPEAKER_SRC, { THAIGO: ['c', 'thaigo'], 'ALEMÃO': ['c', 'alemao'], 'XIXO FORCE': ['c', 'xixoforce'], CID: ['c', 'cid'] });
// ---------- golpe forte ----------
{ const _sh = strongHit; strongHit = function (p, s) {
  if (s.flyKick) { accentStrong(p, s); const x0 = p.x; p.x = clamp(p.x + p.face * 64, S.camX + 14, S.camX + GW - 14); fx('movement', { kind: 'blink', x: x0, y: gy(p.y), to: p.x, facing: p.face, ground: gy(p.y) }); for (const e of S.enemies) if (e.hp > 0 && (e.x - x0) * p.face > -8 && (e.x - x0) * p.face < 92 && Math.abs(e.y - p.y) < 18) { dmgEnemy(e, s.dmg, p.face, true, p, { col: [255, 90, 80] }); e.kb = p.face * 200; } SFX.heavy(); S.shake = 5; return; }
  if (s.forcePush) { accentStrong(p, s); addFx({ k: 'shock', x: p.x + p.face * 30, y: p.y, col: [255, 210, 90] }); PFX.on('air-dash-burst', p, { fz: 46, fx: 30, followFace: 1, sc: 1.1 }); S.shake = 6; SFX.heavy(); for (const e of S.enemies) if (e.hp > 0 && (e.x - p.x) * p.face > -10 && (e.x - p.x) * p.face < 130 && Math.abs(e.y - p.y) < 30) { dmgEnemy(e, s.dmg, p.face, true, p, { col: [255, 210, 90] }); e.kb = p.face * (e.boss ? 120 : 320); } for (const q of S.proj) if (q.team === 1 && (q.x - p.x) * p.face > 0 && (q.x - p.x) * p.face < 140) { q.team = 0; q.vx = -q.vx; q.owner = p; } return; }
  if (s.pounce) { accentStrong(p, s); const x0 = p.x; p.x = clamp(p.x + p.face * 80, S.camX + 14, S.camX + GW - 14); voPlay('pj_cid_02'); fx('movement', { kind: 'blink', x: x0, y: gy(p.y), to: p.x, facing: p.face, ground: gy(p.y) }); for (const e of S.enemies) if (e.hp > 0 && (e.x - x0) * p.face > -8 && (e.x - x0) * p.face < 100 && Math.abs(e.y - p.y) < 18) { dmgEnemy(e, s.dmg, p.face, true, p, { col: [255, 60, 60], hk: 'slash' }); } SFX.slash(); S.shake = 4; return; }
  return _sh(p, s); }; }
// ---------- especial ----------
{ const _sp = special; special = function (p) { _sp(p);
  if (p.cid === 'thaigo') { p.spDur = 2.6; p.motoDir = p.face; AUD.file('makita', 0.5); addFx({ k: 'banner', txt: 'SEGURA ESSA MOTO!', col: '#ff5a5a' }); }
  if (p.cid === 'cid') { p.spDur = 2.2; p.motoDir = p.face; addFx({ k: 'banner', txt: 'AUUUUUU!', col: '#ff9a3a' }); S.flash = 0.2; }
  if (p.cid === 'alemao') { p.spDur = 4; p.inv = 4.2; addFx({ k: 'banner', txt: 'NINGUÉM SE MEXE!', col: '#c8d0e0' }); S.thinkT = 4; for (const e of S.enemies) if (e.hp > 0) { e.frozen = Math.max(e.frozen || 0, 4); emote(e, 'think', { force: 1 }); }
    later(2000, () => { if (!S) return; emote(p, 'idea', { force: 1 }); AUD.file('another_one', 0.4); const tg = S.enemies.filter(e => e.hp > 0 && Math.abs(e.x - p.x) < GW); tg.forEach((e, i) => later(i * 140, () => { if (!S || e.hp <= 0) return; S.proj.push({ x: p.x + p.face * 30, y: p.y, z: 46, vx: (e.x - p.x) / 0.12, vy: (e.y - p.y) / 0.12, team: 0, dmg: 0, kind: 'bullet', life: 0.12, owner: p, onEnd: () => { if (S && e.hp > 0) dmgEnemy(e, e.boss ? 40 : 60, Math.sign(e.x - p.x) || 1, true, p); } }); SFX.shot(); })); }); }
  if (p.cid === 'xixoforce') { p.spDur = 2.6; S.stands = (S.stands || []).concat([{ p, t: 0, dur: 2.6, x: p.x, y: p.y, n: 0 }]); PFX.on('dark-mist', p, { fz: 30, sc: 1.1, loop: true, dur: 2.6, add: true, alpha: 0.6 }); }
}; }
{ const _st = specialTick; specialTick = function (p, dt) { _st(p, dt);
  if (p.cid === 'thaigo' || p.cid === 'cid') { const sp = p.cid === 'cid' ? 300 : 250; p.x += p.motoDir * sp * dt; p.face = p.motoDir; if (p.x < S.camX + 20 || p.x > Math.min(S.camX + GW - 20, S.SD.len - 10)) p.motoDir *= -1; p.tk = (p.tk || 0) + dt; if (p.tk > 0.1) { p.tk = 0; for (const e of S.enemies) if (e.hp > 0 && Math.abs(e.x - p.x) < 34 && Math.abs(e.y - p.y) < 20) { dmgEnemy(e, p.cid === 'cid' ? 7 : 8, p.motoDir, Math.random() < 0.3, p, { col: p.cid === 'cid' ? [255, 60, 60] : [255, 200, 80], hk: p.cid === 'cid' ? 'slash' : undefined }); e.kb = p.motoDir * 140; } for (const b of S.boxes) if (b.hp > 0 && Math.abs(b.x - p.x) < 30) breakBox(b); }
    if (p.cid === 'thaigo' && Math.random() < 0.5) addParts(p.x - p.motoDir * 18, p.y, 6, 1, [[160, 150, 140], [120, 110, 100]], { spd: 60, up: 40, life: 0.5, size: 3, glow: false }); }
}; }
// ---------- moto do Thaigo + stand do Xixo Force (desenhados por cima) ----------
function drawMoto(x, y, dir, t) { G.save(); G.translate(x, y); G.scale(dir, 1); const wob = Math.sin(t * 40) * 0.6;
  for (const wx of [-16, 18]) { G.fillStyle = '#141418'; G.beginPath(); G.arc(wx, -8, 9, 0, 7); G.fill(); G.fillStyle = '#8a8a96'; G.beginPath(); G.arc(wx, -8, 4, 0, 7); G.fill(); G.strokeStyle = '#4a4a54'; G.lineWidth = 1; for (let k = 0; k < 3; k++) { const a = t * 30 + k * 2.1; G.beginPath(); G.moveTo(wx, -8); G.lineTo(wx + Math.cos(a) * 8, -8 + Math.sin(a) * 8); G.stroke(); } }
  G.fillStyle = '#d0202a'; G.beginPath(); G.moveTo(-18, -16 + wob); G.lineTo(10, -20 + wob); G.lineTo(20, -14 + wob); G.lineTo(12, -8); G.lineTo(-10, -8); G.closePath(); G.fill(); G.fillStyle = '#1a1a20'; G.fillRect(-14, -22 + wob, 16, 4); G.fillStyle = '#ffffff'; G.fillRect(-4, -15 + wob, 10, 2);
  G.fillStyle = '#c8ccd4'; G.fillRect(-12, -10, 20, 3); G.strokeStyle = '#2a2a30'; G.lineWidth = 2; G.beginPath(); G.moveTo(14, -18 + wob); G.lineTo(18, -30 + wob); G.stroke(); G.fillStyle = '#2a2a30'; G.fillRect(14, -32 + wob, 8, 2); G.fillStyle = '#fff6a0'; G.fillRect(20, -20 + wob, 3, 3); glow(26, -19, 14, [255, 240, 160], 0.5);
  G.fillStyle = '#6a6a74'; G.fillRect(-26, -12, 10, 3); G.restore(); }
function drawXStand(s) { const p = s.p; const fade = Math.min(1, s.t / 0.25, (s.dur - s.t) / 0.3); const x = s.x - S.camX, y = sy(s.y); G.save(); G.globalAlpha = 0.85 * Math.max(0, fade); glow(x, y - 40, 50, [40, 30, 60], 0.6); G.restore(); drawChar('xforce_stand', 0, s.slash > 0 ? 'atk1' : 'idle', s.slash > 0 ? 0.3 - s.slash : s.t, x, y, s.face || p.face, 1, 0.85 * Math.max(0, fade)); }
{ const _uh = updHelis, _dh = drawHelis; updHelis = function (dt) { _uh(dt); if (S && S.thinkT > 0) S.thinkT -= dt; if (!S || !S.stands) return; for (const s of S.stands) { s.t += dt; s.slash = Math.max(0, (s.slash || 0) - dt); const p = s.p; const tg = S.enemies.filter(e => e.hp > 0 && Math.abs(e.x - p.x) < GW * 0.6).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x));
      s.tk = (s.tk || 0) + dt; if (s.tk > 0.18 && s.t > 0.3 && s.t < s.dur - 0.2) { s.tk = 0; s.n++; const e = tg[s.n % Math.max(1, Math.min(3, tg.length))]; if (e) { s.x = e.x - (e.x > p.x ? 26 : -26); s.y = e.y; s.face = Math.sign(e.x - s.x) || 1; s.slash = 0.3; fx('slash', { x: e.x, y: gy(e.y) - 44 + rnd(-10, 10), facing: s.face, size: 1.2, tilt: rnd(-1, 1) }); dmgEnemy(e, 7, s.face, s.n % 4 === 0, p, { col: [255, 210, 90], hk: 'slash' }); SFX.slash(); } else { s.x = lerp(s.x, p.x - p.face * 26, 0.3); s.y = p.y; } }
      if (s.t >= s.dur && !s.fin) { s.fin = 1; for (const e of tg.slice(0, 6)) dmgEnemy(e, 25, Math.sign(e.x - p.x) || 1, true, p, { col: [255, 210, 90] }); S.shake = 10; bigDestruction(p.x + p.face * 60, p.y, 1); } }
    S.stands = S.stands.filter(s => s.t < s.dur + 0.1); };
  drawHelis = function () { _dh(); if (!S) return; for (const p of S.players) if (p.st === 'special' && p.cid === 'thaigo' && !p.down) drawMoto(p.x - S.camX, sy(p.y), p.motoDir || p.face, S.t); if (S.stands) for (const s of S.stands) drawXStand(s);
    if (S.thinkT > 0) { const a = Math.min(1, S.thinkT); G.fillStyle = `rgba(20,30,60,${0.25 * a})`; G.fillRect(0, 0, GW, GH); } }; }
// emotes novos usados pelo Alemão (se não existirem, cai no padrão)
Object.assign(ART_FOCUS, { THAIGO: [240, 300], ALEMAO: [250, 330], 'XIXO FORCE': [300, 330], CID: [200, 520] });
{ const _b = bust; bust = function (D, L, W, sc, o = {}) { if (!D || !D.sheetChar) return _b(D, L, W, sc, o); const sh = (L && L.sheet) || 'black', key = 'cidbust|' + sh + '|' + W + '|' + sc; if (BUST[key]) return BUST[key]; const c = document.createElement('canvas'); c.width = W; c.height = W; const im = CID_SHEETS[sh]; if (im) { const g = c.getContext('2d'); g.imageSmoothingEnabled = false; const s = sh.startsWith('dog') ? 22 : 44; g.drawImage(im, sh.startsWith('dog') ? 74 : 66, sh.startsWith('dog') ? 88 : 62, s, s, 0, 0, W, W); BUST[key] = c; } return c; }; }
// ---------- progressão dos caps. 4/5 ----------
STAGE_SEQ.push('4-1', '4-2', '4-3', '5-1', '5-2', '5-3');
{ const _tg = tryGore; tryGore = function (e, s, d) { if (e.D && e.D.sheetChar) return; return _tg(e, s, d); }; }
const NEW_SKINS = { Dourado: '4-1', 'Samurai Vermelho': '4-2', Quadrado: '4-3', Uniforme: '5-1' };
const SAMURAI = M('#ff8a7a', '#d0202a', '#8a1018', '#46060a');
function hatKabuto(px, hv, hr) { const c = hv([1, -9]); px.order++; px.ell('kab', c[0], c[1], 10.5, 7.5, SAMURAI, { rot: hr }); px.cap('kabb', hv([-10, -4]), hv([12, -4]), 1.4, SAMURAI); for (const sx of [-1, 1]) px.cap('horn' + sx, hv([1 + sx * 3, -14]), hv([1 + sx * 9, -22]), 1, MAT.goldS); }
function cubeHat(L) { const F = L.face || {}, H = L.hair || {}, sk = L.skin || MAT.skinM, hm = H.m || MAT.hairBk, hasHat = !!(L.hat || L.hatF); const hx = c => typeof c === 'number' ? c : 0x1a120c; const FLC = {}; const FL = c => FLC[c] || (FLC[c] = (h => M(h, h, h, h))('#' + (c >>> 0).toString(16).padStart(6, '0')));
  return function (px, hv, hr) { const q = (x, y) => hv([x, y]); let n = 0; const R = (x0, y0, x1, y1, m) => { px.order++; px.poly('cq' + (n++), [q(x0, y0), q(x1, y0), q(x1, y1), q(x0, y1)], m); };
    R(-11, -16, 12, 9, sk);
    if (H.t !== 'bald') { R(-11, -16, 12, H.t === 'buzz' ? -12 : -10, hm); R(-11, -16, -5, 3, hm); if (H.t === 'long') { R(-13, -14, -7, 17, hm); } }
    if (hasHat) { R(-12, -20, 13, -14, FL(0x34343c)); R(6, -16, 17, -13, FL(0x22222a)); }
    const eyeC = F.glowCol || (F.eyes === 'glow' ? 0xff3a2a : 0x2a1a6a);
    for (const x of [0, 7]) { R(x, -8, x + 4, -4, FL(0xffffff)); R(x + 2, -8, x + 4, -4, FL(eyeC)); }
    if (F.angryBrow || F.brow) for (const x of [0, 7]) R(x, -10.5, x + 4, -9, FL(F.brow ? hx(F.brow) : 0x1a120c));
    if (F.glasses) { const gc = F.glasses === 1 ? 0x1a1a1a : F.glasses; R(-1, -9, 12, -8, FL(gc)); for (const x of [-1, 4, 6, 11]) R(x, -9, x + 1, -3.5, FL(gc)); R(-1, -4.5, 12, -3.5, FL(gc)); }
    if (F.beard) R(-3, -2, 12, 9, FL(typeof F.beard === 'number' ? F.beard : 0xe8e4dc));
    const st = F.bigStache || F.stache; if (st) { R(1, -2.5, 11, -0.5, FL(hx(st))); if (F.bigStache) { R(-1, -1.5, 1, 2.5, FL(hx(st))); R(11, -1.5, 13, 2.5, FL(hx(st))); } }
    if (F.stubble && !F.beard) R(-1, 3, 12, 8, FL(0x7a5a44));
    if (!F.beard) { R(3, 1, 9, 2.5, FL(0x5a2a1a)); if (F.mouth === 'smile') { R(1.5, -0.2, 3, 1.5, FL(0x5a2a1a)); R(9, -0.2, 10.5, 1.5, FL(0x5a2a1a)); } if (F.mouth === 'open') R(4, 2, 8, 4.5, FL(0x2a0a0a)); if (F.goldTooth) R(6, 1, 7.5, 2.5, FL(0xffd040)); }
  }; }
function hatCube(px, hv, hr) { const q = (x, y) => hv([x, y]); px.order++; px.poly('cube', [q(-11, -16), q(12, -16), q(12, 9), q(-11, 9)], MAT.skinM); px.poly('cubeh', [q(-11, -16), q(12, -16), q(12, -10), q(-11, -10)], MAT.hairBk); for (const x of [3, 7]) { px.put(...q(x, -5), 0xffffff, 'e', 0); px.put(...q(x + 1, -5), 0x2a1a6a, 'e', 0); } for (let i = 0; i < 5; i++) px.put(...q(2 + i, 2), 0x6a3a2a, 'm', 0); }
const SKIN_NEW = { Dourado: L => Object.assign({}, L, { goldGun: 1, gloves: MAT.goldS, necklace: 1 }),
  'Samurai Vermelho': L => Object.assign({}, L, { top: { t: 'gi', m: SAMURAI, sleeve: 'long' }, bot: { t: 'pants', m: M('#4a4a52', '#26262c', '#141418'), belt: MAT.goldS }, shoes: { t: 'boot', m: MAT.black }, hat: hatKabuto, hatF: null, hood: null, cape: null }),
  Quadrado: L => Object.assign({}, L, { hat: cubeHat(L), hatF: null, hood: null, hair: { t: 'bald', m: MAT.hairBk }, cape: null, face: Object.assign({}, L.face || {}, { cube: 1 }) }),
  Uniforme: L => Object.assign({}, L, { top: { t: 'tee', m: UNI, sleeve: 'short', logo: 0x1aa83a }, extraTorso: uniBits, bot: { t: 'shorts', m: SHORT_G }, shoes: { t: 'sneaker', m: MAT.white }, cape: null, hood: null, hat: null, hatF: null }) };
for (const cid of CHAR_ORDER) { const D = CHARS[cid]; if (!D || D.sheetChar || D.newSkins) continue; D.newSkins = 1; const base = D.skins[0][1]; for (const n in SKIN_NEW) D.skins.push([n, SKIN_NEW[n](base)]); }
{ const _so = skinOwned, _sl = skinLockText, _spr = skinPrice; skinOwned = function (cid, i) { const n = (CHARS[cid].skins[i] || [''])[0]; if (NEW_SKINS[n]) return !!SAVE.cleared[NEW_SKINS[n]]; if (CHARS[cid].sheetChar) return true; return _so(cid, i); };
  skinLockText = function (cid, i) { const n = CHARS[cid].skins[i][0]; if (NEW_SKINS[n]) return 'Vença a fase ' + NEW_SKINS[n] + ' para liberar'; return _sl(cid, i); }; skinPrice = function (cid, i) { const n = CHARS[cid].skins[i][0]; if (NEW_SKINS[n] || CHARS[cid].sheetChar) return 0; return _spr(cid, i); }; }
{ const _sc = stageClear; stageClear = function () { const st = S, id = st && st.id; const r0 = _sc(); const add = []; SAVE.cards = SAVE.cards || {};
    const card = { '5-1': 'thaigo', '5-2': 'xixoforce', '5-3': 'alemao' }[id]; if (card && !SAVE.cards[card]) { SAVE.cards[card] = 1; add.push(['card', card]); }
    if (st && st.cidUnlock && !SAVE.cards.cid) { SAVE.cards.cid = 1; add.push(['card', 'cid']); }
    const sk = Object.keys(NEW_SKINS).find(n => NEW_SKINS[n] === id); if (sk) SAVE.toast = 'NOVA SKIN: ' + sk.toUpperCase() + ' para todos os personagens!';
    if (id === '4-3') QUEUE.push(['chEnd', 4]); if (id === '5-3') QUEUE.push(['chEnd', 5]);
    if (add.length) QUEUE.unshift(...add); save(); return r0; }; }
{ const C = SCREENS.chEnd, _i = C.init, _d = C.draw; C.init = function (c) { if (c < 4) return _i.call(this, c); SA.H = { t: 0 }; SA.c = c; startDialog(c === 4 ? CH4_END : CH5_END, () => { SA.done = 1; }, SA.H); AUD.play('victory'); };
  C.draw = function () { if (SA.c < 4) return _d.call(this); const t = SA.t; G.fillStyle = '#140a06'; G.fillRect(0, 0, GW, GH); speedLines(GW / 2, 120, [255, 170, 60], t, 40, 0.2); T('CAPÍTULO ' + SA.c + ' COMPLETO!', GW / 2, 30, '#ffd23a', 16, 'center'); (SA.c === 5 ? ['thaigo', 'xixoforce', 'alemao'] : ['chapa', 'delicia', 'jp']).forEach((c, i) => drawChar(c, 0, 'win', t + i, 130 + i * 110, 175, 1, 0.9)); if (SA.H.dlg) drawDialog(SA.H); else if (Math.floor(t * 2) % 2) T('J CONTINUAR', GW / 2, GH - 16, '#fff', 8, 'center'); }; }
