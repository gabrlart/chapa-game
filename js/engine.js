// ===== ENGINE: canvas, input (keyboard / gamepad / touch), audio, save, sprite cache, text =====
const CV = document.getElementById('game'); const G = CV.getContext('2d'); G.imageSmoothingEnabled = false; const RES = 2;
// hi-res sprite frames (res=2) are drawn at their logical size automatically
{ const di = G.drawImage.bind(G); G.drawImage = function (img, a, b) { if (img && img.res === 2 && arguments.length === 3) return di(img, a, b, img.width / 2, img.height / 2); return di.apply(null, arguments); }; }
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)); const rnd = (a, b) => a + Math.random() * (b - a); const lerp = (a, b, t) => a + (b - a) * t;
// ---------- save ----------
let SAVE = { opt: { master: 0.5, music: 0.45, sfx: 0.85, voice: 0.85, av: 2, shake: true, diff: 1 }, cleared: { '1-1': 1, '1-2': 1, '1-3': 1 }, secrets: {}, coins: 500, chains: 0, seenChains: 0 };
try { const s = JSON.parse(localStorage.getItem('chapagame') || 'null'); if (s) SAVE = Object.assign(SAVE, s, { opt: Object.assign(SAVE.opt, { av: 1 }, s.opt || {}) }); } catch (e) { }
function save() { try { localStorage.setItem('chapagame', JSON.stringify(SAVE)); } catch (e) { } }
// ---------- input ----------
const KEYS = {}, KP = {};
addEventListener('keydown', e => { if (!KEYS[e.code]) KP[e.code] = 1; KEYS[e.code] = 1; if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.code)) e.preventDefault(); AUD.unlock(); });
addEventListener('keyup', e => { KEYS[e.code] = 0; });
const KB = { kb1: { u: 'KeyW', d: 'KeyS', l: 'KeyA', r: 'KeyD', a: 'KeyJ', b: 'KeyK', s: 'Space', t: 'KeyT', ro: 'KeyE', st: 'Enter', back: 'Escape' }, kb2: { u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight', a: 'Numpad1', b: 'Numpad2', s: 'Numpad0', t: 'Numpad3', ro: 'Numpad4', st: 'NumpadEnter', back: 'Backspace' } };
let PADS = [], PPREV = [];
const TOUCH = { on: false, x: 0, y: 0, a: 0, b: 0, s: 0, t: 0, st: 0, prev: {} };
function pollInput() { PPREV = PADS; PADS = []; const gp = navigator.getGamepads ? navigator.getGamepads() : []; for (let i = 0; i < 4; i++) { const g = gp && gp[i]; if (!g) { PADS[i] = null; continue; } const ax = g.axes[0] || 0, ay = g.axes[1] || 0, b = k => !!(g.buttons[k] && g.buttons[k].pressed); PADS[i] = { u: ay < -0.45 || b(12), d: ay > 0.45 || b(13), l: ax < -0.45 || b(14), r: ax > 0.45 || b(15), a: b(2), b: b(1), s: b(3), t: b(7), ro: b(0), ok: b(0), st: b(9), back: b(1) }; } }
function inp(dev) {
  if (dev === 'touch') { const T = TOUCH, pv = T.prev; const o = { u: T.y < -0.4, d: T.y > 0.4, l: T.x < -0.4, r: T.x > 0.4, a: T.a, b: T.b, s: T.s, t: T.t, ro: T.ro }; for (const k of ['a', 'b', 's', 't', 'st', 'ro']) o['p' + k] = T[k] && !pv[k]; for (const k of ['u', 'd', 'l', 'r']) o['p' + k] = o[k] && !pv['m' + k]; o.pok = o.pa; o.pback = 0; return o; }
  if (dev.startsWith('kb')) { const d = KB[dev], k = c => !!KEYS[c], p = c => !!KP[c]; const alt = dev === 'kb2'; return { u: k(d.u), d: k(d.d), l: k(d.l), r: k(d.r), a: k(d.a) || (alt && k('Comma')), b: k(d.b) || (alt && k('Period')), s: k(d.s) || (alt && k('Slash')), t: k(d.t) || (alt && k('Quote')), pa: p(d.a) || (alt && p('Comma')), pb: p(d.b) || (alt && p('Period')), ps: p(d.s) || (alt && p('Slash')), pt: p(d.t) || (alt && p('Quote')), pro: p(d.ro), pu: p(d.u), pd: p(d.d), pl: p(d.l), pr: p(d.r), pst: p(d.st), pok: p(d.a) || p(d.st), pback: p(d.back) }; }
  const i = +dev.slice(2), c = PADS[i] || {}, q = PPREV[i] || {}, e = n => !!c[n] && !q[n]; return { u: !!c.u, d: !!c.d, l: !!c.l, r: !!c.r, a: !!c.a, b: !!c.b, s: !!c.s, t: !!c.t, pa: e('a'), pb: e('b'), ps: e('s'), pt: e('t'), pro: e('ro'), pu: e('u'), pd: e('d'), pl: e('l'), pr: e('r'), pst: e('st'), pok: e('ok') || e('a'), pback: e('back') };
}
function devices() { const l = ['kb1', 'kb2']; PADS.forEach((p, i) => p && l.push('gp' + i)); if (TOUCH.on) l.push('touch'); return l; }
function anyP(k) { return devices().some(d => inp(d)[k]); }
function endInput() { for (const k in KP) delete KP[k]; const T = TOUCH; T.prev = { a: T.a, b: T.b, s: T.s, t: T.t, st: T.st, ro: T.ro, mu: T.y < -0.4, md: T.y > 0.4, ml: T.x < -0.4, mr: T.x > 0.4 }; }
// touch controls
function setupTouch() {
  const ui = document.getElementById('touch'); if (!('ontouchstart' in window) && !navigator.maxTouchPoints) return; ui.style.display = 'block'; TOUCH.on = true;
  const stick = document.getElementById('stick'), knob = document.getElementById('knob'); let sid = null, cx = 0, cy = 0;
  stick.addEventListener('touchstart', e => { const t = e.changedTouches[0]; sid = t.identifier; const r = stick.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; e.preventDefault(); AUD.unlock(); }, { passive: false });
  addEventListener('touchmove', e => { for (const t of e.changedTouches) if (t.identifier === sid) { const dx = t.clientX - cx, dy = t.clientY - cy, d = Math.min(50, Math.hypot(dx, dy)), a = Math.atan2(dy, dx); TOUCH.x = Math.cos(a) * d / 50; TOUCH.y = Math.sin(a) * d / 50; knob.style.transform = `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px)`; } }, { passive: false });
  addEventListener('touchend', e => { for (const t of e.changedTouches) if (t.identifier === sid) { sid = null; TOUCH.x = TOUCH.y = 0; knob.style.transform = ''; } });
  for (const b of document.querySelectorAll('[data-k]')) { const k = b.dataset.k; b.addEventListener('touchstart', e => { TOUCH[k] = 1; e.preventDefault(); AUD.unlock(); }, { passive: false }); b.addEventListener('touchend', e => { TOUCH[k] = 0; e.preventDefault(); }, { passive: false }); }
}
// ---------- audio (8-bit synth + files) ----------
// volumes: 0..1 (geral até 1.5) em passos de 5%; ganho = valor² (curva de ouvido). Saves antigos (linear) são convertidos uma vez.
function audOptFix() { const o = SAVE.opt; if (!o) return; const r = v => Math.round(v * 20) / 20; if (o.av !== 2) { o.music = r(Math.sqrt(Math.max(0, o.music ?? 0.2))); o.sfx = r(Math.sqrt(Math.max(0, o.sfx ?? 0.7))); o.master = 0.5; o.voice = 0.85; o.av = 2; } if (o.master == null) o.master = 0.5; if (o.voice == null) o.voice = 0.85; }
const AUD = { ctx: null, master: null, mus: null, sfxG: null, files: {}, cur: null, el: null, seqT: 0, seq: null,
  unlock() { if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; } const C = window.AudioContext || window.webkitAudioContext; if (!C) return; this.ctx = new C(); this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination); this.mus = this.ctx.createGain(); this.mus.connect(this.master); this.sfxG = this.ctx.createGain(); this.sfxG.connect(this.master); this.vol(); for (const n of ['mine_click', 'another_one', 'taco_bell', 'bluethoot', 'fart_slow', 'din', 'discord_not', 'makita', 'kazoo', 'horn', 'impact', 'spray', 'freeze']) this.loadFile(n); },
  vol() { audOptFix(); if (!this.ctx) return; const o = SAVE.opt, c = v => v * v; if (!this.lim) { this.lim = this.ctx.createDynamicsCompressor(); this.lim.threshold.value = -6; this.lim.knee.value = 4; this.lim.ratio.value = 12; this.lim.attack.value = 0.003; this.lim.release.value = 0.15; this.master.disconnect(); this.master.connect(this.lim); this.lim.connect(this.ctx.destination); } if (!this.voG) { this.voG = this.ctx.createGain(); this.voG.connect(this.master); } this.master.gain.value = c(o.master); this.mus.gain.value = c(o.music); this.sfxG.gain.value = c(o.sfx); this.voG.gain.value = c(o.voice); if (this.el) this.el.volume = this.el._routed ? 1 : Math.min(1, c(o.master) * c(o.music)); },
  async loadFile(n) { try { const r = await fetch('assets/sfx/' + n + '.mp3'); this.files[n] = await this.ctx.decodeAudioData(await r.arrayBuffer()); } catch (e) { } },
  file(n, v = 1, rate = 1) { if (!this.ctx || !this.files[n]) return; const s = this.ctx.createBufferSource(); s.buffer = this.files[n]; s.playbackRate.value = rate; const g = this.ctx.createGain(); g.gain.value = v; s.connect(g); g.connect(this.sfxG); s.start(); },
  tone(f, d, type = 'square', v = 0.15, slide = 0, delay = 0, dest) { if (!this.ctx) return; const t = this.ctx.currentTime + delay; const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, f * slide), t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(dest || this.sfxG); o.start(t); o.stop(t + d + 0.02); },
  noise(d, v = 0.2, hp = 800, delay = 0) { if (!this.ctx) return; const t = this.ctx.currentTime + delay; const n = Math.floor(this.ctx.sampleRate * d), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = this.ctx.createBufferSource(); s.buffer = b; const f = this.ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; const g = this.ctx.createGain(); g.gain.value = v; s.connect(f); f.connect(g); g.connect(this.sfxG); s.start(t); },
  // music: real file or chiptune placeholder
  play(name) { if (this.cur === name) return; this.stop(); this.cur = name; if (!name) return; if (MUSIC_FILES[name]) { this.el = new Audio('assets/music/' + MUSIC_FILES[name] + '.mp3'); this.el.loop = true; this.el.volume = Math.min(1, SAVE.opt.master * SAVE.opt.master * SAVE.opt.music * SAVE.opt.music); this.el.play().catch(() => { }); } else this.seq = CHIP[name] || CHIP.stage1; this.seqT = this.ctx ? this.ctx.currentTime + 0.05 : 0; this.step = 0; },
  stop() { if (this.el) { this.el.pause(); this.el = null; } this.seq = null; this.cur = null; },
  update() { if (!this.ctx || !this.seq) return; const S = this.seq, bt = 60 / S.bpm / 2; while (this.seqT < this.ctx.currentTime + 0.12) { const i = this.step % S.len; for (const tr of S.tracks) { const n = tr.n[i % tr.n.length]; if (n === null || n === undefined) continue; if (tr.type === 'noise') this.noiseAt(this.seqT, n); else this.toneAt(this.seqT, midi(n + (S.tr || 0)), bt * (tr.dur || 0.9), tr.type, tr.v || 0.06); } this.step++; this.seqT += bt; } },
  toneAt(t, f, d, type, v) { const o = this.ctx.createOscillator(), g = this.ctx.createGain(); o.type = type; o.frequency.value = f; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0008, t + d); o.connect(g); g.connect(this.mus); o.start(t); o.stop(t + d + 0.02); },
  noiseAt(t, k) { const n = Math.floor(this.ctx.sampleRate * (k ? 0.12 : 0.04)), b = this.ctx.createBuffer(1, n, this.ctx.sampleRate), a = b.getChannelData(0); for (let i = 0; i < n; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / n); const s = this.ctx.createBufferSource(); s.buffer = b; const f = this.ctx.createBiquadFilter(); f.type = k ? 'lowpass' : 'highpass'; f.frequency.value = k ? 300 : 5000; const g = this.ctx.createGain(); g.gain.value = k ? 0.35 : 0.08; s.connect(f); f.connect(g); g.connect(this.mus); s.start(t); },
};
const midi = n => 440 * Math.pow(2, (n - 69) / 12);
const MUSIC_FILES = { menu: 'menu' };
// chiptune placeholders: patterns of 16/32 steps (null = rest), K=1 kick 0 hat
function pat(s) { return s.split(' ').map(x => x === '.' ? null : +x); }
const CHIP = {
  stage1: { bpm: 140, len: 32, tracks: [{ type: 'square', v: 0.05, n: pat('64 . 67 . 71 . 69 67 64 . 67 . 72 . 71 69 62 . 66 . 69 . 67 66 62 . 64 . 66 . 67 69') }, { type: 'triangle', v: 0.12, dur: 1.6, n: pat('40 . 40 . 40 . 40 . 36 . 36 . 36 . 36 . 38 . 38 . 38 . 38 . 43 . 43 . 42 . 42 .') }, { type: 'noise', n: pat('1 0 . 0 1 0 . 0 1 0 . 0 1 0 1 0') }] },
  stage2: { bpm: 150, len: 32, tracks: [{ type: 'square', v: 0.05, n: pat('69 . 72 74 76 . 74 72 69 . 67 . 64 . 67 69 69 . 72 74 76 . 79 76 74 . 72 . 74 . . .') }, { type: 'sawtooth', v: 0.04, dur: 1.6, n: pat('45 . 45 45 . 45 45 . 41 . 41 41 . 41 41 . 43 . 43 43 . 43 43 . 40 . 40 40 . 40 40 .') }, { type: 'noise', n: pat('1 0 0 0 1 0 1 0') }] },
  stage3: { bpm: 128, len: 32, tracks: [{ type: 'square', v: 0.045, n: pat('57 . . 60 . . 64 . 63 . . 60 . . 57 . 55 . . 58 . . 62 . 60 . 58 . 55 . . .') }, { type: 'triangle', v: 0.13, dur: 1.8, n: pat('33 . 33 . 33 . 33 . 31 . 31 . 31 . 31 . 29 . 29 . 29 . 29 . 28 . 28 . 31 . 31 .') }, { type: 'noise', n: pat('1 . 0 . 1 1 0 . ') }] },
  boss: { bpm: 168, len: 16, tracks: [{ type: 'square', v: 0.05, n: pat('64 67 70 67 64 67 70 73 62 65 68 65 62 65 68 71') }, { type: 'sawtooth', v: 0.05, dur: 0.9, n: pat('40 40 52 40 40 40 52 40 38 38 50 38 38 38 50 38') }, { type: 'noise', n: pat('1 0 1 0 1 0 1 1') }] },
  shop: { bpm: 110, len: 16, tracks: [{ type: 'square', v: 0.04, n: pat('72 . 76 . 79 . 76 . 74 . 77 . 81 . 77 .') }, { type: 'triangle', v: 0.1, dur: 1.4, n: pat('48 . . . 55 . . . 50 . . . 53 . . .') }] },
  map: { bpm: 120, len: 32, tracks: [{ type: 'square', v: 0.045, n: pat('72 . 74 . 76 . 79 . 76 . 74 . 72 . 69 . 71 . 72 . 74 . 76 . 74 . 72 . . .') }, { type: 'triangle', v: 0.11, dur: 1.6, n: pat('48 . 55 . 48 . 55 . 45 . 52 . 45 . 52 . 41 . 48 . 41 . 48 . 43 . 50 . 43 . 50 .') }, { type: 'noise', n: pat('1 . 0 . 1 . 0 0') }] },
  mini: { bpm: 132, len: 16, tracks: [{ type: 'square', v: 0.05, n: pat('72 72 79 79 81 81 79 . 77 77 76 76 74 74 72 .') }, { type: 'triangle', v: 0.12, dur: 1.2, n: pat('48 . 48 . 53 . 48 . 53 . 48 . 55 . 48 .') }, { type: 'noise', n: pat('1 0 0 0') }] },
  victory: { bpm: 150, len: 16, tracks: [{ type: 'square', v: 0.06, n: pat('72 76 79 84 . 84 . 84 83 . 81 . 79 . . .') }, { type: 'triangle', v: 0.12, n: pat('48 . 52 . 55 . 60 . 55 . 53 . 48 . . .') }] },
};
// 8-bit sfx bank
const SFX = {
  sel() { AUD.file('mine_click', 0.7) || AUD.tone(880, 0.05, 'square', 0.08); }, ok() { AUD.tone(660, 0.06, 'square', 0.1); AUD.tone(990, 0.08, 'square', 0.1, 0, 0.06); }, back() { AUD.tone(440, 0.08, 'square', 0.08, 0.5); },
  punch() { AUD.noise(0.06, 0.25, 1200); AUD.tone(180, 0.08, 'square', 0.12, 0.5); }, hit() { AUD.noise(0.09, 0.3, 600); AUD.tone(120, 0.12, 'square', 0.15, 0.4); }, heavy() { AUD.noise(0.2, 0.4, 200); AUD.tone(90, 0.25, 'square', 0.2, 0.3); },
  shot() { AUD.noise(0.08, 0.3, 2000); AUD.tone(700, 0.08, 'square', 0.08, 0.2); }, slash() { AUD.noise(0.12, 0.18, 3000); AUD.tone(1200, 0.1, 'sawtooth', 0.05, 0.3); }, magic() { AUD.tone(500, 0.18, 'triangle', 0.12, 2.2); AUD.tone(750, 0.18, 'square', 0.04, 2.2); },
  zap() { for (let i = 0; i < 4; i++) AUD.tone(rnd(800, 1600), 0.04, 'square', 0.06, 0.6, i * 0.03); }, boom() { AUD.noise(0.5, 0.45, 80); AUD.tone(60, 0.5, 'square', 0.2, 0.3); }, coin() { AUD.tone(988, 0.06, 'square', 0.08); AUD.tone(1319, 0.12, 'square', 0.08, 0, 0.06); },
  heal() { [523, 659, 784, 1047].forEach((f, i) => AUD.tone(f, 0.1, 'triangle', 0.1, 0, i * 0.06)); }, ult() { AUD.tone(220, 0.6, 'sawtooth', 0.08, 4); AUD.noise(0.6, 0.15, 400); }, box() { AUD.noise(0.15, 0.3, 300); AUD.tone(150, 0.1, 'square', 0.1, 0.6); },
  down() { AUD.tone(300, 0.4, 'square', 0.1, 0.25); }, warn() { AUD.tone(1000, 0.08, 'square', 0.06); AUD.tone(1000, 0.08, 'square', 0.06, 0, 0.12); }, step() { AUD.noise(0.03, 0.05, 1500); },
  voice(pitch) { AUD.tone(pitch * rnd(0.92, 1.1), 0.05, 'square', 0.05); },
};
// ---------- sprite cache ----------
const SPR = {};
// recorta o quadro só na área desenhada: menos memória e desenho bem mais leve
function cropPix(px, W, H, ox, oy) { const a = px.c; let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0; y < H; y++) { const r = y * W; for (let x = 0; x < W; x++) if (a[r + x] >= 0) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } }
  const c = document.createElement('canvas'); c.res = RES; if (x1 < 0) { c.width = c.height = 2; c.ox = c.nox = ox; c.oy = c.noy = oy; return c; } x0 = Math.max(0, x0 - 2) & ~1; y0 = Math.max(0, y0 - 2) & ~1; x1 = Math.min(W - 1, x1 + 2); y1 = Math.min(H - 1, y1 + 2);
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1; c.width = cw; c.height = ch; const ctx = c.getContext('2d'), id = ctx.createImageData(cw, ch), d = id.data;
  for (let y = 0; y < ch; y++) { const r = (y + y0) * W + x0, o = y * cw; for (let x = 0; x < cw; x++) { const v = a[r + x]; if (v < 0) continue; const q = (o + x) * 4; d[q] = v >> 16 & 255; d[q + 1] = v >> 8 & 255; d[q + 2] = v & 255; d[q + 3] = 255; } }
  ctx.putImageData(id, 0, 0); c.ox = ox - x0 / RES; c.oy = oy - y0 / RES; c.nox = ox - x0; c.noy = oy - y0; return c; }
function frameOf(D, look, an, t, key, sizeMul = 1) {
  const A = D.anims[an] || D.anims.idle; const n = Math.max(1, Math.round(A.dur * A.fps)); let i = Math.floor(t * A.fps); i = A.loop ? ((i % n) + n) % n : Math.min(n - 1, Math.max(0, i));
  const k = key + (sizeMul !== 1 ? '@' + sizeMul.toFixed(2) : '') + '|' + an + '|' + i; let c = SPR[k]; if (c) return c;
  const sc = (D.size || 1) * sizeMul, fr = D.front; const w = Math.ceil((fr ? 200 : 170) * sc), h = Math.ceil((fr ? 270 : 150) * sc), ox = Math.round((fr ? 100 : 70) * sc), oy = Math.round((fr ? 250 : 138) * sc);
  const [p, fx] = A.f(i / A.fps); const px = new Pix(w * RES, h * RES, ox * RES, oy * RES, sc * RES); px.blk = true; drawHuman(px, p, look, i / A.fps, fx); px.finish(look && look.ol);
  c = document.createElement('canvas'); c.width = w * RES; c.height = h * RES; px.toCanvas(c); c.ox = ox; c.oy = oy; c.res = RES; SPR[k] = c; return c;
}
function animDone(D, an, t) { const A = D.anims[an]; return !A || (!A.loop && t >= A.dur); }
// ---------- text ----------
function T(s, x, y, col = '#fff', sz = 8, al = 'left', sh = '#000') { G.font = `${sz}px "Press Start 2P", monospace`; G.textAlign = al; G.textBaseline = 'top'; if (sh) { G.fillStyle = sh; G.fillText(s, x + 1, y + 1); } G.fillStyle = col; G.fillText(s, x, y); }
function TW(s, x, y, w, col = '#fff', sz = 8, lh = 12) { G.font = `${sz}px "Press Start 2P", monospace`; const words = s.split(' '); let line = '', yy = y; for (const wd of words) { const tst = line + wd + ' '; if (G.measureText(tst).width > w && line) { T(line, x, yy, col, sz); line = wd + ' '; yy += lh; } else line = tst; } T(line, x, yy, col, sz); return yy + lh; }
function box(x, y, w, h, fill = '#1c1230', bd = '#ffd23a') { G.fillStyle = '#000'; G.fillRect(x + 2, y + 2, w, h); G.fillStyle = fill; G.fillRect(x, y, w, h); G.fillStyle = bd; G.fillRect(x, y, w, 2); G.fillRect(x, y + h - 2, w, 2); G.fillRect(x, y, 2, h); G.fillRect(x + w - 2, y, 2, h); }
function glow(x, y, r, col, a = 0.5) { if (a <= 0) return; G.save(); G.globalCompositeOperation = 'lighter'; const g = G.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${col[0]},${col[1]},${col[2]},${a})`); g.addColorStop(1, `rgba(${col[0]},${col[1]},${col[2]},0)`); G.fillStyle = g; G.fillRect(x - r, y - r, r * 2, r * 2); G.restore(); }
const IMG = {}; const IMG_NAMES = ['CHAPA', 'CIGANOMAN', 'SIMAO RAPIDO', 'MR DELICIA', 'VINISHOT', 'BADALO MAN', 'BUOLHO', 'MICANCA', 'MOSCOW', 'ABILABA', 'CHACAL', 'LELINHO', 'XIXO', 'AURA', 'JP FARMADOR'];
function loadImages() { return Promise.all(IMG_NAMES.map(n => new Promise(r => { const i = new Image(); i.onload = () => { IMG[n] = i; r(); }; i.onerror = r; i.src = 'assets/img/' + n.replace(/ /g, '_') + '.jpg'; }))); }
// pixelated portrait crop
const PORT = {};
function portrait(name, w, h, fy = 0.18) { const k = name + w + h; if (PORT[k]) return PORT[k]; const im = IMG[name]; const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); if (im) { const sw = im.width * 0.62, sh = sw * h / w; g.drawImage(im, (im.width - sw) / 2, im.height * fy, sw, sh, 0, 0, w, h); } else { g.fillStyle = '#3a2a5a'; g.fillRect(0, 0, w, h); } PORT[k] = c; return c; }
