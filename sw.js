// Internetsiz ishlash. Sahifa va kod avval internetdan olinadi (yangilanish darrov ko'rinadi),
// internet bo'lmasa yoki 4 soniyada kelmasa, saqlangan nusxadan. Rasm, ovoz va shrift avval saqlangan nusxadan.
// Yangi rasm yoki ovoz qo'shilsa, uni FILES ro'yxatiga yozing va VERSION ni oshiring.
const PREFIX = "uchar-ketmon-", VERSION = PREFIX + "2";
const CORE = ["index.html", "ketmon.html", "ui.css", "manzara.js", "parvoz.js", "manifest.webmanifest"];
const FILES = [
  "images/logo.svg", "images/belgi-180.png", "images/belgi-192.png", "images/belgi-512.png",
  "images/bg_far.webp", "images/bg_mid.webp", "images/coin.webp", "images/ground.webp", "images/heart.webp", "images/hero_1.webp", "images/hero_2.webp", "images/hero_3.webp", "images/hero_4.webp", "images/hero_5.webp", "images/ob_build.webp", "images/ob_crane.webp", "images/ob_tower.webp", "images/ob_truss.webp"
];
const SOUNDS = [
  "ovozlar/70-75 legenda auuuuu.ogg",
  "ovozlar/Uzur adashibmiz.ogg",
  "ovozlar/bugunga yetar.ogg",
  "ovozlar/e raxmat.ogg",
  "ovozlar/maqtov yorlig'i.ogg",
  "ovozlar/prikolni daa.ogg",
  "ovozlar/tugadi ).ogg",
  "ovozlar/xafa bumang chingiz.ogg",
  "ovozlar/xafa bumen.ogg"
];
const FONTS = "https://fonts.googleapis.com/css2?family=Sofia+Sans+Condensed:wght@500;700;800&display=swap";

async function saveFonts(cache) {
  const r = await fetch(FONTS); if (!r.ok) return;
  await cache.put(FONTS, r.clone());
  // o'zbek lotin yozuvi uchun kerakli bo'laklar
  const css = await r.text(), urls = new Set();
  css.split("/*").forEach(p => { if (/^ latin(-ext)? \*\//.test(p)) (p.match(/https:[^)"']+/g) || []).forEach(u => urls.add(u)); });
  await Promise.all([...urls].map(async u => { const f = await fetch(u); if (f.ok) await cache.put(u, f); }));
}
self.addEventListener("install", e => e.waitUntil((async () => {
  const cache = await caches.open(VERSION);
  await cache.addAll([...CORE, ...FILES].map(u => new Request(u, { cache: "no-cache" })));
  // ovoz va shrift kelmasa ham o'yin internetsiz ochilaversin
  await Promise.allSettled([...SOUNDS.map(u => cache.add(encodeURI(u))), saveFonts(cache)]);
  await self.skipWaiting();
})()));
self.addEventListener("activate", e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith(PREFIX) && k !== VERSION) await caches.delete(k);   // shu saytdagi boshqa loyihalar xotirasiga tegmaymiz
  await self.clients.claim();
})()));

async function netFirst(req, key) {
  const cache = await caches.open(VERSION), old = await cache.match(key);
  const net = fetch(req.url, { cache: "no-cache" }).then(async r => { if (r.ok) await cache.put(key, r.clone()); return r; });
  if (!old) return net;
  net.catch(() => {});
  const slow = new Promise(res => setTimeout(res, 4000, null));
  try { const r = await Promise.race([net, slow]); return r && r.ok ? r : old; } catch (e) { return old; }
}
async function cacheFirst(req) {
  const cache = await caches.open(VERSION), old = await cache.match(req.url);
  if (old) return req.headers.has("range") ? slice(req, old) : old;
  return fetch(req);
}
async function slice(req, res) {   // audio bo'lak-bo'lak so'raladi
  const m = /bytes=(\d+)-(\d*)/.exec(req.headers.get("range")), buf = await res.arrayBuffer(), n = buf.byteLength;
  if (!m || +m[1] >= n) return new Response(null, { status: 416, headers: { "Content-Range": "bytes */" + n } });
  const a = +m[1], b = m[2] ? Math.min(+m[2], n - 1) : n - 1;
  return new Response(buf.slice(a, b + 1), { status: 206, headers: { "Content-Type": res.headers.get("Content-Type") || "audio/ogg", "Content-Range": "bytes " + a + "-" + b + "/" + n, "Content-Length": String(b - a + 1), "Accept-Ranges": "bytes" } });
}
self.addEventListener("fetch", e => {
  const req = e.request, url = new URL(req.url), root = new URL("./", self.location).pathname;
  if (req.method !== "GET") return;
  if (url.origin === self.location.origin && url.pathname.startsWith(root)) {
    const name = url.pathname.slice(root.length) || "index.html";
    if (CORE.includes(name)) e.respondWith(netFirst(req, new URL(name, self.location).href));
    else e.respondWith(cacheFirst(req));
  } else if (/^fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) e.respondWith(cacheFirst(req));
});
