// ===== MAESTRIA (300 inimigos) E FORMAS EVOLUÍDAS =====
const MASTERY_N = 120;
FB.beast = { shW: [20.5, 21.5], waist: 10.5, pec: [9, 6.8], abs: 1, arm: [7.6, 6.4], delt: 8.4, glove: 5.6, leg: [8.8, 6.6], legL: [14, 15], head: [7.2, 7.4], tri: 1, neck: 6.2, hipW: 13.5, trap: 1 };
const EVO = {}, EVO_SP = {}, EVO_ST = {}, EVO_TICK = {}, EVO_DRAW = {};
function baseOf(cid) { return (CHARS[cid] && CHARS[cid].base) || cid; }
function isEvo(p) { return !!(p && CHARS[p.cid] && CHARS[p.cid].evo); }
// ---------- comer um botão (pra trocar o que J/K/ESPAÇO fazem nas formas novas) ----------
const EAT = {};
{ const _in = inp; inp = function (dev) { const o = _in(dev); const e = EAT[dev]; if (!e) return o; const c = Object.assign({}, o); for (const k of e) c[k] = false; return c; }; }
// ---------- criação da forma evoluída ----------
function evoChar(base, o) { const B = CHARS[base]; if (!B) return; const eid = base + '_evo';
  const D = Object.assign({}, B, { id: eid, evo: 1, base, title: o.title || 'Forma Evoluída', size: (B.size || 1) * (o.size || 1.1), auraCols: o.aura || [B.col], auraStyle: o.style || 'fire', weak: o.weak || B.weak, strong: o.strong || B.strong, special: o.special || B.special, ultName: o.special ? o.special.toUpperCase() + '!' : B.ultName, secret: 0, unlockCard: 0 });
  D.skins = B.skins.map(([n, L]) => [n, o.look ? o.look(Object.assign({}, L), n) : L]); D.lookFn = o.look;
  D.anims = Object.assign({}, B.anims); if (o.anims) Object.assign(D.anims, o.anims(D));
  CHARS[eid] = D; KIT[eid] = o.kit ? o.kit(JSON.parse(JSON.stringify(KIT[base] || { atk: [] }))) : KIT[base]; if (typeof GUNS !== 'undefined' && GUNS[base]) GUNS[eid] = GUNS[base];
  if (o.sp) EVO_SP[eid] = o.sp; if (o.st) EVO_ST[eid] = o.st; if (o.tick) EVO_TICK[eid] = o.tick; if (o.draw) EVO_DRAW[eid] = o.draw; EVO[base] = eid; return D; }
// anims fluidas genéricas pra quem luta no soco (pose de luta, golpes com arrasto)
function beastAnims(D, GU, opt = {}) { const K = frontKit(D, GU), { FP, FK, pose } = K; const col = opt.col || 0xffffff;
  const hit = (keys, t, sm, mouth) => [pose(FK(keys, t), { mouth: mouth || 'shout', eye: opt.eye || 'angry' }), sm || []];
  return {
    idle: A(1.2, 14, t => { const s = Math.sin(t / 1.2 * Math.PI * 2), br = (s + 1) / 2; return [FP({ br, y: 4 - br * 1.2, cr: 9, gF: [30, -86 + s], gB: [-24, -88 - s], eF: [34, -62], eB: [-28, -64], fL: [-24, 0], fR: [24, 0], rot: 0.04 }, { eye: opt.eye || 'angry', mouth: 'grit' }), []]; }, 1),
    atk1: A(0.26, 26, t => { const ext = { gF: [36, -62], eF: null, tw: 0.6, x: 5, rot: 0.1 }; return hit([[0, {}], [0.06, ext], [0.12, ext], [0.26, {}]], t, t > 0.03 && t < 0.13 ? [smear([14, -64], [38, -62], 3.2, col)] : []); }),
    atk2: A(0.28, 26, t => { const ext = { gB: [36, -60], eB: null, crossTop: 1, tw: 1, x: 6, rot: 0.12 }; const fr = FK([[0, {}], [0.07, ext], [0.13, ext], [0.28, {}]], t); if (t > 0.04 && t < 0.15) { fr.eB = null; fr.crossTop = 1; } return [pose(fr, { mouth: 'shout', eye: opt.eye || 'angry' }), t > 0.04 && t < 0.14 ? [smear([4, -62], [38, -60], 3.2, col)] : []]; }),
    atk3: A(0.4, 24, t => { const up = { gF: [30, -94], eF: [26, -72], tw: 0.5, x: 6, y: -6, rot: -0.1, fR: [18, -6] }; return hit([[0, {}], [0.08, { cr: 8, gF: [10, -40] }], [0.16, up], [0.26, up], [0.4, {}]], t, t > 0.1 && t < 0.26 ? [smear([10, -40], [32, -96], 4.4, col)] : []); }),
    walk: A(0.8, 14, t => { const k = t / 0.8 * Math.PI * 2, s = Math.sin(k), b = Math.abs(Math.cos(k)); return [FP({ y: 3 - b * 2, cr: 7, gF: [30 + s * 3, -80 - b], gB: [-24 - s * 3, -82 - b], eF: [38, -60], eB: [-32, -62], fL: [-18 + s * 8, -Math.max(0, s) * 5], fR: [18 - s * 8, -Math.max(0, -s) * 5], rot: 0.03 }, { eye: opt.eye || 'angry', mouth: 'grit' }), []]; }, 1),
    run: A(0.5, 16, t => { const k = t / 0.5 * Math.PI * 2, s = Math.sin(k), b = Math.abs(Math.cos(k)); return [FP({ y: 2 - b * 4, cr: 9, x: 3, rot: 0.12, gF: [32 - s * 6, -74], gB: [-20 + s * 6, -76], eF: [40, -56], eB: [-30, -58], fL: [-16 + s * 12, -Math.max(0, s) * 9], fR: [16 - s * 12, -Math.max(0, -s) * 9] }, { eye: opt.eye || 'angry', mouth: 'shout' }), []]; }, 1),
    taunt: A(1.2, 12, t => { const s = Math.sin(t / 1.2 * Math.PI * 2); return [FP({ y: 2, cr: 4, gF: [26, -98 + s * 2], eF: [38, -76], gB: [-22, -98 - s * 2], eB: [-34, -76], fL: [-22, 0], fR: [22, 0] }, { mouth: 'shout', eye: opt.eye || 'angry' }), []]; }, 1),
    win: A(1.4, 12, t => { const s = Math.sin(t / 1.4 * Math.PI * 2); return [FP({ y: -2 + s, gF: [26, -98], eF: [38, -76], gB: [-22, -98], eB: [-34, -76], cr: 0 }, { mouth: 'open', eye: opt.eye || 'angry' }), []]; }, 1),
  }; }
{ const _ba = beastAnims; beastAnims = function (D, GU, opt) { const A0 = _ba(D, GU, opt); A0.relax = A0.idle; A0.idleLong = A0.idle; return A0; }; }
// ---------- aura neon ----------
const NEONC = new WeakMap();
function neonOf(f, col) { let m = NEONC.get(f); if (!m) NEONC.set(f, m = {}); if (m[col]) return m[col]; const c = document.createElement('canvas'); c.width = f.width + 8; c.height = f.height + 8; const g = c.getContext('2d'); for (const [dx, dy] of [[0, 0], [8, 0], [0, 8], [8, 8], [4, 0], [0, 4], [8, 4], [4, 8]]) g.drawImage(f, dx, dy); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height); c.ox = f.ox + 4 / (f.res || 1); c.oy = f.oy + 4 / (f.res || 1); c.res = f.res; return m[col] = c; }
const toHex = c => typeof c === 'string' ? c : '#' + c.map(v => (v | 0).toString(16).padStart(2, '0')).join('');
function drawEvoAura(o, f, x, y, t, sz) { const D = CHARS[o.cid], cols = (o.auraOv || D.auraCols).map(toHex), st = D.auraStyle, yy = y - Math.round(o.z || 0), H = 70 * sz, low = typeof LOWFX !== 'undefined' && LOWFX;
  const oa = G.globalAlpha, oc = G.globalCompositeOperation; G.globalCompositeOperation = 'lighter';
  // contorno neon
  for (let i = 0; i < cols.length; i++) { const n = neonOf(f, cols[i]); G.globalAlpha = (0.55 + 0.25 * Math.sin(t * 9 + i)) * oa; G.save(); if (cols.length > 1) { G.beginPath(); if (i === 0) G.rect(x - 200, 0, 200, GH); else G.rect(x, 0, 200, GH); G.clip(); } G.translate(x, yy); G.scale(o.face, 1); const W = n.width / (n.res || 1), Hh = n.height / (n.res || 1); G.drawImage(n, -n.ox, -n.oy, W, Hh); G.restore(); }
  G.globalAlpha = oa; glow(x, yy - H * 0.5, 44 * sz, hexRgb(cols[0]), 0.35);
  if (st === 'fire' && !low) { for (let k = 0; k < 12; k++) { const side = k % 2 ? 1 : -1, ph = (t * 1.6 + k * 0.37) % 1, c = cols[cols.length > 1 ? (side < 0 ? 0 : 1) : 0]; const bx = x + side * (10 + (k % 4) * 5) * sz, by = yy - 6 - ph * H, w = (1 - ph) * 7 * sz, h = 14 * sz * (1 - ph * 0.5); G.globalAlpha = (1 - ph) * 0.8 * oa; G.fillStyle = c; G.beginPath(); G.moveTo(bx - w, by); G.quadraticCurveTo(bx + Math.sin(t * 12 + k) * 4, by - h * 0.6, bx + Math.sin(t * 8 + k) * 3, by - h); G.quadraticCurveTo(bx + w * 0.3, by - h * 0.4, bx + w, by); G.fill(); } }
  if (st === 'bolt') { G.globalAlpha = oa; G.strokeStyle = cols[0]; for (let k = 0; k < (low ? 2 : 4); k++) { if (Math.random() < 0.35) continue; let px = x + rnd(-20, 20) * sz, py = yy - rnd(10, H); G.lineWidth = rnd(1, 2.2); G.beginPath(); G.moveTo(px, py); while (py < yy) { px += rnd(-8, 8); py += rnd(6, 14); G.lineTo(px, Math.min(py, yy)); } G.stroke(); glow(px, yy, 16, hexRgb(cols[0]), 0.7); G.fillStyle = '#fff'; G.fillRect(px + rnd(-6, 6), yy - 1, 2, 1); } }
  if (st === 'smoke' && !low) { for (let k = 0; k < 8; k++) { const ph = (t * 0.9 + k * 0.125) % 1; G.globalAlpha = (1 - ph) * 0.45 * oa; G.fillStyle = cols[k % cols.length]; G.beginPath(); G.arc(x + Math.sin(k * 2.1 + t) * 16 * sz, yy - 10 - ph * H, (4 + ph * 8) * sz, 0, 7); G.fill(); } }
  if (D.halo) { G.globalAlpha = oa; G.strokeStyle = D.halo; G.lineWidth = 2; G.beginPath(); G.ellipse(x + o.face * 2, yy - H - 6, 9 * sz, 3 * sz, 0, 0, 7); G.stroke(); glow(x, yy - H - 6, 18, hexRgb(D.halo), 0.8); }
  G.globalAlpha = oa; G.globalCompositeOperation = oc; }
function hexRgb2(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
// ---------- maestria ----------
function addMastery(src) { const b = baseOf(src.cid); const o = typeof ownerOf === 'function' ? ownerOf(src.dev) : null; let M; if (o === null) M = SAVE.mastery = SAVE.mastery || {}; else { const P = psOf(o); M = P.mastery = P.mastery || {}; }
  const before = M[b] || 0; M[b] = before + 1; if (before < MASTERY_N && M[b] >= MASTERY_N) { addFx({ k: 'banner', txt: 'MAESTRIA! ' + CHARS[b].name + ' EVOLUÍDO LIBERADO', col: '#ffd23a' }); AUD.file('din', 0.6); if (o === null) SAVE.toast = 'MAESTRIA: ' + CHARS[b].name + ' evoluído liberado no salão (W/S no painel)'; } }
function masteryGet(cid, dev) { const b = baseOf(cid); const o = typeof ownerOf === 'function' ? ownerOf(dev) : null; const M = o === null ? SAVE.mastery || {} : (psOf(o).mastery || {}); return M[b] || 0; }
{ const _de = dmgEnemy; dmgEnemy = function (e, dmg, dir, heavy, src, opt) { const was = e.hp > 0; const r = _de(e, dmg, dir, heavy, src, opt); if (was && e.hp <= 0 && src && src.cid && CHARS[src.cid] && !e.friendly) addMastery(src); return r; }; }
// ---------- trava / skins da forma evoluída seguem a forma base ----------
{ const _cl = charLockReason; charLockReason = function (cid) { const D = CHARS[cid]; if (D && D.evo) { const r = _cl(D.base); if (r) return r; const m = masteryGet(cid, NET.owner !== null && NET.owner !== undefined ? 'n' + NET.owner : null); return m >= MASTERY_N ? '' : 'MAESTRIA ' + m + '/' + MASTERY_N; } return _cl(cid); }; }
{ const _so = skinOwned, _sl = skinLockText, _sp = skinPrice; skinOwned = function (cid, i) { return _so(baseOf(cid), i); }; skinLockText = function (cid, i) { return _sl(baseOf(cid), i); }; skinPrice = function (cid, i) { return _sp(baseOf(cid), i); }; }
// ---------- salão: W/S troca entre normal e evoluído; barra de maestria ----------
{ const _pu = hubPanelUpd; hubPanelUpd = function (p, I, dt) { const P = p.panel; if (P && (I.pu || I.pd)) { const b = baseOf(P.cid), e = EVO[b]; if (e) { const m = masteryGet(b, p.dev); if (m >= MASTERY_N || P.cid !== b) { P.cid = P.cid === b ? e : b; P.skin = Math.min(P.skin, CHARS[P.cid].skins.length - 1); SFX.ok(); if (P.cid === e) AUD.file('impact', 0.4); } else { P.msg = 'EVOLUI COM ' + MASTERY_N + ' ABATES'; SFX.back(); } } } return _pu(p, I, dt); };
  const _hp = hubPanel; hubPanel = function (p, i, t) { _hp(p, i, t); const P = p.panel; if (!P) return; const b = baseOf(P.cid); if (!EVO[b]) return; const W = 232, H = 134, x = i >= 4 ? (GW - W) / 2 : i % 2 ? GW - W - 4 : 4, y = i >= 4 ? (i === 4 ? 14 : GH - H - 4) : i < 2 ? 14 : GH - H - 4; if (P.t < 0.25) return; const m = Math.min(MASTERY_N, masteryGet(b, p.dev)), k = m / MASTERY_N;
    G.fillStyle = 'rgba(0,0,0,0.7)'; G.fillRect(x + 8, y + H - 22, 82, 14); G.fillStyle = k >= 1 ? '#ffd23a' : '#b07aff'; G.fillRect(x + 9, y + H - 21, 80 * k, 4); T(k >= 1 ? (P.cid === b ? 'W/S: EVOLUIR ★' : '★ EVOLUÍDO') : '★ ' + m + '/' + MASTERY_N, x + 49, y + H - 16, k >= 1 ? '#ffd23a' : '#d8c8ff', 8, 'center');
    if (CHARS[P.cid].evo) { const D = CHARS[P.cid]; G.save(); G.globalCompositeOperation = 'lighter'; glow(x + 49, y + 80, 40, hexRgb(toHex(D.auraCols[0])), 0.4 + 0.15 * Math.sin(t * 6)); G.restore(); } }; }
// ---------- gancho no desenho e na atualização dos jogadores ----------
{ const _up = updPlayer; updPlayer = function (p, dt) { EAT[p.dev] = null; const tk = EVO_TICK[p.cid]; if (tk && S) { const r = tk(p, dt, inp(p.dev)); if (r === 'skip') { EAT[p.dev] = null; return; } } try { return _up(p, dt); } finally { EAT[p.dev] = null; } }; }
{ const _sp = special; special = function (p) { _sp(p); if (EVO_SP[p.cid]) EVO_SP[p.cid](p); }; }
{ const _sh = strongHit; strongHit = function (p, s) { if (EVO_ST[p.cid] && EVO_ST[p.cid](p, s) !== false) return; return _sh(p, s); }; }
{ const _dh = drawHelis; drawHelis = function () { _dh(); if (!S) return; for (const p of S.players) if (EVO_DRAW[p.cid]) EVO_DRAW[p.cid](p, S.t); for (const fn of EVO_FX) fn(); }; }
const EVO_FX = [];
// ======================================================================
// Formas evoluídas "simples": mesmo modelo, aura própria e armas/golpes melhores
// ======================================================================
const boostKit = (mul, proj) => K => { for (const a of K.atk) { a.dmg = Math.round(a.dmg * mul); if (proj && a.proj) a.proj = proj; } if (K.strong) K.strong.dmg = Math.round((K.strong.dmg || 20) * mul); return K; };
const shockBurst = (col, dmg = 26, r = 110) => p => later(700, () => { if (!S) return; addFx({ k: 'shock', x: p.x, y: p.y, col }); PFX.spawn('gp-epic2', p.x, p.y, { z: 30, sc: 1 }); S.shake = 8; for (const e of S.enemies) if (e.hp > 0 && Math.hypot(e.x - p.x, (e.y - p.y) * 2) < r) { dmgEnemy(e, dmg, Math.sign(e.x - p.x) || 1, true, p, { col }); e.kb = (Math.sign(e.x - p.x) || 1) * 200; } });
evoChar('moscou', { aura: [[255, 210, 70]], look: L => Object.assign({}, L, { goldGun: 1 }), kit: boostKit(1.35, 'plasma'), weak: 'Revólver de Plasma', sp: shockBurst([255, 210, 70]) });
evoChar('abilaba', { aura: [[90, 255, 140]], look: L => Object.assign({}, L, { goldGun: 1 }), kit: K => { boostKit(1.3)(K); for (const a of K.atk) if (a.proj) a.dbl = 1; return K; }, weak: 'Tiro Duplo', sp: shockBurst([90, 255, 140]) });
evoChar('chacal', { aura: [[255, 120, 40]], style: 'smoke', look: L => Object.assign({}, L, { goldGun: 1 }), kit: boostKit(1.35, 'plasma'), sp: shockBurst([255, 120, 40]) });
evoChar('vini', { aura: [[255, 90, 90]], kit: boostKit(1.35, 'plasma'), sp: shockBurst([255, 90, 90], 34) });
evoChar('aura', { aura: [[200, 120, 255], [120, 220, 255]], kit: K => { boostKit(1.3)(K); K.atk.forEach((a, i) => a.proj = ['orbS', 'orbI', 'orbA'][i]); return K; }, sp: shockBurst([200, 120, 255]) });
evoChar('jp', { aura: [[90, 220, 90]], look: L => Object.assign({}, L, { goldGun: 1 }), kit: boostKit(1.3, 'plasma'), sp: shockBurst([90, 220, 90]) });
evoChar('thaigo', { aura: [[255, 70, 70]], kit: boostKit(1.4), sp: shockBurst([255, 70, 70]) });
evoChar('alemao', { aura: [[220, 230, 255]], style: 'smoke', look: L => Object.assign({}, L, { goldGun: 1 }), kit: boostKit(1.3, 'plasma'), sp: shockBurst([220, 230, 255]) });
evoChar('xixoforce', { aura: [[255, 200, 60]], look: L => Object.assign({}, L, { goldGun: 1 }), kit: boostKit(1.35), sp: shockBurst([255, 200, 60], 30) });
evoChar('cid', { aura: [[255, 140, 40], [255, 60, 60]], size: 1.3, kit: K => { boostKit(1.5)(K); for (const a of K.atk) { a.reach += 10; a.fn = (p) => fx('slash', { x: p.x + p.face * 30, y: gy(p.y) - 40, facing: p.face, size: 1, tilt: rnd(-1, 1) }); } return K; }, weak: 'Garras', sp: shockBurst([255, 140, 40], 30, 140) });
// as falas do especial continuam as mesmas da forma normal
