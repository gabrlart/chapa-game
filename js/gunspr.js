// Guns Update pack sprites blitted into the character pixel rasters (replace drawn pistols/revolvers)
function goldOf(c) { const r = c >> 16 & 255, g = c >> 8 & 255, b = c & 255; if (Math.abs(r - g) > 40 || Math.abs(g - b) > 40) return c; const l = (r + g + b) / 3 / 255; return (Math.min(255, 90 + l * 200) << 16) | (Math.min(255, 60 + l * 170) << 8) | Math.min(255, 10 + l * 60); }
function blitGun(px, name, h, a, o) { const G = GUNSPR[name]; const T = rotT(h, a); const k = G.k * (o.gscale || 1); const n = Math.max(1, Math.ceil(k * px.sc)); const st = 1 / n;
  px.order = (px.order || 0) + 1;
  for (const [x, y, c] of G.p) { const col = o.gold ? goldOf(c) : c; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const q = T((x + i * st) * k, (y + j * st) * k); px.put(q[0], q[1], col, 'gun', 0); } }
  return T; }
ITEMS.pistol = function (px, h, a, o) { const T = blitGun(px, 'glock', h, a, o); if (o.flash) muzzle(px, T, 10, o.flash); };
ITEMS.revolver = function (px, h, a, o) { const T = blitGun(px, 'rev', h, a, o); if (o.flash) muzzle(px, T, 12, o.flash); };
ITEMS.ak = function (px, h, a, o) { const T = blitGun(px, 'ak', h, a, o); if (o.flash) muzzle(px, T, 13, o.flash); };
ITEMS.bazooka = function (px, h, a, o) { blitGun(px, 'baz', h, a, o); };
