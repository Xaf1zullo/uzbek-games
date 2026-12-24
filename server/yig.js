// node server/yig.js : parvoz.js + ishlovchi.js ni Supabase uchun bitta faylga (server/reyting.ts) yig'adi
const fs = require("fs"), path = require("path"), at = f => path.join(__dirname, f);
const read = f => fs.readFileSync(at(f), "utf8").replace(/\r\n/g, "\n");
fs.writeFileSync(at("reyting.ts"), `// @ts-nocheck
// AVTOMATIK YIG'ILGAN: qo'lda o'zgartirmang. Manba: parvoz.js, server/ishlovchi.js. Yig'ish: node server/yig.js
${read("../parvoz.js")}
${read("ishlovchi.js")}
const env = k => Deno.env.get(k) || "";
// yangi (sb_secret_...) yoki eski (service_role) kalit: Supabase funksiyaga o'zi beradi
const KEY = (() => { try { const k = JSON.parse(env("SUPABASE_SECRET_KEYS")); return k.default || Object.values(k)[0]; } catch { return env("SUPABASE_SERVICE_ROLE_KEY"); } })();
const rpc = async (fn, args) => {
  const r = await fetch(env("SUPABASE_URL") + "/rest/v1/rpc/" + fn, { method: "POST", headers: { apikey: KEY, "Content-Type": "application/json", ...(KEY.startsWith("sb_") ? {} : { Authorization: "Bearer " + KEY }) }, body: JSON.stringify(args) });
  if (!r.ok) throw new Error(fn + " " + r.status + " " + await r.text());
  const t = await r.text(); return t ? JSON.parse(t) : null;
};
Deno.serve(makeServer({ rpc, secret: KEY, origins: ["https://xaf1zullo.github.io"] }));
`.replace(/\n/g, "\r\n"));
console.log("server/reyting.ts tayyor");
