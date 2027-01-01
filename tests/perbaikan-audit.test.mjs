import { muatPlaywright } from "./helper.mjs";
import fs from "fs";
const chromium=await muatPlaywright();
const b=await chromium.launch({args:["--use-fake-device-for-media-stream","--use-fake-ui-for-media-stream"]});
const row={id:"r1",nama:"Ahmad Fauzi",noreg:"PSB-001",jenjang:"SMP",penguji:"U",s:{quran0:4},n:{},tajwid:"",dasar:"",spp:"",sppTgl:"",tanya:"",flag1:false,flag2:false,akademik:"",rek:"",waktu:new Date().toISOString()};
const calon={a:{id:"a",nama:"Ahmad Fauzi",noreg:"PSB-001",jenjang:"SMP"},b:{id:"b",nama:"Budi",noreg:"PSB-002",jenjang:"SMA"}};
let fail=0;const ok=(n,c,d="")=>{console.log(c?"PASS":"FAIL",n,c?"":d);if(!c)fail++};
const URLB="http://127.0.0.1:8765/index.html";
async function baru(ctx,seed){const p=await ctx.newPage();const err=[];p.on("pageerror",e=>err.push(e.message));await p.goto(URLB);if(seed){await p.evaluate(s=>{localStorage.clear();for(const k in s)localStorage.setItem(k,JSON.stringify(s[k]))},seed);await p.reload()}return{p,err}}
// 1
{const ctx=await b.newContext({viewport:{width:1100,height:800}});const{p}=await baru(ctx,{penguji:"U",calon,rows:{r1:row}});
 await p.locator("nav button").nth(0).click();await p.getByRole("button",{name:/Nilai Budi/}).click();await p.locator("nav button").nth(5).click();await p.getByRole("button",{name:"Edit"}).click();await p.waitForTimeout(200);
 ok("1 Edit jalan setelah pilih calon tanpa isian",/Mode edit/.test(await p.locator("#ft span").innerText()));
 // dan tetap menolak bila ada isian
 await p.locator("nav button").nth(1).click();await p.locator(".card .s button").first().click();await p.locator("nav button").nth(5).click();await p.getByRole("button",{name:"Edit"}).click();await p.waitForTimeout(200);
 ok("1 Edit tetap menolak bila ada isian belum disimpan",/Simpan penilaian yang sedang diisi/.test(await p.locator("#ft span").innerText()));await ctx.close()}
// 3 dua urutan
for(const urut of [[["a","Tanpa Nomor"],["b","Budi","2"]],[["b","Budi","2"],["a","Tanpa Nomor"]],[["c","Cici"],["d","Dedi"],["e","Eko","1"]]]){
 const ctx=await b.newContext();const c={};urut.forEach(([id,nama,noreg])=>{c[id]=noreg?{id,nama,noreg}:{id,nama}});const{p,err}=await baru(ctx,{penguji:"U",calon:c});
 await p.locator("nav button").nth(6).click();await p.waitForTimeout(200);await p.locator("nav button").nth(0).click();await p.waitForTimeout(200);
 ok("3 urutan calon tanpa noreg tidak error ("+urut.length+")",!err.length,err.join("|"));await ctx.close()}
// 4 ukuran
{const ctx=await b.newContext({permissions:["microphone"]});const{p}=await baru(ctx,{penguji:"U",calon});
 await p.evaluate(()=>new Promise(r=>{const q=indexedDB.open("psb-rekam",1);q.onupgradeneeded=()=>{q.result.createObjectStore("rec",{keyPath:"id"});q.result.createObjectStore("chunk",{autoIncrement:true}).createIndex("rid","rid")};q.onsuccess=()=>{const t=q.result.transaction("rec","readwrite");t.objectStore("rec").put({id:"x1",nama:"Kecil",noreg:"1",penguji:"U",mulai:new Date().toISOString(),mime:"audio/webm",status:"selesai",durasi:18000,size:30000,blob:new Blob([new Uint8Array(30000)])});t.oncomplete=()=>{q.result.close();r()}}}));
 await p.reload();await p.locator("nav button").nth(5).click();await p.waitForTimeout(300);
 const tx=await p.locator(".rkm table").innerText();ok("4 rekaman kecil ditulis KB bukan 0,0 MB",/\b29 KB\b|\b30 KB\b/.test(tx)&&!/0,0 MB/.test(tx),tx.replace(/\s+/g," ").slice(0,200));await ctx.close()}
// 2 & 5
{const sw=fs.readFileSync(new URL("../sw.js",import.meta.url),"utf8");ok("2 SW memasang dengan cache reload",/cache\s*:\s*["']reload["']/.test(sw));
 const FILE=(sw.match(/const FILE = \[([\s\S]*?)\]/)||["",""])[1];const miss=fs.readdirSync(new URL("../img",import.meta.url)).filter(f=>!FILE.includes("img/"+f));ok("5 semua berkas img/ ada di daftar offline",miss.length==0,"kurang: "+miss.join(","))}
// 6 lintas tab
{const ctx=await b.newContext({permissions:["microphone"]});const A=await baru(ctx,{penguji:"U",calon});
 await A.p.locator("nav button").nth(0).click();await A.p.getByRole("button",{name:/Nilai Budi/}).click();await A.p.locator(".izin input").check();await A.p.locator(".rmulai").click();await A.p.waitForTimeout(1800);
 const B=await baru(ctx);await B.p.waitForTimeout(800);
 const mid=await A.p.evaluate(()=>new Promise(r=>{const q=indexedDB.open("psb-rekam");q.onsuccess=()=>{const g=q.result.transaction("rec").objectStore("rec").getAll();g.onsuccess=()=>{q.result.close();r(g.result.map(x=>x.status))}}}));
 ok("6 tab kedua membiarkan status merekam",mid.length==1&&mid[0]=="merekam",JSON.stringify(mid));
 await A.p.waitForTimeout(1200);await A.p.locator(".pill.stop").click();await A.p.waitForTimeout(1200);
 const st=await A.p.evaluate(()=>new Promise(r=>{const q=indexedDB.open("psb-rekam");q.onsuccess=()=>{const g=q.result.transaction("rec").objectStore("rec").getAll();g.onsuccess=()=>{q.result.close();r(g.result.map(x=>({s:x.status,z:x.size})))}}}));
 ok("6 tab kedua tidak memotong rekaman yang sedang berjalan",st.length==1&&st[0].s=="selesai"&&st[0].z>0,JSON.stringify(st));await ctx.close()}
await b.close();process.exit(fail?1:0);
