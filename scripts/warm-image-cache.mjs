// อุ่น cache รูปของ Next.js ล่วงหน้า (รันก่อนวันแข่ง/ก่อนนำเสนอ)
//   node scripts/warm-image-cache.mjs [baseUrl]
// ไล่เปิดทุกหน้า เก็บ URL รูปทุกขนาดใน srcset แล้วเรียกให้ server ย่อรูปเก็บไว้
// cache อยู่ใน Docker volume (web_next_cache) จึงอยู่ข้าม build — รันครั้งเดียวพอ เว้นแต่เพิ่มรูปใหม่
const base = (process.argv[2] ?? "http://localhost:3000").replace(/\/$/, "");
const CONCURRENCY = 4;

async function getText(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
}

// หน้าเริ่มต้น + หน้าสาขาทุกสาขาที่ลิงก์อยู่ในหน้า /programs
const pages = new Set(["/", "/programs", "/teachers", "/executives", "/admission", "/achievements", "/news", "/contact", "/quiz"]);
const programsHtml = await getText(`${base}/programs`);
for (const match of programsHtml.matchAll(/href="(\/programs\/[a-z0-9-]+)"/g)) pages.add(match[1]);

const imageUrls = new Set();
for (const page of pages) {
  const html = await getText(`${base}${page}`);
  for (const match of html.matchAll(/(?:src|srcSet|srcset)="([^"]+)"/g)) {
    for (const candidate of match[1].split(",")) {
      const url = candidate.trim().split(/\s+/)[0].replaceAll("&amp;", "&");
      if (url.startsWith("/_next/image")) imageUrls.add(url);
    }
  }
}
console.log(`${pages.size} หน้า, ${imageUrls.size} รูป (ทุกขนาด) — กำลังอุ่น cache...`);

const queue = [...imageUrls];
let done = 0, hits = 0, failed = 0;
const started = Date.now();
async function worker() {
  while (queue.length) {
    const url = queue.shift();
    try {
      const res = await fetch(`${base}${url}`, { headers: { Accept: "image/avif,image/webp,*/*" } });
      await res.arrayBuffer();
      if (!res.ok) failed++;
      else if (res.headers.get("x-nextjs-cache") === "HIT") hits++;
    } catch {
      failed++;
    }
    done++;
    if (done % 50 === 0) console.log(`  ${done}/${imageUrls.size}`);
  }
}
await Promise.all(Array.from({ length: CONCURRENCY }, worker));
console.log(`เสร็จใน ${((Date.now() - started) / 1000).toFixed(0)} วินาที: มีใน cache อยู่แล้ว ${hits}, สร้างใหม่ ${done - hits - failed}, ผิดพลาด ${failed}`);
