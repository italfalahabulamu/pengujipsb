import { muatPlaywright } from "./helper.mjs";
import fs from "fs";import os from "os";import path from "path";
const chromium=await muatPlaywright();const b=await chromium.launch();
const L=n=>"Catatan penguji yang cukup panjang ".repeat(n);
const mk=(panjang)=>{const s={},nn={};for(let i=0;i<4;i++)s["quran"+i]=[2,3,3,3][i];for(let i=0;i<7;i++)s["santri"+i]=2;for(let i=0;i<3;i++)s["wali"+i]=2;
 if(panjang)["quran0","quran1","quran2","quran3","santri0","santri1","santri2","santri3","santri4","santri5","santri6","wali0","wali1","wali2"].forEach(k=>nn[k]=L(6));
 return{id:"r1",nama:"Ahmad Fauzi bin Abdurrahman Al-Aziz",noreg:"PSB-001",jenjang:"SMP",penguji:"Ustadz Abdurrahman",s,n:nn,tajwid:"2",dasar:"Ya",spp:"Perlu tindak lanjut bendahara",sppTgl:"Perlu penjelasan lagi",tanya:panjang?L(8):"Jadwal kunjungan",flag1:true,flag2:false,akademik:"80",rek:panjang?L(14):"Disarankan diterima dengan pendampingan.",waktu:new Date().toISOString()}};
let fail=0;
for(const [nama,panjang] of [["normal",false],["catatan panjang",true]]){
 const ctx=await b.newContext({viewport:{width:1100,height:800}});const p=await ctx.newPage();const err=[];p.on("pageerror",e=>err.push(e.message));
 await p.goto("http://127.0.0.1:8765/index.html");await p.evaluate(r=>{localStorage.clear();localStorage.setItem("penguji",JSON.stringify("U"));localStorage.setItem("rows",JSON.stringify({r1:r}))},mk(panjang));await p.reload();
 await p.evaluate(()=>{window.print=()=>{}});
 await p.locator("nav button").nth(5).click();await p.getByRole("button",{name:/Cetak/}).first().click();await p.waitForTimeout(400);
 await p.emulateMedia({media:"print"});await p.waitForTimeout(200);
 const buf=await p.pdf({preferCSSPageSize:true,printBackground:true});
 const n=(buf.toString("latin1").match(/\/Type\s*\/Page[^s]/g)||[]).length;
 const z=await p.evaluate(()=>document.getElementById("cetak").style.zoom||"1");
 console.log(n==1?"PASS":"FAIL","lembar",nama,"halaman="+n,"zoom="+z,err.join("|"));if(n!=1||err.length)fail++;
 await ctx.close()}
await b.close();process.exit(fail?1:0)
