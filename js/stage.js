const RANGED_KINDS = ['arqueiro', 'carabina'], HEAVY_KINDS = ['elefante', 'lobisomem'];
// ===== STAGE GAMEPLAY =====
let S = null;
const LANE0 = FLOOR_Y + 12, LANE1 = GH - 6; // feet y range on screen
const PCOL = ['#ffd23a', '#5ab8ff', '#ff5a7a', '#6aff8a', '#c87aff', '#ff9a3a'];
function look(p) { const D = CHARS[p.cid]; if (p.form === 'blue') return MICANCA_BLUE; if (p.form === 'gold') return MICANCA_GOLD; return D.skins[p.skin][1]; }
function lookKey(p) { return p.cid + (p.form || '') + p.skin; }
function startStage(id, players) {
  const SD = STAGE_DATA[id], diff = DIFFS[SAVE.opt.diff];
  S = { decals: [], parts: [], lives: players.length === 1 ? 2 : 0, id, SD, bg: makeStage(id, IMG), camX: 0, lockX: null, wave: 0, t: 0, players: [], enemies: [], proj: [], zones: [], warns: [], fx: [], items: [], boxes: genBoxes(SD), bombs: [], chapter: +id[0], coins: 0, phase: 'intro', dlg: null, cine: null, shop: null, diff, deaths: 0, kills: 0, hitstop: 0, shake: 0, flash: 0, goT: 0, bossDone: false, npc: null };
  players.forEach((q, i) => { const D = CHARS[q.cid]; S.players.push({ i, dev: q.dev, cid: q.cid, skin: q.skin, x: -40 - i * 26, y: 20 + i * 22, z: 0, vz: 0, face: 1, hp: D.hp, maxhp: D.hp, sp: 30, st: 'walk', stT: 0, combo: 0, comboT: 0, inv: 0, moveT: 0, down: false, reviveT: 0, form: null, formT: 0, bar: 0, barT: 0, mash: 0, hitDone: 0 }); });
  AUD.play(SD.music); S.introT = 0; FXR.clear(); PFX.clear(); FXR.hooks.shake = k => { if (S) S.shake = Math.max(S.shake, k * 8); }; FXR.hooks.flash = k => { if (S) S.flash = Math.max(S.flash, k * 0.35); };
  if (id === '1-2') { FXR.spawn('fog', { area: { x: 0, y: 60, w: GW, h: GH - 60 }, density: 0.7, wind: 12 }, { world: false, layer: 'front' }); FXR.spawn('embers', { area: { x: 0, y: 0, w: GW, h: GH }, density: 0.8 }, { world: false, layer: 'front' }); }
  if (id === '1-3') FXR.spawn('rain', { area: { x: 0, y: 0, w: GW, h: GH }, ground: GH, density: 0.8, slant: 0.2 }, { world: false, layer: 'front' });
  goScreen('stage');
}
function startDialog(lines, done, H = S) { H.dlg = { lines, i: 0, ch: 0, done }; }
// ---------------- enemies ----------------
function spawnEnemy(kind, side, opt = {}) {
  const v = Math.floor(Math.random() * 3); const key = kind === 'agarrador' || ENEMIES[kind] ? kind : kind + v; const D = ENEMIES[key]; const d = S.diff;
  const boss = BOSSES[kind]; const BD = boss ? (boss.sheet ? { sheet: boss.sheet, anims: {}, size: 1 } : CHARS[kind]) : null;
  const e = { key, kind, D: boss ? BD : D, look: boss ? (BD.skins ? BD.skins[0][1] : {}) : D.look, boss: !!boss, mini: !!opt.mini, size: boss ? boss.size : (D.size || 1), x: side > 0 ? S.camX + GW + 20 + rnd(0, 40) : S.camX - 20 - rnd(0, 40), y: rnd(10, FLOOR_H - 24), z: 0, vz: 0, face: -side, st: 'walk', stT: 0, cd: rnd(0.8, 1.8) * d.cd, frozen: 0, burn: 0, kb: 0, hit: 0 };
  const baseHp = boss ? boss.hp : D.hp; e.hp = e.max = baseHp * d.hp * (0.75 + 0.25 * S.players.length);
  if (opt.x !== undefined) { e.x = opt.x; e.y = opt.y || 50; }
  if (opt.drop) { e.z = 240; }
  S.enemies.push(e); return e;
}
function enemyFrame(e) { if (e.D.sheet) return sheetFrame(e); return frameOf(e.D, e.look, e.anim || 'idle', e.animT || 0, e.boss ? e.kind + 'B' : e.key, e.boss ? e.size / (e.D.size || 1) : 1); }
function warnCircle(x, y, r, dur, cb) { S.warns.push({ k: 'c', x, y, r, t: 0, dur, cb, pfx: 1 }); telegraph(x, y, r, dur + 0.15); SFX.warn(); }
function warnLine(x0, x1, y, w, dur, cb) { S.warns.push({ k: 'l', x0, x1, y, w, t: 0, dur, cb }); SFX.warn(); }
function nearestP(e) { let b = null, bd = 1e9; for (const p of S.players) { if (p.down) continue; const d = Math.abs(p.x - e.x) + Math.abs(p.y - e.y) * 2; if (d < bd) { bd = d; b = p; } } return b; }
let CUR_HK = null; const SLASHERS = ['xerife', 'guapo', 'billy', 'vini', 'ninja', 'lelinho', 'malassombro', 'demon'];
const IMMORTAL_BUILD = false;
function inShield(p) { return S && S.shields && S.shields.some(s => Math.hypot(p.x - s.x, (p.y - s.y) * 2) < s.r); } // build de teste: jogadores não morrem
function dmgPlayer(p, dmg, dir, heavy, src) {
  if (p.down || p.inv > 0 || p.form === 'gold' || p.chain > 0 || p.st === 'roll') return; if (p.st === 'special' || p.st === 'gorilla' || p.st === 'chains') return; 
  dmg *= S.diff.dmg; if (p.form === 'blue') dmg *= 0.6; if (inShield(p)) { dmg *= 0.4; PFX.spawn('hit-spark', p.x, p.y, { z: 40, sc: 0.5 }); } const hk = CUR_HK || (src && SLASHERS.includes(src.kind) ? 'slash' : null); if (hk) bloodHit(p, hk, dir); if (p.cad > 0.3) addFx({ k: 'num', x: p.x, y: p.y, z: 96, v: 'CADÊNCIA PERDIDA!', col: '#ff7a4a' }); p.cad = 0; p.hp -= dmg; if (IMMORTAL_BUILD && p.hp < 1) p.hp = 1; if (heavy) { trails(p, dir); if (Math.random() < 0.4) emote(p, Math.random() < 0.5 ? 'angry' : 'sweat'); } p.inv = 0.5; S.shake = Math.max(S.shake, heavy ? 6 : 3); SFX.hit(); fx('impact', { x: p.x - dir * 6, y: gy(p.y) - 40, angle: dir > 0 ? 0.15 : Math.PI - 0.15, size: heavy ? 1.1 : 0.7 }); bleed(p.x, p.y, 38, dir, heavy ? 0.9 : 0.5);
  if (p.grabbedBy) { p.grabbedBy.st = 'walk'; p.grabbedBy = null; }
  if (p.hp <= 0) { p.hp = 0; p.down = true; p.st = 'down'; p.stT = 0; p.form = null; S.deaths++; AUD.file('fart_slow', 0.6); if (S.lives > 0) { S.lives--; p.respawnT = 1.8; } if (S.chapter >= 2 && !S.chainsUsed && S.players.every(q => q.down && !(q.respawnT > 0))) { chainsEvent(); return; } if (S.players.every(q => q.down && !(q.respawnT > 0))) { S.phase = 'over'; S.overT = 0; AUD.stop(); } return; }
  p.st = heavy ? 'knock' : 'hurt'; p.stT = 0; p.kb = dir * (heavy ? 120 : 50); if (heavy) p.vz = 110;
}
function dmgEnemy(e, dmg, dir, heavy, src, opt = {}) {
  if (e.st === 'dead' || e.st === 'npc') return;
  if (e.mount && e.mount.hp > 0) { e.mount.hp -= dmg; e.mount.hit = 0.15; fx('impact', { x: e.x - dir * 6, y: gy(e.y) - 28, angle: dir > 0 ? 0.15 : Math.PI - 0.15, size: heavy ? 1.1 : 0.7 }); addFx({ k: 'num', x: e.x, y: e.y, z: 50, v: Math.round(dmg), col: '#ffb040' }); if (src) src.sp = Math.min(100, src.sp + 2); if (e.mount.hp <= 0) { e.mount = null; e.z = 24; e.vz = 60; e.st = 'knock'; e.stT = 0; addFx({ k: 'banner', txt: 'CAIU DO CAVALO!', col: '#ffb040' }); addParts(e.x, e.y, 4, 20, [[200, 170, 130]], { spd: 120, life: 0.8, glow: false }); SFX.heavy(); } return; } const armor = HEAVY_KINDS.includes(e.kind) || e.boss || e.mini; if (e.frozen > 0) dmg *= 1.5; if (src && src.form === 'blue') dmg *= 1.6; if (src && src.chain) dmg *= 2;
  { const hk = opt.hk || CUR_HK || (src && src.cid && KIT[src.cid] && (KIT[src.cid].slash || ['vini', 'lelinho'].includes(src.cid)) && !opt.quiet ? 'slash' : null); if (hk && dmg >= 1) bloodHit(e, hk, dir); }
  e.hp -= dmg; e.hit = 0.14; if (!opt.quiet) { fx('impact', { x: e.x - dir * 6, y: gy(e.y) - 40 * e.size, angle: dir > 0 ? 0.15 : Math.PI - 0.15, size: heavy ? 1.2 : 0.75 }); bleed(e.x, e.y, 38 * e.size, dir, (heavy ? 0.7 : 0.35) + dmg / 40); } S.hitstop = Math.max(S.hitstop, heavy ? 0.07 : 0.03); S.shake = Math.max(S.shake, heavy ? 5 : 2); addFx({ k: 'num', x: e.x, y: e.y, z: 70 * e.size, v: Math.round(dmg), col: heavy ? '#ffd23a' : '#fff' });
  if (src) { src.sp = Math.min(100, src.sp + (heavy ? 2 : 1.05)); src.score = (src.score || 0) + Math.round(dmg); }
  if (e.st === 'grab' || e.st === 'hold') { const p = e.target; if (p && p.grabbedBy === e) { p.grabbedBy = null; p.st = 'idle'; } }
  if (e.hp <= 0) { tryGore(e, heavy || (src && (src.st === 'special' || src.st === 'strong')) || CUR_HK === 'nova', dir); if (Math.random() < 0.3 && !e.boss) PFX.spawn('death-poof', e.x, e.y, { z: 20, sc: 0.6, delay: 0.5 }); if (e.boss) { PFX.spawn('time-stop', e.x, e.y, { z: 60, sc: 1.3, add: true }); PFX.spawn('gp-won', e.x, e.y, { z: 130, sc: 0.7, delay: 0.6 }); for (const q of S.players) emote(q, Math.random() < 0.5 ? 'happy' : 'music', { force: 1 }); }
  e.hp = 0; e.st = 'dead'; e.stT = 0; e.vz = 120; e.kb = dir * 90; S.kills++; SFX.heavy(); for (let i = 0; i < (e.boss ? 14 : e.mini ? 8 : 2); i++) S.items.push({ k: 'coin', x: e.x + rnd(-20, 20), y: clamp(e.y + rnd(-10, 10), 0, FLOOR_H - 8), z: 20, vz: rnd(60, 120), v: 1 }); if (S.kills % 9 === 0) AUD.file('another_one', 0.5); addParts(e.x, e.y, 30 * e.size, e.boss || e.mini ? 40 : 16, [[255, 255, 255], [255, 200, 80], [255, 90, 60]], { spd: 220, up: 80, life: 0.7 }); addFx({ k: 'ko', x: e.x, y: e.y, z: 36 * e.size, big: e.boss || e.mini }); if (e.boss || e.mini) { S.flash = 1; AUD.file('taco_bell', 0.6); } if (e.kind === 'dinamiteiro' && !e.fuse) { setTimeout(() => S && boom(e.x, e.y, 56, 20, 2, 0.9), 250); } return; }
  if (e.boss || e.mini) { if (heavy && (e.stag || 0) <= 0 && ['walk', 'idle', 'tired'].includes(e.st) && e.frozen <= 0) { e.st = 'hurt'; e.stT = 0; e.kb = dir * 30; e.stag = 2.5; } }
  else if ((!armor || heavy) && e.frozen <= 0) { e.st = heavy ? 'knock' : 'hurt'; e.stT = 0; e.kb = dir * (heavy ? (armor ? 50 : 110) : 40); if (heavy && !armor) e.vz = 100; }
}
function hitBox(p, reach, depth, dmg, heavy, maxN = 6, col) { let n = 0; for (const e of S.enemies) { if (e.hp <= 0 || n >= maxN) continue; const dx = (e.x - p.x) * p.face; if (dx > -6 && dx < reach + 10 * e.size && Math.abs(e.y - p.y) < depth) { dmgEnemy(e, dmg, p.face, heavy, p, { col }); n++; } } for (const b of S.boxes) { if (b.hp > 0 && (b.x - p.x) * p.face > -6 && (b.x - p.x) * p.face < reach + 10 && Math.abs(b.y - p.y) < depth) breakBox(b); } return n; }
function breakBox(b) { b.hp = 0; SFX.box(); addFx({ k: 'debris', x: b.x, y: b.y }); const s = SNACKS[Math.floor(Math.random() * SNACKS.length)]; S.items.push({ k: 'food', s, x: b.x, y: b.y, z: 10, vz: 80 }); for (let i = 0; i < 3; i++) S.items.push({ k: 'coin', x: b.x + rnd(-14, 14), y: b.y + rnd(-6, 6), z: 10, vz: rnd(50, 100), v: 1 }); }
const PURPLE_V = ['#ffffff', '#f4e6ff', '#d8b0ff', '#b07aff', '#8a4aff', '#5a24c4', '#2e1078'].map(h => { const v = parseInt(h.slice(1), 16); return (255 << 24) | ((v & 255) << 16) | (((v >> 8) & 255) << 8) | ((v >> 16) & 255); });
function fx(name, o, meta) { if (FXR.list.length > 70) { const i = FXR.list.findIndex(h => h.name === 'blood'); if (i >= 0) FXR.list.splice(i, 1); } return FXR.spawn(name, o, meta); }
function gy(y) { return LANE0 + y; }
function bleed(x, y, z, dir, amt) { amt = clamp(amt, 0.3, 1.5); PFX.spawn('blood-splat', x + dir * 4, y, { z, sc: 0.35 + amt * 0.2, flip: dir }); const n = 1 + Math.round(amt * 2); for (let i = 0; i < n; i++) (S.stains = S.stains || []).push({ x: x + dir * rnd(4, 26), y: y + rnd(-4, 5), r: rnd(2, 4) + amt * 3, t: 0, d: rnd(0.2, 0.5) }); if (S.stains.length > 90) S.stains.splice(0, S.stains.length - 90); }
function crater(x, y, r = 22) { S.decals.push({ x, y, r, t: 0, seed: Math.random() * 99 }); addParts(x, y, 4, Math.round(r * 0.9), [[120, 110, 100], [90, 80, 72], [160, 150, 135]], { spd: 170, up: 140, vert: 0.6, life: 1.4, size: 3, grav: 420, glow: false }); S.shake = Math.max(S.shake, 8); }
function addFx(o) { S.fx.push(Object.assign({ t: 0 }, o)); }
function addParts(x, y, z, n, col, o = {}) { const sp = o.spd || 120; for (let i = 0; i < n; i++) { const a = o.dir !== undefined ? o.dir + rnd(-(o.spread || 0.8), o.spread || 0.8) : rnd(0, 6.283); const v = sp * rnd(0.35, 1); S.parts.push({ x, y: y + rnd(-3, 3), z, vx: Math.cos(a) * v, vy: rnd(-20, 20), vz: (o.up !== undefined ? o.up : 0) + Math.sin(a) * v * (o.vert !== undefined ? o.vert : 0.8), life: (o.life || 0.45) * rnd(0.6, 1.2), t: 0, col: Array.isArray(col[0]) ? col[i % col.length] : col, sz: o.size || (Math.random() < 0.3 ? 3 : 2), g: o.grav !== undefined ? o.grav : 320, glow: o.glow !== false }); } }
function proj(p, kind, dmg, opt = {}) { if (p.cid && kind === 'bullet' && !opt.noAmmo) gunShot(p, opt); if (p.cid && (kind === 'bullet' || kind === 'banana')) { fx('muzzleFlash', { x: p.x + p.face * 26, y: gy(p.y) - (opt.z || 40), angle: p.face > 0 ? 0 : Math.PI, size: 1.5, ground: gy(p.y) }); dynLight(p.x + p.face * 26 - S.camX, gy(p.y) - (opt.z || 40), 110, [255, 220, 140], 1); } if (p.cid) addFx({ k: 'muzzle', x: p.x + p.face * 24, y: p.y, z: (opt.z || 40) + 2, face: p.face, col: kind === 'bullet' || kind === 'banana' ? [255, 230, 120] : kind === 'orbG' ? [90, 255, 130] : kind === 'orbR' ? [255, 90, 70] : kind === 'orbI' ? [150, 230, 255] : [200, 120, 255] }); const sp = { bullet: 420, orbG: 260, orbR: 260, orbI: 230, banana: 380, ebullet: 200, arrow: 220, crow: 300 }[kind] || 300; S.proj.push(Object.assign({ x: p.x + p.face * 22 * (p.size || 1), y: p.y, z: opt.z || 40, vx: p.face * sp, team: p.team || 0, dmg, kind, owner: p, life: 1.4, pierce: 0 }, opt)); }
// ---------------- players ----------------
function setSt(p, st) { p.st = st; p.stT = 0; p.hitDone = 0; }
function updPlayer(p, dt) {
  const D = CHARS[p.cid], I = inp(p.dev), K = KIT[p.cid];
  p.stT += dt; p.inv = Math.max(0, p.inv - dt); p.comboT -= dt; p.sp = Math.min(100, p.sp + dt * (p.chain ? 0 : 0.25));
  if (p.hp < p.maxhp * 0.25 && !p._lowE) { p._lowE = 1; emote(p, 'sweat', { force: 1 }); } else if (p.hp > p.maxhp * 0.5) p._lowE = 0;
  p.rollCD = (p.rollCD || 0) - dt; if (p.chain > 0) { p.chain -= dt; p.auraT = (p.auraT || 0) - dt; if (p.auraT <= 0) { p.auraT = 1; fx('powerUp', { x: p.x, y: gy(p.y) - 40, size: 0.9 }); } } if (p.shieldT > 0) { p.shieldT -= dt; if (!p.shFx || p.shFx.dead || p.shFx.t > 3) p.shFx = fx('shield', { x: p.x, y: gy(p.y) - 40, radius: 30, hold: 4 }); if (p.shFx) { p.shFx.e && p.shFx.e.move ? 0 : 0; } }
  if (S.chainEvt && p.chainLock) { if (inp(p.dev).pa) { p.mash = (p.mash || 0) + 1; S.shake = 4; SFX.punch(); } return; }
  if (p.form) { p.formT -= dt; if (p.formT <= 0) { p.form = null; addFx({ k: 'ring', x: p.x, y: p.y, col: [255, 255, 255] }); } }
  p.z += p.vz * dt; if (p.z > 0) p.vz -= 520 * dt; else { p.z = 0; p.vz = 0; }
  if (p.kb) { p.x += p.kb * dt; p.kb *= Math.pow(0.02, dt); if (Math.abs(p.kb) < 2) p.kb = 0; }
  if (p.down && p.respawnT > 0) { p.respawnT -= dt; if (p.respawnT <= 0) { p.down = false; p.hp = p.maxhp; setSt(p, 'getUp'); p.inv = 2.5; p.sp = Math.max(p.sp, 50); SFX.heal(); addFx({ k: 'ring', x: p.x, y: p.y, col: [255, 220, 80] }); addFx({ k: 'banner', txt: 'DE VOLTA! VIDAS: ' + S.lives, col: '#ffd23a' }); } return; }
  if (p.down) { // downed: allies revive by holding J nearby
    const r = S.players.find(q => q !== p && !q.down && Math.abs(q.x - p.x) < 30 && Math.abs(q.y - p.y) < 20 && inp(q.dev).a);
    if (r) { p.reviveT += dt; r.st = 'revive'; r.reviving = 1; if (p.reviveT > 2) { p.down = false; p.hp = p.maxhp * 0.5; setSt(p, 'getUp'); p.inv = 2; p.reviveT = 0; SFX.heal(); addFx({ k: 'ring', x: p.x, y: p.y, col: [120, 255, 150] }); r.st = 'idle'; } } else p.reviveT = Math.max(0, p.reviveT - dt * 0.5);
    return; }
  if (p.st === 'revive' && !S.players.some(q => q.down && Math.abs(q.x - p.x) < 30 && Math.abs(q.y - p.y) < 20 && I.a)) setSt(p, 'idle');
  if (p.grabbedBy) { p.st = 'grabbed'; if (I.pa) { p.mash++; addFx({ k: 'num', x: p.x, y: p.y, z: 70, v: '!', col: '#fff' }); } if (p.mash >= 10) { const e = p.grabbedBy; p.grabbedBy = null; p.mash = 0; setSt(p, 'idle'); if (e) { e.st = 'knock'; e.stT = 0; e.kb = -e.face * 90; e.vz = 80; } } return; }
  const busy = ['hurt', 'knock', 'getUp', 'atk1', 'atk2', 'atk3', 'strong', 'special', 'taunt', 'pickup', 'chains', 'barrage', 'gorilla', 'roll', 'use', 'reload'].includes(p.st);
  if (gunUpdate(p, dt, busy) && p.st === 'reload') { p.x += (p.kb || 0) * dt; p.kb = (p.kb || 0) * 0.85; return; }
  if (p.st === 'roll') { p.x += (p.rollDir || 0) * 200 * dt; p.y = clamp(p.y + (p.rollDy || 0) * 110 * dt, 0, FLOOR_H - 10); if (p.stT > 0.4) setSt(p, 'idle'); }
  if (p.st === 'use' && p.stT > 0.5) setSt(p, 'idle');
  if (!busy && I.pro && p.rollCD <= 0 && !p.chainLock) { const dx = (I.r ? 1 : 0) - (I.l ? 1 : 0), dy = (I.d ? 1 : 0) - (I.u ? 1 : 0); doRoll(p, dx || (dy ? 0 : p.face), dy); return; }
  const anim = D.anims[p.st];
  if (p.st === 'hurt' && p.stT > 0.3) setSt(p, 'idle');
  if (p.st === 'knock' && p.z <= 0 && p.stT > 0.2) setSt(p, 'getUp');
  if (p.st === 'getUp' && p.stT > 0.6) setSt(p, 'idle');
  if (['atk1', 'atk2', 'atk3', 'strong', 'taunt', 'pickup', 'chains'].includes(p.st) && anim && p.stT >= anim.dur) setSt(p, 'idle');
  if (p.st === 'special' && p.stT >= (p.spDur || anim.dur)) setSt(p, 'idle');
  if (p.st === 'gorilla' && p.stT > 5) { p.form = null; setSt(p, 'idle'); }
  // movement
  let mx = (I.r ? 1 : 0) - (I.l ? 1 : 0), my = (I.d ? 1 : 0) - (I.u ? 1 : 0);
  const canMove = !busy || (p.st === 'special' && p.cid === 'simao') || (p.st === 'atk1' && p.cid === 'chapa') || p.st === 'gorilla';
  if (canMove && (mx || my)) { const run = p.moveT > 0.55; const sp = (run ? 92 : 56) * D.spd * (S.perkSpd || 1) * (p.form === 'blue' ? 1.3 : 1) * (p.chain ? 1.6 : 1) * (p.st === 'special' ? 1.3 : 1); const n = Math.hypot(mx, my); p.x += mx / n * sp * dt; p.y += my / n * sp * 0.55 * dt; if (mx) p.face = mx; p.moveT += dt; if (!busy) p.st = run ? 'run' : 'walk'; if (Math.floor(p.moveT * 6) !== Math.floor((p.moveT - dt) * 6)) SFX.step(); }
  else { p.moveT = 0; if (p.st === 'walk' || p.st === 'run') p.st = 'idle'; }
  // pick up item
  for (const it of S.items) if (!it.got && (it.k === 'weap' || it.k === 'chainItem') && Math.abs(it.x - p.x) < 16 && Math.abs(it.y - p.y) < 12 && it.z < 4) { it.got = 1; if (it.k === 'chainItem') { p.held = 'chain'; SFX.ok(); emote(p, 'alert', { force: 1 }); addFx({ k: 'num', x: p.x, y: p.y, z: 90, v: 'CORRENTES! APERTE K', col: '#ffd040' }); } else { p.held = it.w; SFX.ok(); addFx({ k: 'num', x: p.x, y: p.y, z: 90, v: ITEM_DEF[it.w].n + '!', col: ITEM_DEF[it.w].col }); } }
  for (const it of S.items) if (!it.got && it.k === 'food' && Math.abs(it.x - p.x) < 16 && Math.abs(it.y - p.y) < 12 && it.z < 4 && !busy) { it.got = 1; setSt(p, 'pickup'); p.hp = Math.min(p.maxhp, p.hp + it.s.hp); if (it.s.sp) p.sp = Math.min(100, p.sp + it.s.sp); SFX.heal(); PFX.on('heal-plus', p, { fz: 20, sc: 0.5 }); if (it.s.sp) emote(p, 'happy', { force: 1 }); addFx({ k: 'num', x: p.x, y: p.y, z: 80, v: '+' + it.s.hp + ' ' + it.s.n, col: '#7aff8a' }); }
  // Mr. Delicia barrage
  if (p.cid === 'delicia') { p.barT -= dt; if (I.pa && (!busy || p.st === 'barrage' || p.st === 'atk1')) { const ob = p.bar || 0; p.bar = Math.min(6, p.st === 'barrage' ? p.bar + 0.22 : 1); if (Math.floor(p.bar) > Math.floor(ob)) { PFX.on('happy-sparkles', p, { fz: 46, fx: 18, followFace: 1, sc: 0.5 }); PFX.on('fp-fel', p, { fz: 44, fx: 20, followFace: 1, sc: 0.35, add: true, loop: false }); } if (p.bar >= 6 && ob < 6) { PFX.on('charm-hearts', p, { fz: 30, sc: 0.6, loop: true, dur: 1.5 }); SFX.ult(); } p.barT = 0.45; if (p.st !== 'barrage') setSt(p, 'barrage'); } if (p.st === 'barrage') { p.hitAcc = (p.hitAcc || 0) + dt; const iv = 0.26 / p.bar; if (p.hitAcc > iv) { p.hitAcc = 0; if (hitBox(p, 34, 14, 3 + p.bar * 0.6, false, 3, [200, 120, 255])) SFX.punch(); else if (Math.random() < 0.3) SFX.step(); } if (p.barT <= 0) { setSt(p, 'idle'); p.bar = 0; } } }
  // attacks
  const free = !busy || ((p.st === 'atk1' || p.st === 'atk2') && p.stT > (anim ? anim.dur * 0.55 : 0.2));
  if (p.st !== 'barrage' && free && I.pa && p.cid !== 'delicia') { p.combo = p.comboT > 0 ? (p.combo + 1) % 3 : 0; p.comboT = 0.55; setSt(p, 'atk' + (p.combo + 1)); }
  if (p.cid === 'delicia' && false) { }
  const chN = !busy && I.pb && S.chests && S.chests.find(c => !c.open && Math.abs(p.x - c.x) < 26 && Math.abs(p.y - c.y) < 14); if (chN) openChest(chN, p);
  else if (!busy && I.pb && p.held) { useItem(p); } else if (!busy && I.pb) { setSt(p, p.form === 'gold' ? 'gorilla' : 'strong'); if (p.cid === 'micanca' && p.form === 'gold') { } else SFX.slash(); }
  if (I.ps) { if (p.cid === 'micanca' && p.form === 'blue') { p.form = 'gold'; p.formT = 6; setSt(p, 'gorilla'); ultimate(p, 'GORILA DOURADO'); } else if (!busy && p.sp >= 100) special(p); else if (p.sp < 100) SFX.back(); }
  if (!busy && I.pt) { emote(p, { delicia: 'heart', moscou: 'music', chapa: 'think', buolho: 'happy', micanca: 'idea', lelinho: 'music' }[p.cid] || 'angry', { force: 1 }); for (const e of S.enemies) if (e.hp > 0 && !e.boss && Math.abs(e.x - p.x) < 200 && Math.random() < 0.5) emote(e, 'angry'); setSt(p, 'taunt'); p.sp = Math.min(100, p.sp + 4); SFX.voice(D.voice || 160); }
  // hit frames
  if (p.st.startsWith('atk') && K.atk && !p.hitDone) { const a = K.atk[+p.st[3] - 1]; if (p.stT >= a.t) { p.hitDone = 1; if (a.fn) a.fn(p, a);
    if (a.proj) { proj(p, a.proj, a.dmg, { z: 44 }); if (a.dbl) proj(p, a.proj, a.dmg, { z: 40, y: p.y + 3 }); if (a.proj === 'bullet') SFX.shot(); else SFX.magic(); }
    if (a.slash) fx('slash', { x: p.x + p.face * 30, y: gy(p.y) - 48, facing: p.face, size: 0.9, tilt: +p.st[3] === 3 ? -0.8 : 0 });
    if (p.cid === 'badalo' && p.st === 'atk3') fx('lightning', { kind: 'impact', x: p.x + p.face * 26, y: gy(p.y) - 80, size: 0.5, sparks: 24, colors: PURPLE_V });
    if (a.reach) { if (hitBox(p, a.reach, 14, a.dmg, !!a.heavy, 4, p.cid === 'badalo' ? [190, 120, 255] : p.cid === 'simao' ? [140, 200, 255] : null)) { SFX.punch(); if (!a.slash) PFX.spawn(p.st === 'atk3' ? 'crit-hit' : 'punch-hit', p.x + p.face * (a.reach - 4), p.y, { z: 44, sc: 0.45, flip: p.face }); } else SFX.slash(); if (p.st === 'atk3' && !a.slash && !a.proj) { PFX.spawn('air-dash-burst', p.x + p.face * 30, p.y, { z: 44, sc: 0.7, flip: p.face }); S.shake = Math.max(S.shake, 3); } }
    if (a.proj2) { proj(p, a.proj2, 6, { z: 46 }); SFX.shot(); } } }
  if (p.st === 'strong' && !p.hitDone) { const s = K.strong; if (p.stT >= s.t) { p.hitDone = 1; strongHit(p, s); } }
  if (p.cid === 'micanca' && p.st === 'strong') { const n = Math.floor(p.stT / 0.2); if (n > (p.shots || -1) && n < 3) { p.shots = n; proj(p, 'banana', 9 * (p.form === 'blue' ? 1.4 : 1), { z: 40 }); SFX.shot(); } } else p.shots = -1;
  if (p.st === 'special') specialTick(p, dt);
  if (p.spinT > 0) { p.spinT -= dt; if (p.st === 'special') p.stT = Math.min(p.stT, 0.4); p.face = Math.floor(p.spinT * 16) % 2 ? 1 : -1; p.spinShot -= dt; if (p.spinShot <= 0) { p.spinShot = 0.045; const a = rnd(0, Math.PI * 2); const vx = Math.cos(a) * 430, vy = Math.sin(a) * 130; S.proj.push({ x: p.x + Math.cos(a) * 20, y: p.y, z: 44, vx, vy, team: 0, dmg: 7, kind: 'bullet', owner: p, life: 1.2 }); PFX.spawn('muzzle-flash', p.x + Math.cos(a) * 22, p.y + Math.sin(a) * 4, { z: 44, sc: 0.45, flip: Math.cos(a) > 0 ? 1 : -1 }); if (Math.random() < 0.4) addParts(p.x, p.y, 48, 1, [[255, 210, 90]], { spd: 70, up: 100, life: 0.6, size: 2, glow: false }); SFX.shot(); S.shake = Math.max(S.shake, 1.5); } if (p.spinT <= 0 && p.st === 'special') setSt(p, 'idle'); }
  if (p.st === 'gorilla') { p.fireT = (p.fireT || 0) + dt; p.jetT = (p.jetT || 0) - dt; const mz = 58 * (D.size || 1);
    if (p.jetT <= 0) { p.jetT = 0.28; PFX.on('fire-breath', p, { fz: mz, fx: 16, followFace: 1, sc: 1.15, flip: p.face, add: true }); PFX.on('fire-dash', p, { fz: mz - 4, fx: 70, followFace: 1, sc: 0.9, flip: p.face, add: true, alpha: 0.85 }); S.shake = Math.max(S.shake, 2); }
    if (p.fireT > 0.12) { p.fireT = 0; dynLight(p.x - S.camX + p.face * 80, sy(p.y) - mz, 170, [255, 150, 40], 0.9); addParts(p.x + p.face * 30, p.y, mz, 4, [[255, 220, 90], [255, 120, 30]], { spd: 260, dir: p.face > 0 ? 0 : Math.PI, spread: 0.18, up: 10, life: 0.45, size: 2 });
      for (const e of S.enemies) if (e.hp > 0 && (e.x - p.x) * p.face > 0 && (e.x - p.x) * p.face < 160 && Math.abs(e.y - p.y) < 26) { dmgEnemy(e, 7, p.face, false, p, { col: [255, 160, 40], quiet: 1 }); e.burn = 2.5; e.kb = p.face * 40; } } }
  p.idleT = p.st === "idle" ? (p.idleT || 0) + dt : 0; p.animClock = (p.animClock || 0) + dt;
  p.y = clamp(p.y, 0, FLOOR_H - 10); const lo = S.camX + 10, hi = S.camX + GW - 10; p.x = clamp(p.x, lo, Math.min(hi, S.SD.len));
}
function strongHit(p, s) {
  const c = p.cid; accentStrong(p, s);
  if (c === 'simao') { const x0 = p.x; p.x = clamp(p.x + p.face * 70, S.camX + 14, S.camX + GW - 14); fx('movement', { kind: 'blink', x: x0, y: gy(p.y), to: p.x, facing: p.face, ground: gy(p.y) }); setTimeout(() => { if (!S) return; const ex = p.x + p.face * 16; fx('explosion', { x: ex, y: gy(p.y) - 10, size: 0.6, ground: gy(p.y) }); crater(ex, p.y, 16); for (const e of S.enemies) if (e.hp > 0 && Math.hypot(e.x - ex, (e.y - p.y) * 2) < 54) dmgEnemy(e, s.dmg + 6, Math.sign(e.x - ex) || p.face, true, p); SFX.boom(); }, 90); return; }
  if (s.area) { const x = p.x + p.face * 26; fx('impact', { x, y: gy(p.y) - 30, angle: p.face > 0 ? 0.3 : Math.PI - 0.3, size: 1.6 }); crater(x, p.y, 18); SFX.heavy(); S.shake = 7; for (const e of S.enemies) if (e.hp > 0 && Math.hypot(e.x - x, (e.y - p.y) * 2) < s.r) dmgEnemy(e, s.dmg, Math.sign(e.x - p.x) || p.face, true, p); for (const b of S.boxes) if (b.hp > 0 && Math.abs(b.x - x) < s.r) breakBox(b); return; }
  if (s.sand) { const x = p.x + p.face * 60; fx('muzzleFlash', { x: p.x + p.face * 26, y: gy(p.y) - 26, angle: p.face > 0 ? 0.9 : Math.PI - 0.9, size: 1.6 }); fx('explosion', { x, y: gy(p.y) - 4, size: 1, ground: gy(p.y), earth: 2, fire: 0.2 }); crater(x, p.y, 28); SFX.boom(); for (const e of S.enemies) if (e.hp > 0 && Math.hypot(e.x - x, (e.y - p.y) * 2) < 60) dmgEnemy(e, s.dmg, Math.sign(e.x - x) || p.face, true, p); return; }
  if (s.shotgun) { fx('muzzleFlash', { x: p.x + p.face * 40, y: gy(p.y) - 50, angle: p.face > 0 ? 0 : Math.PI, size: 2.4 }); SFX.boom(); S.shake = 7; for (let i = 0; i < 8; i++) S.proj.push({ x: p.x + p.face * 36, y: p.y + (i - 3.5) * 3, z: 48, vx: p.face * rnd(300, 380), team: 0, dmg: s.dmg / 4, kind: 'bullet', life: 0.32, owner: p }); for (const e of S.enemies) if (e.hp > 0 && (e.x - p.x) * p.face > 0 && (e.x - p.x) * p.face < 60 && Math.abs(e.y - p.y) < 20) { dmgEnemy(e, s.dmg * 0.5, p.face, true, p); e.kb = p.face * 160; } return; }
  if (s.rapid) { for (let i = 0; i < 6; i++) setTimeout(() => { if (!S || p.st !== 'strong') return; proj(p, 'bullet', s.dmg, { z: 44 + rnd(-4, 4) }); SFX.shot(); }, i * 85); return; }
  if (s.bolt) { const x = p.x + p.face * 70, y = p.y; const hb = fx('lightning', { kind: 'strike', x, ground: gy(y), strokes: 2, clouds: false }); if (hb) try { hb.e.update(0.6); } catch (er) { } crater(x, y, 14); SFX.zap(); for (const e of S.enemies) if (e.hp > 0 && Math.hypot(e.x - x, (e.y - y) * 2) < 40) dmgEnemy(e, s.dmg, p.face, true, p, { col: [255, 255, 160] }); S.flash = 0.4; return; }
  if (s.pillar) { const x = p.x + p.face * 50; addFx({ k: 'pillar', x, y: p.y }); crater(x, p.y, 14); SFX.heavy(); for (const e of S.enemies) if (e.hp > 0 && Math.abs(e.x - x) < 28 && Math.abs(e.y - p.y) < 18) { dmgEnemy(e, s.dmg, p.face, true, p, { col: [200, 100, 255] }); e.burn = 3; } return; }
  if (s.slam || s.stomp) { const x = p.x + (s.slam ? p.face * 34 : p.face * 14); if (s.slam) { const hb = fx('lightning', { kind: 'strike', x, ground: gy(p.y), strokes: 1, clouds: false, colors: PURPLE_V }); if (hb) try { hb.e.update(0.6); } catch (er) { } fx('lightning', { kind: 'impact', x, y: gy(p.y) - 4, size: 1.1, colors: PURPLE_V }); } else fx('explosion', { x, y: gy(p.y) - 6, size: 0.8, ground: gy(p.y) }); crater(x, p.y, s.slam ? 22 : 26); addFx({ k: 'shock', x, y: p.y, col: s.slam ? [190, 120, 255] : [255, 220, 120] }); SFX.boom(); S.shake = 8; for (const e of S.enemies) if (e.hp > 0 && Math.hypot(e.x - x, (e.y - p.y) * 2) < (s.slam ? 70 : 60)) dmgEnemy(e, s.dmg, Math.sign(e.x - x) || 1, true, p); for (const b of S.boxes) if (b.hp > 0 && Math.abs(b.x - x) < 60) breakBox(b); return; }
  if (s.bananaShots) return;
  if (c === 'vini') { fx('slash', { x: p.x + p.face * 34, y: gy(p.y) - 40, facing: p.face, size: 1.5, tilt: 1.1 }); crater(p.x + p.face * 30, p.y, 16); } if (hitBox(p, s.reach, 16, s.dmg, true, 5, c === 'vini' ? [255, 160, 100] : null)) SFX.heavy();
}
function ultimate(p, name) { S.cine = { t: 0, p, name }; SFX.ult(); AUD.file('impact', 0.5); }
function special(p) {
  const D = CHARS[p.cid]; p.sp = 0; ultimate(p, D.ultName); setSt(p, 'special'); p.spDur = D.anims.special.dur; p.spT = 0; accentSpecial(p);
  if (p.cid === 'chapa') { AUD.file('spray', 0.6); setTimeout(() => { if (!S) return; const zx = p.x + p.face * 50; S.zones.push({ k: 'fog', x: zx, y: p.y, r: 120, t: 0, dur: 6, dps: 10, owner: p, vfx: 1 }); fx('poison', { kind: 'cloud', x: zx, ground: gy(p.y), size: 1.6 }); setTimeout(() => S && fx('poison', { kind: 'cloud', x: zx + 40, ground: gy(p.y), size: 1.2 }), 1500); setTimeout(() => S && fx('poison', { kind: 'cloud', x: zx - 30, ground: gy(p.y), size: 1.3 }), 3000); }, 1300); }
  if (p.cid === 'simao') { p.spDur = 3; AUD.file('makita', 0.5); }
  if (p.cid === 'cigano') { AUD.file('freeze', 0.6); PFX.on('ice-cast', p, { fz: 52, sc: 0.8, add: true }); setTimeout(() => { if (!S) return; PFX.spawn('frost-nova', p.x + p.face * 40, p.y, { sc: 1.6 }); PFX.spawn('frozen-ground', p.x + p.face * 60, p.y, { sc: 1.8, layer: 'back', hold: true, dur: 3, fadeOut: 0.8 }); for (let i = 0; i < 6; i++) PFX.spawn('ice-spike', p.x + p.face * (30 + i * 28), p.y + rnd(-14, 14), { sc: 0.8, delay: i * 0.06 }); S.shake = 8; for (const e of S.enemies) if (e.hp > 0 && (e.x - p.x) * p.face > -20 && Math.abs(e.x - p.x) < 200 && Math.abs(e.y - p.y) < 40) { dmgEnemy(e, 22, p.face, true, p, { col: [150, 220, 255] }); e.frozen = 3; PFX.on('freeze-encase', e, { sc: 0.6 * (e.size || 1), hold: true, dur: 3 }); } }, 520); }
  if (p.cid === 'delicia') { PFX.on('arcane-cast', p, { fz: 52, sc: 0.7, add: true }); PFX.on('fp-fel', p, { fz: 50, fx: 14, followFace: 1, sc: 0.6, add: true, loop: false }); PFX.on('fp-fel', p, { fz: 50, fx: -10, followFace: 1, sc: 0.6, add: true, loop: false }); PFX.on('gp-chargeup', p, { fz: 50, sc: 0.6 }); setTimeout(() => { if (!S) return; blackHole(p, { pull: 2.6, dps: 1 }); }, 650); }
  if (p.cid === 'vini') { setTimeout(() => { if (!S) return; fx('muzzleFlash', { x: p.x + p.face * 44, y: gy(p.y) - 40, angle: p.face > 0 ? 0 : Math.PI, size: 2, ground: gy(p.y) }); addFx({ k: 'beam', x: p.x + p.face * 30, y: p.y, face: p.face }); SFX.boom(); for (const e of S.enemies) if (e.hp > 0 && (e.x - p.x) * p.face > 0 && Math.abs(e.y - p.y) < 14) dmgEnemy(e, 80, p.face, true, p, { col: [255, 120, 80] }); }, 650); }
  if (p.cid === 'badalo') { setTimeout(() => { if (!S) return; const tg = S.enemies.filter(e => e.hp > 0 && (e.x - p.x) * p.face > 0).sort((a, b) => Math.abs(a.x - p.x) - Math.abs(b.x - p.x)).slice(0, 4); if (tg.length) fx('lightning', { kind: 'arc', from: [p.x + p.face * 26, gy(p.y) - 56], to: tg.map(e => [e.x, gy(e.y) - 40]), duration: 1.0, colors: PURPLE_V }); for (const e of tg) dmgEnemy(e, 14, p.face, true, p, { col: [200, 140, 255] }); }, 400); }
  if (p.cid === 'buolho') { setTimeout(() => { if (!S) return; S.proj.push({ x: p.x + p.face * 30, y: p.y, z: 44, vx: p.face * 320, team: 0, dmg: 30, kind: 'fist', life: 0.85, owner: p, pierce: 1, push: 1, onEnd: q => { boom(q.x, q.y, 95, 50, 0, 2, p); bigDestruction(q.x, q.y, 1.3); } }); SFX.heavy(); S.shake = 8; }, 850); }
  if (p.cid === 'moscou') { let n = 0; const iv = setInterval(() => { if (!S || ++n > 36 || p.st !== 'special') return clearInterval(iv); const a = Math.sin(n * 0.7) * 0.35; S.proj.push({ x: p.x + p.face * 34, y: p.y + rnd(-6, 6), z: 48, vx: p.face * 360 * Math.cos(a), vy: 120 * Math.sin(a), team: 0, dmg: 4, kind: 'bullet', life: 1, owner: p }); if (n % 3 === 0) fx('muzzleFlash', { x: p.x + p.face * 44, y: gy(p.y) - 50, angle: p.face > 0 ? a : Math.PI - a, size: 1.4 }); SFX.shot(); }, 50); setTimeout(() => S && bigDestruction(p.x + p.face * 120, p.y, 1), 1200); }
  if (p.cid === 'abilaba') { for (let i = 0; i < 6; i++) setTimeout(() => { if (!S) return; const tx = p.x + p.face * (50 + i * 28 + rnd(-10, 10)), ty = clamp(p.y + rnd(-30, 30), 0, FLOOR_H - 10); S.proj.push({ x: p.x, y: p.y, z: 70, vx: (tx - p.x) / 0.6, vy: (ty - p.y) / 0.6, vz: 130, team: 0, dmg: 0, kind: 'tnt', life: 0.6, owner: p, onEnd: q => boom(q.x, q.y, 52, 26, 0, 1, p) }); }, 250 + i * 160); setTimeout(() => S && bigDestruction(p.x + p.face * 110, p.y, 1), 1500); }
  if (p.cid === 'chacal') { p.spinT = 2.6; p.spinShot = 0; SFX.ult(); PFX.on('whirlwind', p, { fz: 0, sc: 0.9, loop: true, dur: 2.6, alpha: 0.6 }); }
  if (p.cid === 'lelinho') { let n = 0; const iv = setInterval(() => { if (!S || ++n > 10) return clearInterval(iv); const x = p.x + p.face * (30 + n * 6); fx('slash', { x, y: gy(p.y) - 46 + rnd(-10, 10), facing: p.face, size: 1.1, tilt: rnd(-1, 1) }); for (const e of S.enemies) if (e.hp > 0 && (e.x - p.x) * p.face > 0 && (e.x - p.x) * p.face < 110 && Math.abs(e.y - p.y) < 22) dmgEnemy(e, 7, p.face, n === 10, p, { col: [140, 220, 255] }); }, 110); setTimeout(() => S && bigDestruction(p.x + p.face * 80, p.y, 1), 1100); }
  { const hitAt = { chapa: [1300, 50], cigano: [520, 0], simao: [300, 0], delicia: [620, 0], vini: [700, 140], badalo: [450, 90], micanca: [900, 0] }[p.cid]; if (hitAt) setTimeout(() => S && bigDestruction(p.x + p.face * hitAt[1], p.y, 1), hitAt[0]); }
  if (p.cid === 'micanca') { setTimeout(() => { if (S) bananaBeam(p); }, 450); setTimeout(() => { if (!S) return; p.form = 'blue'; p.formT = 30; addFx({ k: 'ring', x: p.x, y: p.y, col: [90, 200, 255] }); }, 900); }
}
function specialTick(p, dt) {
  p.spT = (p.spT || 0) + dt;
  if (p.cid === 'simao') { p.tk = (p.tk || 0) + dt; if (p.tk > 0.12) { p.tk = 0; for (const e of S.enemies) if (e.hp > 0 && Math.hypot(e.x - p.x, (e.y - p.y) * 2) < 46) dmgEnemy(e, 5, Math.sign(e.x - p.x) || 1, Math.random() < 0.15, p, { col: [140, 200, 255] }); for (const b of S.boxes) if (b.hp > 0 && Math.abs(b.x - p.x) < 40) breakBox(b); } }
  if (p.cid === 'badalo' && p.spT > 0.3) { p.tk = (p.tk || 0) + dt; if (p.tk > 0.1) { p.tk = 0; proj(p, 'crow', 6, { z: 46 + rnd(-8, 8), pierce: 1, push: 1 }); } }
}
// ---------------- enemies AI ----------------
function updEnemy(e, dt) {
  e.stT += dt; e.stag = (e.stag || 0) - dt; statusFx(e, dt); e.hit = Math.max(0, e.hit - dt); e.z += e.vz * dt; if (e.z > 0) e.vz -= 520 * dt; else { e.z = 0; e.vz = 0; }
  if (e.kb) { e.x += e.kb * dt; e.kb *= Math.pow(0.02, dt); if (Math.abs(e.kb) < 2) e.kb = 0; }
  if (e.burn > 0) { e.burn -= dt; e.burnT = (e.burnT || 0) + dt; if (e.burnT > 0.4) { e.burnT = 0; e.hp -= 2; addFx({ k: 'flame', x: e.x + rnd(-6, 6), y: e.y, col: [200, 100, 255] }); if (e.hp <= 0) dmgEnemy(e, 0.1, 1, true, null); } }
  if (e.st === 'dead') return;
  if (e.hp <= 0) { dmgEnemy(e, 0.1, e.face || 1, true, null); return; }
  if (e.frozen > 0) { e.frozen -= dt; if (e.frozen <= 0) e.st = 'walk'; return; }
  if (e.st === 'hurt' && e.stT > 0.32) e.st = 'walk'; if (e.st === 'knock' && e.z <= 0 && e.stT > 0.3) { e.st = 'down'; e.stT = 0; } if (e.st === 'down' && e.stT > 0.9) { e.st = 'getUp'; e.stT = 0; } if (e.st === 'getUp' && e.stT > 0.6) e.st = 'walk';
  if (['hurt', 'knock', 'down', 'getUp'].includes(e.st)) return;
  if (e.kind === 'dinamiteiro') return dynAI(e, dt); if (e.boss && BOSS2[e.kind]) return boss2AI(e, dt); if (e.boss && typeof BOSS3 !== 'undefined' && BOSS3[e.kind]) return boss3AI(e, dt); if (e.mini && MINI2[e.kind]) return MINI2[e.kind](e, dt); if (e.boss && SECRET_AI[e.kind]) return SECRET_AI[e.kind](e, dt); if (e.boss) return bossAI(e, dt); if (e.mini) return miniAI(e, dt);
  const p = nearestP(e); if (!p) { e.st = 'walk'; return; }
  const dx = p.x - e.x, dy = p.y - e.y; e.cd -= dt; const d = S.diff;
  if (e.st === 'walk' || e.st === 'idle') { e.face = Math.sign(dx) || e.face;
    let tx, sp = HEAVY_KINDS.includes(e.kind) ? 26 : 38;
    if (RANGED_KINDS.includes(e.kind)) tx = p.x - Math.sign(dx || 1) * 150; else tx = p.x - Math.sign(dx || 1) * (HEAVY_KINDS.includes(e.kind) ? 34 : 26);
    tx = clamp(tx, S.camX + 18, S.camX + GW - 18); const mx = tx - e.x, my = p.y - e.y, n = Math.hypot(mx, my * 1.5);
    if (n > 4) { e.x += mx / n * sp * dt; e.y += my / n * sp * 0.6 * dt; e.st = 'walk'; } else e.st = 'idle';
    const inRange = RANGED_KINDS.includes(e.kind) ? Math.abs(dy) < 8 && Math.abs(dx) < 240 : e.kind === 'agarrador' ? Math.abs(dx) < 130 && Math.abs(dx) > 20 && Math.abs(dy) < 12 : Math.abs(dx) < 36 * e.size && Math.abs(dy) < 10;
    if (inRange && e.cd <= 0) { e.st = 'tell'; e.stT = 0; e.fake = e.kind === 'bandido' && Math.random() < 0.2; if (HEAVY_KINDS.includes(e.kind) && Math.random() < 0.4) e.charge = 1; } }
  else if (e.st === 'tell') { const tl = { arqueiro: 0.6, elefante: 0.7, agarrador: 0.85 }[e.kind] || 0.5; if (e.stT > tl * (0.7 + 0.3 * d.cd)) {
      if (e.fake) { e.st = 'walk'; e.cd = 0.6; addFx({ k: 'num', x: e.x, y: e.y, z: 80, v: 'HÁ!', col: '#ffd23a' }); return; }
      e.st = e.kind === 'agarrador' ? 'lunge' : e.charge ? 'charge' : 'atk'; if (e.kind === 'agarrador') { SFX.slash(); AUD.tone(300, 0.2, 'sawtooth', 0.06, 2); } e.stT = 0; e.hitDone = 0;
      if (RANGED_KINDS.includes(e.kind)) { const gun = e.kind !== 'arqueiro'; S.proj.push({ x: e.x + e.face * 20, y: e.y, z: 44, vx: e.face * (gun ? 300 : 200), team: 1, dmg: 7, kind: e.kind === 'coordenador' ? 'eshock' : gun ? 'ebullet' : 'arrow', life: 2.4 }); if (gun) { SFX.shot(); fx('muzzleFlash', { x: e.x + e.face * 30, y: gy(e.y) - 48, angle: e.face > 0 ? 0 : Math.PI, size: 1.1 }); } else SFX.slash(); } } }
  else if (e.st === 'atk') { if (!e.hitDone && e.stT > 0.1) { e.hitDone = 1; const dm = HEAVY_KINDS.includes(e.kind) ? 14 : 7; for (const q of S.players) { const ddx = (q.x - e.x) * e.face; if (ddx > -6 && ddx < 40 * e.size && Math.abs(q.y - e.y) < 12) dmgPlayer(q, dm, e.face, HEAVY_KINDS.includes(e.kind), e); } SFX.punch(); } if (e.stT > 0.4) { e.st = 'walk'; e.cd = rnd(1.0, 2.0) * d.cd * (RANGED_KINDS.includes(e.kind) ? 1.4 : 1); } }
  else if (e.st === 'charge') { e.x += e.face * 140 * dt; for (const q of S.players) if (Math.abs(q.x - e.x) < 20 && Math.abs(q.y - e.y) < 12) dmgPlayer(q, 12, e.face, true); if (e.stT > 0.8 || e.x < S.camX + 10 || e.x > S.camX + GW - 10) { e.st = 'walk'; e.cd = 1.6 * d.cd; e.charge = 0; e.x = clamp(e.x, S.camX + 12, S.camX + GW - 12); } }
  else if (e.st === 'lunge') { e.x += e.face * 240 * dt; if (Math.floor(e.stT * 30) % 2) addFx({ k: 'ghost', x: e.x, y: e.y, f: enemyFrame(e), face: e.face, col: [255, 60, 60] }); for (const q of S.players) { const ddx = (q.x - e.x) * e.face; if (!q.down && !q.grabbedBy && q.inv <= 0 && q.st !== 'special' && ddx > -4 && ddx < 26 && Math.abs(q.y - e.y) < 12) { q.grabbedBy = e; q.mash = 0; e.target = q; e.st = 'hold'; e.stT = 0; q.x = e.x + e.face * 22; q.y = e.y; q.face = -e.face; SFX.heavy(); S.shake = 5; addFx({ k: 'banner', txt: 'AGARRADO! APERTA J!', col: '#ff5a5a' }); break; } } if (e.st === 'lunge' && (e.stT > 0.55 || e.x < S.camX + 12 || e.x > S.camX + GW - 12)) { e.st = 'recover'; e.stT = 0; e.x = clamp(e.x, S.camX + 12, S.camX + GW - 12); } }
  else if (e.st === 'recover') { if (e.stT > 0.8) { e.st = 'walk'; e.cd = 1.4 * d.cd; } }
  else if (e.st === 'grab') { if (e.stT > 0.15 && !e.hitDone) { e.hitDone = 1; for (const q of S.players) { const ddx = (q.x - e.x) * e.face; if (!q.down && !q.grabbedBy && ddx > 0 && ddx < 36 && Math.abs(q.y - e.y) < 12) { q.grabbedBy = e; q.mash = 0; e.target = q; e.st = 'hold'; e.stT = 0; q.x = e.x + e.face * 22; q.y = e.y; q.face = -e.face; break; } } } if (e.st === 'grab' && e.stT > 0.4) { e.st = 'walk'; e.cd = 1.2 * d.cd; } }
  else if (e.st === 'hold') { const q = e.target; if (!q || q.grabbedBy !== e) { e.st = 'walk'; e.cd = 1.5; return; } e.tk = (e.tk || 0) + dt; if (e.tk > 0.7) { e.tk = 0; q.hp -= 4 * d.dmg; q.inv = 0; SFX.punch(); addFx({ k: 'spark', x: q.x, y: q.y, z: 40, col: [255, 80, 80] }); if (q.hp <= 0) { q.grabbedBy = null; dmgPlayer(q, 1, e.face, true); e.st = 'walk'; } } }
  e.y = clamp(e.y, 0, FLOOR_H - 10); if (e.st !== 'charge' && e.st !== 'lunge') e.x = clamp(e.x, S.camX + 12, S.camX + GW - 12);
}
function miniAI(e, dt) {
  const p = nearestP(e); if (!p) return; const dx = p.x - e.x, dy = p.y - e.y; e.cd -= dt; const d = S.diff;
  e.x = clamp(e.x, S.camX + 20, S.camX + GW - 20); e.y = clamp(e.y, 0, FLOOR_H - 10);
  if (e.kind === 'judas') {
    if (e.st === 'walk' || e.st === 'idle') { e.face = Math.sign(dx) || 1; const n = Math.hypot(dx, dy * 1.5); if (n > 30) { e.x += dx / n * 46 * dt; e.y += dy / n * 30 * dt; e.st = 'walk'; } if (e.cd <= 0 && n < 60) { e.st = 'tell'; e.stT = 0; } }
    else if (e.st === 'tell' && e.stT > 0.4) { e.st = 'atk'; e.stT = 0; }
    else if (e.st === 'atk') { e.x += e.face * 60 * dt; e.tk = (e.tk || 0) + dt; if (e.tk > 0.15) { e.tk = 0; SFX.punch(); for (const q of S.players) if (Math.abs(q.x - e.x) < 30 && Math.abs(q.y - e.y) < 12) dmgPlayer(q, 4, e.face, false); } if (e.stT > 1.6) { e.st = 'tired'; e.stT = 0; addFx({ k: 'num', x: e.x, y: e.y, z: 90, v: 'CANSEI...', col: '#8ad0ff' }); } }
    else if (e.st === 'tired' && e.stT > 2.4 * d.cd) { e.st = 'walk'; e.cd = 0.5; }
    return; }
  if (e.kind === 'dijong') {
    if (e.st === 'walk' || e.st === 'idle') { e.face = Math.sign(dx) || 1; const n = Math.hypot(dx, dy * 1.5); if (n > 40) { e.x += dx / n * 44 * dt; e.y += dy / n * 30 * dt; e.st = 'walk'; } if (e.cd <= 0 && n < 70) { e.st = 'tell'; e.stT = 0; e.fake = Math.random() < 0.3; warnCircle(e.x + e.face * 34, e.y, 34, 0.55); } }
    else if (e.st === 'tell' && e.stT > 0.55) { if (e.fake) { e.st = 'walk'; e.cd = 0.5; addFx({ k: 'num', x: e.x, y: e.y, z: 90, v: 'PEGADINHA!', col: '#e85aa8' }); } else { e.st = 'atk'; e.stT = 0; SFX.heavy(); S.shake = 6; for (const q of S.players) if (Math.hypot(q.x - (e.x + e.face * 34), (q.y - e.y) * 2) < 36) dmgPlayer(q, 14, e.face, true); } }
    else if (e.st === 'atk' && e.stT > 0.45) { e.st = 'walk'; e.cd = rnd(1, 1.8) * d.cd; }
    return; }
  if (e.kind === 'alllate') {
    if (e.st === 'walk' || e.st === 'idle') { e.face = Math.sign(dx) || 1; if (e.cd <= 0) { if (Math.random() < 0.55) { e.st = 'tell'; e.stT = 0; e.ty = p.y; warnLine(e.x, e.x + e.face * 260, p.y, 16, 0.7); } else { e.st = 'throw'; e.stT = 0; e.tx = p.x; e.ty2 = p.y; } } else { const n = Math.hypot(dx * 0.3, dy); if (n > 6) e.y += dy / n * 24 * dt; e.st = 'idle'; } }
    else if (e.st === 'tell') { e.y = lerp(e.y, e.ty, dt * 6); if (e.stT > 0.7) { e.st = 'charge'; e.stT = 0; } }
    else if (e.st === 'charge') { e.x += e.face * 170 * dt; for (const q of S.players) if (Math.abs(q.x - e.x) < 22 && Math.abs(q.y - e.y) < 14) dmgPlayer(q, 14, e.face, true); if (e.stT > 1.3 || e.x < S.camX + 24 || e.x > S.camX + GW - 24) { e.st = 'idle'; e.cd = rnd(1.2, 2) * d.cd; } }
    else if (e.st === 'throw') { if (e.stT > 0.3 && !e.thrown) { e.thrown = 1; S.proj.push({ x: e.x + e.face * 14, y: e.y, z: 60, vx: (e.tx - e.x) / 0.7, vz: 90, team: 1, dmg: 8, kind: 'jug', life: 0.7, tgtY: e.ty2, onEnd: q => { S.zones.push({ k: 'milk', x: q.x, y: e.ty2, r: 36, t: 0, dur: 5, dps: 10, team: 1 }); SFX.box(); } }); } if (e.stT > 0.7) { e.st = 'idle'; e.thrown = 0; e.cd = rnd(1.2, 2) * d.cd; } }
  }
}
function bossAI(e, dt) {
  const p = nearestP(e); if (!p) return; const dx = p.x - e.x, dy = p.y - e.y; e.cd -= dt; const d = S.diff;
  e.x = clamp(e.x, S.camX + 26, S.camX + GW - 26); e.y = clamp(e.y, 0, FLOOR_H - 10);
  if (e.st === 'walk' || e.st === 'idle') { e.face = Math.sign(dx) || 1; const n = Math.hypot(dx, dy * 1.5); const want = 46; if (n > want) { e.x += dx / n * 50 * dt; e.y += dy / n * 32 * dt; e.st = 'walk'; } else e.st = 'idle';
    if (e.cd <= 0) { const r = Math.random(); e.stT = 0;
      if (e.kind === 'vini') { if (r < 0.45) { e.st = 'b_slash'; warnCircle(e.x + e.face * 40, e.y, 40, 0.5 * (0.6 + 0.4 * d.cd)); } else if (r < 0.75) { e.st = 'b_shoot'; warnLine(e.x, e.x + e.face * 300, e.y, 10, 0.5); } else { e.st = 'b_snipe'; e.ty = p.y; warnLine(S.camX, S.camX + GW, p.y, 14, 1.0); } }
      else if (e.kind === 'badalo') { if (r < 0.35) { e.st = 'b_slam'; e.tx = p.x; e.ty = p.y; warnCircle(p.x, p.y, 56, 1.0); } else if (r < 0.65) { e.st = 'b_crows'; warnLine(e.x, e.x + e.face * 320, e.y, 18, 0.7); } else { e.st = 'b_punch'; warnCircle(e.x + e.face * 34, e.y, 32, 0.45); } }
      else { if (r < 0.4) { e.st = 'b_stomp'; warnCircle(e.x + e.face * 16, e.y, 76, 0.9); } else if (r < 0.7) { e.st = 'b_charge'; warnLine(e.x, e.x + e.face * 260, e.y, 20, 0.9); } else { e.st = 'b_punch'; warnCircle(e.x + e.face * 38, e.y, 34, 0.55); } } } }
  const hitArea = (x, y, r, dmg, heavy) => { for (const q of S.players) if (Math.hypot(q.x - x, (q.y - y) * 2) < r) dmgPlayer(q, dmg, Math.sign(q.x - e.x) || 1, heavy); };
  const done = (cd = 1.2) => { e.st = 'walk'; e.cd = rnd(cd, cd + 0.8) * d.cd; e.hitDone = 0; };
  switch (e.st) {
    case 'b_slash': if (e.stT > 0.5 * (0.6 + 0.4 * d.cd) && !e.hitDone) { e.hitDone = 1; SFX.slash(); hitArea(e.x + e.face * 40, e.y, 44, 14, false); } if (e.stT > 0.9) done(0.9); break;
    case 'b_shoot': if (e.stT > 0.5) { e.tk = (e.tk || 0) + dt; if (e.tk > 0.18) { e.tk = 0; S.proj.push({ x: e.x + e.face * 30, y: e.y + rnd(-3, 3), z: 50, vx: e.face * 300, team: 1, dmg: 6, kind: 'ebullet', life: 1.6 }); SFX.shot(); } } if (e.stT > 1.3) done(); break;
    case 'b_snipe': if (e.stT > 1.0 && !e.hitDone) { e.hitDone = 1; addFx({ k: 'beam', x: S.camX, y: e.ty, face: 1, full: 1, col: [255, 80, 60] }); SFX.boom(); for (const q of S.players) if (Math.abs(q.y - e.ty) < 9) dmgPlayer(q, 22, e.face, true); } if (e.stT > 1.5) done(1.4); break;
    case 'b_slam': if (e.stT < 0.6) { e.z = Math.min(160, e.z + 400 * dt); e.vz = 0; } else if (e.stT < 1.0) { e.x = lerp(e.x, e.tx, dt * 10); e.y = lerp(e.y, e.ty, dt * 10); } else if (!e.hitDone) { e.hitDone = 1; e.z = 0; e.vz = 0; SFX.boom(); S.shake = 10; addFx({ k: 'shock', x: e.x, y: e.y, col: [190, 120, 255] }); hitArea(e.x, e.y, 58, 20, true); } if (e.stT > 1.5) done(); break;
    case 'b_crows': if (e.stT > 0.7 && e.stT < 1.6) { e.tk = (e.tk || 0) + dt; if (e.tk > 0.1) { e.tk = 0; S.proj.push({ x: e.x + e.face * 30, y: e.y + rnd(-6, 6), z: 50, vx: e.face * 260, team: 1, dmg: 5, kind: 'crow', life: 1.6 }); } } if (e.stT > 1.8) done(); break;
    case 'b_punch': if (e.stT > 0.5 && !e.hitDone) { e.hitDone = 1; SFX.heavy(); hitArea(e.x + e.face * 36, e.y, 34, 16, true); } if (e.stT > 0.9) done(0.8); break;
    case 'b_stomp': if (e.stT > 0.9 && !e.hitDone) { e.hitDone = 1; SFX.boom(); S.shake = 12; addFx({ k: 'shock', x: e.x + e.face * 16, y: e.y, col: [255, 220, 120] }); hitArea(e.x + e.face * 16, e.y, 78, 18, true); } if (e.stT > 1.4) done(); break;
    case 'b_charge': if (e.stT > 0.9 && e.stT < 2) { e.x += e.face * 200 * dt; hitArea(e.x + e.face * 20, e.y, 28, 20, true); if (e.x < S.camX + 30 || e.x > S.camX + GW - 30) e.stT = 2; } if (e.stT > 2.2) done(); break;
  }
  if (!e.summon && e.hp < e.max * 0.5) { e.summon = 1; for (const k of S.SD.enemies.slice(0, 2)) { spawnEnemy(k, 1); spawnEnemy(k, -1); } addFx({ k: 'banner', txt: 'REFORÇOS!', col: '#ff5a5a' }); }
}
function enemyAnim(e) {
  const s = e.st; if (e.frozen > 0) return ['idle', 0];
  if (e.boss) { const m = { b_slash: 'atk1', b_shoot: 'atk2', b_snipe: 'special', b_slam: 'strong', b_crows: 'special', b_punch: 'atk3', b_stomp: 'strong', b_charge: 'special', walk: 'walk', idle: 'idle', hurt: 'hurt', knock: 'knock', down: 'down', getUp: 'getUp', dead: 'dead' }; const a = m[s] || 'idle'; let t = e.stT; if (s === 'b_slam') t = e.stT < 1.0 ? 0.2 : 0.5 + (e.stT - 1.0); if (s === 'b_snipe' || s === 'b_charge') t = Math.min(e.stT, 0.8); if (s === 'b_stomp') t = e.stT < 0.9 ? Math.min(0.3, e.stT) : 0.38 + (e.stT - 0.9); if (s === 'b_slash' || s === 'b_punch') t = Math.max(0, e.stT - 0.3); return [a, t]; }
  if (e.animOverride) { const [a, tt] = e.animOverride; return [e.D.anims[a] ? a : 'idle', tt]; } if (e.mount) return [e.D.anims.ride ? 'ride' : 'idle', S.t];
  const m = { walk: 'walk', idle: 'idle', tell: 'tell', atk: 'atk', hurt: 'hurt', knock: 'knock', down: 'down', getUp: 'getUp', dead: 'dead', charge: 'charge', grab: 'grab', hold: 'hold', tired: 'tired', throw: 'throw', lunge: 'grab', recover: 'tired' }; let a = m[s] || 'idle'; if (!e.D.anims[a]) a = s === 'charge' || s === 'lunge' ? 'run' : 'idle'; if (s === 'lunge') return [a, 0.12]; return [a, e.stT];
}
