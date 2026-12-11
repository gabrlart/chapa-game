// ===== PORTRAITS: detailed pixel busts rendered from the character models =====
const SPEAKER_SRC = { CHAPA: ['c', 'chapa'], 'CIGANO MAN': ['c', 'cigano'], 'SIMÃO': ['c', 'simao'], 'MR. DELÍCIA': ['c', 'delicia'], MICANCA: ['c', 'micanca'], VINISHOT: ['c', 'vini'], 'BADALO MAN': ['c', 'badalo'], BUOLHO: ['c', 'buolho'], JUDAS: ['e', 'judas'], DIJONG: ['e', 'dijong'], 'ALL LATE': ['e', 'alllate'] };
const BUST = {};
// D: char/enemy def, L: look, W: size(px), sc: detail scale, mouth/eye overrides
function bust(D, L, W, sc, o = {}) {
  const key = (o.key || '') + '|' + W + '|' + sc + '|' + (o.mouth || '') + (o.eye || ''); if (BUST[key]) return BUST[key];
  const A = D.anims.idle; const [p0] = A.f(0); const p = JSON.parse(JSON.stringify(p0)); p.iF = null; p.iB = null; p.mItem = o.keepItem ? p.mItem : null; p.hItem = null; p.lighter = 0; p.flash = 0; p.flashB = 0; p.hF = [p.hip[0] + 9, p.hip[1] + 4]; p.hB = [p.hip[0] - 9, p.hip[1] + 4]; p.bodyRot = 0;
  if (o.mouth) p.mouth = o.mouth; if (o.eye) p.eye = o.eye; p.headRot = 0;
  if (p.fr) { p.fr = Object.assign({}, p.fr, { gF: [15, -30], gB: [-11, -30], eF: null, eB: null, iF: null, iB: null, flash: 0, rot: 0, x: 0 }); }
  const hx = p.fr ? 2.5 : p.head[0], hy = p.fr ? -72 + (p.fr.y || 0) : p.head[1]; const ox = Math.round(W * 0.42 - hx * sc), oy = Math.round(W * (o.fy || 0.5) - hy * sc);
  const px = new Pix(W, W, ox, oy, sc); px.portrait = sc >= 1.8; px.blk = sc >= 1.8; drawHuman(px, p, L, 0, []); px.finish();
  const c = document.createElement('canvas'); c.width = W; c.height = W; px.toCanvas(c); BUST[key] = c; return c;
}
function speakerBust(name, W, sc, talk, blink) {
  const s = SPEAKER_SRC[name]; if (!s) return null; let D, L, key;
  if (s[0] === 'c') { D = CHARS[s[1]]; let sk = 0; if (S && S.players) { const pl = S.players.find(q => q.cid === s[1]); if (pl) sk = pl.skin; } L = D.skins[sk][1]; key = s[1] + sk; }
  else { D = ENEMIES[s[1]]; L = D.look; key = 'e' + s[1]; }
  const F = L.face || {}; const base = F.mouth || 'smile'; const eyeClosedChar = F.eyes === 'closed';
  return bust(D, L, W, sc, { key, mouth: talk ? (base === 'open' ? 'shout' : 'open') : (base === 'open' ? 'smile' : base), eye: blink && !eyeClosedChar ? 'closed' : undefined, fy: 0.5 });
}
function charIcon(cid, skin, W = 26, form) { const D = CHARS[cid]; const L = form === 'blue' ? MICANCA_BLUE : form === 'gold' ? MICANCA_GOLD : D.skins[skin][1]; return bust(D, L, W, W / 22, { key: 'ic' + cid + skin + (form || ''), fy: 0.55 }); }
// background frame for portraits
function portraitFrame(x, y, W, col, t) { G.fillStyle = '#000'; G.fillRect(x - 2, y - 2, W + 4, W + 4); const g = G.createLinearGradient(0, y, 0, y + W); g.addColorStop(0, `rgb(${col.map(v => Math.round(v * 0.55)).join(',')})`); g.addColorStop(1, '#12081c'); G.fillStyle = g; G.fillRect(x, y, W, W);
  G.save(); G.beginPath(); G.rect(x, y, W, W); G.clip(); G.strokeStyle = `rgba(${col[0]},${col[1]},${col[2]},0.25)`; for (let i = 0; i < 8; i++) { const yy = y + ((i * 9 + t * 30) % W); G.beginPath(); G.moveTo(x, yy); G.lineTo(x + W, yy - 6); G.stroke(); } G.restore(); }
// card art crop: focus on the character (image coords on 480-wide art)
const ART_FOCUS = { CHAPA: [272, 300], CIGANOMAN: [228, 330], 'SIMAO RAPIDO': [200, 340], 'MR DELICIA': [240, 320], VINISHOT: [250, 360], MOSCOW: [240, 330], ABILABA: [240, 320], CHACAL: [240, 340], LELINHO: [240, 330], XIXO: [250, 250], AURA: [240, 260], 'JP FARMADOR': [240, 190], 'BADALO MAN': [236, 336], BUOLHO: [242, 340], MICANCA: [185, 330] };
const ARTC = {};
function cardArt(name, w, h) { const k = name + w + h; if (ARTC[k]) return ARTC[k]; const im = IMG[name]; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  if (im) { const f = ART_FOCUS[name] || [240, 320]; const s = im.width / 480; const cw = 300 * s, ch = cw * h / w; let sx = f[0] * s - cw / 2, sy = f[1] * s - ch * 0.32; sx = clamp(sx, 0, im.width - cw); sy = clamp(sy, 0, im.height - ch); g.drawImage(im, sx, sy, cw, ch, 0, 0, w, h); } else { g.fillStyle = '#3a2a5a'; g.fillRect(0, 0, w, h); }
  ARTC[k] = c; return c; }
