// @ts-nocheck
// AVTOMATIK YIG'ILGAN: qo'lda o'zgartirmang. Manba: parvoz.js, server/ishlovchi.js. Yig'ish: node server/yig.js
// Parvoz mantig'i: fizika, to'siqlar, urilish va ball. O'yin (ketmon.html) ham, reyting serveri ham shu faylni ishlatadi.
// Bir xil urug' (seed) va bir xil bosishlar har qanday qurilmada bir xil ball beradi, shuning uchun:
// Math.random, Math.sin, Math.hypot ishlatilmaydi. Shu faylda biror son o'zgarsa, VERSION ni oshiring va serverni qayta yig'ing.
const PARVOZ = (() => {
"use strict";
const VERSION = 1;
const W = 1600, GROUND = 747, HUD_H = 98, MIN_Y = HUD_H + 77;   // yuqori panel balandligi; qahramon undan yuqoriga chiqmaydi
const HERO_W = 240, HERO_H = 187, HERO_SCALE = 0.78, HX = 320;
const HIT = [ {x:118.9,y:49.7,r:38.3}, {x:101.0,y:113.0,r:29.9}, {x:219.5,y:127.6,r:20.1}, {x:26.3,y:166.6,r:11.0} ];
const OB = {
  ob_tower: { w:180, h:476, body:[1,179],   top_y:36 },
  ob_build: { w:200, h:473, body:[14,187],  top_y:22 },
  ob_crane: { w:79,  h:556, body:[21,57] },
  ob_truss: { w:163, h:502, body:[16,146] }
};
const BOTS = ["ob_tower", "ob_build"], TOPS = ["ob_crane", "ob_truss"];
// Hududlarning o'z sharti va ochilishi uchun kerak bo'lgan jami ball
const RULES = {
  tashkent:  { need: 0,   txt: "Oddiy parvoz" },
  chimyon:   { need: 0,   txt: "Tog' havosi: sekinroq tushasiz", grav: 0.5, flap: -9.2 },
  river:     { need: 0,   txt: "Daryo shamoli: tezlik o'zgarib turadi", wind: 0.2 },
  zomin:     { need: 15,  txt: "Tor yo'l, lekin tanga ko'p", gap: -25, coin: 0.25 },
  samarkand: { need: 30,  txt: "Ipak yo'li: tanga ko'p, to'siqlar zichroq", coin: 0.25, space: 600 },
  bukhara:   { need: 50,  txt: "Baland minoralar: yo'l tepada", place: "high" },
  navoiy:    { need: 75,  txt: "Cho'l jaziramasi: ketmon og'irroq", grav: 0.78, flap: -12 },
  qashqa:    { need: 105, txt: "To'siqlar juda zich", space: 540 },
  surxon:    { need: 140, txt: "Tog' daralari: goh tepada, goh pastda", place: "zigzag" },
  khiva:     { need: 180, txt: "Tez parvoz, har tanga ikki barobar", speed: 0.9, coinVal: 2 },
  aral:      { need: 225, txt: "Orol shamoli: goh ko'taradi, goh bosadi", lift: 0.16 },
  fergana:   { need: 275, txt: "Turbo tez-tez chiqadi, yo'l torroq", gap: -20, turbo: true },
  andijon:   { need: 330, txt: "Charxpalak: to'siqlar harakatlanadi", move: true },
  namangan:  { need: 400, txt: "Gullar bog'i: yurak ko'p, hammasi harakatda", move: true, heart: 0.2, speed: 0.4 }
};
const MOVE_LEVEL = 11;   // shu darajadan (100 ball) to'siqlar harakatlana boshlaydi

const PI = Math.PI, TAU = PI * 2;
function sin(x) {   // hamma brauzerda oxirgi raqamigacha bir xil
  let r = x - Math.floor(x / TAU + 0.5) * TAU;
  if (r > PI / 2) r = PI - r; else if (r < -PI / 2) r = -PI - r;
  const q = r * r;
  return r * (1 - q / 6 * (1 - q / 20 * (1 - q / 42 * (1 - q / 72 * (1 - q / 110)))));
}
function rnd(g) {   // mulberry32
  g.r = (g.r + 0x6D2B79F5) | 0;
  let t = Math.imul(g.r ^ (g.r >>> 15), 1 | g.r);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
const speedFor = (ru, lv) => Math.min(8.5, 4.6 + (lv - 1) * 0.4) + Math.min(1.5, Math.max(0, lv - MOVE_LEVEL) * 0.1) + (ru.speed || 0);
const gapFor = (ru, lv) => Math.max(268, Math.max(300, 370 - (lv - 1) * 8) - Math.max(0, lv - MOVE_LEVEL) * 3 + (ru.gap || 0));
const spacing = ru => ru.space || 640;

function create(theme, seed) {
  return { theme, seed: seed >>> 0, r: seed | 0, steps: 0, over: false, y: 420, vy: 0, obs: [], coins: [], hearts: [], turbos: [], score: 0, level: 1,
           speed: speedFor(RULES[theme], 1), mv: 0, hp: 3, inv: 0, turbo: 0, runCoins: 0, t: 0, nextX: W + 120, zig: false };
}
function placeOb(g, o) {
  o.top.L = o.base + (o.amp ? sin(g.t * 0.036 + o.ph) * o.amp : 0);
  o.bot.dy = o.top.L + o.gap - OB[o.bot.k].top_y;
}
function spawnPair(g) {
  const ru = RULES[g.theme], gap = gapFor(ru, g.level);
  const minTop = HUD_H + 52, range = GROUND - gap - 120 - minTop;   // yuqori to'siq panel ostidan ko'rinib tursin
  let k = rnd(g);
  if (ru.place === "high") k *= 0.35;
  if (ru.place === "zigzag") { g.zig = !g.zig; k = g.zig ? k * 0.2 : 1 - k * 0.2; }
  // harakatlanuvchi to'siq: yo'l yuqoriga-pastga suriladi
  const lv = g.level - (ru.move ? 1 : MOVE_LEVEL);
  const moving = ru.move || (lv >= 0 && rnd(g) < Math.min(0.8, 0.3 + 0.05 * lv));
  const amp = moving ? Math.min(range / 2, 70, 32 + lv * 4) : 0;
  const base = Math.max(minTop + amp, Math.min(minTop + range - amp, minTop + k * range));
  const tk = TOPS[Math.floor(rnd(g) * TOPS.length)], bk = BOTS[Math.floor(rnd(g) * BOTS.length)];
  const o = { cx: g.nextX, top: { k: tk, L: base }, bot: { k: bk, dy: 0 }, scored: false, gap, base, amp, ph: rnd(g) * TAU };
  placeOb(g, o);
  g.obs.push(o);
  // tangalar: boshida kam, uchgan sari ko'proq
  const chance = Math.min(0.85, 0.5 + 0.03 * (g.level - 1) + (ru.coin || 0));
  if (rnd(g) < chance) {
    const n = Math.min(3, 1 + Math.floor((g.level - 1) / 4) + (rnd(g) < 0.3 ? 1 : 0));
    const off = gap / 2 + (rnd(g) - 0.5) * 70;
    for (let i = 0; i < n; i++) g.coins.push({ x: o.cx + (i - (n - 1) / 2) * 80, y: o.top.L + off, o, off });
  }
  const mid = o.cx + spacing(ru) / 2;
  if (g.level >= 2 && g.hp < 3 && rnd(g) < (ru.heart || 0.08)) g.hearts.push({ x: mid, y: 260 + rnd(g) * 300 });
  if (g.level >= (ru.turbo ? 2 : 5) && g.turbo <= 0 && g.turbos.length === 0 && rnd(g) < (ru.turbo ? 0.2 : 0.08)) g.turbos.push({ x: mid, y: 210 + rnd(g) * 340 });
}
function flap(g) { g.vy = RULES[g.theme].flap || -10.5; }
function begin(g, y) { g.y = y; spawnPair(g); g.nextX += spacing(RULES[g.theme]); flap(g); }   // birinchi bosish
const tilt = g => Math.max(-0.35, Math.min(0.5, g.vy * 0.035));

const OFF = HIT.map(k => [(k.x - HERO_W / 2) * HERO_SCALE, (k.y - HERO_H / 2) * HERO_SCALE, k.r * HERO_SCALE]), N = OFF.length;
const CX = new Float64Array(N), CY = new Float64Array(N);
function touches(x, y, w, h) {   // qahramon doiralari to'rtburchakka tegdimi
  for (let i = 0; i < N; i++) {
    const rad = OFF[i][2] * 0.9, dx = CX[i] - Math.max(x, Math.min(CX[i], x + w)), dy = CY[i] - Math.max(y, Math.min(CY[i], y + h));
    if (dx * dx + dy * dy < rad * rad) return true;
  }
  return false;
}
function hitsOb(o) {
  const t = OB[o.top.k], b = OB[o.bot.k], by = o.bot.dy + b.top_y;
  return touches(o.cx - t.w / 2 + t.body[0], -60, t.body[1] - t.body[0], o.top.L + 60) || touches(o.cx - b.w / 2 + b.body[0], by, b.body[1] - b.body[0], GROUND - by);
}
function near(p, r) {   // bosh va tana doirasi bilan
  for (let i = 0; i < 2; i++) { const dx = CX[i] - p.x, dy = CY[i] - p.y, q = OFF[i][2] + r; if (dx * dx + dy * dy < q * q) return true; }
  return false;
}
function hurt(g, ev) {
  if (g.inv > 0 || g.turbo > 0) return false;
  g.hp--; g.inv = 120; g.vy = -9;
  if (g.hp <= 0) g.over = true;
  ev(g.over ? "over" : "hit");
  return g.over;
}
function drop(list, min) { for (let i = 0; i < list.length;) if (list[i].x > min) i++; else list.splice(i, 1); }
function take(list, r, fn) { for (let i = 0; i < list.length;) if (near(list[i], r)) { const p = list[i]; list.splice(i, 1); fn(p); } else i++; }
const nothing = () => {};

// Bir qadam: 1/60 soniya. ev(tur, narsa): o'yin shu yerda ovoz va bezaklarni qo'shadi
function step(g, ev = nothing) {
  if (g.over) return;
  const ru = RULES[g.theme];
  g.steps++; g.t++;
  if (g.turbo > 0 && --g.turbo === 0) g.inv = Math.max(g.inv, 45);
  const mv = g.mv = (g.turbo > 0 ? g.speed * 1.65 : g.speed) * (1 + (ru.wind || 0) * sin(g.t / 70));
  g.vy = Math.min(14, g.vy + (ru.grav || 0.62) + (ru.lift || 0) * sin(g.t / 60));
  g.y += g.vy;
  if (g.inv > 0) g.inv--;

  g.nextX -= mv;
  for (const o of g.obs) { o.cx -= mv; if (o.amp) placeOb(g, o); }
  for (const c of g.coins) { c.x -= mv; c.y = c.o.top.L + c.off; }
  for (const h of g.hearts) h.x -= mv;
  for (const b of g.turbos) b.x -= mv;
  if (g.nextX < W + 120) { spawnPair(g); g.nextX += spacing(ru); }
  while (g.obs.length && g.obs[0].cx <= -250) g.obs.shift();
  drop(g.coins, -80); drop(g.hearts, -80); drop(g.turbos, -80);

  if (g.y < MIN_Y) { g.y = MIN_Y; if (g.vy < 0) g.vy = 0; }
  const a = tilt(g), co = sin(a + PI / 2), si = sin(a);
  let low = -1e9;
  for (let i = 0; i < N; i++) {
    const q = OFF[i]; CX[i] = HX + q[0] * co - q[1] * si; CY[i] = g.y + q[0] * si + q[1] * co;
    low = Math.max(low, CY[i] + q[2]);
  }
  // yer
  if (low > GROUND) { g.y -= low - GROUND; g.vy = -11; if (hurt(g, ev)) return; }
  // to'siqlar
  for (const o of g.obs) {
    if (!o.scored && o.cx + 100 < HX - 120) {
      o.scored = true; g.score++; ev("pass");
      if (g.score % 10 === 0) { g.level++; g.speed = speedFor(ru, g.level); ev("level"); }
    }
    if (g.inv <= 0 && g.turbo <= 0 && Math.abs(o.cx - HX) < 260 && hitsOb(o)) { if (hurt(g, ev)) return; break; }
  }
  if (g.coins.length) take(g.coins, 36, p => { g.runCoins += ru.coinVal || 1; ev("coin", p); });
  if (g.hearts.length) take(g.hearts, 36, p => { if (g.hp < 3) g.hp++; ev("heart", p); });
  if (g.turbos.length) take(g.turbos, 38, p => { g.turbo = 300; ev("turbo", p); });
}

// Yozib olingan parvozni qayta o'ynaydi. flaps: har bosish nechanchi qadamdan keyin bo'lgani
function replay(theme, seed, y, flaps, steps) {
  const g = create(theme, seed); begin(g, y);
  for (let n = 0, i = 0; n < steps && !g.over; n++) { while (i < flaps.length && flaps[i] === n) { flap(g); i++; } step(g); }
  return g;
}
return { VERSION, W, GROUND, HUD_H, MIN_Y, HERO_W, HERO_H, HERO_SCALE, HX, OB, BOTS, TOPS, RULES, create, begin, flap, step, tilt, replay };
})();

// Reyting serveri (Supabase Edge Function). O'yinchi ballni emas, bosishlarini yuboradi: ballni server PARVOZ.replay bilan o'zi hisoblaydi.
// Bu faylni to'g'ridan-to'g'ri emas, "node server/yig.js" yig'gan server/reyting.ts ni joylang.
function makeServer({ rpc, secret, origins, now = Date.now }) {
  const LOCS = Object.keys(PARVOZ.RULES), RUN_TTL = 7 * 864e5, MAX_STEPS = 60 * 60 * 20, MAX_BODY = 200000;
  const enc = new TextEncoder(), hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  const sha = async s => hex(await crypto.subtle.digest("SHA-256", enc.encode(s)));
  let key; const sign = async s => { key ||= await crypto.subtle.importKey("raw", enc.encode("ketmon:" + secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]); return hex(await crypto.subtle.sign("HMAC", key, enc.encode(s))); };
  const isId = s => typeof s === "string" && /^[0-9a-f-]{36}$/.test(s), isTok = s => typeof s === "string" && /^[0-9a-f]{48}$/.test(s);
  const int = (v, a, b) => Number.isInteger(v) && v >= a && v <= b;
  class Bad extends Error {}
  const need = (ok, msg) => { if (!ok) throw new Bad(msg); };

  // Ism hammaga ko'rinadi: so'kinish, telefon raqami va havola o'tmaydi
  const BAD = ["fuck", "bitch", "nigg", "porn", "qotoq", "kotoq", "qutoq", "jalab", "onangni", "sikaman", "skaman", "dalbay", "pizd", "blyad", "xuy", "хуй", "хуе", "пизд", "бляд", "ебат", "ебан", "далбае", "долбое", "жалаб", "куток", "қўтоқ", "онангни"];
  function cleanName(v) {
    const s = String(v ?? "").normalize("NFC").replace(/[^\p{L}\p{N} '\u02BB\u02BC\u2018\u2019-]/gu, "").replace(/\s+/g, " ").trim().slice(0, 16).trim();
    const flat = s.toLowerCase().replace(/0/g, "o").replace(/1/g, "i").replace(/3/g, "e").replace(/4/g, "a").replace(/[^\p{L}]/gu, "");
    need(s && flat && (s.match(/\d/g) || []).length < 5 && !BAD.some(b => flat.includes(b)), "ism");
    return s;
  }
  // bir martalik parvoz: urug'ni server beradi va imzolaydi, shuning uchun qulay urug'ni o'ylab topib bo'lmaydi
  async function newRun(id) {
    const seed = crypto.getRandomValues(new Uint32Array(1))[0], p = seed + "." + now();
    return { seed, run: p + "." + (await sign(id + "." + p)).slice(0, 40) };
  }

  const act = {
    async qoshil(d, ip) {
      const name = cleanName(d.name), token = hex(crypto.getRandomValues(new Uint8Array(24)));
      // manzil saqlanmaydi: faqat bir kunlik, qaytarib bo'lmaydigan belgisi (soxta o'yinchilarni cheklash uchun)
      const id = await rpc("ketmon_qoshil", { p_name: name, p_hash: await sha(token), p_ip: (await sign("ip" + Math.floor(now() / 864e5) + ip)).slice(0, 24) });
      need(id, "kop"); return { id, token, name, ...(await newRun(id)) };
    },
    async ism(d) { const name = cleanName(d.name); need(await rpc("ketmon_ism", { p_id: d.id, p_hash: d.hash, p_name: name }), "kirish"); return { name }; },
    async parvoz(d) { return newRun(d.id); },
    async natija(d) {
      need(d.v === PARVOZ.VERSION, "versiya");
      need(LOCS.includes(d.loc) && int(d.y, 408, 432) && int(d.steps, 1, MAX_STEPS) && Array.isArray(d.flaps) && d.flaps.length <= MAX_STEPS / 4, "shakl");
      let last = 0; for (const f of d.flaps) { need(int(f, last, d.steps), "shakl"); last = f; }
      const m = /^(\d{1,10})\.(\d{13})\.([0-9a-f]{40})$/.exec(d.run); need(m, "imzo");
      need((await sign(d.id + "." + m[1] + "." + m[2])).slice(0, 40) === m[3], "imzo");
      const age = now() - Number(m[2]);
      need(age < RUN_TTL, "eski"); need(age >= d.steps / 60 * 900, "tez");   // parvoz real vaqtdan tez o'tishi mumkin emas
      const g = PARVOZ.replay(d.loc, Number(m[1]), d.y, d.flaps, d.steps);
      need(g.steps === d.steps, "mos");
      const r = await rpc("ketmon_natija", { p_id: d.id, p_hash: d.hash, p_run: m[1] + "." + m[2], p_loc: d.loc, p_score: g.score });
      need(r, "kirish"); return { score: g.score, ...r, ...(await newRun(d.id)) };
    },
    async royxat(d) { need(d.loc === "all" || LOCS.includes(d.loc), "shakl"); return rpc("ketmon_royxat", { p_loc: d.loc, p_id: isId(d.id) ? d.id : null }); },
    async chiq(d) { need(await rpc("ketmon_chiq", { p_id: d.id, p_hash: d.hash }), "kirish"); return {}; }
  };
  return async req => {
    const o = req.headers.get("origin") || "", H = { "Access-Control-Allow-Origin": origins.includes(o) ? o : origins[0], "Vary": "Origin", "Access-Control-Allow-Headers": "content-type", "Access-Control-Allow-Methods": "POST", "Access-Control-Max-Age": "86400", "Content-Type": "application/json", "Cache-Control": "no-store" };
    const send = (status, body) => new Response(body === null ? null : JSON.stringify(body), { status, headers: H });
    if (req.method === "OPTIONS") return send(204, null);
    try {
      need(req.method === "POST" && Number(req.headers.get("content-length") || 0) <= MAX_BODY, "shakl");
      const raw = await req.text(); need(raw.length <= MAX_BODY, "shakl");
      let d; try { d = JSON.parse(raw); } catch { throw new Bad("shakl"); }
      need(d && typeof d === "object" && Object.hasOwn(act, d.a), "shakl");
      if (d.a !== "qoshil" && d.a !== "royxat") { need(isId(d.id) && isTok(d.token), "kirish"); d.hash = await sha(d.token); }
      return send(200, { ok: true, ...(await act[d.a](d, (req.headers.get("x-forwarded-for") || "").split(",")[0].trim())) });
    } catch (e) {
      if (e instanceof Bad) return send(400, { ok: false, xato: e.message });
      console.error(e); return send(500, { ok: false, xato: "server" });
    }
  };
}

const env = k => Deno.env.get(k) || "";
// yangi (sb_secret_...) yoki eski (service_role) kalit: Supabase funksiyaga o'zi beradi
const KEY = (() => { try { const k = JSON.parse(env("SUPABASE_SECRET_KEYS")); return k.default || Object.values(k)[0]; } catch { return env("SUPABASE_SERVICE_ROLE_KEY"); } })();
const rpc = async (fn, args) => {
  const r = await fetch(env("SUPABASE_URL") + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", ...(KEY.startsWith("sb_") ? {} : { Authorization: "Bearer " + KEY }) }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(fn + " " + r.status + " " + await r.text());
  const t = await r.text(); return t ? JSON.parse(t) : null;
};
Deno.serve(makeServer({ rpc, secret: KEY, origins: ["https://xaf1zullo.github.io"] }));
