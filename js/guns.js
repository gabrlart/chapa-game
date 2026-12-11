// ===== GUNS: ammo, reload, per-character shooting styles, bazooka =====
// ammo: shots before reload | reload: seconds | style: special behaviour
const GUNS = {
  chapa: { ammo: 8, reload: 1.0, name: 'PISTOLA CINZA', spr: 'rev' },
  vini: { ammo: 15, reload: 0.9, name: 'GLOCK', spr: 'glock' },
  moscou: { ammo: 12, reload: 1.3, name: 'DOIS REVÓLVERES', cadence: 1, spr: 'rev', dual: 1 },
  abilaba: { ammo: 6, reload: 0.6, name: 'DOIS REVÓLVERES', toss: 2, kick: 1, spr: 'rev', dual: 1 },
  jp: { ammo: 30, reload: 1.1, name: 'AK-47', spr: 'ak', akStrong: 1 },
  chacal: { ammo: Infinity, reload: 0, name: 'PISTOLAS INFINITAS', tossEach: 1 },
};
function gunOf(p) { return p.cid ? GUNS[p.cid] : null; }
function gunInit(p) { const g = gunOf(p); if (g && p.ammo === undefined) p.ammo = g.ammo; }
// called whenever a player fires a bullet
function gunShot(p, opt) { const g = gunOf(p); if (!g) return; gunInit(p); const z = (opt && opt.z) || 40;
  PFX.spawn('muzzle-flash', p.x + p.face * 28, p.y, { z, sc: 0.5, flip: p.face }); if (Math.random() < 0.5) PFX.spawn('gunpowder-smoke', p.x + p.face * 24, p.y, { z: z + 2, sc: 0.35, alpha: 0.7 });
  addParts(p.x - p.face * 4, p.y, z + 4, 1, [[255, 210, 90]], { spd: 70, up: 90, life: 0.6, size: 2, dir: p.face > 0 ? -2.2 : -0.9, spread: 0.3, glow: false }); // shell casing
  if (g.cadence) { p.cad = Math.min(2.5, (p.cad || 0) + 0.1); }
  if (g.kick) { p.kb = -p.face * 40; p.kickT = 0.18; S.shake = Math.max(S.shake, 2); }
  if (g.tossEach) { later(90, () => tossGun(p, 1)); return; }
  p.ammo--; if (p.ammo <= 0) p.reloadPending = 1; }
const GUNC = {};
function gunCanvas(name, gold) { const k = name + (gold ? 'g' : ''); if (GUNC[k]) return GUNC[k]; const G = GUNSPR[name]; let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of G.p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); } const c = document.createElement('canvas'); c.width = x1 - x0 + 1; c.height = y1 - y0 + 1; const g = c.getContext('2d'); for (const [x, y, col] of G.p) { const cc = gold ? goldOf(col) : col; g.fillStyle = '#' + cc.toString(16).padStart(6, '0'); g.fillRect(x - x0, y - y0, 1, 1); } c.ox = -x0; c.oy = -y0; GUNC[k] = c; return c; }
// thrown guns fly in an arc, spin, hit enemies on the way and bounce on the floor
function tossGun(p, n) { const gold = p.cid === 'chacal'; for (let i = 0; i < n; i++) (S.gibs = S.gibs || []).push({ c: gunCanvas('rev', gold), gun: 1, sc: 0.5, x: p.x + p.face * 18, y: p.y + (i - (n - 1) / 2) * 6, z: 48, vx: p.face * (190 + i * 40), vz: 170 + i * 30, rot: 0, vr: p.face * 16, face: p.face, t: 0, dmg: 8, owner: p, hit: [] });
  SFX.slash(); PFX.spawn('star-burst-pickup', p.x - p.face * 4, p.y, { z: 44, sc: 0.35, delay: 0.12 }); if (p.cid === 'chacal' && Math.random() < 0.25) addFx({ k: 'num', x: p.x, y: p.y, z: 92, v: ['¡OTRA!', '¡TOMA!', 'NOVA!'][Math.floor(Math.random() * 3)], col: '#ffd040' }); }
function gunUpdate(p, dt, busy) { const g = gunOf(p); if (!g) return false; gunInit(p);
  if (p.st === 'roll' && g.ammo !== Infinity && p.ammo < g.ammo && p.stT > 0.2) { p.ammo = g.ammo; p.reloadPending = 0; addFx({ k: 'num', x: p.x, y: p.y, z: 70, v: 'RECARREGOU!', col: '#ffd040' }); }
  if (g.cadence && p.st && p.st.startsWith('atk')) p.stT += dt * (p.cad || 0) * 1.2;
  if (g.akStrong && p.st === 'strong') { const I = inp(p.dev); if (I.b && p.ammo > 0) { p.stT = Math.min(p.stT, 0.15); p.akT = (p.akT || 0) - dt; if (p.akT <= 0) { p.akT = 0.08; proj(p, 'bullet', 7, { z: 44, noAmmo: 1 }); p.ammo--; PFX.spawn('muzzle-flash', p.x + p.face * 40, p.y, { z: 44, sc: 0.6, flip: p.face }); S.shake = Math.max(S.shake, 1.5); } } else if (p.ammo <= 0) p.reloadPending = 1; }
  if (p.st === 'reload') { if (p.stT >= g.reload) { p.ammo = g.ammo; p.st = 'idle'; p.stT = 0; SFX.ok(); PFX.on('ui-reload', p, {}); } return true; }
  if (p.reloadPending && !busy) { p.reloadPending = 0; if (g.toss) { tossGun(p, g.toss); addFx({ k: 'num', x: p.x, y: p.y, z: 90, v: 'TOMA AS ARMA!', col: '#ffb040' }); } p.st = 'reload'; p.stT = 0; SFX.step(); emote(p, g.toss ? 'shock' : 'sweat', { cd: 4 }); return true; }
  return false; }
function drawGunHud(p) { const g = gunOf(p); if (!g || p.down) return; const sx = p.x - S.camX, yy = sy(p.y) + 6;
  if (p.st === 'reload') { const k = Math.min(1, p.stT / g.reload); G.fillStyle = 'rgba(0,0,0,0.7)'; G.fillRect(sx - 21, yy, 42, 6); G.fillStyle = '#ffd040'; G.fillRect(sx - 20, yy + 1, 40 * k, 4); T('RECARREGANDO', sx - 26, yy + 8, '#ffd040', 8); return; }
  if (g.ammo !== Infinity) { const n = g.ammo, w = Math.min(3, 44 / n); for (let i = 0; i < n; i++) { G.fillStyle = i < p.ammo ? '#ffd040' : 'rgba(255,255,255,0.15)'; G.fillRect(sx - n * w / 2 + i * w, yy, Math.max(1, w - 1), 3); } }
  if (g.cadence && p.cad > 0.2) T('CADÊNCIA x' + (1 + p.cad).toFixed(1), sx - 26, yy + 5, '#ff9a4a', 8); }
// spinning thrown pistol + reload animation overlay (magazine/cylinder drop)
function drawThrownGun(q, x, y) { q.spin = (q.spin || 0) + 0.4; G.save(); G.translate(x, y); G.rotate(q.spin); G.fillStyle = '#5a5e68'; G.fillRect(-6, -2, 12, 4); G.fillStyle = '#3a2a1a'; G.fillRect(-6, 1, 4, 5); G.restore(); }
function drawReloadAnim(p, x, y, t) { const g = gunOf(p); if (!g || !g.spr) return; const R = { glock: 'gun-glock-reload', rev: 'gun-rev-reload', ak: 'gun-ak-reload' }[g.spr]; const M = PFX_META[R]; if (!M) return;
  if (p.st === 'reload') { const tot = (Array.isArray(M.ms) ? M.ms.reduce((a, b) => a + b, 0) : M.ms * M.n) / 1000; const tt = Math.min(tot * 0.999, p.stT / g.reload * tot); PFX.frame(G, R, x + p.face * 14, y - 44, tt, 0.55, p.face); if (g.dual) PFX.frame(G, R, x - p.face * 6, y - 42, tt, 0.5, p.face); } }
// bazooka pickup: K fires a rocket
function fireBazooka(p) { p.usedW = 'bazuca'; SFX.boom(); S.shake = 6; p.kb = -p.face * 90; PFX.spawn('muzzle-flash', p.x + p.face * 34, p.y, { z: 50, sc: 0.8, flip: p.face }); PFX.spawn('gunpowder-smoke', p.x - p.face * 20, p.y, { z: 50, sc: 0.8 }); S.proj.push({ x: p.x + p.face * 34, y: p.y, z: 50, vx: p.face * 320, team: 0, dmg: 0, kind: 'rocket', owner: p, life: 1.2, onEnd: q => boom(q.x, q.y, 80, 45, 0, 1.4, p), explodeOnHit: 1 }); }

// bazooka in hands while firing it (item)
function drawBazookaUse(p, x, y, t) { if (p.st !== 'use' || p.usedW !== 'bazuca') return; const M = PFX_META['gun-baz-shoot']; if (!M) return; PFX.frame(G, 'gun-baz-shoot', x + p.face * 4, y - 58, Math.min(0.39, p.stT), 0.5, p.face); }
