// Menyalakan server statis di port 8765 lalu menjalankan semua tes berurutan.
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const akar = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const tipe = { ".html": "text/html", ".js": "text/javascript", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".webmanifest": "application/manifest+json", ".png": "image/png", ".webp": "image/webp" };
const server = http.createServer((q, r) => {
  let f = path.join(akar, decodeURIComponent(new URL(q.url, "http://x").pathname));
  if (f.endsWith(path.sep)) f += "index.html";
  if (!f.startsWith(akar) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { "content-type": tipe[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(r);
});
await new Promise(ok => server.listen(8765, "127.0.0.1", ok));
const pilih = process.argv[2];
const daftar = fs.readdirSync(path.dirname(fileURLToPath(import.meta.url))).filter(x => x.endsWith(".test.mjs") && (!pilih || x.includes(pilih))).sort();
let gagal = 0;
for (const b of daftar) {
  console.log("\n== " + b);
  const kode = await new Promise(ok => spawn(process.execPath, [path.join(path.dirname(fileURLToPath(import.meta.url)), b)], { stdio: "inherit" }).on("exit", ok));
  if (kode !== 0) gagal++;
}
server.close();
console.log(gagal ? `\n${gagal} berkas tes GAGAL` : `\nSemua ${daftar.length} berkas tes lulus`);
process.exit(gagal ? 1 : 0);
