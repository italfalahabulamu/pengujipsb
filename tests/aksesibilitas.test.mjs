import { muatPlaywright } from "./helper.mjs";
const chromium=await muatPlaywright();const b=await chromium.launch();
let fail=0;const ok=(n,c,d="")=>{console.log(c?"PASS":"FAIL",n,c?"":d);if(!c)fail++};
const calon={a:{id:"a",nama:"Ahmad",noreg:"1",jenjang:"SMP"}};
for(const skema of ["light","dark"]){
 const ctx=await b.newContext({viewport:{width:390,height:800},colorScheme:skema});const p=await ctx.newPage();
 await p.goto("http://127.0.0.1:8765/index.html");await p.evaluate(s=>{localStorage.clear();for(const k in s)localStorage.setItem(k,JSON.stringify(s[k]))},{penguji:"U",calon});await p.reload();
 const kt=await p.evaluate(()=>{const L=c=>{const m=c.match(/[\d.]+/g).map(Number);const f=v=>{v/=255;return v<=.03928?v/12.92:((v+.055)/1.055)**2.4};return .2126*f(m[0])+.7152*f(m[1])+.0722*f(m[2])};
  const i=document.querySelector("input"),cs=getComputedStyle(i),card=getComputedStyle(document.querySelector(".card")).backgroundColor;const a=L(cs.borderTopColor),b=L(card);const [x,y]=a>b?[a,b]:[b,a];return {r:(x+.05)/(y+.05),c:cs.borderTopColor}});
 ok(`kontras garis kolom isian >= 3:1 (${skema})`,kt.r>=3,kt.r.toFixed(2)+" "+kt.c);
 if(skema=="light"){
  ok("nav punya nama",!!(await p.locator("nav[aria-label]").count()));
  ok("tab aktif aria-current=page",(await p.locator("nav button[aria-current=page]").innerText())=="Data");
  await p.locator("nav button").nth(1).click();
  ok("tab Al-Qur'an aktif ditandai",(await p.locator("nav button[aria-current=page]").innerText())=="Al-Qur'an");
  const g=p.locator('.card [role=group][aria-label^="Skor"]').first();
  ok("kelompok skor bernama",await g.count()==1);
  const b3=g.locator("button").nth(2);await b3.click();
  ok("tombol skor terpilih aria-pressed=true",await b3.getAttribute("aria-pressed")=="true"&&await g.locator("button").nth(0).getAttribute("aria-pressed")=="false");
  ok("tautan lewati ke isi",await p.locator("a.lewati[href='#app']").count()==1);
  await p.reload();await p.keyboard.press("Tab");ok("Tab pertama ke tautan lewati",await p.evaluate(()=>document.activeElement.className)=="lewati");
 }
 await ctx.close()}
await b.close();process.exit(fail?1:0)
