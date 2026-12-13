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
{ const _de = dmgEnemy; dmgEnemy = function (e, dmg, dir, heavy, src, opt) { if (src && src.cid && CHARS[src.cid]) { if (CHARS[src.cid].evo) dmg *= 1.6; else if (GUN_NERF[src.cid]) dmg *= GUN_NERF[src.cid]; } return _de(e, dmg, dir, heavy, src, opt); }; }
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
