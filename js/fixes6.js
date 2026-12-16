// ===== Correções (parte 6): tamanhos das evoluções, Hadouken do Badaloman =====
// --- evoluções menores (musculosas principalmente); Xixo, mecha e Cid ficam como estão
{ const BEAST = ['delicia', 'badalo', 'chapa', 'buolho'];
  for (const b in EVO) { const id = EVO[b], D = CHARS[id]; if (!D || ['xixo', 'cid'].includes(b)) continue; const bs = (CHARS[b] && CHARS[b].size) || 1; D.size = BEAST.includes(b) ? bs * 0.9 : bs; }
  if (CHARS.cigano_evo && CHARS.cigano_evo.sheet2) CHARS.cigano_evo.sheet2.sc = 1.12;
  if (CHARS.badalo_cthulhu) CHARS.badalo_cthulhu.sheet2.sc = 1.75; }

// --- Badaloman evoluído: K agora é um Hadouken de verdade (empurra as duas mãos pra frente) com explosão grande
{ const D = CHARS.badalo_evo; const { FP } = frontKit(D, GUB);
  D.anims.strong = A(0.5, 18, t => { const charge = t < 0.2, k = charge ? t / 0.2 : Math.min(1, (t - 0.2) / 0.08);
    const fr = charge ? { cr: 8, x: -3, rot: -0.08, gF: [2, -58], gB: [-6, -56], eF: [16, -60], eB: [8, -58], fL: [-20, 0], fR: [18, 0] } : { cr: 6, x: 4 + k * 3, rot: 0.1, gF: [40, -68], gB: [36, -62], eF: [24, -66], eB: [18, -62], fL: [-22, 0], fR: [22, 0] };
    return [FP(fr, { mouth: 'shout', eye: 'angry' }), []]; });
  EVO_ST.badalo_evo = (p, s) => { if (!s.fireball) return false; const dmg = s.dmg * 1.2; SFX.magic(); PFX.on('arcane-cast', p, { fz: 60, sc: 0.8, add: true });
    evx({ dur: 1.6, x: p.x + p.face * 40, y: p.y, z: 62, vx: p.face * 360, r: 10, upd: (o, dt) => { if (o.done) return; o.x += o.vx * dt; o.r = Math.min(18, o.r + dt * 30);
        const hit = S.enemies.find(e => e.hp > 0 && Math.abs(e.x - o.x) < 22 && Math.abs(e.y - o.y) < 20); const out = o.x < S.camX - 20 || o.x > S.camX + GW + 20;
        if (hit || o.t > 1.4 || out) { o.done = 1; o.dead = 1; boom(o.x, o.y, 0, 0, 0, 1.8, p); hitR(p, o.x, o.y, 120, dmg, true, [190, 80, 255], 260); PFX.spawn('shockwave-ring', o.x, o.y, { sc: 1.8, layer: 'back' }); S.shake = Math.max(S.shake, 12); S.flash = 0.25; } },
      draw: o => { const X = o.x - S.camX, Y = sy(o.y) - o.z; G.save(); G.globalCompositeOperation = 'lighter'; glow(X, Y, o.r * 3.2, [170, 70, 255], 0.9); G.fillStyle = '#e8c8ff'; G.beginPath(); G.arc(X, Y, o.r * 0.6, 0, 7); G.fill(); G.fillStyle = 'rgba(190,90,255,0.6)'; for (let i = 1; i < 5; i++) { G.beginPath(); G.arc(X - Math.sign(o.vx) * i * 7, Y + Math.sin(S.t * 30 + i) * 2, o.r * (0.6 - i * 0.1), 0, 7); G.fill(); } G.restore(); } });
    return true; }; }
if (CHARS.badalo_evo) { CHARS.badalo_evo.special = 'Forma Abissal'; CHARS.badalo_evo.ultName = 'FORMA ABISSAL!'; }

// --- Micanca evoluído: Gorila Vermelho de verdade (sprite vermelho enquanto o especial dura)
{ const RED = M('#ffb0a0', '#ff3a2a', '#c01a10', '#6a0808'), H = APE_HEAD(0, 1);
  const redHead = (px, p, hv, t) => { const g = MAT.goldS; MAT.goldS = RED; try { H(px, p, hv, t); } finally { MAT.goldS = g; } };
  const MICANCA_RED = Object.assign({}, MICANCA_GOLD, { skin: RED, hands: RED, headFn: redHead, bot: { t: 'shorts', m: RED, cord: false }, aura: [255, 40, 30] });
  const _lk = look, _lkk = lookKey;
  look = function (p) { if (p.form === 'gold' && p.redT > 0 && p.cid === 'micanca_evo') return MICANCA_RED; return _lk(p); };
  lookKey = function (p) { return _lkk(p) + (p.form === 'gold' && p.redT > 0 && p.cid === 'micanca_evo' ? 'R' : ''); }; }
