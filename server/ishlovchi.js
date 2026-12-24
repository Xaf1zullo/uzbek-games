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
