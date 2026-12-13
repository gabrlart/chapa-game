// ===== Balanceamento geral + tamanhos (Evil Wizard e Cthulhu maiores) =====
// --- tamanhos
if (CHARS.cigano_evo && CHARS.cigano_evo.sheet2) { CHARS.cigano_evo.sheet2.sc = 1.35; KIT.cigano_evo.atk.forEach(a => a.reach = (a.reach || 60) + 22); }
if (CHARS.badalo_cthulhu) { CHARS.badalo_cthulhu.sheet2.sc = 2.2; KIT.badalo_cthulhu.atk.forEach(a => a.reach += 30); }
// --- kits base mais fracos ganham força
const setAtk = (c, arr) => { const K = KIT[c]; if (!K) return; arr.forEach((d, i) => { if (K.atk[i] && d) K.atk[i].dmg = d; }); };
setAtk('alemao', [8, 15, 8]); if (KIT.alemao.strong) KIT.alemao.strong.dmg = 6;
setAtk('vini', [12, 8, 15]); if (KIT.vini.strong) KIT.vini.strong.dmg = 32;
setAtk('simao', [5, 5, 8]); setAtk('delicia', [5, 5, 7]); setAtk('micanca', [8, 8, 12]); setAtk('badalo', [7, 7, 11]);
// --- atiradores dão menos dano (só na forma base)
const GUN_NERF = { jp: 0.68, abilaba: 0.72, chacal: 0.7, moscou: 0.85 };
{ const _de = dmgEnemy; dmgEnemy = function (e, dmg, dir, heavy, src, opt) { if (src && src.cid && CHARS[src.cid]) { if (CHARS[src.cid].evo) dmg *= 0.85; else if (GUN_NERF[src.cid]) dmg *= GUN_NERF[src.cid]; } return _de(e, dmg, dir, heavy, src, opt); }; }
// --- evoluções aguentam mais
{ const _dp = dmgPlayer; dmgPlayer = function (p, dmg, dir, heavy, src) { if (p && p.cid && CHARS[p.cid] && CHARS[p.cid].evo) dmg *= 0.65; return _dp(p, dmg, dir, heavy, src); }; }
// --- forte do Abilaba e do Moscou gasta 2 balas
{ const _sh = strongHit; strongHit = function (p, s) { const b = baseOf(p.cid); if ((b === 'abilaba' || b === 'moscou') && gunOf(p)) { gunInit(p); if (p.ammo < 2) { p.reloadPending = 1; addFx({ k: 'num', x: p.x, y: p.y, z: 80, v: 'SEM BALA!', col: '#ff6a4a' }); SFX.step && SFX.step(); return; } p.ammo -= 2; if (p.ammo <= 0) p.reloadPending = 1; } return _sh(p, s); }; }
// --- sons de meme (volume baixo) quando um inimigo morre
const MEME_SFX = ['bruh', 'oof', 'vineboom', 'amongus', 'fortnite', 'mchurt', 'xperror', 'cavalo', 'errou', 'tome', 'pipe', 'emotional', 'calma', 'uepa', 'irra', 'tacobell', 'airhorn', 'noooo', 'dundun', 'villager', 'susgirl', 'trade'];
{ const _ul = AUD.unlock.bind(AUD); AUD.unlock = function () { const first = !this.ctx; _ul(); if (first && this.ctx) for (const m of MEME_SFX) this.loadFile('meme_' + m); }; }
let memeSfxLast = 0, memeGap = 0, memePrev = '';
// toca só de vez em quando: depois de um meme, o próximo só pode vir entre 2 e 5 s depois. Boss sempre toca.
function memeDeath(e) { const now = performance.now(); if (!e.boss && now - memeSfxLast < memeGap) return; const pick = () => { let m; do { m = MEME_SFX[Math.floor(Math.random() * MEME_SFX.length)]; } while (m === memePrev && MEME_SFX.length > 1); memePrev = m; memeSfxLast = now; memeGap = 2000 + Math.random() * 3000; AUD.file('meme_' + m, e.boss ? 0.3 : 0.16, 0.96 + Math.random() * 0.08); }; typeof noSim === 'function' ? noSim(pick) : pick(); }
{ const _de = dmgEnemy; dmgEnemy = function (e, dmg, dir, heavy, src, opt) { const alive = e && e.hp > 0; const r = _de(e, dmg, dir, heavy, src, opt); if (alive && e.hp <= 0 && !e.friendly) memeDeath(e); return r; }; }

// --- quanto mais jogadores, mais rápido os chefes agem; chefão surpresa ainda mais agressivo
{ const _ue = updEnemy; updEnemy = function (e, dt) { if (S && (e.boss || e.mini) && e.hp > 0) { const np = S.players.length; dt *= (1 + 0.3 * (np - 1)) * (e.ambush ? 1.45 : 1); } return _ue(e, dt); }; }
// --- chefão surpresa: 1 em 10 depois do último chefe; pelo menos 1 por capítulo (offline)
function ambushPool(cur) { const set = new Set(); for (const k in STAGE_DATA) for (const w of STAGE_DATA[k].waves || []) if (w.boss && w.boss !== cur && BOSSES[w.boss] && !AMBUSH_SKIP.has(w.boss)) set.add(w.boss); return [...set].sort(); }
const AMBUSH_SKIP = new Set();
function ambushCheck(st) { if (st.ambush) return false; const ch = st.id.split('-')[0]; const cur = (st.SD.waves.find(w => w.boss) || {}).boss; const pool = ambushPool(cur); if (!pool.length) return false;
  const online = typeof NET !== 'undefined' && NET.sess; SAVE.ambushCh = SAVE.ambushCh || {}; const chStages = STAGE_SEQ.filter(s => s.split('-')[0] === ch); const lastOfCh = chStages[chStages.length - 1] === st.id;
  let go = Math.random() < 0.1; if (!go && !online && lastOfCh && !SAVE.ambushCh[ch]) go = true; if (!go) return false;
  st.ambush = 1; if (!online) { SAVE.ambushCh[ch] = 1; save(); } const k = pool[Math.floor(Math.random() * pool.length)];
  st.lockX = st.lockX !== null ? st.lockX : st.camX; st.waveT = 0; S.shake = 18; S.flash = 0.6; AUD.stop(); AUD.file('meme_dundun', 0.5);
  const e = spawnEnemy(k, 1, { x: st.lockX + GW * 0.72, y: 50 }); e.ambush = 1; e.hp = e.max = Math.round(e.max * 2); e.boss = true;
  addFx({ k: 'banner', txt: 'CHEFÃO SURPRESA: ' + bossName(k) + '!', col: '#ff2a2a' }); setTimeout(() => { if (S === st) AUD.play('boss'); }, 900); for (const p of st.players) emote(p, 'shock', { force: 1 }); return true; }
{ const _dp = dmgPlayer; dmgPlayer = function (p, dmg, dir, heavy, src) { if (S && S.enemies.some(e => e.ambush && e.hp > 0)) dmg *= 1.7; return _dp(p, dmg, dir, heavy, src); }; }

// --- Cid evoluído: especial vira um UIVO longo com rajadas de vento
EVO_SP.cid_evo = p => { p.spDur = 3; p.inv = Math.max(p.inv, 3.2); SFX.heavy && SFX.heavy(); addFx({ k: 'banner', txt: 'UIVO DO LOBISOMEM!', col: '#ffb040' });
  evx({ dur: 3.4, p, tk: 0, rings: [], upd: (o, dt) => { if (o.t > 3) return; o.tk += dt; S.shake = Math.max(S.shake, 4); if (o.tk > 0.22) { o.tk = 0; o.rings.push({ t: 0 }); for (const e of S.enemies) { if (e.hp <= 0) continue; const d = Math.hypot(e.x - p.x, (e.y - p.y) * 2); if (d < 210) { const dir = Math.sign(e.x - p.x) || 1; dmgEnemy(e, 5, dir, false, p, { col: [255, 200, 140] }); e.kb = dir * (e.boss ? 90 : 320) * (1 - d / 260); if (!e.boss) { e.st = 'hurt'; e.stT = 0; } } } }
      for (const r of o.rings) r.t += dt; o.rings = o.rings.filter(r => r.t < 0.7); if (Math.random() < 0.8) addParts(p.x + rnd(-10, 10), p.y, rnd(30, 80), 2, [[255, 255, 255], [255, 220, 170]], { spd: 260, up: 10, life: 0.5, size: 1, glow: false, dir: Math.random() < 0.5 ? 0 : Math.PI, spread: 0.4 }); },
    draw: o => { const X = p.x - S.camX, Y = sy(p.y), mouth = Y - 70 - (p.z || 0); const k = Math.min(1, o.t * 3) * Math.max(0, Math.min(1, (3.3 - o.t) * 3)); G.save(); G.globalCompositeOperation = 'lighter';
      for (const r of o.rings) { const a = 1 - r.t / 0.7, R = 20 + r.t * 260; G.strokeStyle = `rgba(255,240,220,${0.6 * a * k})`; G.lineWidth = 3 * a + 1; G.beginPath(); G.ellipse(X, Y - 30, R, R * 0.45, 0, 0, 7); G.stroke(); G.strokeStyle = `rgba(255,190,120,${0.4 * a * k})`; G.beginPath(); G.arc(X + p.face * 8, mouth, R * 0.4, -0.9, 0.9); G.stroke(); G.beginPath(); G.arc(X + p.face * 8, mouth, R * 0.4, Math.PI - 0.9, Math.PI + 0.9); G.stroke(); }
      for (let i = 0; i < 16; i++) { const ph = ((S.t * 2.2 + i * 0.137) % 1), side = i % 2 ? 1 : -1, yy = Y - 10 - ((i * 37) % 90), x0 = X + side * (20 + ph * 220), len = 18 + (i % 4) * 8; G.strokeStyle = `rgba(255,255,255,${0.55 * (1 - ph) * k})`; G.lineWidth = 1.5; G.beginPath(); G.moveTo(x0, yy); G.quadraticCurveTo(x0 + side * len * 0.5, yy - 5 * Math.sin(S.t * 9 + i), x0 + side * len, yy); G.stroke(); }
      glow(X + p.face * 10, mouth, 40, [255, 200, 140], 0.6 * k); G.restore(); } }); };
