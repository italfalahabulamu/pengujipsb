import { muatPlaywright } from "./helper.mjs";
const chromium=await muatPlaywright(); const b=await chromium.launch(); const ctx=await b.newContext({viewport:{width:390,height:844}}); const p=await ctx.newPage(); const err=[]; p.on("pageerror",e=>err.push(e.message));
let fail=0; const ok=(n,c)=>{console.log(c?"PASS":"FAIL",n); if(!c)fail++};
await p.goto("http://127.0.0.1:8765/index.html"); await p.evaluate(()=>{localStorage.clear();localStorage.setItem("calon",JSON.stringify({a:{id:"a",nama:"Ahmad Fauzi",noreg:"PSB-001",jenjang:"SMP"}}))}); await p.reload();
for(const i of [0,5,6]){await p.locator("nav button").nth(i).click(); ok("bilah rekam terlihat di tab "+i+" walau belum ada calon",await p.locator(".rbar").count()==1);}
ok("tombol Rekam mati",await p.locator(".rmulai").isDisabled());
ok("petunjuk pilih calon dulu",(await p.locator(".rbar").innerText()).includes("Pilih calon"));
await p.locator("nav button").nth(0).click(); await p.getByRole("button",{name:/Nilai Ahmad/}).click();
ok("setelah calon dipilih: tidak ada centang izin",await p.locator(".izin input").count()==0);
ok("setelah calon dipilih: tombol Rekam langsung aktif",await p.locator(".rmulai").isEnabled());
ok("tanpa error JS",err.length==0); console.log(err); await b.close(); process.exit(fail?1:0);
