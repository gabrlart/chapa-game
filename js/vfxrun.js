// ===== VFX runner: hosts the Sprite Fusion effects on the 480x270 pixel buffer =====
// Effects work in "world" units = 2 x game pixels (their PX = 2). Buffer pixel == game pixel.
const FXR = {
  list: [], seed: 1, cam: 0, hooks: { shake: k => { }, flash: (k, rgb) => { } },
  W: 480, H: 270, cv: null, g: null, cvL: null, gL: null, img: null, imgL: null, col: null, lig: null,
  init(w = 480, h = 270) { this.W = w; this.H = h; this.cv = document.createElement('canvas'); this.cv.width = w; this.cv.height = h; this.g = this.cv.getContext('2d'); this.cvL = document.createElement('canvas'); this.cvL.width = w; this.cvL.height = h; this.gL = this.cvL.getContext('2d');
    this.img = this.g.createImageData(w, h); this.imgL = this.gL.createImageData(w, h); this.col = new Uint32Array(this.img.data.buffer); this.lig = new Uint32Array(this.imgL.data.buffer); },
  // spawn: name of VFX module, options in GAME pixels (x,y,ground,from,to,area,radius auto-converted)
  spawn(name, o = {}, meta = {}) { if (!VFX[name]) return null; const W = v => v * 2; const q = Object.assign({}, o); q.seed = q.seed || (this.seed = (this.seed * 16807) % 2147483647 || 7);
    for (const k of ['x', 'y', 'top', 'radius', 'distance', 'to', 'width', 'reach', 'spacing']) if (typeof q[k] === 'number') q[k] = W(q[k]);
    if (typeof q.ground === 'number') q.ground = W(q.ground); if (q.from) q.from = q.from.map(W); if (Array.isArray(q.to)) q.to = q.to.map(p => Array.isArray(p) ? p.map(W) : W(p)); if (q.area) q.area = { x: W(q.area.x), y: W(q.area.y), w: W(q.area.w), h: W(q.area.h) }; if (q.box) q.box = q.box.map(W);
    q.shake = q.shake || (k => this.hooks.shake(k)); q.flash = q.flash || ((k, rgb) => this.hooks.flash(k, rgb));
    let e; try { e = VFX[name](q); } catch (err) { console.warn('vfx', name, err); return null; }
    const h = { e, name, t: 0, life: meta.life || 99, world: meta.world !== false, follow: meta.follow, persistent: !!meta.persistent, layer: meta.layer || 'both' }; this.list.push(h); return h; },
  update(dt) { for (const h of this.list) { h.t += dt; try { h.e.update(dt); } catch (err) { h.dead = 1; } } this.list = this.list.filter(h => !h.dead && h.t < h.life && !(h.e.done && h.e.done())); },
  clear() { this.list = []; },
  // draw one layer ('back' | 'front') onto ctx, camera in game px
  draw(ctx, camX, layer) { if (!this.list.length) return; if (!this.cv) this.init(); this.col.fill(0); this.lig.fill(0xff000000 & 0); let any = false;
    for (const h of this.list) { if (h.layer !== 'both' && h.layer !== layer) continue; const f = { w: this.W, h: this.H, ox: h.world ? Math.round(camX) : 0, oy: 0, color: this.col, light: this.lig }; try { h.e.draw(f, layer); any = true; } catch (err) { h.dead = 1; } }
    if (!any) return; this.g.putImageData(this.img, 0, 0); this.gL.putImageData(this.imgL, 0, 0); ctx.drawImage(this.cv, 0, 0); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(this.cvL, 0, 0); ctx.restore(); },
};
// silhouette helper for effects that crawl along a sprite (lightning crackle, ice freeze...)
function frameSil(f0, x, y, face) { let f = f0; if (f0.res === 2) { if (!f0.half) { const c = document.createElement('canvas'); c.width = f0.width / 2; c.height = f0.height / 2; c.getContext('2d').drawImage(f0, 0, 0, c.width, c.height); c.ox = f0.ox; c.oy = f0.oy; f0.half = c; } f = f0.half; } if (!f.u32) { const g = f.getContext('2d'); f.u32 = new Uint32Array(g.getImageData(0, 0, f.width, f.height).data.buffer); if (true) { const w = f.width, h = f.height, m = new Uint32Array(w * h); for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) m[yy * w + (w - 1 - xx)] = f.u32[yy * w + xx]; f.u32m = m; } }
  return { x: Math.round(face > 0 ? x - f.ox : x - (f.width - f.ox)), y: Math.round(y - f.oy), w: f.width, h: f.height, data: face > 0 ? f.u32 : f.u32m }; }
