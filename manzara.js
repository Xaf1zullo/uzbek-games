"use strict";
// Uchar ketmon: hududlar manzarasi. Har hudud qatlamlari bir marta chizilib xotirada saqlanadi,
// o'yin paytida faqat tayyor rasmlar suriladi. Tashqi rasm fayllari kerak emas.
const MANZARA = (() => {
const W = 1600, G = 747, GY = 708, TAU = Math.PI * 2, INK = "#2b1b14";

// ---------- yordamchilar ----------
let R = Math.random;
function seed(s) { R = () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const rr = (a, b) => a + R() * (b - a);
const pick = a => a[Math.floor(R() * a.length)];
function mk(w, h, fn) { const c = document.createElement("canvas"); c.width = Math.ceil(w); c.height = Math.ceil(h); fn(c.getContext("2d"), w, h); return c; }
const rgb = h => [1, 3, 5].map(i => parseInt(h.substr(i, 2), 16));
function mix(a, b, t) { const x = rgb(a), y = rgb(b); return "#" + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join(""); }
const lit = (c, t) => mix(c, "#fff6dc", t), dim = (c, t) => mix(c, "#1d1838", t);
const rgba = (h, a) => "rgba(" + rgb(h).join(",") + "," + a + ")";
function lin(c, x0, y0, x1, y1, stops) { const g = c.createLinearGradient(x0, y0, x1, y1); stops.forEach((s, i) => Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (stops.length - 1), s)); return g; }
function poly(c, p, fill, stroke, lw) { c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); } }
function box(c, x, y, w, h, fill, stroke, lw) { c.fillStyle = fill; c.fillRect(x, y, w, h); if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.strokeRect(x, y, w, h); } }
function disc(c, x, y, rx, ry, fill) { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); c.fill(); }
function line(c, p, col, lw) { c.strokeStyle = col; c.lineWidth = lw; c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.stroke(); }
// silindr soyasi: chapdan yorug', o'ngda soya
const round = (c, x, w, col) => lin(c, x, 0, x + w, 0, [[0, dim(col, .12)], [.22, lit(col, .3)], [.5, col], [1, dim(col, .42)]]);
// choksiz qatlam: chetdan chiqqan narsa ikkinchi chetdan ham chiziladi
function wrap(w, x, m, fn) { const keep = R, s = R() * 1e9 | 0; [x, x < m ? x + w : null, x > w - m ? x - w : null].forEach(v => { if (v !== null) { seed(s); fn(v); } }); R = keep; }

// ---------- naqshlar ----------
function pat(c, kind, a, b, d, s) {
  s = s || 1;
  const t = mk(24, 24, x => {
    x.fillStyle = a; x.fillRect(0, 0, 24, 24);
    if (kind === "girih") {
      x.fillStyle = b;
      x.fillRect(5, 5, 14, 14); x.save(); x.translate(12, 12); x.rotate(Math.PI / 4); x.fillRect(-7, -7, 14, 14); x.restore();
      x.strokeStyle = b; x.lineWidth = 1.6; x.strokeRect(0, 0, 24, 24);
      disc(x, 12, 12, 3.6, 3.6, d);
    } else if (kind === "romb") {
      poly(x, [[12, 1], [23, 12], [12, 23], [1, 12]], b); poly(x, [[12, 7], [17, 12], [12, 17], [7, 12]], d);
    } else if (kind === "brick") {
      x.fillStyle = b; x.fillRect(0, 11, 24, 1.6); x.fillRect(0, 23, 24, 1); x.fillRect(5, 0, 1.4, 11); x.fillRect(17, 12, 1.4, 11);
      x.fillStyle = d; x.fillRect(7, 1, 10, 3);
    } else if (kind === "zig") {
      x.strokeStyle = b; x.lineWidth = 4; for (let y = -12; y < 36; y += 12) { x.beginPath(); x.moveTo(0, y); x.lineTo(12, y + 10); x.lineTo(24, y); x.stroke(); }
      x.strokeStyle = d; x.lineWidth = 1.5; for (let y = -12; y < 36; y += 12) { x.beginPath(); x.moveTo(0, y + 5); x.lineTo(12, y + 15); x.lineTo(24, y + 5); x.stroke(); }
    } else if (kind === "gul") {
      for (let i = 0; i < 6; i++) disc(x, 12 + Math.cos(i * TAU / 6) * 5.5, 12 + Math.sin(i * TAU / 6) * 5.5, 3.6, 3.6, b);
      disc(x, 12, 12, 3, 3, d);
    } else if (kind === "yoy") {
      x.strokeStyle = b; x.lineWidth = 2.4; [0, 12].forEach((y, k) => { for (let i = -1; i < 3; i++) { x.beginPath(); x.arc(i * 12 + k * 6, y + 12, 6, Math.PI, 0); x.stroke(); } });
      x.fillStyle = d; x.fillRect(11, 8, 2, 3);
    }
  });
  const p = c.createPattern(t, "repeat"); if (p.setTransform) p.setTransform(new DOMMatrix([s, 0, 0, s, 0, 0]));
  return p;
}

// ---------- o'simliklar ----------
function crown(c, x, y, rx, ry, col, n) {
  n = n || 16;
  const pts = []; for (let i = 0; i < n; i++) { const a = R() * TAU, d = Math.sqrt(R()) * .82; pts.push([x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, rr(.26, .42)]); }
  const s = Math.min(rx, ry);
  pts.forEach(p => disc(c, p[0] + 2, p[1] + 4, p[2] * s + 3, p[2] * s + 3, dim(col, .5)));
  pts.forEach(p => disc(c, p[0], p[1], p[2] * s, p[2] * s, dim(col, .14)));
  pts.forEach(p => { if (p[1] < y + ry * .35) disc(c, p[0] - s * .07, p[1] - s * .1, p[2] * s * .74, p[2] * s * .68, lit(col, .12)); });
  pts.forEach(p => { if (p[1] < y && p[0] < x + rx * .4) disc(c, p[0] - s * .12, p[1] - s * .17, p[2] * s * .4, p[2] * s * .32, lit(col, .34)); });
  for (let i = 0; i < n * 2; i++) { const a = R() * TAU, d = Math.sqrt(R()) * .95; disc(c, x + Math.cos(a) * rx * d, y + Math.sin(a) * ry * d, 2.4, 1.7, i % 2 ? lit(col, .4) : dim(col, .3)); }
}
function trunk(c, x, base, h, w, col) { poly(c, [[x - w * .8, base], [x - w * .4, base - h], [x + w * .4, base - h], [x + w * .9, base]], lin(c, x - w, 0, x + w, 0, [lit(col, .2), dim(col, .4)]), dim(col, .6), 1.5); }
function tree(c, x, base, h, col, kind) {
  disc(c, x + h * .08, base, h * .28, h * .035, "rgba(20,24,40,.22)");
  if (kind === "terak") { trunk(c, x, base, h * .3, h * .025 + 2, "#6b4a30"); for (let i = 0; i < 5; i++) crown(c, x, base - h * (.24 + i * .16), h * (.115 - i * .014), h * .13, col, 8); return; }
  if (kind === "archa") {
    trunk(c, x, base, h * .2, h * .04 + 2, "#5d3f28");
    for (let i = 0; i < 6; i++) {
      const y = base - h * (.1 + i * .145), w = h * (.27 - i * .039), hh = h * .24, p = [[x, y - hh]];
      for (let k = 0; k <= 8; k++) p.push([x + w - k * w / 4, y + (k % 2 ? -h * .035 : rr(0, h * .025))]);
      poly(c, p, lin(c, x - w, 0, x + w, 0, [lit(col, .22), col, dim(col, .45)]), dim(col, .55), 1.4);
      for (let k = 0; k < 7; k++) { const q = rr(-.75, .5); line(c, [[x + q * w * .8, y - hh * .3 - R() * 6], [x + q * w * .8 - 5, y - hh * .12]], lit(col, .35), 1.4); }
    }
    return;
  }
  if (kind === "tol") {
    trunk(c, x, base, h * .55, h * .05 + 2, "#6b4a30"); crown(c, x, base - h * .7, h * .32, h * .2, col, 14);
    for (let i = 0; i < 26; i++) { const dx = (i / 25 - .5) * h * .8, y0 = base - h * (.72 - Math.abs(dx) / h * .3); c.strokeStyle = i % 3 ? (i % 2 ? dim(col, .15) : col) : lit(col, .3); c.lineWidth = 3; c.beginPath(); c.moveTo(x + dx * .8, y0); c.quadraticCurveTo(x + dx * 1.1, y0 + h * .2, x + dx * 1.08, y0 + h * rr(.3, .5)); c.stroke(); }
    return;
  }
  trunk(c, x, base, h * .5, h * .045 + 2, "#6b4a30");
  line(c, [[x, base - h * .38], [x - h * .13, base - h * .55]], "#5a3d28", h * .025 + 1);
  line(c, [[x, base - h * .36], [x + h * .13, base - h * .52]], "#4b3222", h * .025 + 1);
  crown(c, x, base - h * .66, h * .34, h * .29, col, 20);
}
const bush = (c, x, base, w, col) => crown(c, x, base - w * .22, w * .5, w * .28, col, 10);
function flower(c, x, y, r, col) { for (let i = 0; i < 5; i++) disc(c, x + Math.cos(i * TAU / 5 - 1.57) * r * .7, y + Math.sin(i * TAU / 5 - 1.57) * r * .7, r * .55, r * .55, i > 2 ? dim(col, .14) : col); disc(c, x, y, r * .4, r * .4, "#ffd75e"); }
function tuft(c, x, y, h, col, n) { for (let i = 0; i < (n || 5); i++) { const dx = (i - (n || 5) / 2) * h * .16; c.strokeStyle = i % 2 ? lit(col, .2) : dim(col, .2); c.lineWidth = 2.2; c.beginPath(); c.moveTo(x + dx * .5, y); c.quadraticCurveTo(x + dx * .7, y - h * .6, x + dx * 1.8, y - h * rr(.7, 1)); c.stroke(); } }
function reeds(c, x, base, h, n) { for (let i = 0; i < n; i++) { const dx = rr(-h * .35, h * .35), hh = h * rr(.65, 1), lean = rr(-8, 12); c.strokeStyle = i % 2 ? "#5d7c3a" : "#7c9a4c"; c.lineWidth = 3; c.beginPath(); c.moveTo(x + dx, base); c.quadraticCurveTo(x + dx, base - hh * .6, x + dx + lean, base - hh); c.stroke(); if (i % 2) { c.save(); c.translate(x + dx + lean, base - hh); c.rotate(.12); disc(c, 0, 0, 4, 12, "#6d4425"); disc(c, -1, -2, 1.6, 8, "#96633a"); c.restore(); } } }

// ---------- me'morchilik ----------
function arch(c, cx, base, w, h) { c.beginPath(); c.moveTo(cx - w / 2, base); c.lineTo(cx - w / 2, base - h * .56); c.bezierCurveTo(cx - w / 2, base - h * .82, cx - w * .2, base - h * .92, cx, base - h); c.bezierCurveTo(cx + w * .2, base - h * .92, cx + w / 2, base - h * .82, cx + w / 2, base - h * .56); c.lineTo(cx + w / 2, base); c.closePath(); }
function wall(c, x, y, w, h, col, brick) {
  box(c, x, y, w, h, lin(c, x, y, x + w * .2, y + h, [lit(col, .22), col, dim(col, .2)]));
  if (brick !== false) { c.save(); c.globalAlpha = .28; c.fillStyle = pat(c, "brick", col, dim(col, .35), lit(col, .3), .8); c.fillRect(x, y, w, h); c.restore(); }
  c.strokeStyle = dim(col, .55); c.lineWidth = 2; c.strokeRect(x, y, w, h);
}
function finial(c, x, y, s) { box(c, x - s * .07, y - s, s * .14, s, "#c9952b"); [[.0, .2], [.42, .15], [.75, .1]].forEach(q => { disc(c, x, y - s * q[0] - s * .1, s * q[1], s * q[1], "#8a5a12"); disc(c, x - s * .03, y - s * q[0] - s * .13, s * q[1] * .78, s * q[1] * .78, "#ffd968"); }); }
function dome(c, cx, y, r, col, tile, ribs) {
  const dh = r * .42;
  box(c, cx - r * .84, y - dh, r * 1.68, dh, round(c, cx - r * .84, r * 1.68, "#e0c190"));
  c.fillStyle = tile; c.fillRect(cx - r * .84, y - dh * .78, r * 1.68, dh * .52);
  box(c, cx - r * .84, y - dh, r * 1.68, dh, lin(c, cx - r, 0, cx + r, 0, ["rgba(255,250,220,.25)", "rgba(255,250,220,0)", "rgba(24,18,52,.42)"]), dim(col, .6), 2);
  const b = y - dh, p = new Path2D();
  p.moveTo(cx - r * .88, b); p.bezierCurveTo(cx - r * 1.14, b - r * .5, cx - r * .72, b - r * 1.06, cx, b - r * 1.42); p.bezierCurveTo(cx + r * .72, b - r * 1.06, cx + r * 1.14, b - r * .5, cx + r * .88, b); p.closePath();
  c.fillStyle = lin(c, cx - r, 0, cx + r, 0, [[0, dim(col, .1)], [.27, lit(col, .45)], [.52, col], [1, dim(col, .5)]]); c.fill(p);
  c.save(); c.clip(p);
  if (ribs !== false) for (let i = -5; i <= 5; i++) { const q = Math.sin(i / 5.5 * 1.5); c.strokeStyle = i < 0 ? dim(col, .28) : dim(col, .55); c.lineWidth = r * .035 + .8; c.beginPath(); c.moveTo(cx + q * r * .9, b); c.bezierCurveTo(cx + q * r * 1.14, b - r * .5, cx + q * r * .72, b - r * 1.06, cx, b - r * 1.42); c.stroke(); c.strokeStyle = rgba(lit(col, .6), .45); c.lineWidth = r * .02 + .5; c.beginPath(); c.moveTo(cx + q * r * .9 - r * .04, b); c.bezierCurveTo(cx + q * r * 1.14 - r * .04, b - r * .5, cx + q * r * .72 - r * .03, b - r * 1.06, cx, b - r * 1.42); c.stroke(); }
  disc(c, cx - r * .4, b - r * .55, r * .12, r * .32, "rgba(255,255,255,.32)");
  c.restore();
  c.strokeStyle = dim(col, .65); c.lineWidth = 2; c.stroke(p);
  finial(c, cx, b - r * 1.38, r * .34);
}
function minaret(c, x, top, w, base, col, bands, cap) {
  const k = .72, at = y => { const t = (y - top) / (base - top); return w * (k + (1 - k) * t) / 2; };
  poly(c, [[x - at(base), base], [x - at(top), top], [x + at(top), top], [x + at(base), base]], round(c, x - w / 2, w, col), dim(col, .6), 2);
  c.save(); c.beginPath(); c.moveTo(x - at(base), base); c.lineTo(x - at(top), top); c.lineTo(x + at(top), top); c.lineTo(x + at(base), base); c.clip();
  const n = bands.length, step = (base - top) / n;
  bands.forEach((b, i) => { if (!b) return; const y = top + i * step; c.fillStyle = b; c.fillRect(x - w, y + step * .12, w * 2, step * .72); c.fillStyle = rgba(dim(col, .5), .5); c.fillRect(x - w, y + step * .1, w * 2, 2); c.fillRect(x - w, y + step * .84, w * 2, 2); });
  c.fillStyle = lin(c, x - w / 2, 0, x + w / 2, 0, [[0, "rgba(20,14,44,.12)"], [.25, "rgba(255,248,220,.32)"], [.5, "rgba(255,248,220,0)"], [1, "rgba(20,14,44,.5)"]]); c.fillRect(x - w, top, w * 2, base - top); c.restore();
  const cw = at(top);
  poly(c, [[x - cw, top], [x - cw * 1.42, top - w * .24], [x + cw * 1.42, top - w * .24], [x + cw, top]], round(c, x - cw * 1.4, cw * 2.8, col), dim(col, .6), 2);
  const ly = top - w * .24;
  box(c, x - cw * 1.1, ly - w * .42, cw * 2.2, w * .42, round(c, x - cw * 1.1, cw * 2.2, dim(col, .25)), dim(col, .6), 2);
  for (let i = 0; i < 3; i++) { arch(c, x + (i - 1) * cw * .72, ly, cw * .5, w * .34); c.fillStyle = "#2b2140"; c.fill(); }
  c.beginPath(); c.moveTo(x - cw * 1.25, ly - w * .42); c.bezierCurveTo(x - cw * 1.2, ly - w * .8, x - cw * .4, ly - w * .92, x, ly - w * 1.02); c.bezierCurveTo(x + cw * .4, ly - w * .92, x + cw * 1.2, ly - w * .8, x + cw * 1.25, ly - w * .42); c.closePath();
  c.fillStyle = round(c, x - cw * 1.2, cw * 2.4, cap); c.fill(); c.strokeStyle = dim(cap, .6); c.lineWidth = 2; c.stroke(); finial(c, x, ly - w, w * .2);
}
// peshtoq: baland to'rtburchak ravoq
function iwan(c, x, y, w, h, o) {
  const base = y + h, cx = x + w / 2, m = w * .07;
  wall(c, x, y, w, h, o.col);
  c.fillStyle = o.t1; c.fillRect(x + m * .5, y + m * .5, w - m, h - m * .5);
  box(c, x + m * 1.5, y + m * 1.6, w - m * 3, h - m * 1.6, dim(o.col, .05), dim(o.col, .5), 1.5);
  c.fillStyle = o.t2; c.fillRect(x + m * 2, y + m * 2.1, w - m * 4, h - m * 2.1);
  box(c, x + m * 2, y + m * 2.1, w - m * 4, h * .1, o.band || "#17417e", "#ffd75e", 1.5);
  for (let i = 0; i < 9; i++) { const q = x + m * 2.6 + i * (w - m * 5.2) / 8; line(c, [[q, y + m * 2.1 + h * .078], [q + 3, y + m * 2.1 + h * .03], [q + 7, y + m * 2.1 + h * .06]], "#fff4cf", 1.6); }
  const aw = w * .6, ah = h * .72;
  arch(c, cx, base, aw + m, ah + m * .7); c.fillStyle = "#ffd75e"; c.fill(); c.strokeStyle = dim(o.col, .6); c.lineWidth = 1.5; c.stroke();
  arch(c, cx, base, aw, ah); c.fillStyle = lin(c, 0, base - ah, 0, base, [o.deep || "#173a63", mix(o.deep || "#173a63", o.col, .45), o.col]); c.fill();
  c.save(); arch(c, cx, base, aw, ah); c.clip();
  for (let i = -4; i <= 4; i++) line(c, [[cx, base - ah], [cx + i * aw * .16, base - ah * .5]], rgba("#ffe7a8", .35), 1.5);
  c.fillStyle = "rgba(20,14,44,.35)"; c.beginPath(); c.moveTo(cx + aw * .5, base); c.lineTo(cx + aw * .5, base - ah); c.lineTo(cx + aw * .1, base - ah); c.lineTo(cx + aw * .3, base); c.fill();
  c.restore();
  arch(c, cx, base, aw * .42, ah * .42); c.fillStyle = "#33211c"; c.fill(); c.strokeStyle = o.band || "#17417e"; c.lineWidth = 3; c.stroke();
  box(c, x - 3, y - h * .035, w + 6, h * .035, lit(o.col, .25), dim(o.col, .55), 1.5);
}
function arcade(c, x, y, w, h, n, o) {   // ravoqli yon qanot
  wall(c, x, y, w, h, o.col);
  c.fillStyle = o.t1; c.fillRect(x, y + 4, w, h * .1);
  const s = w / n; for (let r = 0; r < (o.rows || 2); r++) for (let i = 0; i < n; i++) { const rh = h * .86 / (o.rows || 2), b = y + h * .14 + rh * (r + 1) - 3, cx = x + s * (i + .5); c.fillStyle = o.t2; c.fillRect(cx - s * .4, b - rh * .88, s * .8, rh * .88); arch(c, cx, b, s * .58, rh * .74); c.fillStyle = lin(c, cx - s * .3, 0, cx + s * .3, 0, ["#5b3a2a", "#2e1d1e"]); c.fill(); c.strokeStyle = lit(o.col, .4); c.lineWidth = 1.6; c.stroke(); }
}
function battlement(c, x, y, w, h, col, tw) {   // kungurador qal'a devori, qavariq burjlar bilan
  wall(c, x, y, w, h, col);
  for (let q = x; q < x + w - 8; q += 24) { c.beginPath(); c.moveTo(q + 1, y + 2); c.lineTo(q + 1, y - 13); c.quadraticCurveTo(q + 9, y - 25, q + 17, y - 13); c.lineTo(q + 17, y + 2); c.closePath(); c.fillStyle = lin(c, q, 0, q + 17, 0, [lit(col, .25), dim(col, .12)]); c.fill(); c.strokeStyle = dim(col, .5); c.lineWidth = 1.5; c.stroke(); }
  for (let q = x + tw * .8; q < x + w; q += tw * 2.4) {
    const p = [[q - tw * .62, y + h], [q - tw * .42, y - 10], [q + tw * .42, y - 10], [q + tw * .62, y + h]];
    poly(c, p, round(c, q - tw * .6, tw * 1.2, col), dim(col, .55), 2);
    for (let i = 0; i < 9; i++) line(c, [[q - tw * .5, y + 14 + i * h / 9], [q + tw * .5, y + 14 + i * h / 9]], rgba(dim(col, .4), .28), 1.5);
    for (let k = -2; k <= 2; k++) { c.beginPath(); c.arc(q + k * tw * .19, y - 14, tw * .085, Math.PI, 0); c.lineTo(q + k * tw * .19 + tw * .085, y - 5); c.lineTo(q + k * tw * .19 - tw * .085, y - 5); c.closePath(); c.fillStyle = k < 0 ? lit(col, .25) : dim(col, .15); c.fill(); c.strokeStyle = dim(col, .5); c.lineWidth = 1.5; c.stroke(); }
  }
}

// ---------- tabiat ----------
function peaks(c, w, base, hs, col, snow, haze) {   // hs: [x, balandlik, yarim kenglik]
  hs.forEach(m => wrap(w, m[0], m[2] + 40, x => {
    const top = base - m[1], L = [[x, top]], E = [[x, top]], n = 9;
    for (let i = 1; i <= n; i++) { const t = i / n; L.push([x - m[2] * t + rr(-14, 14) * (1 - t), top + m[1] * Math.pow(t, .92) + rr(-9, 9)]); E.push([x + m[2] * t + rr(-14, 14) * (1 - t), top + m[1] * Math.pow(t, .92) + rr(-9, 9)]); }
    const body = L.slice().reverse().concat(E.slice(1)); body.push([x + m[2], base + 60], [x - m[2], base + 60]);
    poly(c, body, lin(c, x - m[2], 0, x + m[2], 0, [lit(col, .25), col]));
    const rid = [[x, top]]; for (let i = 1; i <= 7; i++) rid.push([x + (i % 2 ? .13 : -.03) * m[2] * (.5 + i / 9) + rr(-8, 8), top + m[1] * i / 7]);
    c.save(); c.beginPath(); body.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.clip();
    poly(c, rid.concat([[x + m[2] * 1.2, base + 60], [x + m[2] * 1.2, top]]), rgba(dim(col, .42), .62));
    for (let i = 0; i < 16; i++) { const t = rr(.2, .95), sd = R() < .5 ? -1 : 1, qx = x + sd * m[2] * t * rr(.1, .85), qy = top + m[1] * t; poly(c, [[qx, qy], [qx + sd * rr(10, 30), qy + rr(40, 90)], [qx - sd * rr(4, 16), qy + rr(34, 80)]], sd < 0 ? rgba(lit(col, .4), .3) : rgba(dim(col, .55), .28)); }
    if (snow) {
      const sh = m[1] * snow, p = [[x - m[2], top - 20], [x + m[2], top - 20]]; for (let i = 0; i <= 14; i++) p.push([x + m[2] * snow * 1.25 * (1 - i / 7), top + sh * (i % 2 ? 1.05 : .62) * rr(.8, 1.12)]);
      c.save(); c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.clip();
      c.fillStyle = "#fbfdff"; c.fillRect(x - m[2], top - 20, m[2] * 2, sh * 2); poly(c, rid.concat([[x + m[2] * 1.2, base + 60], [x + m[2] * 1.2, top]]), "#b9cde6"); c.restore();
    }
    c.restore();
  }));
  c.fillStyle = lin(c, 0, base - 230, 0, base + 10, [rgba(haze, 0), rgba(haze, .8)]); c.globalCompositeOperation = "source-atop"; c.fillRect(0, base - 230, w, 300); c.globalCompositeOperation = "source-over";
}
// to'lqinli tepalik: davri kenglikka teng, shuning uchun choksiz
const wave = (w, y, a, ph, k) => x => y + Math.sin(x / w * TAU * (k || 2) + ph) * a + Math.sin(x / w * TAU * ((k || 2) * 2 + 1) + ph * 2.3) * a * .4;
function hill(c, w, f, bottom, stops, edge) { c.beginPath(); c.moveTo(0, bottom); for (let x = 0; x <= w; x += 8) c.lineTo(x, f(x)); c.lineTo(w, bottom); c.closePath(); let t = 1e9; for (let x = 0; x <= w; x += 40) t = Math.min(t, f(x)); c.fillStyle = lin(c, 0, t, 0, bottom, stops); c.fill(); if (edge) { c.strokeStyle = edge; c.lineWidth = 3; c.beginPath(); for (let x = 0; x <= w; x += 8) x ? c.lineTo(x, f(x) + 1) : c.moveTo(x, f(x) + 1); c.stroke(); } }
function dunes(c, w, y, a, ph, col) {
  const f = wave(w, y, a, ph, 2); hill(c, w, f, G, [lit(col, .35), col, dim(col, .14)], lit(col, .55));
  c.save(); c.beginPath(); c.moveTo(0, G); for (let x = 0; x <= w; x += 8) c.lineTo(x, f(x)); c.lineTo(w, G); c.clip();
  for (let i = 1; i < 9; i++) { c.strokeStyle = rgba(i % 2 ? dim(col, .35) : lit(col, .5), .28); c.lineWidth = 2; c.beginPath(); for (let x = 0; x <= w; x += 10) { const yy = f(x) + i * 15 + Math.sin(x / w * TAU * 24 + i) * 3; x ? c.lineTo(x, yy) : c.moveTo(x, yy); } c.stroke(); }
  c.restore();
}
function mesa(c, x, base, w, h, col) {   // qatlamli qizil qoya
  const L = [], E = [], n = 7; for (let i = 0; i <= n; i++) { const t = i / n, s = w / 2 * (.62 + .38 * t) + (i % 2 ? 7 : -5); L.push([x - s + rr(-5, 5), base - h * (1 - t)]); E.push([x + s + rr(-5, 5), base - h * (1 - t)]); }
  const p = L.concat(E.slice().reverse()); poly(c, p, lin(c, x - w / 2, 0, x + w / 2, 0, [lit(col, .34), col, dim(col, .4)]));
  c.save(); c.beginPath(); p.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.clip();
  for (let i = 0; i < 9; i++) { const y = base - h + h * (i + .3) / 9 + rr(-4, 4); c.strokeStyle = rgba(i % 2 ? dim(col, .45) : lit(col, .5), .45); c.lineWidth = i % 3 ? 3 : 8; c.beginPath(); c.moveTo(x - w, y); for (let q = -w; q <= w; q += 24) c.lineTo(x + q, y + rr(-3, 3)); c.stroke(); }
  for (let i = 0; i < 6; i++) { const q = rr(-.42, .42) * w; poly(c, [[x + q, base - h], [x + q + 9, base - h], [x + q + rr(4, 20), base], [x + q - 5, base]], rgba(dim(col, .5), .28)); }
  c.restore(); c.strokeStyle = dim(col, .55); c.lineWidth = 2; poly(c, p, null, dim(col, .5), 2);
}
function water(c, w, y0, y1, col) {
  box(c, 0, y0, w, y1 - y0, lin(c, 0, y0, 0, y1, [lit(col, .4), col, dim(col, .25)]));
  for (let i = 0; i < 90; i++) { const t = R(), y = y0 + 4 + t * (y1 - y0 - 6), l = 14 + t * 60; wrap(w, R() * w, 80, x => { c.strokeStyle = rgba(i % 3 ? lit(col, .65) : dim(col, .35), .42); c.lineWidth = 1.4 + t * 1.8; c.beginPath(); c.moveTo(x - l / 2, y); c.quadraticCurveTo(x, y - 2 - t * 3, x + l / 2, y); c.stroke(); }); }
}
function meadow(c, w, y, col, fl) {
  hill(c, w, wave(w, y, 7, 1.2, 3), G, [lit(col, .22), col, dim(col, .25)], lit(col, .4));
  for (let i = 0; i < 170; i++) { const yy = rr(y + 12, G); wrap(w, R() * w, 20, x => tuft(c, x, yy, 7 + (yy - y) * .09, col, 3)); }
  if (fl) for (let i = 0; i < 90; i++) { const yy = rr(y + 14, G - 20); wrap(w, R() * w, 20, x => flower(c, x, yy, 2.4 + (yy - y) * .025, pick(fl))); }
}
function rocks(c, x, y, s, col) { for (let i = 0; i < 3; i++) { const q = x + (i - 1) * s * .7, h = s * rr(.4, .75); poly(c, [[q - s * .5, y], [q - s * .36, y - h * .7], [q - s * .05, y - h], [q + s * .3, y - h * .8], [q + s * .5, y]], lin(c, q - s * .5, 0, q + s * .5, 0, [lit(col, .35), col, dim(col, .4)]), dim(col, .55), 1.6); } }
function camel(c, x, y, s, col) {
  c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = col; c.strokeStyle = dim(col, .5); c.lineWidth = 1.6; c.lineJoin = "round";
  c.beginPath(); c.moveTo(-34, -34); c.quadraticCurveTo(-30, -48, -20, -50); c.quadraticCurveTo(-14, -72, -5, -52); c.quadraticCurveTo(2, -50, 6, -53); c.quadraticCurveTo(14, -74, 21, -50); c.quadraticCurveTo(34, -46, 40, -62); c.lineTo(43, -76); c.quadraticCurveTo(54, -82, 60, -72); c.lineTo(50, -68); c.quadraticCurveTo(48, -40, 32, -33); c.lineTo(29, 0); c.lineTo(24, 0); c.lineTo(22, -30); c.lineTo(17, 0); c.lineTo(12, 0); c.lineTo(12, -30); c.lineTo(-14, -30); c.lineTo(-17, 0); c.lineTo(-22, 0); c.lineTo(-22, -28); c.lineTo(-27, 0); c.lineTo(-32, 0); c.closePath(); c.fill(); c.stroke();
  poly(c, [[-16, -54], [16, -54], [20, -36], [-20, -36]], "#a8283c", "#5c1220", 1.4); line(c, [[-18, -45], [18, -45]], "#ffd75e", 3); c.restore();
}
function stall(c, x, base, w, a, b) { const h = w * .62; [x + 4, x + w - 8].forEach(q => box(c, q, base - h, 5, h, "#6b4426")); box(c, x + 4, base - h * .35, w - 8, h * .35, "#8a5a34", "#4a2c18", 1.5); for (let i = 0; i < 7; i++) disc(c, x + 12 + i * (w - 24) / 6, base - h * .38, w * .06, w * .06, pick(["#e2563b", "#f2a531", "#8fb63d", "#c93756"])); const n = 6; for (let i = 0; i < n; i++) { c.fillStyle = i % 2 ? a : b; c.beginPath(); c.moveTo(x + i * w / n + 2, base - h * 1.18); c.lineTo(x + (i + 1) * w / n - 2, base - h * 1.18); c.lineTo(x + (i + 1) * w / n + (i - 2) * 1.5, base - h * .86); c.arc(x + (i + .5) * w / n, base - h * .86, w / n / 2, 0, Math.PI); c.closePath(); c.fill(); c.strokeStyle = "rgba(40,20,20,.5)"; c.lineWidth = 1.4; c.stroke(); } }

// ---------- hududlar ----------
const MW = 1920;   // o'rta qatlam kengligi
const blue = c => ({ g: pat(c, "girih", "#1f5fa8", "#eaf3f4", "#19a0b4", .75), r: pat(c, "romb", "#17417e", "#2fb3c4", "#ffd75e", .7), z: pat(c, "zig", "#e2c28d", "#1f7fa8", "#17417e", .7) });
const S = {
  chimyon: {
    sky: ["#3f9fe0", "#8fd0f4", "#e4f5fb"], sun: [1290, 190, 46, "#fff6cf"], haze: "#cfe9f6", cloud: "#ffffff", amb: ["qor", "#ffffff", 16], near: "grass", nc: "#4d8a4c",
    far(c) { peaks(c, W, 640, [[180, 250, 300], [520, 330, 330], [900, 270, 310], [1230, 360, 360], [1520, 240, 280]], "#7f9dc4", .5, this.haze); },
    back(c) { peaks(c, W, 660, [[60, 180, 260], [380, 130, 260], [700, 210, 270], [1080, 150, 280], [1400, 200, 260]], "#5b83a0", .22, this.haze); hill(c, W, wave(W, 610, 22, .4), G, ["#6fa27c", "#3f7a5c"]); for (let i = 0; i < 60; i++) wrap(W, R() * W, 30, x => tree(c, x, wave(W, 610, 22, .4)(x) + 14, rr(34, 58), "#33705a", "archa")); },
    mid(c) {
      water(c, MW, 640, 712, "#2a97ad"); hill(c, MW, wave(MW, 700, 6, .3, 3), G, ["#8fbf6c", "#4d8a4c"], "#d9ecb0");
      for (let i = 0; i < 24; i++) wrap(MW, i * 80 + rr(-20, 20), 60, x => { if (i % 6 !== 3) tree(c, x, rr(700, 716), rr(80, 165), i % 2 ? "#2d7350" : "#3c8554", "archa"); });
      [330, 960, 1590].forEach((x, i) => { const y = 706, w = 128; box(c, x, y - 62, w, 62, lin(c, x, 0, x + w, 0, ["#b87b48", "#8a5630"]), "#4a2c18", 2); for (let k = 1; k < 6; k++) line(c, [[x, y - k * 10], [x + w, y - k * 10]], "rgba(60,32,16,.45)", 2); box(c, x + 18, y - 44, 26, 24, "#ffe28a", "#4a2c18", 3); box(c, x + 80, y - 46, 26, 46, "#5c3820", "#3a2012", 2); poly(c, [[x - 18, y - 56], [x + w * .5, y - 122], [x + w + 18, y - 56]], lin(c, x, 0, x + w, 0, ["#d9573f", "#96301f"]), "#56190e", 2); poly(c, [[x - 18, y - 56], [x + w * .5, y - 122], [x + w * .62, y - 106], [x + 4, y - 56]], "rgba(255,255,255,.75)"); });
      rocks(c, 640, 722, 40, "#7f8fa0"); rocks(c, 1300, 724, 52, "#7f8fa0");
    },
    dyn(c, off, t) { c.strokeStyle = "#33475c"; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 372); c.lineTo(W, 330); c.stroke(); for (let i = 0; i < 4; i++) { const x = ((i * 480 + t * 1.1 - off * .3) % 1920 + 1920) % 1920 - 120, y = 372 - x * .02625; c.drawImage(SPR.gondola, x - 32, y - 6); } } },
  zomin: {
    sky: ["#4fb0e4", "#a5dcf0", "#e9f8e6"], sun: [1280, 200, 48, "#fff4c4"], haze: "#d4eee4", cloud: "#ffffff", amb: ["barg", "#7fae4a", 12], near: "grass", nc: "#4c8a3f",
    far(c) { peaks(c, W, 640, [[120, 210, 330], [560, 280, 360], [1010, 230, 340], [1420, 300, 350]], "#7ba6ad", .3, this.haze); },
    back(c) { [["#7fb08f", 560, .5], ["#5f9a72", 606, 2]].forEach(q => { const f = wave(W, q[1], 26, q[2]); hill(c, W, f, G, [lit(q[0], .2), q[0], dim(q[0], .15)]); for (let i = 0; i < 70; i++) wrap(W, R() * W, 40, x => tree(c, x, f(x) + rr(4, 22), rr(36, 70), dim(q[0], .22), "archa")); }); },
    mid(c) {
      meadow(c, MW, 672, "#74ab4b", ["#ffffff", "#ffd75e", "#e0608a"]);
      for (let i = 0; i < 26; i++) wrap(MW, i * 74 + rr(-26, 26), 90, x => tree(c, x, rr(690, 722), rr(110, 250), pick(["#2b7046", "#35804c", "#24633f"]), "archa"));
      [420, 1350].forEach(x => rocks(c, x, 730, 60, "#8d9088"));
    } },
  river: {
    sky: ["#54b3ea", "#a4dcf6", "#eaf8f4"], sun: [1270, 195, 50, "#fff6cf"], haze: "#d3eff2", cloud: "#ffffff", amb: ["chang", "#ffffff", 0], near: "reed", nc: "#5f8f3d",
    far(c) { hill(c, W, wave(W, 540, 24, .8), G, ["#a6cbd2", "#8dbcb9"]); hill(c, W, wave(W, 572, 18, 2.2, 3), G, ["#8dbd9f", "#74a986"]); },
    back(c) {
      for (let i = 0; i < 40; i++) wrap(W, i * 40 + rr(-16, 16), 60, x => tree(c, x, 640, i % 3 ? rr(90, 150) : rr(70, 100), i % 2 ? "#6da05c" : "#83b066", i % 3 ? "terak" : "")); box(c, 0, 632, W, 14, "#8fae5e");
      for (let i = 0; i < 8; i++) { const x = i * 200; box(c, x + 78, 560, 44, 100, round(c, x + 78, 44, "#b9b3a6"), "#6c675f", 2); c.beginPath(); c.moveTo(x, 545); c.lineTo(x + 200, 545); c.lineTo(x + 200, 600); c.quadraticCurveTo(x + 190, 566, x + 122, 562); c.lineTo(x + 78, 562); c.quadraticCurveTo(x + 10, 566, x, 600); c.closePath(); c.fillStyle = lin(c, 0, 545, 0, 600, ["#d5cdbd", "#a29a8c"]); c.fill(); c.strokeStyle = "#6c675f"; c.lineWidth = 2; c.stroke(); for (let k = 0; k < 10; k++) box(c, x + k * 20 + 4, 530, 4, 15, "#8d8679"); box(c, x, 527, 200, 4, "#d5cdbd"); }
    },
    mid(c) {
      water(c, MW, 640, G, "#2f8fc4");
      [150, 560, 1010, 1420, 1760].forEach((x, i) => wrap(MW, x, 160, q => { c.beginPath(); c.ellipse(q, 738, 150, 26, 0, Math.PI, 0); c.fillStyle = "#6f9a48"; c.fill(); if (i % 2) tree(c, q - 20, 726, 200, "#7fae4c", "tol"); reeds(c, q + 60, 736, 92, 16); reeds(c, q - 100, 740, 70, 10); }));
    },
    dyn(c, off, t) { for (let i = 0; i < 2; i++) { const x = ((i * 1100 + 500 - off * .42 - t * .25) % 2200 + 2200) % 2200 - 200; c.save(); c.translate(x, 672 + Math.sin(t * .05 + i) * 4); c.rotate(Math.sin(t * .04 + i) * .03); c.drawImage(SPR.boat, -90, -128); c.restore(); } } },
  samarkand: {
    sky: ["#3c9de0", "#93d1f3", "#f4efd8"], sun: [1290, 200, 50, "#fff3c0"], haze: "#e6e6d6", cloud: "#ffffff", amb: ["chang", "#ffe9b0", 10], near: "city", nc: "#4f8f45",
    far(c) { peaks(c, W, 650, [[240, 140, 380], [760, 190, 420], [1300, 150, 400]], "#9fb0c4", .16, this.haze); },
    back(c) { city(c, "#d9c4a0", "#5fb1bd", "#86a878"); },
    mid(c) {
      const b = blue(c), o = { col: "#dfb981", t1: b.g, t2: b.r, band: "#17417e" }, base = 716;
      // Ulug'bek, Tillakori va Sherdor madrasalari
      arcade(c, 130, 566, 330, 150, 6, { col: o.col, t1: b.r, t2: b.g }); iwan(c, 205, 478, 180, 238, o); [112, 478].forEach(x => minaret(c, x, 428, 40, base, o.col, [b.z, b.r, b.z, b.g, b.z, b.r], "#1f9fb4"));
      arcade(c, 640, 584, 600, 132, 10, { col: o.col, t1: b.r, t2: b.g }); dome(c, 730, 584, 62, "#1f9fb4", b.r); iwan(c, 840, 500, 200, 216, o); [640, 1240].forEach(x => minaret(c, x, 520, 36, base, o.col, [b.g, b.z, b.r, b.z], "#1f9fb4"));
      arcade(c, 1420, 566, 330, 150, 6, { col: o.col, t1: b.r, t2: b.g }); [1450, 1720].forEach(x => dome(c, x, 566, 46, "#2aa9b8", b.r)); iwan(c, 1495, 478, 180, 238, { ...o, t2: pat(c, "gul", "#17417e", "#f2a531", "#fff4cf", .8) }); [1402, 1768].forEach(x => minaret(c, x, 428, 40, base, o.col, [b.z, b.r, b.z, b.g, b.z, b.r], "#1f9fb4"));
      box(c, 0, 712, MW, 40, lin(c, 0, 712, 0, 750, ["#ecd3a2", "#c79f68"]), "#8d6a3e", 2); [560, 1340, 1860, 60].forEach(x => { tree(c, x, 722, 130, "#4f9150"); });
      [40, 590, 1300, 1840].forEach(x => bush(c, x, 726, 60, "#5a9a4c"));
    } },
  bukhara: {
    sky: ["#e2924e", "#f3c583", "#fbe9c0"], sun: [1240, 250, 66, "#fff0b8"], haze: "#f3d9a8", cloud: "#ffe9c9", amb: ["chang", "#ffe2a0", 14], near: "city", nc: "#7d8f45",
    far(c) { dunes(c, W, 590, 18, .4, "#d9ab6e"); },
    back(c) { city(c, "#cd9c62", "#6aa0a0", "#a08a52"); },
    mid(c) {
      const col = "#cf9c5e", b = blue(c), y = pat(c, "yoy", "#cf9c5e", "#8f5f31", "#8f5f31", .8), r = pat(c, "romb", "#d9a96a", "#a8743f", "#7c4d26", .7), z = pat(c, "zig", "#d9a96a", "#a06c39", "#7c4d26", .7);
      battlement(c, 60, 576, 560, 142, "#c58f52", 80); const gx = 330; [-64, 64].forEach(d => poly(c, [[gx + d - 34, 718], [gx + d - 26, 520], [gx + d + 26, 520], [gx + d + 34, 718]], round(c, gx + d - 32, 64, "#c58f52"), "#6b431f", 2)); wall(c, gx - 40, 540, 80, 178, "#b98246"); for (let i = 0; i < 6; i++) { arch(c, gx - 82 + i * 33, 536, 20, 22); c.fillStyle = "#6b431f"; c.fill(); } arch(c, gx, 718, 52, 92); c.fillStyle = "#3b2418"; c.fill(); c.strokeStyle = "#e9c48a"; c.lineWidth = 3; c.stroke();
      // Minorai Kalon
      arcade(c, 800, 600, 320, 118, 7, { col, t1: r, t2: z, rows: 1 }); dome(c, 1050, 600, 58, "#2a9fae", b.r, false); iwan(c, 850, 540, 130, 178, { col, t1: b.r, t2: r, band: "#1f5fa8", deep: "#3b2a3a" });
      minaret(c, 740, 372, 84, 718, col, [y, z, r, z, y, r, z, r, y, z], "#c08a4c");
      // toqi savdo gumbazlari
      wall(c, 1240, 640, 300, 78, col); [1290, 1390, 1490].forEach((x, i) => { const rr2 = i === 1 ? 56 : 42; c.beginPath(); c.moveTo(x - rr2, 642); c.bezierCurveTo(x - rr2, 642 - rr2 * .8, x - rr2 * .4, 642 - rr2 * 1.1, x, 642 - rr2 * 1.15); c.bezierCurveTo(x + rr2 * .4, 642 - rr2 * 1.1, x + rr2, 642 - rr2 * .8, x + rr2, 642); c.closePath(); c.fillStyle = round(c, x - rr2, rr2 * 2, col); c.fill(); c.strokeStyle = "#6b431f"; c.lineWidth = 2; c.stroke(); box(c, x - 9, 642 - rr2 * 1.35, 18, 14, "#b98246", "#6b431f", 2); arch(c, x, 718, 46, 56); c.fillStyle = "#4a2d1c"; c.fill(); });
      // Chor minor
      wall(c, 1640, 610, 150, 108, col); arch(c, 1715, 718, 56, 80); c.fillStyle = "#4a2d1c"; c.fill(); [1648, 1692, 1738, 1782].forEach((x, i) => { box(c, x - 17, 540, 34, 92, round(c, x - 17, 34, col), "#6b431f", 2); c.fillStyle = z; c.fillRect(x - 16, 556, 32, 18); dome(c, x, 546, 19, "#2aa9b8", b.r); });
      box(c, 0, 712, MW, 40, lin(c, 0, 712, 0, 750, ["#e6bf85", "#b98a50"]), "#7a5128", 2); [680, 1180, 1590, 1870].forEach(x => tree(c, x, 724, 118, "#8a9a48")); stall(c, 560, 726, 90, "#b8223f", "#f7ead0"); stall(c, 1560, 726, 80, "#1f7fa8", "#f7ead0");
    } },
  navoiy: {
    sky: ["#df7a3e", "#f3b066", "#fce3a6"], sun: [1230, 260, 72, "#fff0b0"], haze: "#f6cf8f", cloud: "#ffe0b4", amb: ["qum", "#ffd99a", 22], near: "sand", nc: "#cf9252",
    far(c) { [[200, 330, 150], [760, 420, 190], [1330, 360, 160]].forEach(q => wrap(W, q[0], q[1], x => mesa(c, x, 650, q[1], q[2], "#cf8656"))); c.globalCompositeOperation = "source-atop"; c.fillStyle = lin(c, 0, 440, 0, 660, ["rgba(246,207,143,.35)", "rgba(246,207,143,.85)"]); c.fillRect(0, 380, W, 320); c.globalCompositeOperation = "source-over"; dunes(c, W, 620, 20, 1.1, "#e2ac6c"); },
    back(c) { dunes(c, W, 632, 24, 2.8, "#dc9f5e"); [260, 330, 400, 470].forEach((x, i) => camel(c, x, wave(W, 632, 24, 2.8, 2)(x) + 10, .7, "#a06a3c")); [1180, 1250, 1320].forEach(x => camel(c, x, wave(W, 632, 24, 2.8, 2)(x) + 10, .7, "#a06a3c")); },
    mid(c) {
      dunes(c, MW, 690, 16, .6, "#d8924e");
      mesa(c, 330, 724, 320, 205, "#b8623a"); c.strokeStyle = "#ffdca6"; c.lineWidth = 4; c.lineCap = "round";
      [[250, 640, 1], [350, 612, 1.1], [390, 676, .8]].forEach(q => { c.save(); c.translate(q[0], q[1]); c.scale(q[2], q[2]); c.beginPath(); c.moveTo(-20, 0); c.lineTo(18, 0); c.moveTo(-16, 0); c.lineTo(-20, 20); c.moveTo(-8, 0); c.lineTo(-9, 20); c.moveTo(10, 0); c.lineTo(9, 20); c.moveTo(18, 0); c.lineTo(20, 20); c.moveTo(18, 0); c.lineTo(26, -12); c.moveTo(24, -10); c.quadraticCurveTo(12, -34, -8, -22); c.stroke(); c.restore(); });
      mesa(c, 1240, 726, 230, 150, "#c06c40"); mesa(c, 1400, 728, 150, 90, "#b8623a");
      // o'tov
      const x = 800, y = 722; box(c, x - 74, y - 58, 148, 58, round(c, x - 74, 148, "#f0e2c4"), "#6b4a30", 2); c.beginPath(); c.moveTo(x - 82, y - 56); c.quadraticCurveTo(x - 50, y - 108, x, y - 116); c.quadraticCurveTo(x + 50, y - 108, x + 82, y - 56); c.closePath(); c.fillStyle = round(c, x - 82, 164, "#e6d3ae"); c.fill(); c.strokeStyle = "#6b4a30"; c.lineWidth = 2; c.stroke(); c.fillStyle = pat(c, "romb", "#a8283c", "#ffd75e", "#1f5fa8", .7); c.fillRect(x - 74, y - 58, 148, 14); box(c, x - 18, y - 44, 36, 44, "#a8283c", "#5c1220", 2); c.fillStyle = pat(c, "gul", "#a8283c", "#ffd75e", "#fff", .6); c.fillRect(x - 13, y - 38, 26, 38);
      [560, 1010, 1640, 1800, 90].forEach((q, i) => { const s = i % 2 ? 1 : 1.25; line(c, [[q, 728], [q + 4 * s, 700 - 20 * s], [q - 16 * s, 676 - 20 * s]], "#6b4e2c", 7 * s); line(c, [[q + 4 * s, 698 - 16 * s], [q + 26 * s, 672 - 20 * s]], "#5a4024", 5 * s); [[-18, -48], [6, -58], [28, -48]].forEach(d => crown(c, q + d[0] * s, 722 + d[1] * s * 1.1, 24 * s, 13 * s, "#8f9a4c", 8)); });
      camel(c, 1080, 719, 1.05, "#b77d48");
    } },
  qashqa: {
    sky: ["#459fdc", "#9fd4f0", "#f0f3e2"], sun: [1300, 190, 48, "#fff4c4"], haze: "#dbe9e4", cloud: "#ffffff", amb: ["barg", "#d9b24a", 9], near: "city", nc: "#5a9447",
    far(c) { peaks(c, W, 650, [[160, 210, 340], [620, 270, 390], [1080, 220, 340], [1470, 260, 330]], "#8aa5bd", .34, this.haze); },
    back(c) { hill(c, W, wave(W, 610, 22, 1.7), G, ["#a9bd86", "#7fa064"]); for (let i = 0; i < 34; i++) wrap(W, i * 47 + rr(-14, 14), 40, x => tree(c, x, 646, rr(60, 120), i % 2 ? "#6f9c58" : "#7faa62", i % 2 ? "terak" : "")); },
    mid(c) {
      const b = blue(c), col = "#d8b27a", base = 718;
      // Oqsaroy: ulkan peshtoqning saqlanib qolgan ikki ustuni
      const pyl = (x, w, top, dir) => { const e = [[x, base], [x, top + (dir > 0 ? 0 : 34)], [x + w * .3, top + (dir > 0 ? 14 : 12)], [x + w * .55, top + (dir > 0 ? 4 : 20)], [x + w, top + (dir > 0 ? 40 : 0)], [x + w, base]]; poly(c, e, round(c, x, w, col)); c.save(); c.beginPath(); e.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.clip(); c.fillStyle = b.g; c.fillRect(x + w * .1, top + 60, w * .8, base - top); for (let i = 0; i < 4; i++) { const yy = top + 74 + i * 72; box(c, x + w * .2, yy, w * .6, 62, "#17417e", "#ffd75e", 2); arch(c, x + w / 2, yy + 58, w * .42, 50); c.fillStyle = i % 2 ? b.r : pat(c, "gul", "#1f7fa8", "#fff4cf", "#ffd75e", .7); c.fill(); c.strokeStyle = "#ffd75e"; c.lineWidth = 2; c.stroke(); } c.fillStyle = lin(c, x, 0, x + w, 0, ["rgba(255,248,220,.25)", "rgba(255,248,220,0)", "rgba(24,16,50,.42)"]); c.fillRect(x, top, w, base - top); c.restore(); poly(c, e, null, dim(col, .6), 2.5); };
      pyl(300, 116, 388, 1); pyl(610, 116, 402, -1); c.beginPath(); c.moveTo(416, 460); c.quadraticCurveTo(446, 474, 462, 520); c.lineTo(416, 580); c.closePath(); c.fillStyle = b.z; c.fill(); c.strokeStyle = dim(col, .6); c.lineWidth = 2; c.stroke(); c.beginPath(); c.moveTo(610, 470); c.quadraticCurveTo(584, 488, 572, 530); c.lineTo(610, 584); c.closePath(); c.fillStyle = b.z; c.fill(); c.stroke();
      // Ko'k gumbaz masjidi
      arcade(c, 1040, 614, 460, 104, 9, { col, t1: b.r, t2: b.g, rows: 1 }); dome(c, 1270, 590, 96, "#2496b6", b.r); iwan(c, 1195, 556, 150, 162, { col, t1: b.g, t2: b.r }); dome(c, 1090, 614, 38, "#2aa9b8", b.r); dome(c, 1450, 614, 38, "#2aa9b8", b.r);
      box(c, 0, 712, MW, 40, lin(c, 0, 712, 0, 750, ["#dfd09a", "#a9a763"]), "#7a7a3e", 2);
      [60, 200, 830, 920, 1600, 1720, 1850].forEach((x, i) => tree(c, x, 724, i % 2 ? 190 : 140, i % 2 ? "#5f9a4c" : "#4d8c48", i % 2 ? "terak" : "")); [500, 540, 760, 1000, 1550].forEach(x => bush(c, x, 728, 56, "#5f9a4c"));
    } },
  surxon: {
    sky: ["#e08350", "#f4bd8a", "#fce8c6"], sun: [1250, 240, 64, "#fff0bc"], haze: "#f4d3a8", cloud: "#ffe6cb", amb: ["chang", "#ffdcae", 14], near: "sand", nc: "#b9693f",
    far(c) { peaks(c, W, 650, [[140, 230, 300], [470, 180, 260], [820, 260, 320], [1190, 200, 280], [1500, 240, 280]], "#c98a6c", 0, this.haze); },
    back(c) { [[90, 300, 160], [430, 260, 120], [800, 360, 190], [1180, 280, 140], [1480, 260, 170]].forEach(q => wrap(W, q[0], q[1], x => mesa(c, x, 664, q[1], q[2], "#c87650"))); c.globalCompositeOperation = "source-atop"; c.fillStyle = "rgba(244,211,168,.32)"; c.fillRect(0, 400, W, 347); c.globalCompositeOperation = "source-over"; hill(c, W, wave(W, 652, 12, 1), G, ["#d99a68", "#c07a4c"]); },
    mid(c) {
      hill(c, MW, wave(MW, 696, 9, .5, 3), G, ["#d58c58", "#b4623a"], "#f0bd8a");
      mesa(c, 210, 728, 330, 250, "#b0522f"); mesa(c, 430, 730, 180, 150, "#bf6238"); mesa(c, 1420, 728, 300, 210, "#b0522f"); mesa(c, 1610, 730, 170, 120, "#bf6238");
      // Fayoztepa gumbazi va qadimgi Termiz
      const x = 880; [[230, 26], [196, 24], [160, 22]].forEach((q, i) => wall(c, x - q[0] / 2, 722 - 26 * (i + 1), q[0], 26, "#d8a673")); c.beginPath(); c.moveTo(x - 70, 646); c.bezierCurveTo(x - 80, 580, x - 40, 548, x, 546); c.bezierCurveTo(x + 40, 548, x + 80, 580, x + 70, 646); c.closePath(); c.fillStyle = round(c, x - 76, 152, "#e0b27e"); c.fill(); c.strokeStyle = "#7a4526"; c.lineWidth = 2; c.stroke(); for (let i = 0; i < 4; i++) box(c, x - 26 + i * 5, 536 - i * 9, 52 - i * 10, 8, "#c98f5c", "#7a4526", 1.5);
      battlement(c, 1030, 650, 230, 74, "#c98f5c", 60);
      [600, 700, 1300, 1780, 30].forEach((q, i) => { tree(c, q, 728, i % 2 ? 96 : 124, i % 2 ? "#8c9a45" : "#7a8f42"); }); [560, 760, 1720].forEach(q => rocks(c, q, 736, 44, "#a8583a"));
    } },
  khiva: {
    sky: ["#7a6fb4", "#ec9f72", "#fddf9e"], sun: [1240, 330, 74, "#fff0a8"], haze: "#f7c98c", cloud: "#ffd2b0", amb: ["chang", "#ffe6a6", 16], near: "city", nc: "#7d8a48",
    far(c) { dunes(c, W, 604, 14, 1.9, "#d39a68"); },
    back(c) { city(c, "#c28a5e", "#3f9a92", "#94834f"); },
    mid(c) {
      const col = "#cb955f", b = blue(c), t = { a: pat(c, "girih", "#15857c", "#f7ead0", "#ffd75e", .8), b: pat(c, "romb", "#0f6c70", "#3fc0ae", "#f7ead0", .8), z: pat(c, "zig", "#f7ead0", "#15857c", "#1f5fa8", .8), g: pat(c, "gul", "#1f5fa8", "#3fc0ae", "#f7ead0", .8) };
      minaret(c, 1190, 356, 60, 640, col, [t.a, 0, t.z, 0, t.b, 0, t.z, 0], "#1a9a8c"); dome(c, 1330, 640, 60, "#1a9a8c", t.b, false); iwan(c, 980, 548, 130, 110, { col, t1: t.a, t2: t.b, band: "#1f5fa8" });
      battlement(c, 40, 610, 700, 110, "#c08a55", 86); battlement(c, 900, 622, 640, 98, "#c08a55", 80);
      // Kalta minor
      const x = 805; poly(c, [[x - 78, 720], [x - 62, 470], [x + 62, 470], [x + 78, 720]], "#15857c"); c.save(); c.beginPath(); c.moveTo(x - 78, 720); c.lineTo(x - 62, 470); c.lineTo(x + 62, 470); c.lineTo(x + 78, 720); c.clip(); [t.b, t.z, t.a, t.g, t.z, t.b, t.a].forEach((p, i) => { c.fillStyle = p; c.fillRect(x - 90, 470 + i * 36, 180, 32); c.fillStyle = "#f7ead0"; c.fillRect(x - 90, 502 + i * 36, 180, 4); }); c.fillStyle = lin(c, x - 78, 0, x + 78, 0, [[0, "rgba(20,14,44,.12)"], [.25, "rgba(255,248,220,.35)"], [.5, "rgba(255,248,220,0)"], [1, "rgba(20,14,44,.55)"]]); c.fillRect(x - 90, 470, 180, 250); c.restore(); poly(c, [[x - 78, 720], [x - 62, 470], [x + 62, 470], [x + 78, 720]], null, "#0c3f42", 2.5); box(c, x - 66, 460, 132, 12, round(c, x - 66, 132, "#e0b77e"), "#6b431f", 2);
      // darvoza
      [-52, 52].forEach(d => { poly(c, [[1700 + d - 36, 720], [1700 + d - 28, 560], [1700 + d + 28, 560], [1700 + d + 36, 720]], round(c, 1700 + d - 34, 68, col), "#6b431f", 2); dome(c, 1700 + d, 566, 26, "#1a9a8c", t.b); }); wall(c, 1672, 590, 56, 130, col); c.fillStyle = t.a; c.fillRect(1672, 594, 56, 16); arch(c, 1700, 720, 42, 88); c.fillStyle = "#3b2418"; c.fill();
      box(c, 0, 712, MW, 40, lin(c, 0, 712, 0, 750, ["#e2b27c", "#b07c4c"]), "#6b431f", 2); [30, 1590, 1840].forEach(q => tree(c, q, 724, 120, "#88934a")); stall(c, 900, 728, 86, "#1a9a8c", "#f7ead0"); stall(c, 1470, 728, 86, "#b8223f", "#f7ead0");
    } },
  aral: {
    sky: ["#d99055", "#efc793", "#d8e6e2"], sun: [1240, 260, 62, "#fff2c4"], haze: "#e8dcc2", cloud: "#fff0dc", amb: ["qum", "#fff2d2", 20], near: "sand", nc: "#d2b98a",
    far(c) { hill(c, W, wave(W, 600, 6, .3), G, ["#7fb8c2", "#4f9db0"]); for (let i = 0; i < 60; i++) wrap(W, R() * W, 60, x => { const y = rr(608, 640); line(c, [[x - 24, y], [x + 24, y]], "rgba(255,255,255,.4)", 2); }); },
    back(c) { hill(c, W, wave(W, 640, 9, 2), G, ["#f0e6cc", "#dcc89c"], "#fffaf0"); [[240, .7], [980, .62], [1380, .5]].forEach(q => ship(c, q[0], 668, q[1], "#a8715a")); },
    mid(c) {
      hill(c, MW, wave(MW, 686, 8, 1.1, 3), G, ["#ecdcb6", "#d3b681"], "#fff6df");
      for (let i = 0; i < 70; i++) { const y = rr(704, 744); wrap(MW, R() * MW, 60, x => line(c, [[x, y], [x + rr(8, 22), y + rr(-5, 5)], [x + rr(24, 46), y + rr(-4, 6)]], "rgba(150,112,64,.4)", 1.8)); }
      ship(c, 420, 730, 1.35, "#9a4f36"); ship(c, 1420, 734, 1.05, "#7f5a4c"); 
      // Mizdaxon maqbarasi
      const b = blue(c); wall(c, 900, 640, 150, 86, "#cfa671"); dome(c, 975, 640, 50, "#3b9fae", b.r); iwan(c, 940, 628, 70, 98, { col: "#cfa671", t1: b.r, t2: b.g });
      camel(c, 720, 719, .95, "#a87546"); camel(c, 1130, 719, .85, "#94623a");
      [640, 830, 1180, 1700, 80, 1820].forEach(q => { for (let k = 0; k < 9; k++) line(c, [[q, 738], [q + rr(-26, 26), 738 - rr(18, 42)]], k % 2 ? "#8f8a4c" : "#6f6a3a", 2.4); });
    } },
  fergana: {
    sky: ["#45a7e4", "#9ddaf4", "#ecf8ee"], sun: [1300, 190, 48, "#fff6cc"], haze: "#d6eeee", cloud: "#ffffff", amb: ["barg", "#f0a0b8", 10], near: "garden", nc: "#4f9a4a",
    far(c) { peaks(c, W, 640, [[200, 250, 330], [600, 310, 350], [1000, 260, 330], [1380, 330, 370]], "#86a8c8", .48, this.haze); },
    back(c) { hill(c, W, wave(W, 612, 16, .9), G, ["#9cc88a", "#6fa866"]); for (let i = 0; i < 40; i++) wrap(W, i * 40 + rr(-12, 12), 50, x => tree(c, x, 650, i % 2 ? rr(110, 160) : rr(60, 90), i % 2 ? "#5f9d58" : "#79b364", i % 2 ? "terak" : "")); },
    mid(c) {
      const col = "#ecd9ae", t = { a: pat(c, "girih", "#1c86a6", "#fdf6e0", "#e2563b", .8), b: pat(c, "romb", "#e0a02e", "#1c86a6", "#fdf6e0", .8), c: pat(c, "gul", "#fdf6e0", "#1f5fa8", "#e2563b", .8), z: pat(c, "zig", "#fdf6e0", "#c9442f", "#1c86a6", .8) };
      // Xudoyorxon o'rdasi
      wall(c, 180, 590, 1100, 128, col); [[594, 16, t.b], [612, 34, t.a], [648, 10, t.z]].forEach(q => { c.fillStyle = q[2]; c.fillRect(180, q[0], 1100, q[1]); });
      for (let i = 0; i < 16; i++) { const x = 220 + i * 68; if (Math.abs(x - 730) < 110) continue; box(c, x - 26, 660, 52, 58, "#fdf6e0", "#8a6a3a", 1.5); arch(c, x, 716, 36, 50); c.fillStyle = i % 2 ? t.c : t.a; c.fill(); c.strokeStyle = "#1f5fa8"; c.lineWidth = 2; c.stroke(); }
      iwan(c, 640, 520, 180, 198, { col, t1: t.c, t2: t.a, band: "#c9442f", deep: "#1c5a80" });
      [180, 600, 860, 1280].forEach(x => minaret(c, x, 500, 46, 718, col, [t.z, t.a, t.b, t.c, t.a, t.z], "#1c98b0"));
      // Rishton kulolchilik rastasi
      stall(c, 1420, 724, 130, "#1c86a6", "#fdf6e0"); for (let i = 0; i < 6; i++) { const x = 1590 + (i % 3) * 46, y = 640 + Math.floor(i / 3) * 46; disc(c, x, y, 20, 20, "#17417e"); disc(c, x, y, 17, 17, "#fdf6e0"); for (let k = 0; k < 8; k++) disc(c, x + Math.cos(k * TAU / 8) * 10, y + Math.sin(k * TAU / 8) * 10, 4, 4, i % 2 ? "#1c98b0" : "#1f5fa8"); disc(c, x, y, 5, 5, "#e0a02e"); } line(c, [[1566, 726], [1566, 612], [1706, 612], [1706, 726]], "#7a4e2a", 6);
      meadow(c, MW, 716, "#6fb352", ["#e2563b", "#ffffff", "#ffd75e"]); [60, 1360, 1790, 1880].forEach((x, i) => tree(c, x, 726, 170, i % 2 ? "#58a04c" : "#e58fae")); [130, 420, 560, 900, 1050, 1330].forEach(x => bush(c, x, 734, 52, "#5aa24c"));
    } },
  andijon: {
    sky: ["#52b4ea", "#ace2f4", "#eefaea"], sun: [1290, 195, 50, "#fff6cc"], haze: "#d9f1e6", cloud: "#ffffff", amb: ["barg", "#8fc04e", 10], near: "garden", nc: "#4f9a44",
    far(c) { peaks(c, W, 640, [[260, 190, 380], [780, 240, 420], [1290, 200, 390]], "#8fb4bd", .3, this.haze); },
    back(c) { [["#a2cf8c", 580, .3], ["#7fb86c", 616, 1.6]].forEach(q => { const f = wave(W, q[1], 20, q[2]); hill(c, W, f, G, [lit(q[0], .2), q[0]]); for (let i = 0; i < 34; i++) wrap(W, R() * W, 50, x => tree(c, x, f(x) + rr(8, 26), rr(50, 86), dim(q[0], .18), R() < .4 ? "terak" : "")); }); },
    mid(c) {
      const b = blue(c), col = "#e6cfa4"; meadow(c, MW, 690, "#6cb04a", ["#ffffff", "#e2563b", "#ffd75e"]);
      // Bobur shiyponi
      const x = 560, y = 716; [[260, 14], [228, 12]].forEach((q, i) => box(c, x - q[0] / 2, y - 14 - i * 12, q[0], q[1], "#f2e6cc", "#9a7c4c", 2)); for (let i = 0; i < 6; i++) { const q = x - 96 + i * 38; box(c, q - 5, 588, 10, 104, round(c, q - 5, 10, "#a8663a"), "#5a3018", 1.5); disc(c, q, 684, 9, 7, "#8a4e28"); } box(c, x - 118, 566, 236, 26, "#a8663a", "#5a3018", 2); c.fillStyle = pat(c, "gul", "#a8283c", "#ffd75e", "#fff", .8); c.fillRect(x - 114, 571, 228, 16); poly(c, [[x - 136, 568], [x - 84, 520], [x + 84, 520], [x + 136, 568]], lin(c, x - 136, 0, x + 136, 0, ["#3fb3c0", "#17788c"]), "#0e4650", 2); dome(c, x, 526, 44, "#2aa9b8", b.r);
      // Jome madrasasi
      arcade(c, 1130, 612, 420, 106, 8, { col, t1: b.r, t2: b.g, rows: 1 }); iwan(c, 1265, 536, 150, 182, { col, t1: b.g, t2: b.r }); [1240, 1440].forEach(q => dome(c, q, 612, 36, "#2aa9b8", b.r)); minaret(c, 1100, 450, 46, 718, col, [b.z, b.r, b.z, b.g, b.z, b.r], "#2aa9b8");
      [60, 300, 820, 1000, 1640, 1840].forEach((q, i) => tree(c, q, 724, i % 2 ? 210 : 170, i % 2 ? "#4f9a48" : "#62aa4c")); [180, 400, 740, 920, 1060, 1580, 1740].forEach(q => bush(c, q, 730, 64, "#58a24a"));
    },
    dyn(c, off, t) { const w = ((880 - off * .42) % 1920 + 1920) % 1920; [w, w - 1920].forEach(x => { if (x > -160 && x < W + 160) { c.save(); c.translate(x, 632); c.rotate(t * .012); c.drawImage(SPR.wheel, -96, -96); c.restore(); } }); } },
  namangan: {
    sky: ["#5fb9f0", "#bfe4f7", "#fdeef4"], sun: [1300, 190, 50, "#fff6d6"], haze: "#eee8f2", cloud: "#ffffff", amb: ["gul", "#ff9ebb", 20], near: "garden", nc: "#55a04a",
    far(c) { peaks(c, W, 640, [[120, 230, 320], [520, 290, 360], [960, 240, 340], [1360, 300, 350]], "#94aed0", .46, this.haze); },
    back(c) { const f = wave(W, 602, 18, 1.1); hill(c, W, f, G, ["#a8d48e", "#79b668"]); for (let k = 0; k < 7; k++) { c.strokeStyle = ["#f06a90", "#ffd75e", "#c88af0", "#ff9ebb"][k % 4]; c.lineWidth = 7; c.setLineDash([5, 4]); c.beginPath(); for (let x = 0; x <= W; x += 10) { const y = f(x) + 22 + k * 13; x ? c.lineTo(x, y) : c.moveTo(x, y); } c.stroke(); } c.setLineDash([]); for (let i = 0; i < 24; i++) wrap(W, i * 67 + rr(-20, 20), 50, x => tree(c, x, f(x) + 12, rr(56, 90), i % 3 ? "#6aae60" : "#eda3c0")); },
    mid(c) {
      meadow(c, MW, 676, "#6db54c", ["#ff6f91", "#ffd75e", "#ffffff", "#c88af0"]);
      // gulli arkalar xiyoboni
      [420, 1380].forEach(x => { for (let k = 0; k < 2; k++) { c.strokeStyle = k ? "#4f9a48" : "#35763a"; c.lineWidth = k ? 20 : 26; c.beginPath(); c.moveTo(x - 96, 722); c.lineTo(x - 96, 600); c.arc(x, 600, 96, Math.PI, 0); c.lineTo(x + 96, 722); c.stroke(); } for (let i = 0; i < 46; i++) { const t = i / 45; let px, py; if (t < .22) { px = x - 96; py = 722 - t / .22 * 122; } else if (t > .78) { px = x + 96; py = 600 + (t - .78) / .22 * 122; } else { const a = Math.PI + (t - .22) / .56 * Math.PI; px = x + Math.cos(a) * 96; py = 600 + Math.sin(a) * 96; } flower(c, px + rr(-9, 9), py + rr(-9, 9), rr(7, 11), pick(["#ff5c86", "#ffd75e", "#ffffff", "#c06af0"])); } });
      // favvora
      const x = 900; disc(c, x, 722, 130, 18, "#d9cdb8"); disc(c, x, 718, 118, 13, "#54b4d8"); box(c, x - 10, 640, 20, 78, round(c, x - 10, 20, "#e6dcc8"), "#8d8270", 2); disc(c, x, 642, 52, 10, "#cfc3ae"); disc(c, x, 639, 46, 7, "#7fd0ea"); for (let i = -4; i <= 4; i++) { if (!i) continue; c.strokeStyle = "rgba(235,250,255,.85)"; c.lineWidth = 3; c.beginPath(); c.moveTo(x, 600); c.quadraticCurveTo(x + i * 14, 566, x + i * 25, 716); c.stroke(); }
      for (let k = 0; k < 3; k++) for (let i = 0; i < 64; i++) wrap(MW, i * 30 + k * 15, 20, q => { if (Math.abs(q - 900) > 150) flower(c, q, 700 + k * 13 + Math.sin(q / 60) * 4, 7 + k, ["#ff5c86", "#ffd75e", "#a45cf0"][k]); });
      [40, 210, 640, 1130, 1210, 1600, 1760].forEach((q, i) => tree(c, q, 712, i % 2 ? 150 : 200, i % 2 ? "#f08fb0" : "#57a24c")); [290, 560, 1070, 1500, 1690].forEach(q => bush(c, q, 716, 60, "#5aa84c"));
    } }
};
// uzoqdagi eski shahar: past uylar, gumbaz va minoralar tuman ichida
function city(c, wallC, domeC, treeC) {
  for (let i = 0; i < 30; i++) wrap(W, R() * W, 50, x => tree(c, x, 660, rr(60, 110), treeC, i % 2 ? "terak" : ""));
  for (let i = 0; i < 26; i++) wrap(W, i * 62 + rr(-12, 12), 90, x => { const w = rr(60, 104), h = rr(44, 92), col = mix(wallC, i % 2 ? "#ffffff" : "#8a6a4a", rr(.02, .18)); box(c, x - w / 2, 672 - h, w, h + 20, lin(c, x - w / 2, 0, x + w / 2, 0, [lit(col, .2), dim(col, .14)]), dim(col, .28), 1.5); for (let k = 0; k < 2; k++) { arch(c, x - w * .22 + k * w * .44, 672 - h * .35, w * .16, h * .36); c.fillStyle = dim(col, .36); c.fill(); } if (i % 5 === 1) { const r = w * .32, y = 672 - h; c.beginPath(); c.moveTo(x - r, y); c.bezierCurveTo(x - r * 1.1, y - r * .8, x - r * .5, y - r * 1.1, x, y - r * 1.4); c.bezierCurveTo(x + r * .5, y - r * 1.1, x + r * 1.1, y - r * .8, x + r, y); c.closePath(); c.fillStyle = lin(c, x - r, 0, x + r, 0, [lit(domeC, .35), domeC, dim(domeC, .2)]); c.fill(); } if (i % 7 === 3) { const t = 672 - h - 110; poly(c, [[x - 12, 672 - h], [x - 8, t], [x + 8, t], [x + 12, 672 - h]], lin(c, x - 12, 0, x + 12, 0, [lit(col, .25), dim(col, .2)]), dim(col, .28), 1.5); box(c, x - 11, t - 14, 22, 14, col, dim(col, .28), 1.5); poly(c, [[x - 11, t - 14], [x, t - 32], [x + 11, t - 14]], domeC); } });
  box(c, 0, 668, W, G - 668, dim(wallC, .05));
}
function ship(c, x, y, s, col) {   // Mo'ynoqdagi zanglagan kema
  c.save(); c.translate(x, y); c.scale(s, s); c.rotate(-.07);
  poly(c, [[-120, -52], [-96, 0], [92, 0], [132, -64], [70, -52]], lin(c, 0, -60, 0, 0, [lit(col, .22), col, dim(col, .45)]), dim(col, .65), 2.5);
  poly(c, [[-114, -38], [-108, -26], [106, -26], [116, -38]], rgba("#2f6f86", .75)); for (let i = 0; i < 26; i++) disc(c, rr(-100, 100), rr(-48, -4), rr(3, 11), rr(2, 6), rgba(i % 2 ? "#d98a4a" : "#4a241a", .4)); for (let i = 0; i < 6; i++) line(c, [[-84 + i * 34, -50], [-80 + i * 34, 0]], rgba("#2b1410", .35), 2);
  box(c, -84, -92, 78, 40, lin(c, 0, -92, 0, -52, ["#e6d8bf", "#a8937a"]), "#4a3428", 2); for (let i = 0; i < 4; i++) box(c, -76 + i * 18, -82, 11, 12, "#3a4a58", "#4a3428", 1.5); box(c, -70, -114, 44, 22, "#cbb89c", "#4a3428", 2); box(c, -34, -132, 16, 40, round(c, -34, 16, col), "#4a241a", 2);
  line(c, [[40, -54], [40, -150]], "#5a3a2c", 5); line(c, [[40, -146], [122, -62]], "#5a3a2c", 1.6); line(c, [[40, -146], [-26, -94]], "#5a3a2c", 1.6); line(c, [[40, -104], [84, -128]], "#5a3a2c", 4);
  c.restore();
}

// ---------- alohida jonli rasmlar ----------
const SPR = {};
function sprites() {
  if (SPR.boat) return; seed(77);
  SPR.gondola = mk(64, 84, c => { line(c, [[32, 4], [32, 34]], "#33475c", 4); box(c, 22, 2, 20, 7, "#33475c"); c.beginPath(); c.moveTo(8, 38); c.quadraticCurveTo(8, 32, 16, 32); c.lineTo(48, 32); c.quadraticCurveTo(56, 32, 56, 38); c.lineTo(53, 74); c.quadraticCurveTo(52, 80, 46, 80); c.lineTo(18, 80); c.quadraticCurveTo(12, 80, 11, 74); c.closePath(); c.fillStyle = lin(c, 8, 0, 56, 0, ["#ff8a5c", "#d9432f", "#8f2418"]); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); box(c, 14, 40, 16, 18, "#d5f0fb", INK, 1.6); box(c, 34, 40, 16, 18, "#a9d8ee", INK, 1.6); box(c, 11, 64, 42, 5, "#ffd75e"); });
  SPR.boat = mk(180, 150, c => { c.translate(90, 128); line(c, [[0, -8], [0, -118]], "#6b4426", 5); c.beginPath(); c.moveTo(4, -114); c.quadraticCurveTo(66, -70, 58, -18); c.lineTo(4, -20); c.closePath(); c.fillStyle = lin(c, 0, 0, 62, 0, ["#fffaf0", "#e4d3b4"]); c.fill(); c.strokeStyle = "#8a6a44"; c.lineWidth = 2; c.stroke(); box(c, 6, -58, 48, 9, "#b8223f"); c.beginPath(); c.moveTo(-4, -100); c.quadraticCurveTo(-44, -60, -46, -20); c.lineTo(-4, -20); c.closePath(); c.fillStyle = "#f0e2c6"; c.fill(); c.stroke(); c.beginPath(); c.moveTo(-76, -14); c.quadraticCurveTo(0, 0, 80, -18); c.quadraticCurveTo(66, 16, 44, 18); c.lineTo(-48, 18); c.quadraticCurveTo(-68, 12, -76, -14); c.closePath(); c.fillStyle = lin(c, 0, -16, 0, 18, ["#b8733e", "#6e3e1e"]); c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); line(c, [[-66, 0], [68, -3]], "#ffd75e", 4); });
  SPR.wheel = mk(192, 192, c => { c.translate(96, 96); for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line(c, [[0, 0], [Math.cos(a) * 82, Math.sin(a) * 82]], "#5a3418", 8); line(c, [[0, 0], [Math.cos(a) * 82, Math.sin(a) * 82]], "#a8703c", 4); } [[82, 10], [54, 6]].forEach(q => { c.beginPath(); c.arc(0, 0, q[0], 0, TAU); c.strokeStyle = "#4a2a14"; c.lineWidth = q[1] + 4; c.stroke(); c.strokeStyle = "#a8703c"; c.lineWidth = q[1]; c.stroke(); }); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i * TAU / 12 + .13); poly(c, [[78, -11], [94, -9], [94, 9], [78, 11]], "#c48a4c", "#4a2a14", 2); c.restore(); } disc(c, 0, 0, 14, 14, "#4a2a14"); disc(c, -2, -2, 9, 9, "#ffd75e"); });
}
function cloud(col, shade, s) {
  return mk(300, 130, c => { const pts = []; for (let i = 0; i < 13; i++) { const t = i / 12, h = Math.sin(t * Math.PI); pts.push([36 + t * 228 + rr(-6, 6), 92 - h * rr(18, 40), 16 + h * rr(14, 26)]); }
    pts.forEach(p => disc(c, p[0], p[1] + 5, p[2], p[2] * .9, shade)); pts.forEach(p => disc(c, p[0] - 2, p[1] - 2, p[2] * .94, p[2] * .82, mix(shade, col, .6))); pts.forEach(p => disc(c, p[0] - 5, p[1] - 7, p[2] * .72, p[2] * .6, col));
    c.globalCompositeOperation = "destination-out"; c.fillStyle = lin(c, 0, 92, 0, 122, ["rgba(0,0,0,0)", "rgba(0,0,0,.9)"]); c.fillRect(0, 92, 300, 40); });
}

// ---------- to'siqlar ----------
const PAD = 22, OH = 520;
function shade(c, w, h) { c.fillStyle = lin(c, 0, 0, w, 0, [[0, "rgba(24,14,44,.16)"], [.2, "rgba(255,248,222,.34)"], [.46, "rgba(255,248,222,0)"], [1, "rgba(24,14,44,.5)"]]); c.fillRect(0, 0, w, h); }
const edge = (c, x, y, w, h) => { c.strokeStyle = INK; c.lineWidth = 4; c.lineJoin = "round"; c.strokeRect(x, y, w, h); };
function capBand(c, x, y, w, h, col, p) { box(c, x, y, w, h, col); if (p) { c.fillStyle = p; c.fillRect(x, y + 4, w, h - 8); } c.save(); c.translate(x, y); shade(c, w, h); c.restore(); edge(c, x, y, w, h); }
function stone(c, w, h, col, strata) {
  box(c, 0, 0, w, h, lin(c, 0, 0, w, 0, [lit(col, .3), col, dim(col, .42)])); c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip();
  for (let y = 0; y < h; y += strata ? 34 : 58) { const p = [[0, y], [w * .3, y + rr(-9, 9)], [w * .65, y + rr(-9, 9)], [w, y + rr(-6, 6)]]; if (strata) { poly(c, p.concat([[w, y + 14], [0, y + 14]]), rgba((y / 34 | 0) % 2 ? lit(col, .5) : dim(col, .35), .4)); } line(c, p, rgba(dim(col, .7), .55), 2.6); line(c, p.map(q => [q[0], q[1] + 3]), rgba(lit(col, .6), .4), 1.8); }
  for (let i = 0; i < h / 24; i++) { const x = rr(0, w), y = rr(0, h), s = rr(14, 34); poly(c, [[x, y], [x + s, y + s * .3], [x + s * .7, y + s], [x - s * .2, y + s * .8]], i % 2 ? rgba(lit(col, .5), .26) : rgba(dim(col, .5), .24)); }
  c.restore();
}
function vines(c, w, h, n, fl) { for (let i = 0; i < n; i++) { const x = rr(4, w - 4), y = rr(8, h - 4), s = rr(6, 11); c.save(); c.translate(x, y); c.rotate(rr(-1, 1)); disc(c, 0, 0, s, s * .62, i % 3 ? "#4f9a48" : "#2f7440"); disc(c, -1, -s * .16, s * .7, s * .28, "#86c65e"); c.restore(); } if (fl) for (let i = 0; i < n / 5; i++) flower(c, rr(8, w - 8), rr(10, h - 8), rr(6, 9), pick(fl)); }
const BOT = {
  chimyon(c, w, h) { stone(c, w, h, "#7d90a6"); edge(c, 0, 0, w, h + 9); c.beginPath(); c.moveTo(-9, 0); c.lineTo(-9, 20); for (let i = 0; i <= 8; i++) c.quadraticCurveTo(-9 + (i + .5) * (w + 18) / 9, 24 + (i % 2 ? 30 : 12), -9 + (i + 1) * (w + 18) / 9, 20); c.lineTo(w + 9, 0); c.closePath(); c.fillStyle = lin(c, 0, 0, 0, 40, ["#ffffff", "#cfe2f4"]); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); },
  zomin(c, w, h) { stone(c, w, h, "#8b8678"); vines(c, w, h, 34); edge(c, 0, 0, w, h + 9); grassCap(c, w, "#5fa345", ["#ffffff", "#ffd75e"]); },
  river(c, w, h) { box(c, 0, 0, w, h, "#b7ab98"); for (let y = 30, r = 0; y < h; y += 34, r++) for (let x = r % 2 ? -26 : 0; x < w; x += 52) box(c, x + 2, y + 2, 48, 30, mix("#c4b8a4", "#93897a", R()), "#6f675c", 2); shade(c, w, h); for (let i = 0; i < 40; i++) disc(c, rr(0, w), h - 330 + rr(0, 300), rr(5, 14), rr(3, 6), "rgba(84,120,60,.35)"); edge(c, 0, 0, w, h + 9); capBand(c, -10, 0, w + 20, 30, "#d8ccb6"); },
  samarkand(c, w, h, v) { const b = blue(c); tower(c, w, h, "#e0bd86", [b.g, b.z, b.r, b.z]); capBand(c, -10, 0, w + 20, 32, "#17417e", v ? b.r : b.g); },
  bukhara(c, w, h) { const a = "#d2a064", k = "#8f5f31"; tower(c, w, h, a, [pat(c, "yoy", a, k, k), pat(c, "romb", lit(a, .1), "#a8743f", "#6f4521"), pat(c, "zig", lit(a, .1), "#a06c39", "#7c4d26")]); capBand(c, -10, 0, w + 20, 32, "#b98246", pat(c, "girih", "#1f7f9a", "#f0d9a8", "#ffd75e", .9)); },
  navoiy(c, w, h) { stone(c, w, h, "#bd6a3e", true); c.strokeStyle = "#ffdca6"; c.lineWidth = 4; c.lineCap = "round"; for (let y = 84; y < h; y += 118) { c.save(); c.translate(w / 2 + (y % 3 - 1) * 16, y); c.scale(1.6, 1.6); c.beginPath(); c.moveTo(-20, 0); c.lineTo(18, 0); c.moveTo(-16, 0); c.lineTo(-20, 18); c.moveTo(18, 0); c.lineTo(20, 18); c.moveTo(18, 0); c.lineTo(26, -10); c.moveTo(24, -9); c.quadraticCurveTo(12, -30, -8, -20); c.stroke(); c.restore(); } edge(c, 0, 0, w, h + 9); capBand(c, -8, 0, w + 16, 22, "#e0985e"); },
  qashqa(c, w, h) { const b = blue(c); tower(c, w, h, "#d8b27a", [b.g, b.r, b.g]); for (let y = 52; y < h; y += 118) { box(c, w * .2, y, w * .6, 92, "#17417e", "#ffd75e", 3); arch(c, w / 2, y + 86, w * .44, 76); c.fillStyle = pat(c, "gul", "#1c98b0", "#fff4cf", "#ffd75e"); c.fill(); c.strokeStyle = "#ffd75e"; c.lineWidth = 3; c.stroke(); } edge(c, 0, 0, w, h + 9); capBand(c, -10, 0, w + 20, 30, "#e8c790", b.z); },
  surxon(c, w, h) { stone(c, w, h, "#b4542f", true); edge(c, 0, 0, w, h + 9); grassCap(c, w, "#9a9a48"); },
  khiva(c, w, h) { tower(c, w, h, "#15857c", [pat(c, "girih", "#15857c", "#f7ead0", "#ffd75e"), pat(c, "zig", "#f7ead0", "#15857c", "#1f5fa8"), pat(c, "romb", "#0f6c70", "#3fc0ae", "#f7ead0"), pat(c, "gul", "#1f5fa8", "#3fc0ae", "#f7ead0")]); capBand(c, -10, 0, w + 20, 30, "#e0b77e", pat(c, "yoy", "#e0b77e", "#7c4d26", "#7c4d26")); },
  aral(c, w, h) { box(c, 0, 0, w, h, "#9a4f36"); for (let x = 0; x < w; x += 20) box(c, x, 0, 9, h, rgba("#c97a52", .6)); for (let i = 0; i < 80; i++) disc(c, rr(0, w), rr(0, h), rr(6, 22), rr(4, 12), rgba(pick(["#d98a4a", "#5a2a1c", "#7f3a28"]), .4)); for (let y = 88; y < h; y += 116) { box(c, 0, y - 44, w, 6, "#5a2a1c"); disc(c, w / 2, y + 12, 34, 34, INK); disc(c, w / 2, y + 12, 30, 30, "#d9b98a"); disc(c, w / 2, y + 12, 21, 21, "#23404e"); poly(c, [[w / 2 - 14, y + 16], [w / 2 + 2, y - 4], [w / 2 + 8, y], [w / 2 - 8, y + 22]], "rgba(190,230,240,.5)"); for (let k = 0; k < 8; k++) disc(c, w / 2 + Math.cos(k * TAU / 8) * 26, y + 12 + Math.sin(k * TAU / 8) * 26, 2.6, 2.6, "#6b3a20"); } shade(c, w, h); edge(c, 0, 0, w, h + 9); capBand(c, -9, 0, w + 18, 26, "#6b3324"); for (let x = 4; x < w; x += 22) disc(c, x, 13, 3.4, 3.4, "#d98a4a"); },
  fergana(c, w, h) { tower(c, w, h, "#ecd9ae", [pat(c, "girih", "#1c86a6", "#fdf6e0", "#e2563b"), pat(c, "zig", "#fdf6e0", "#c9442f", "#1c86a6"), pat(c, "romb", "#e0a02e", "#1c86a6", "#fdf6e0")]); for (let y = 92; y < h; y += 132) { disc(c, w / 2, y + 16, 46, 46, INK); disc(c, w / 2, y + 16, 42, 42, "#17417e"); disc(c, w / 2, y + 16, 37, 37, "#fdf6e0"); for (let k = 0; k < 10; k++) disc(c, w / 2 + Math.cos(k * TAU / 10) * 24, y + 16 + Math.sin(k * TAU / 10) * 24, 8, 8, k % 2 ? "#1c98b0" : "#1f5fa8"); disc(c, w / 2, y + 16, 11, 11, "#e0a02e"); } edge(c, 0, 0, w, h + 9); capBand(c, -10, 0, w + 20, 30, "#c9442f", pat(c, "gul", "#c9442f", "#fdf6e0", "#ffd75e")); },
  andijon(c, w, h) { for (let x = 0; x < w; x += w / 6) box(c, x, 0, w / 6, h, mix("#a8703c", "#7d4e28", R()), "#4a2a14", 2); for (let i = 0; i < 40; i++) { const x = rr(4, w - 4), y = rr(0, h); line(c, [[x, y], [x + rr(-2, 2), y + rr(20, 50)]], "rgba(60,30,12,.4)", 2); } shade(c, w, h); for (let y = 46; y < h; y += 100) { box(c, 0, y, w, 16, "#5a3418", INK, 2); [14, w - 14].forEach(x => disc(c, x, y + 8, 5, 5, "#ffd75e")); } vines(c, w, h, 20); edge(c, 0, 0, w, h + 9); grassCap(c, w, "#5aa548", ["#ff6f91", "#ffffff"]); },
  namangan(c, w, h) { box(c, 0, 0, w, h, "#3f8a42"); c.save(); c.beginPath(); c.rect(0, 0, w, h); c.clip(); vines(c, w, h, 260); for (let i = 0; i < 64; i++) flower(c, rr(8, w - 8), 36 + (i + .5) * (h - 40) / 64, rr(11, 17), ["#ff5c86", "#ffd75e", "#ffffff", "#a45cf0", "#ff8a4c"][i % 5]); c.restore(); shade(c, w, h); edge(c, 0, 0, w, h + 9); grassCap(c, w, "#6cbc50", ["#ff5c86", "#ffd75e", "#ffffff"]); }
};
function tower(c, w, h, col, ps) { box(c, 0, 0, w, h, col); for (let y = 32, i = 0; y < h; i++) { const hh = i % 2 ? 26 : 60; c.fillStyle = ps[i % ps.length]; c.fillRect(0, y, w, hh); box(c, 0, y + hh, w, 8, lit(col, .35)); c.fillStyle = rgba(INK, .55); c.fillRect(0, y + hh, w, 2); c.fillRect(0, y + hh + 7, w, 2); y += hh + 9; } shade(c, w, h); edge(c, 0, 0, w, h + 9); }
function grassCap(c, w, col, fl) { c.beginPath(); c.moveTo(-9, 4); c.quadraticCurveTo(w / 2, -4, w + 9, 4); c.lineTo(w + 9, 20); for (let i = 0; i < 9; i++) c.quadraticCurveTo(w + 9 - (i + .5) * (w + 18) / 9, 26 + (i % 2 ? 26 : 10), w + 9 - (i + 1) * (w + 18) / 9, 20); c.closePath(); c.fillStyle = lin(c, 0, 0, 0, 40, [lit(col, .3), col, dim(col, .25)]); c.fill(); c.strokeStyle = INK; c.lineWidth = 4; c.stroke(); for (let i = 0; i < 16; i++) tuft(c, rr(0, w), rr(12, 26), 11, col, 3); if (fl) for (let i = 0; i < 7; i++) flower(c, 10 + i * (w - 20) / 6, rr(10, 20), 6, fl[i % fl.length]); }
// yuqoridagi to'siqlar: v=1 keng, v=0 ingichka; pastki uchi y=h
function rockTop(col, tip) { return (c, w, h, v) => { stone(c, w, h, col, !tip); edge(c, 0, -9, w, h + 9); if (tip) { c.beginPath(); c.moveTo(-5, h - 26); for (let i = 0; i < (v ? 7 : 3); i++) { const s = (w + 10) / (v ? 7 : 3); c.lineTo(-5 + (i + .5) * s, h + (i % 2 ? 4 : 12)); c.lineTo(-5 + (i + 1) * s, h - 20); } c.lineTo(w + 5, h - 40); c.lineTo(-5, h - 40); c.closePath(); c.fillStyle = lin(c, 0, h - 40, 0, h + 10, tip); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); } else capBand(c, -7, h - 24, w + 14, 24, lit(col, .2)); }; }
function woodTop(wood, tiles) { return (c, w, h, v) => {
  if (v) { const p = tiles(c); box(c, 0, 0, w, h - 30, "#e0c190"); for (let y = h - 96, i = 0; y > -80; y -= 74, i++) { c.fillStyle = p[i % p.length]; c.fillRect(8, y, w - 16, 60); box(c, 0, y - 10, w, 8, "#ffd75e", INK, 1.6); } shade(c, w, h - 30); edge(c, 0, -9, w, h - 21); for (let r = 0; r < 3; r++) { const n = 4 + r, s = w / n; for (let i = 0; i < n; i++) { const x = i * s, y = h - 34 + r * 12; c.beginPath(); c.moveTo(x, y - 8); c.lineTo(x + s, y - 8); c.lineTo(x + s, y + 2); c.quadraticCurveTo(x + s * .8, y + 12, x + s / 2, y + 13); c.quadraticCurveTo(x + s * .2, y + 12, x, y + 2); c.closePath(); c.fillStyle = r % 2 ? "#1f7fa8" : "#f3dcae"; c.fill(); c.strokeStyle = INK; c.lineWidth = 2.4; c.stroke(); } } capBand(c, -8, h - 50, w + 16, 16, "#ffd75e"); }
  else { box(c, 4, 0, w - 8, h - 50, round(c, 4, w - 8, wood)); for (let y = h - 120; y > -40; y -= 58) { c.strokeStyle = rgba(lit(wood, .5), .7); c.lineWidth = 2.4; c.beginPath(); c.moveTo(9, y); c.quadraticCurveTo(w / 2, y + 26, w - 9, y); c.moveTo(9, y + 14); c.quadraticCurveTo(w / 2, y + 40, w - 9, y + 14); c.stroke(); box(c, 2, y - 8, w - 4, 6, dim(wood, .3)); } edge(c, 4, -9, w - 8, h - 40); c.beginPath(); c.moveTo(5, h - 62); c.bezierCurveTo(-9, h - 40, -5, h - 20, w / 2 - 8, h - 12); c.lineTo(w / 2, h + 6); c.lineTo(w / 2 + 8, h - 12); c.bezierCurveTo(w + 5, h - 20, w + 9, h - 40, w - 5, h - 62); c.closePath(); c.fillStyle = round(c, 0, w, lit(wood, .15)); c.fill(); c.strokeStyle = INK; c.lineWidth = 3.4; c.stroke(); line(c, [[1, h - 42], [w - 1, h - 42]], "#ffd75e", 4); }
}; }
function steelTop(col) { return (c, w, h, v) => {
  if (v) { [0, w - 18].forEach(x => box(c, x, -9, 18, h, round(c, x, 18, col), INK, 3)); for (let y = h - 60, k = 0; y > -60; y -= 56, k++) { const p = k % 2 ? [[14, y], [w - 14, y + 52]] : [[w - 14, y], [14, y + 52]]; line(c, p, INK, 14); line(c, p, lit(col, .15), 8); line(c, [[14, y], [w - 14, y]], INK, 11); line(c, [[14, y], [w - 14, y]], col, 6); [9, w - 9].forEach(x => disc(c, x, y, 5, 5, lit(col, .5))); } for (let i = 0; i < 16; i++) disc(c, pick([9, w - 9]) + rr(-6, 6), rr(0, h), 4, 8, rgba("#b8602f", .4)); capBand(c, -7, h - 30, w + 14, 30, "#f0b32e"); c.save(); c.beginPath(); c.rect(-5, h - 27, w + 10, 24); c.clip(); for (let x = -40; x < w + 40; x += 34) poly(c, [[x, h], [x + 16, h], [x + 40, h - 30], [x + 24, h - 30]], INK); c.restore(); }
  else { for (let y = h - 74; y > -40; y -= 30) { const k = (h - 74 - y) / 30 % 2; c.strokeStyle = INK; c.lineWidth = k ? 13 : 16; c.beginPath(); c.ellipse(w / 2, y, k ? 4 : 12, 19, 0, 0, TAU); c.stroke(); c.strokeStyle = k ? lit(col, .3) : col; c.lineWidth = k ? 8 : 10; c.stroke(); } c.lineCap = "round"; const hook = () => { c.beginPath(); c.moveTo(w / 2, h - 62); c.lineTo(w / 2, h - 8); c.moveTo(-3, h - 26); c.quadraticCurveTo(0, h - 4, w / 2, h - 4); c.quadraticCurveTo(w, h - 4, w + 3, h - 26); c.moveTo(4, h - 48); c.lineTo(w - 4, h - 48); c.stroke(); }; c.strokeStyle = INK; c.lineWidth = 15; hook(); c.strokeStyle = lit(col, .25); c.lineWidth = 8; hook(); }
}; }
function vineTop(fruit, fl) { return (c, w, h, v) => {
  if (v) { [0, w - 16].forEach(x => box(c, x, -9, 16, h - 16, round(c, x, 16, "#9a6636"), INK, 3)); for (let y = h - 40; y > -30; y -= 42) box(c, -4, y, w + 8, 12, lin(c, 0, y, 0, y + 12, ["#c08a4c", "#7a4a24"]), INK, 2.4); } else box(c, 6, -9, w - 12, h - 10, round(c, 6, w - 12, "#8a5a30"), INK, 3);
  c.save(); c.beginPath(); c.rect(-9, -10, w + 18, h + 18); c.clip(); vines(c, w, h, v ? 170 : 80, fl); for (let i = 0; i < (v ? 9 : 5); i++) { const x = v ? 16 + (i % 3) * (w - 32) / 2 : w / 2 + (i % 2 ? 7 : -7), y = h - 46 - i * (v ? 48 : 84); for (let k = 0; k < 10; k++) { const r = k < 4 ? 0 : k < 7 ? 1 : k < 9 ? 2 : 3, n = 4 - r, q = [0, 4, 7, 9][r], gx = x + (k - q - (n - 1) / 2) * 9, gy = y + r * 9; disc(c, gx, gy, 6.4, 6.4, dim(fruit, .5)); disc(c, gx - .6, gy - .8, 5, 5, fruit); disc(c, gx - 2, gy - 2.4, 1.5, 1.5, "#fff"); } } c.restore();
  capBand(c, -6, h - 16, w + 12, 16, "#a8703c");
}; }
const TOP = (() => { const bt = c => { const b = blue(c); return [b.g, b.r, b.z]; }; const brown = c => [pat(c, "romb", "#d9a96a", "#a8743f", "#6f4521"), pat(c, "girih", "#1f7f9a", "#f0d9a8", "#ffd75e"), pat(c, "yoy", "#d2a064", "#8f5f31", "#8f5f31")]; return {
  chimyon: rockTop("#7588a0", ["#e9f7ff", "#8fd0ee"]), zomin: vineTop("#4e86c8"), river: steelTop("#4f7391"), samarkand: woodTop("#9a5c30", bt), bukhara: woodTop("#8a5228", brown), navoiy: rockTop("#a8552f"), qashqa: woodTop("#9a5c30", bt), surxon: rockTop("#9c4526"),
  khiva: woodTop("#7d4a26", c => [pat(c, "girih", "#15857c", "#f7ead0", "#ffd75e"), pat(c, "romb", "#0f6c70", "#3fc0ae", "#f7ead0")]), aral: steelTop("#8a5442"), fergana: woodTop("#a8663a", c => [pat(c, "girih", "#1c86a6", "#fdf6e0", "#e2563b"), pat(c, "gul", "#c9442f", "#fdf6e0", "#ffd75e")]), andijon: vineTop("#7a3f9a"), namangan: vineTop("#e0405c", ["#ff5c86", "#ffd75e", "#ffffff"]) }; })();

// ---------- yer va yaqin qatlam ----------
function ground(th, s) {
  return mk(W, 192, c => {
    const g = th.gnd, paved = s.near === "city", sand = s.near === "sand";
    box(c, 0, 20, W, 172, lin(c, 0, 20, 0, 192, [lit(g, .12), g, dim(g, .45)]));
    for (let k = 0; k < 3; k++) { const f = wave(W, 82 + k * 34, 6, k * 2, 4 + k); hill(c, W, f, 192, [rgba(k % 2 ? lit(g, .2) : dim(g, .25), .55), rgba(dim(g, .5), .5)]); }
    for (let i = 0; i < 90; i++) { const y = rr(66, 184), r = rr(4, 15); wrap(W, R() * W, 30, x => { disc(c, x, y + 2, r + 1.5, r * .62 + 1.5, dim(g, .6)); disc(c, x, y, r, r * .6, mix(g, "#b8a890", rr(.2, .6))); disc(c, x - r * .25, y - r * .18, r * .5, r * .22, "rgba(255,248,225,.35)"); }); }
    if (paved) { for (let r = 0; r < 2; r++) for (let i = 0; i < 20; i++) { const x = i * 80 + (r ? 40 : 0); wrap(W, x, 90, q => { box(c, q + 2, 14 + r * 24, 76, 22, mix(lit(th.gnd, .42), "#c79f68", R() * .5), dim(g, .55), 2.4); c.fillStyle = "rgba(255,250,230,.35)"; c.fillRect(q + 5, 17 + r * 24, 68, 4); }); } const p = pat(c, "romb", th.rim, "#ffd75e", "#fff4cf", .66667); c.fillStyle = p; c.fillRect(0, 0, W, 14); line(c, [[0, 14], [W, 14]], INK, 3); line(c, [[0, 1], [W, 1]], INK, 3); }
    else if (sand) { hill(c, W, wave(W, 14, 5, 1, 5), 62, [lit(s.nc, .4), s.nc, rgba(s.nc, .2)], INK); for (let i = 0; i < 80; i++) { const y = rr(24, 54); wrap(W, R() * W, 40, x => line(c, [[x, y], [x + 16, y - 2], [x + 34, y]], rgba(dim(s.nc, .4), .35), 2)); } for (let i = 0; i < 12; i++) wrap(W, R() * W, 60, x => rocks(c, x, 34, rr(14, 26), mix(s.nc, "#8a5a40", .5))); }
    else { const f = wave(W, 14, 4, 1, 6); c.beginPath(); c.moveTo(0, f(0)); for (let x = 0; x <= W; x += 8) c.lineTo(x, f(x)); for (let i = 80; i >= 0; i--) c.quadraticCurveTo(i * 20 + 10, i % 2 ? 72 : 58, i * 20, 46); c.closePath(); c.fillStyle = lin(c, 0, 6, 0, 66, [lit(s.nc, .35), s.nc, dim(s.nc, .35)]); c.fill(); c.strokeStyle = INK; c.lineWidth = 3; c.stroke(); c.fillStyle = g; c.fillRect(0, 100, 1, 1); for (let i = 0; i < 260; i++) { const y = rr(18, 44); wrap(W, R() * W, 20, x => tuft(c, x, y, rr(8, 14), s.nc, 3)); } if (s.near === "garden") for (let i = 0; i < 60; i++) { const y = rr(20, 44); wrap(W, R() * W, 20, x => flower(c, x, y, rr(5, 8), pick(["#ff6f91", "#ffd75e", "#ffffff", "#c88af0"]))); } }
  });
}
function near(s) {   // yer oldidagi butalar: tez suriladi, chuqurlik beradi
  return mk(W, 130, c => { const y = 122;
    if (s.near === "sand") { for (let i = 0; i < 9; i++) wrap(W, i * 178 + rr(-50, 50), 80, x => R() < .5 ? rocks(c, x, y, rr(26, 46), dim(s.nc, .2)) : (() => { for (let k = 0; k < 12; k++) line(c, [[x, y], [x + rr(-34, 34), y - rr(22, 56)]], k % 2 ? "#8f8a4c" : "#5f5a30", 2.6); })()); }
    else if (s.near === "reed") for (let i = 0; i < 11; i++) wrap(W, i * 146 + rr(-40, 40), 80, x => reeds(c, x, y, rr(66, 108), 14));
    else for (let i = 0; i < 14; i++) wrap(W, i * 114 + rr(-34, 34), 80, x => { bush(c, x, y, rr(60, 104), dim(s.nc, rr(.02, .2))); if (s.near === "garden") for (let k = 0; k < 7; k++) flower(c, x + rr(-34, 34), y - rr(10, 40), rr(5, 8), pick(["#ff6f91", "#ffd75e", "#ffffff"])); if (s.near === "city" && i % 5 === 2) { box(c, x + 52, y - 84, 6, 84, "#3a3346"); disc(c, x + 55, y - 92, 13, 15, "#3a3346"); disc(c, x + 55, y - 92, 9, 11, "#ffe9a0"); } });
  });
}

// ---------- yig'ish va chizish ----------
let cur = null, key = "";
const tashNear = { near: "grass", nc: "#4f8a3f", cloud: "#ffffff", haze: "#e9e4d6", amb: ["barg", "#8fae4a", 8] };
function build(th, idx, widths) {
  if (key === th.theme) return; key = th.theme; sprites(); seed(1000 + idx * 97);
  const s = S[th.theme] || tashNear, L = { s };
  L.clouds = [0, 1, 2].map(() => cloud(s.cloud, mix(s.cloud, s.haze === "#e9e4d6" ? "#9fb4c8" : dim(s.sky[1], .12), .5)));
  L.near = near(s);
  if (S[th.theme]) {
    L.sky = mk(W, G, c => {
      box(c, 0, 0, W, G, lin(c, 0, 0, 0, 660, s.sky)); const [x, y, r, col] = s.sun;
      const gl = c.createRadialGradient(x, y, r * .6, x, y, r * 7); gl.addColorStop(0, rgba(col, .75)); gl.addColorStop(.25, rgba(col, .28)); gl.addColorStop(1, rgba(col, 0)); c.fillStyle = gl; c.fillRect(0, 0, W, G);
      for (let i = 0; i < 10; i++) { const a = i * TAU / 10 + .2; c.save(); c.translate(x, y); c.rotate(a); poly(c, [[r * 1.3, -7], [r * 6, -46], [r * 6, 46], [r * 1.3, 7]], rgba(col, .055)); c.restore(); }
    });
    L.far = mk(W, G, c => s.far(c)); L.back = mk(W, G, c => s.back(c));
    L.back.getContext("2d"); { const c = L.back.getContext("2d"); c.globalCompositeOperation = "source-atop"; c.fillStyle = rgba(s.haze, .34); c.fillRect(0, 0, W, G); c.globalCompositeOperation = "source-over"; }
    const M = 220, big = mk(MW + M * 2, G, c => { c.translate(M, 0); s.mid(c); });   // chetdan chiqqan daraxt va binolar ikkinchi chetda davom etadi
    L.mid = mk(MW, G, c => { c.drawImage(big, M, 0, MW, G, 0, 0, MW, G); c.drawImage(big, 0, 0, M, G, MW - M, 0, M, G); c.drawImage(big, MW + M, 0, M, G, 0, 0, M, G); c.globalCompositeOperation = "source-atop"; c.fillStyle = rgba(s.haze, s.near === "city" || s.near === "garden" ? .3 : .2); c.fillRect(0, 0, MW, G); });
    L.ground = ground(th, s);
    L.bot = widths.bot.map((w, v) => mk(w + PAD * 2, OH + PAD, c => { c.translate(PAD, PAD); BOT[th.theme](c, w, OH, v); }));
    L.top = widths.top.map((w, v) => mk(w + PAD * 2, OH + PAD, c => { c.translate(PAD, 0); TOP[th.theme](c, w, OH, v); }));
  }
  cur = L;
}
function tile(ctx, im, off, y) { const w = im.width, o = Math.floor(((off % w) + w) % w); ctx.drawImage(im, -o, y); if (w - o < W) ctx.drawImage(im, w - o, y); }
function clouds(ctx, scroll, t, a) { ctx.globalAlpha = a; for (let i = 0; i < 6; i++) { const sp = .05 + (i % 3) * .025, k = [1, .72, .55][i % 3], x = W - ((scroll * sp + t * .12 * (1 + i % 2) + i * 365) % (W + 420)) + 60; ctx.drawImage(cur.clouds[i % 3], x, 112 + [30, 130, 70, 190, 10, 100][i], 300 * k, 130 * k); } ctx.globalAlpha = 1; }
function birds(ctx, scroll, t) { ctx.strokeStyle = "rgba(38,40,66,.6)"; ctx.lineWidth = 3; ctx.lineCap = "round"; for (let b = 0; b < 5; b++) { const x = W - ((scroll * .16 + t * .8 + 300 + b * 44 + (b > 2 ? 700 : 0)) % (W + 300)) + 100, y = 196 + (b % 3) * 24 + Math.sin(t * .03 + b) * 7, f = Math.sin(t * .22 + b * 1.7) * 7; ctx.beginPath(); ctx.moveTo(x - 13, y - f); ctx.quadraticCurveTo(x - 6, y - 5, x, y); ctx.quadraticCurveTo(x + 6, y - 5, x + 13, y - f); ctx.stroke(); } ctx.lineCap = "butt"; }
function moon(ctx, a) {
  const [x, y, r] = (cur.s.sun || [1290, 190, 48]); if (!SPR.moon) SPR.moon = mk(260, 260, c => { const g = c.createRadialGradient(130, 130, 30, 130, 130, 128); g.addColorStop(0, "rgba(214,226,255,.5)"); g.addColorStop(1, "rgba(214,226,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 260, 260); disc(c, 130, 130, 50, 50, "#f6f1dc"); disc(c, 124, 126, 44, 45, "#fffbec"); [[112, 116, 9], [146, 140, 12], [128, 154, 6], [150, 108, 6]].forEach(q => disc(c, q[0], q[1], q[2], q[2] * .9, "#e3dcc2")); });
  ctx.globalAlpha = a; ctx.drawImage(SPR.moon, x - 130, Math.min(y, 230) - 130); ctx.globalAlpha = 1;
}
function bg(ctx, scroll, t, night) {
  const L = cur, s = L.s; ctx.drawImage(L.sky, 0, 0);
  if (night < 1) { ctx.globalAlpha = 1 - night; disc(ctx, s.sun[0], s.sun[1], s.sun[2], s.sun[2], lit(s.sun[3], .4)); ctx.globalAlpha = 1; }
  clouds(ctx, scroll, t, .95); tile(ctx, L.far, scroll * .1, 0); birds(ctx, scroll, t); tile(ctx, L.back, scroll * .22, 0);
  const wheelFirst = !!s.dyn && L.s === S.chimyon; if (wheelFirst) s.dyn(ctx, scroll, t);
  tile(ctx, L.mid, scroll * .42, 0); if (s.dyn && !wheelFirst) s.dyn(ctx, scroll, t);
}
const nearLayer = (ctx, scroll, dy) => tile(ctx, cur.near, scroll * .72, 600 + (dy || 0));
function bottom(ctx, v, x, y) { const im = cur.bot[v], hh = Math.min(OH + PAD, G - y + PAD + 4); ctx.drawImage(im, 0, 0, im.width, hh, x - PAD, y - PAD, im.width, hh); }
function top(ctx, v, x, L) { const im = cur.top[v]; const hh = Math.min(im.height, L + PAD); ctx.drawImage(im, 0, im.height - hh, im.width, hh, x - PAD, L + PAD - hh, im.width, hh); }
// havodagi mayda narsalar (faqat bezak): qor, barg, gulbarg, qum, chang
function ambient(ctx, scroll, t, wind) {
  const [kind, col, n] = cur.s.amb;
  for (let i = 0; i < n; i++) {
    const sp = kind === "qum" ? 5 : kind === "chang" ? .5 : 1.1, x = W + 40 - ((scroll * .85 + t * sp * (1 + i % 3 * .4) + i * 397) % (W + 80)), fall = kind === "qum" ? .15 : kind === "chang" ? -.18 : .7, y = 110 + (((i * 211 + t * fall * (1 + i % 4 * .25)) % 600) + 600) % 600 + Math.sin(t * .03 + i) * 16;
    ctx.fillStyle = col; ctx.globalAlpha = kind === "qum" ? .5 : kind === "chang" ? .35 + .3 * Math.sin(t * .05 + i) : .85;
    if (kind === "qum") ctx.fillRect(x, y, 26 + i % 4 * 12, 2.4);
    else { ctx.save(); ctx.translate(x, y); ctx.rotate(t * .03 * (i % 2 ? 1 : -1) + i); ctx.beginPath(); const r = 4 + i % 3 * 1.6; if (kind === "barg" || kind === "gul") ctx.ellipse(0, 0, r * 1.7, r * (.35 + .5 * Math.abs(Math.sin(t * .05 + i))), 0, 0, TAU); else ctx.arc(0, 0, kind === "chang" ? 2.6 : r * .8, 0, TAU); ctx.fill(); ctx.restore(); }
  }
  // shamol chiziqlari hududning shamol qoidasini ko'rsatadi
  if (wind) { ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 3; ctx.lineCap = "round"; for (let i = 0; i < 9; i++) { const x = W + 100 - ((scroll * .6 + t * 7 + i * 503) % (W + 300)), y = 160 + (i * 167) % 480 , l = 70 + i % 3 * 40, dy = -wind.up * 46; ctx.globalAlpha = .16 + .34 * Math.abs(wind.k); ctx.beginPath(); ctx.moveTo(x, y); ctx.bezierCurveTo(x + l * .4, y - dy * .1, x + l * .7, y - dy * .5, x + l, y - dy); ctx.stroke(); } ctx.lineCap = "butt"; }
  ctx.globalAlpha = 1;
}
return { build, bg, moon, clouds, near: nearLayer, bottom, top, ambient, ground: (ctx, scroll) => tile(ctx, cur.ground, scroll, GY), themes: Object.keys(S) };
})();
