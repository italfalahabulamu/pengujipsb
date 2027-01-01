import { muatPlaywright } from "./helper.mjs";
const chromium=await muatPlaywright();const b=await chromium.launch();
let fail=0;const ok=(n,c,d="")=>{console.log(c?"PASS":"FAIL",n,c?"":d);if(!c)fail++};
const U="http://127.0.0.1:8765/index.html";
// 1 penyimpanan penuh
{const ctx=await b.newContext({viewport:{width:390,height:800}});const p=await ctx.newPage();await p.goto(U);await p.evaluate(()=>{localStorage.clear();localStorage.setItem("penguji",JSON.stringify("U"))});await p.reload();
 await p.locator("input[aria-label='Nama calon santri']").fill("Awal");
 ok("normal: tidak ada peringatan penyimpanan",!/Penyimpanan perangkat/.test(await p.locator("#ft").innerText()));
 await p.evaluate(()=>{const o=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){if(k=="draft")throw new DOMException("penuh","QuotaExceededError");return o.call(this,k,v)}});
 await p.locator("input[aria-label='Nama calon santri']").fill("Awal dua");await p.waitForTimeout(100);
 const f=await p.locator("#ft").innerText();ok("gagal simpan draf: peringatan tampil",/Penyimpanan perangkat penuh atau diblokir/.test(f),f);
 ok("peringatan tidak mengosongkan kolom isian",(await p.locator("input[aria-label='Nama calon santri']").inputValue())=="Awal dua");await ctx.close()}
// 2 kartu tentang aplikasi + 3 offline
{const ctx=await b.newContext({viewport:{width:390,height:800}});const p=await ctx.newPage();await p.goto(U);await p.waitForFunction(()=>navigator.serviceWorker&&navigator.serviceWorker.controller||navigator.serviceWorker.ready.then(()=>true));await p.waitForTimeout(800);await p.reload();await p.waitForTimeout(500);
 await p.locator("nav button").nth(6).click();await p.waitForTimeout(600);
 const t=await p.locator("#app").innerText();
 ok("kartu Tentang aplikasi",/Tentang aplikasi/.test(t));ok("versi cache tampil",/psb-wawancara-v\d+/.test(t),t.slice(0,80));
 ok("status offline siap",/Siap dipakai tanpa sinyal\s+ya/i.test(t));ok("kuota penyimpanan tampil",/Penyimpanan terpakai/.test(t));
 ok("awal: tidak ada penanda Offline",!/Offline/.test(await p.locator(".hd").innerText()));
 await ctx.setOffline(true);await p.waitForTimeout(400);ok("offline: penanda Offline di kepala",/Offline/.test(await p.locator(".hd").innerText()));
 await ctx.setOffline(false);await p.waitForTimeout(400);ok("online lagi: penanda hilang",!/Offline/.test(await p.locator(".hd").innerText()));await ctx.close()}
await b.close();process.exit(fail?1:0)
