// ===== PFX: sprite-sheet effects from the packs (PVFX Foundry, Gigapack, Free Pixel Effects, Slashes) =====
// positions: world x, lane y, height z (screen y = sy(y) - z). o.screen = true -> x,y are screen coords.
const PFXI = {};
const SPRI = {};
function loadPFX() { for (const n of ['food', 'pouch', 'chest', 'rocket']) { const im = new Image(); im.onload = () => SPRI[n] = im; im.src = 'assets/img/' + n + '.png'; } return Promise.all(Object.keys(PFX_META).map(n => new Promise(r => { const im = new Image(); im.onload = () => { PFXI[n] = im; r(); }; im.onerror = r; im.src = 'assets/pfx/' + n + '.png'; }))); }
const PFX = {
  list: [],
  // o: { z, sc, flip, rot, alpha, add, layer:'back'|'front', loop, dur, speed, follow, fz, fx, screen, tint, delay, hold, onEnd, sx, sy }
  spawn(name, x, y, o = {}) { const M = PFX_META[name]; if (!M) return null; const h = Object.assign({ name, M, x, y, z: 0, t: -(o.delay || 0), sc: 0.5, flip: 1, rot: 0, alpha: 1, add: false, layer: 'front', speed: 1 }, o); h.loop = o.loop !== undefined ? o.loop : M.loop; h.total = Array.isArray(M.ms) ? M.ms.reduce((a, b) => a + b, 0) / 1000 : M.ms * M.n / 1000; if (h.loop && !h.dur) h.dur = h.total; this.list.push(h); return h; },
  // helper for an effect on a target entity (follows it)
  on(name, e, o = {}) { return this.spawn(name, e.x, e.y, Object.assign({ follow: e, fz: o.fz !== undefined ? o.fz : 0 }, o)); },
  frameAt(h) { const M = h.M; let t = Math.max(0, h.t) * h.speed; if (h.loop) t = t % h.total; else if (t >= h.total) return h.hold ? M.n - 1 : -1;
    if (!Array.isArray(M.ms)) return Math.min(M.n - 1, Math.floor(t * 1000 / M.ms)); let a = 0; for (let i = 0; i < M.n; i++) { a += M.ms[i] / 1000; if (t < a) return i; } return M.n - 1; },
  update(dt) { for (const h of this.list) { h.t += dt; if (h.follow) { if (h.follow.dead || (h.follow.st === 'dead' && h.killOnDeath)) h.done = 1; } const end = h.loop ? h.t * h.speed >= h.dur : (!h.hold && h.t * h.speed >= h.total) || (h.hold && h.dur && h.t >= h.dur); if (end) { h.done = 1; h.onEnd && h.onEnd(h); } } this.list = this.list.filter(h => !h.done); },
  clear() { this.list = []; },
  // draw a looping frame directly (projectiles etc.)
  frame(ctx, name, X, Y, t, sc = 0.5, flip = 1, rot = 0) { const M = PFX_META[name], im = PFXI[name]; if (!M || !im) return; const tot = Array.isArray(M.ms) ? M.ms.reduce((a, b) => a + b, 0) : M.ms * M.n; let tt = (t * 1000) % tot, fi = 0; if (Array.isArray(M.ms)) { for (; fi < M.n - 1 && tt >= M.ms[fi]; fi++) tt -= M.ms[fi]; } else fi = Math.floor(tt / M.ms); ctx.save(); ctx.translate(X, Y); if (rot) ctx.rotate(rot); ctx.scale(sc * flip, sc); ctx.drawImage(im, (fi % M.c) * M.w, Math.floor(fi / M.c) * M.h, M.w, M.h, -M.px, -M.py, M.w, M.h); ctx.restore(); },
  kill(h) { if (h) h.done = 1; },
  drawOne(ctx, h, camX) { if (h.t < 0) return; const fi = this.frameAt(h); if (fi < 0) return; const M = h.M, im = PFXI[h.name]; if (!im) return;
    let x = h.x, y = h.y, z = h.z; if (h.follow) { x = h.follow.x + (h.fx || 0) * (h.followFace ? (h.follow.face || 1) : 1); y = h.follow.y; z = (h.follow.z || 0) + (h.fz || 0); }
    const X = h.screen ? x : Math.round(x - camX), Y = h.screen ? y - z : sy(y) - z; let a = h.alpha; if (h.fadeIn) a *= Math.min(1, h.t / h.fadeIn); if (h.fadeOut && h.dur) a *= Math.min(1, (h.dur - h.t) / h.fadeOut);
    ctx.save(); ctx.globalAlpha = Math.max(0, Math.min(1, a)); if (h.add) ctx.globalCompositeOperation = 'lighter'; ctx.translate(X, Y); if (h.rot) ctx.rotate(h.rot); ctx.scale(h.sc * h.flip * (h.sx || 1), h.sc * (h.sy || 1) * (h.grow ? Math.min(1, Math.max(0.05, h.t / h.grow)) : 1));
    ctx.drawImage(im, (fi % M.c) * M.w, Math.floor(fi / M.c) * M.h, M.w, M.h, -M.px, -M.py, M.w, M.h); ctx.restore(); },
  draw(ctx, camX, layer) { for (const h of this.list) if (h.layer === layer) this.drawOne(ctx, h, camX); },
};
// convenience wrappers used by the game
function pfx(name, x, y, o) { return PFX.spawn(name, x, y, o); }
const EMOTE_OF = { alert: 'alert-exclaim', angry: 'anger-vein', gloom: 'gloom-cloud', happy: 'happy-sparkles', heartbreak: 'heart-break', heart: 'heart-pop', idea: 'lightbulb-idea', music: 'music-notes', what: 'question-mark', shock: 'shock-lines', sweat: 'sweat-drop', think: 'thinking-dots' };
function emote(e, kind, o = {}) { if (!e || e.emoteT > 0 && !o.force) return; e.emoteT = o.cd || 2.2; const D = e.cid ? CHARS[e.cid] : null; const hz = (o.h || (e.boss ? 120 : 92)) * (e.size || 1); return PFX.on(EMOTE_OF[kind] || kind, e, { fz: hz, sc: 0.5, layer: 'front' }); }
function bloodHit(e, kind, dir) { const z = 38 * (e.size || 1); if (kind === 'slash') PFX.spawn('blood-slash', e.x, e.y, { z, sc: 0.5, flip: dir || 1 }); else PFX.spawn('blood-splat', e.x, e.y, { z, sc: 0.4, flip: dir || 1 }); }
// body-type trails (gordo: ground-slide + knockback; magro/forte: skid-dust + speed-lines)
function bodyOf(cid) { const D = CHARS[cid]; return D && D.fr && D.fr.body ? D.fr.body : (['chapa', 'buolho', 'moscou', 'xixo'].includes(cid) ? 'fat' : 'slim'); }
function trails(p, dir) { const fat = ['chapa', 'buolho', 'moscou', 'xixo'].includes(p.cid); const f = -(dir || p.face || 1);
  PFX.spawn(fat ? 'ground-slide-trail' : 'skid-dust', p.x, p.y, { z: 0, sc: 0.5, flip: -f, layer: 'back' }); PFX.on(fat ? 'knockback-trail' : 'speed-lines', p, { fz: 36, fx: 0, sc: 0.5, flip: -f }); }
// boss telegraph: red circle on the ground for area attacks, returns handle
function telegraph(x, y, r, dur = 0.9) { const M = PFX_META['aoe-circle-loop']; const sc = (r * 2) / (M.w || 96); return PFX.spawn('aoe-circle-loop', x, y, { z: 0, sc, sy: 1, layer: 'back', loop: true, dur, alpha: 0.9, fadeIn: 0.15 }); }

// ---------- extra pack effects layered over the existing attacks ----------
function later(ms, f) { setTimeout(() => { if (S) f(); }, ms); }
function accentStrong(p, s) { const c = p.cid, f = p.face, X = d => p.x + f * d;
  if (s.area) PFX.spawn('ground-slam', X(26), p.y, { sc: 0.8 }), PFX.spawn('rock-shatter', X(26), p.y, { z: 4, sc: 0.6 });
  if (s.sand) { PFX.spawn('crater-impact', X(60), p.y, { sc: 0.8 }); PFX.spawn('dust-puff', X(60), p.y, { z: 6, sc: 0.9 }); PFX.spawn('muzzle-flash', X(26), p.y, { z: 26, sc: 0.6, flip: f, rot: f * 0.9 }); }
  if (s.shotgun) { PFX.spawn('shotgun-blast', X(40), p.y, { z: 50, sc: 0.7, flip: f }); PFX.spawn('gunpowder-smoke', X(36), p.y, { z: 44, sc: 0.6, delay: 0.1 }); }
  if (s.bolt) { PFX.spawn('lightning-strike', X(70), p.y, { sc: 0.9 }); PFX.spawn('gp-strike', X(70), p.y, { sc: 0.9, add: true }); PFX.spawn('static-burst', X(70), p.y, { z: 10, sc: 0.7, delay: 0.1 }); }
  if (s.pillar) { PFX.spawn('fire-pillar', X(50), p.y, { sc: 0.55 }); }
  if (s.slam) { PFX.spawn('ground-slam', X(34), p.y, { sc: 0.9 }); PFX.spawn('gp-strike', X(34), p.y, { sc: 0.9, add: true }); PFX.spawn('fissure', X(34), p.y, { sc: 0.8, layer: 'back' }); }
  if (s.stomp) PFX.spawn('shockwave-ring', X(14), p.y, { sc: 0.9, layer: 'back' });
  if (c === 'simao') { PFX.spawn('blink-out', p.x, p.y, { z: 30, sc: 0.6 }); later(60, () => { PFX.spawn('teleport-in', p.x, p.y, { sc: 0.7 }); PFX.spawn('lightning-explosion', p.x + f * 16, p.y, { z: 20, sc: 0.6, delay: 0.1 }); }); }
  if (c === 'cigano') PFX.on('lightning-cast', p, { fz: 54, fx: 14, followFace: 1, sc: 0.5 });
  if (c === 'vini') PFX.spawn('quickdraw-slash', X(34), p.y, { z: 40, sc: 0.7, flip: f });
  if (c === 'lelinho') PFX.spawn('sl2', X(34), p.y, { z: 44, sc: 0.6, flip: f });
  if (c === 'badalo' || c === 'buolho') PFX.on('fp-cast', p, { fz: 48, fx: 18, followFace: 1, sc: 0.4, add: true, loop: false });
}
function accentSpecial(p) { const c = p.cid, f = p.face, X = d => p.x + f * d;
  PFX.on('power-up-aura', p, { fz: 0, sc: 0.65, loop: true, dur: 1.2, alpha: 0.8 });
  if (c === 'chapa') later(1300, () => { PFX.spawn('poison-cloud', X(50), p.y, { sc: 1.4 }); PFX.spawn('toxic-explosion', X(50), p.y, { z: 20, sc: 0.9 }); });
  if (c === 'simao') { PFX.on('whirlwind', p, { fz: 0, sc: 1, loop: true, dur: 3, alpha: 0.85 }); PFX.on('tornado', p, { fz: 0, sc: 0.9, loop: true, dur: 3, alpha: 0.6, layer: 'back' }); }
  if (c === 'vini') later(700, () => { PFX.spawn('sl3', X(80), p.y, { z: 40, sc: 1.1, flip: f }); PFX.spawn('crit-hit', X(140), p.y, { z: 40, sc: 0.9 }); });
  if (c === 'badalo') { PFX.on('electrified', p, { fz: 0, sc: 0.8, loop: true, dur: 1.2 }); later(450, () => { for (const e of S.enemies) if (e.hp > 0 && (e.x - p.x) * f > 0 && Math.abs(e.x - p.x) < 260) { PFX.spawn('gp-strike', e.x, e.y, { sc: 0.8, add: true }); PFX.spawn('chain-lightning', e.x, e.y, { z: 40, sc: 0.6 }); } PFX.spawn('thunderclap', p.x, p.y, { z: 60, sc: 0.9 }); }); }
  if (c === 'buolho') { PFX.on('fp-fire', p, { fz: 30, fx: 20, followFace: 1, sc: 0.75, loop: true, dur: 0.9, add: true }); PFX.on('fp-bright', p, { fz: 30, fx: 20, followFace: 1, sc: 0.5, loop: true, dur: 0.9, add: true }); }
  if (c === 'moscou') PFX.on('berserk', p, { fz: 0, sc: 0.7, loop: true, dur: 2.5 });
  if (c === 'lelinho') for (let i = 0; i < 5; i++) later(120 + i * 140, () => PFX.spawn('sl' + (1 + i % 3), X(40 + i * 14), p.y, { z: 40 + (i % 2) * 12, sc: 0.8, flip: i % 2 ? -f : f }));
  if (c === 'micanca') { PFX.spawn('time-stop', p.x, p.y, { z: 50, sc: 1.2, add: true }); later(900, () => { PFX.spawn('level-up', p.x, p.y, { sc: 1 }); PFX.spawn('gp-wow', p.x, p.y, { z: 110, sc: 0.6 }); }); }
}
function statusFx(e, dt) { if (e.emoteT > 0) e.emoteT -= dt;
  if (e.st !== e._lastSt) { e._lastSt = e.st; const sz = e.size || 1; if (e.st === 'tell' || e.st === 'charge' && e.kind !== 'dinamiteiro') PFX.on(e.kind === 'lobisomem' || e.kind === 'elefante' ? 'enrage-flare' : 'fp-cast', e, { fz: 50 * sz, fx: 16 * sz, followFace: 1, sc: 0.45 * sz, add: true, loop: false });
    if (e.boss && e.st && e.st.startsWith('b_')) { PFX.on('attack-glint', e, { fz: 70 * sz, fx: 10, followFace: 1, sc: 0.6 }); if (Math.random() < 0.35) PFX.on('fp-fel', e, { fz: 50 * sz, fx: 18 * sz, followFace: 1, sc: 0.5, add: true, loop: false }); } }
  if (e.burn > 0 && !e._burnFx) { e._burnFx = PFX.on('burning-aura', e, { fz: 0, sc: 0.5 * (e.size || 1), loop: true, dur: e.burn }); } if (!(e.burn > 0)) e._burnFx = null;
  if (e.stunZap > 0 && !e._stunFx) { e._stunFx = PFX.on('stun-stars', e, { fz: 70 * (e.size || 1), sc: 0.5, loop: true, dur: e.stunZap }); PFX.on('electrified', e, { fz: 0, sc: 0.5 * (e.size || 1), loop: true, dur: e.stunZap }); } if (!(e.stunZap > 0)) e._stunFx = null;
  if (e.frozen > 0.6 && !e.stunZap && !e._iceFx) { e._iceFx = PFX.on('frozen-chill', e, { fz: 0, sc: 0.5 * (e.size || 1), loop: true, dur: e.frozen }); } if (!(e.frozen > 0)) e._iceFx = null;
  if (!e.boss && e.hp > 0 && (e.st === 'idle') && Math.random() < dt * 0.04) emote(e, Math.random() < 0.5 ? 'think' : 'what', { cd: 6 });
  if (e.kind === 'dinamiteiro' && e.fuse > 0 && !e._dz) { e._dz = 1; PFX.on('danger-exclamation', e, { fz: 70, sc: 0.5 }); telegraph(e.x, e.y, 56, e.fuse); } }
// ---------- dismemberment on kill: head off / head explodes / arm off / leg off ----------
const CUTS_R = { head: [-15, -84, 30, 26], arm: [5, -58, 20, 30], leg: [0, -30, 15, 30] };
const BBOXC = new WeakMap();
function frameBBox(f) { let b = BBOXC.get(f); if (b) return b; const d = f.getContext('2d').getImageData(0, 0, f.width, f.height).data; let x0 = f.width, y0 = f.height, x1 = 0, y1 = 0; for (let y = 0; y < f.height; y += 2) for (let x = 0; x < f.width; x += 2) if (d[(y * f.width + x) * 4 + 3] > 40) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } b = [x0, y0, Math.max(2, x1 - x0 + 2), Math.max(2, y1 - y0 + 2)]; BBOXC.set(f, b); return b; }
function goreRect(f, cut, sz) { const [bx, by, w, h] = frameBBox(f); const c = cut === 'boom' ? 'head' : cut; const lying = w > h * 1.3; let R;
  if (lying) R = { head: [0, 0, 0.24, 1], arm: [0.32, 0, 0.2, 0.5], leg: [0.7, 0, 0.3, 1] }[c]; else R = { head: [0.18, 0, 0.64, 0.21], arm: [0.6, 0.27, 0.4, 0.3], leg: [0.5, 0.62, 0.5, 0.38] }[c];
  return [Math.round(bx + R[0] * w), Math.round(by + R[1] * h), Math.round(R[2] * w), Math.round(R[3] * h)]; }
function tryGore(e, strong, dir) { if (e.boss || e.gore || e.npc) return; const ch = strong ? 0.6 : 0.15; if (Math.random() > ch) return; const types = ['head', 'boom', 'arm', 'leg']; const cut = types[Math.floor(Math.random() * 4)]; e.gore = cut; e.goreDir = dir || 1; e.goreNew = 1; }
// called from drawEntity with the enemy's current frame: returns the frame with the piece removed, spawning the flying piece once
const GOREC = new WeakMap();
function goreFrame(o, f, x, y) { if (!o.gore) return f; const sz = o.size || 1; let m = GOREC.get(f); if (!m) GOREC.set(f, m = {}); const [rx, ry, rw, rh] = goreRect(f, o.gore, sz);
  if (o.goreNew) { o.goreNew = 0; const z = (o.gore === 'leg' ? 14 : o.gore === 'arm' ? 44 : 70) * sz;
    if (o.gore === 'boom') { PFX.spawn('blood-nova', o.x, o.y, { z, sc: 0.7 }); PFX.spawn('gp-splat', o.x, o.y, { z, sc: 0.5 }); addParts(o.x, o.y, z, 18, [[170, 10, 20], [220, 40, 50], [120, 0, 10]], { spd: 170, up: 120, life: 0.9, size: 3, glow: false }); SFX.boom && SFX.punch(); }
    else { const p = document.createElement('canvas'); p.width = Math.max(1, rw); p.height = Math.max(1, rh); p.getContext('2d').drawImage(f, rx, ry, rw, rh, 0, 0, rw, rh); p.res = f.res; p.ox = rw / 2; p.oy = rh / 2; (S.gibs = S.gibs || []).push({ c: p, x: o.x, y: o.y, z, vx: o.goreDir * rnd(50, 130), vz: rnd(330, 460), rot: 0, vr: rnd(-12, 12), face: o.face || 1, t: 0 }); PFX.spawn('blood-slash', o.x, o.y, { z, sc: 0.5, flip: o.goreDir }); (S.jets = S.jets || []).push({ e: o, z, t: 0, dur: 1.4, dir: -o.goreDir }); addParts(o.x, o.y, z, 10, [[170, 10, 20], [220, 40, 50]], { spd: 120, up: 90, life: 0.7, size: 2, glow: false }); }
    for (const q of S.players) if (Math.abs(q.x - o.x) < 160 && Math.random() < 0.5) emote(q, Math.random() < 0.5 ? 'shock' : 'sweat'); }
  if (m[o.gore]) return m[o.gore]; const c = document.createElement('canvas'); c.width = f.width; c.height = f.height; const g = c.getContext('2d'); g.drawImage(f, 0, 0); g.clearRect(rx, ry, rw, rh); g.fillStyle = '#8a0a14'; const r = (f.res || 1);
  if (o.gore === 'leg') g.fillRect(rx, ry - 2 * r, rw, 3 * r); else if (o.gore === 'arm') g.fillRect(rx, ry, 3 * r, rh * 0.6); else g.fillRect(rx + rw * 0.25, ry + rh - 3 * r, rw * 0.5, 3 * r);
  c.ox = f.ox; c.oy = f.oy; c.res = f.res; m[o.gore] = c; return c; }
function updGibs(dt) { if (S.jets) { for (const j of S.jets) { j.t += dt; const k = 1 - j.t / j.dur; const n = Math.ceil(4 * k); const zz = j.e.st === 'dead' ? Math.min(j.z, 14) : j.z; for (let i = 0; i < n; i++) S.parts.push({ x: j.e.x, y: j.e.y + rnd(-2, 2), z: zz, vx: j.dir * rnd(10, 60) + rnd(-20, 20), vy: rnd(-10, 10), vz: rnd(160, 300) * k + 40, life: rnd(0.5, 0.9), t: 0, col: Math.random() < 0.5 ? [190, 10, 25] : [230, 40, 50], sz: Math.random() < 0.3 ? 3 : 2, g: 520, glow: false, stain: 1 }); } S.jets = S.jets.filter(j => j.t < j.dur); }
  if (!S.gibs) return; for (const b of S.gibs) { b.t += dt; if (b.gun && b.z > 8 && b.dmg) for (const e of S.enemies) if (e.hp > 0 && !b.hit.includes(e) && Math.abs(e.x - b.x) < 12 * (e.size || 1) && Math.abs(e.y - b.y) < 14) { b.hit.push(e); dmgEnemy(e, b.dmg, Math.sign(b.vx) || 1, false, b.owner, { quiet: 1 }); PFX.spawn('hit-spark', b.x, b.y, { z: b.z, sc: 0.45 }); SFX.punch(); b.vx *= -0.4; }
    if (b.z > 0 || b.vz > 0) { b.vz -= 600 * dt; b.z += b.vz * dt; b.x += b.vx * dt; b.rot += b.vr * dt; if (!b.gun) { if (Math.random() < 0.4) (S.stains = S.stains || []).push({ x: b.x, y: b.y + rnd(-2, 2), r: rnd(1, 2), t: 0, d: 0.2 }); } if (!b.gun) S.parts.push({ x: b.x, y: b.y, z: b.z, vx: -b.vx * 0.2 + rnd(-15, 15), vy: 0, vz: rnd(20, 80), life: 0.5, t: 0, col: [200, 20, 30], sz: 2, g: 400, glow: false }); if (b.z <= 0) { b.z = 0; if (Math.abs(b.vz) > 80) { b.vz = -b.vz * 0.35; b.vx *= 0.5; b.vr *= 0.5; } else { b.vz = 0; b.vx = 0; b.vr = 0; if (!b.gun) (S.stains = S.stains || []).push({ x: b.x, y: b.y, r: 5, t: 0, d: 0.4 }); } } } } S.gibs = S.gibs.filter(b => b.t < 6); }
function drawGibs(X) { if (!S.gibs) return; for (const b of S.gibs) { const a = Math.min(1, (6 - b.t) / 1); G.save(); G.globalAlpha = a; G.translate(X(b.x), sy(b.y) - b.z - 4); G.rotate(b.rot); G.scale(b.face, 1); const q = b.sc || (1 / (b.c.res || 1)); G.drawImage(b.c, -b.c.ox * q, -b.c.oy * q, b.c.width * q, b.c.height * q); G.restore(); } }
