const Q={quran:[["Makhraj",40,"","Hampir tidak ada huruf tertukar","Huruf mirip sering tertukar","Belum mengenal huruf / harus dieja"],
["Tajwid praktik",30,"","Hukum dasar hampir selalu tepat","3–5 salah per 10 ayat","Belum diterapkan"],
["Kelancaran",15,"","Mengalir tanpa terputus","Sering berhenti, lanjut sendiri","Mengeja / tidak bisa lanjut"],
["Hafalan 3 surah",15,"2 surah Paket 1 dan 1 surah Paket 2, acak","Tanpa salah dan bantuan","2–3 kali dibantu (total)","Tidak hafal"]],
santri:[["Motivasi",20,"Kenapa kamu mau belajar di pesantren? Lanjutan: apa yang membuatmu bertahan jika terasa berat?","Alasan sendiri, spesifik, ada contoh / rencana","Awalnya dorongan orang tua, mulai menerima","Menolak / hanya dorongan orang lain"],
["Gambaran pesantren",10,"Apa yang paling kamu khawatirkan di asrama, dan apa rencanamu?","Kekhawatiran nyata, rencana konkret, mau minta bantuan","Menyebut kekhawatiran, rencana masih umum","Tidak bisa menyebut / panik tanpa rencana"],
["Kemandirian",15,"Apa yang sudah kamu kerjakan sendiri di rumah tanpa disuruh?","Sebagian besar sendiri, teratur; pernah menginap dengan baik","Sebagian sendiri, sering dibantu","Hampir semua dikerjakan orang lain"],
["Emosi dan ketahanan",15,"Kalau malam hari rindu rumah, apa yang kamu lakukan?","Dua cara sehat atau lebih, mau bercerita","Satu cara sehat, belum yakin","Tidak punya cara / caranya merugikan"],
["Relasi dan aturan",15,"Temanmu memakai barangmu tanpa izin. Apa yang kamu lakukan? Lanjutan: bagaimana jika ditegur guru?","Bicara baik, cari jalan tengah, minta bantuan bila perlu","Menghindar / membalas halus; bisa dibimbing","Membalas, marah besar, niat kekerasan"],
["Ibadah dan adab",15,"Wudhu, rukun shalat, tasyahud, doa makan, doa tidur","5 butir benar","3 butir benar","0–1 butir benar"],
["Komunikasi lisan",10,"Dinilai sepanjang sesi","Jelas, runtut, kalimat lengkap","Pendek, perlu dipancing","Tidak menjawab"]],
wali:[["Mengenal anak",1,"Apa yang sudah dikerjakan anak sendiri dan apa yang masih perlu dibantu?","Spesifik, contoh nyata, tahu kelebihan dan hal yang perlu dibimbing","Umum tetapi masuk akal","Tidak dapat menyebutkan"],
["Keputusan bersama",1,"Bagaimana keputusan mondok diambil dan apa tanggapan anak?","Dibicarakan bersama, anak setuju dengan alasannya","Dibicarakan, anak masih ragu","Anak menolak dan tidak dilibatkan"],
["Dukungan saat sulit",1,"Jika anak menelepon menangis minta pulang, apa yang dilakukan? Lanjutan: bagaimana jika ia kena sanksi?","Menguatkan anak, koordinasi dengan pengasuh, mendukung sanksi mendidik","Bingung / dukungan bersyarat","Langsung menjemput, menyalahkan atau menolak aturan"]]};
const TABS=["Data","Al-Qur'an","Santri","Wali","Hasil","Rekap","Setting"],K={1:"quran",2:"santri",3:"wali"};
const $=id=>document.getElementById(id);
function el(t,a={},...c){const e=document.createElement(t);for(const k in a){if(k.startsWith("on"))e[k]=a[k];else if(k in e)e[k]=a[k];else e.setAttribute(k,a[k])}e.append(...c.filter(x=>x!=null));return e}
const ls={get(k){try{return JSON.parse(localStorage.getItem(k))}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}}};
const blank=(p=ls.get("penguji")||"")=>({id:"p"+Date.now().toString(36)+Math.random().toString(36).slice(2,7),nama:"",noreg:"",jenjang:"",penguji:p,s:{},n:{},tajwid:"",dasar:"",spp:"",sppTgl:"",tanya:"",flag1:false,flag2:false,akademik:"",rek:""});
let cur=ls.get("draft")||blank(),tab=0,db=null,rows=ls.get("rows")||{},msg="",ready=false,dirty=false;
const stable=o=>JSON.stringify(o,(k,v)=>k=="waktu"?undefined:v&&typeof v=="object"&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(x=>[x,v[x]])):v);
const content=d=>Object.values(d.s).some(Boolean)||Object.values(d.n).some(Boolean)||!!(d.tajwid||d.dasar||d.spp||d.sppTgl||d.tanya||d.flag1||d.flag2||d.akademik||d.rek);
let penuh=false;
const draft=()=>{dirty=true;const ok=ls.set("draft",cur);if(!ok&&!penuh){penuh=true;msg="Penyimpanan perangkat penuh atau diblokir. Isian belum tersimpan otomatis. Segera tekan Simpan dan unduh cadangan.";const n=document.querySelector("#ft span");if(n)n.textContent=msg}else if(ok)penuh=false};
function score(d,g){let a=0,w=0,n=0;Q[g].forEach((q,i)=>{const s=d.s[g+i];if(s){a+=s*20*q[1];w+=q[1];n++}});return{v:w?a/w:null,n,all:Q[g].length}}
const f=v=>v==null?"–":(Math.round(v*10)/10).toString().replace(".",",");
const tafsir=x=>{const v=x==null?null:Math.round(x*10)/10;return v==null?"":v>=90?"sangat baik":v>=70?"baik":v>=50?"cukup":v>=30?"kurang":"sangat kurang"};
const full=d=>["quran","santri"].every(g=>{const x=score(d,g);return x.n==x.all});
const ak=d=>d.akademik===""||isNaN(+d.akademik)?null:Math.min(100,Math.max(0,+d.akademik));
function field(label,key,a={}){return el("div",{},el("label",{textContent:label}),el(a.rows?"textarea":"input",{...a,value:cur[key],ariaLabel:label,oninput:e=>{cur[key]=e.target.value;draft()}}))}
function check(label,key){return el("label",{className:"ck"},el("input",{type:"checkbox",checked:cur[key],onchange:e=>{cur[key]=e.target.checked;draft()}}),label)}
function choose(label,key,opts){const s=el("select",{ariaLabel:label,onchange:e=>{cur[key]=e.target.value;draft()}},...["",...opts].map(o=>el("option",{value:o,textContent:o||"— pilih —"})));s.value=cur[key];return el("div",{},el("label",{textContent:label}),s)}
function seg(label,key,opts){const bar=el("div",{className:"s seg",role:"group",ariaLabel:label});
opts.forEach(o=>{const b=el("button",{type:"button",textContent:o,className:cur[key]===o?"on":"",ariaPressed:String(cur[key]===o),onclick:()=>{cur[key]=cur[key]===o?"":o;draft();[...bar.children].forEach(x=>{const on=cur[key]===x.textContent;x.className=on?"on":"";x.setAttribute("aria-pressed",String(on))})}});bar.append(b)});
return el("div",{},el("label",{textContent:label}),bar)}
function labelPsi(){const pr=(salah,benar)=>el("div",{className:"lpc"},el("div",{className:"lps"},el("b",{textContent:"Jangan"}),' "'+salah+'"'),el("div",{className:"lpb"},el("b",{textContent:"Tulis"}),' "'+benar+'"'));
return el("details",{className:"card lp"},el("summary",{textContent:"Apa itu label psikologis? Ketuk untuk membaca"}),
el("p",{textContent:"Label psikologis adalah cap tentang jiwa atau kepribadian anak yang memakai istilah psikologi, padahal kita hanya bertemu sebentar. Contohnya: pemalu berat, introvert, trauma, hiperaktif, ADHD, depresi, manja, bermasalah, nakal."}),
el("p",{textContent:"Kenapa dihindari: penguji bukan psikolog, dan wawancara singkat tidak cukup untuk menyimpulkan kondisi anak. Label yang keliru bisa ikut memengaruhi keputusan dan cara anak diperlakukan."}),
el("p",{textContent:"Yang ditulis cukup apa yang terlihat dan terdengar, dengan contoh nyata:"}),
pr("Anak ini trauma","Menangis saat ditanya tentang asrama, diam sekitar 20 detik sebelum menjawab."),pr("Anak manja","Mandi dan menyiapkan baju masih dibantu ibu."),pr("Hiperaktif","Berdiri dan berpindah tempat 3 kali selama sesi."),
el("p",{textContent:"Bila ada hal yang mengkhawatirkan, tulis perilakunya di kolom bukti atau catatan, lalu centang \"Wajib ditindaklanjuti tim\" di tab Hasil. Tim yang menentukan langkah berikutnya."}))}
const CAT={quran:["Makhraj ث/ذ tertukar","Makhraj ع/ح lemah","Makhraj ص/س tertukar","Makhraj ق/ك tertukar","Panjang pendek belum tepat","Mad tidak konsisten","Ghunnah belum tepat","Hukum nun mati belum tepat","Sering berhenti","Perlu dieja","Mengulang-ulang kata","Ragu menyambung ayat","Hafal lengkap","Hafal sebagian","Perlu dituntun awal ayat","Lancar dan tenang"],santri:["Alasan dari diri sendiri","Dorongan orang tua","Menyebut contoh nyata","Jawaban singkat","Malu, perlu dipancing","Belum ada rencana","Pernah tinggal di asrama","Mandiri mengurus diri","Masih dibantu orang tua","Menunduk, menjawab pelan","Menjawab lugas dan jelas","Mau bertanya balik","Salat lima waktu terjaga","Bacaan salat belum lengkap"],wali:["Mendukung penuh","Ragu soal biaya","Khawatir anak jauh","Perlu penjelasan lagi","Sanggup membayar tepat waktu","Bertanya soal fasilitas","Ingin anak tetap dipantau","Kurang tahu kegiatan anak","Kooperatif dan terbuka"],rek:["Layak diterima","Diterima dengan pembinaan Qur'an","Perlu pembinaan dasar baca Qur'an","Perlu pendampingan adaptasi asrama","Perlu wawancara lanjutan","Perlu dibicarakan lagi dengan wali","Perlu keputusan tim","Belum layak saat ini"],tanya:["Biaya dan SPP","Jadwal kunjungan","Fasilitas asrama","Kegiatan harian","Layanan kesehatan","Aturan membawa gawai","Jadwal pulang"]};
/* catatan cepat untuk kolom teks bebas (rekomendasi, pertanyaan wali): ketuk untuk menambah atau menghapus frasa */
function fieldCC(label,key,a,list){const w=field(label,key,a),inp=w.querySelector("textarea,input"),row=el("div",{className:"qn qnf",role:"group",ariaLabel:"Catatan cepat "+label});
const cek=t=>(cur[key]||"").split("; ").includes(t),sinkron=()=>[...row.children].forEach((b,j)=>{const on=cek(list[j]);b.setAttribute("aria-pressed",on);b.className=on?"on":""});
list.forEach(t=>row.append(el("button",{type:"button",textContent:t,onclick:()=>{const x=(cur[key]||"").split("; ").filter(Boolean);cur[key]=(x.includes(t)?x.filter(v=>v!=t):[...x,t]).join("; ");inp.value=cur[key];draft();sinkron()}})));
inp.addEventListener("input",sinkron);sinkron();w.append(row);return w}
const bantuan=(ringkas,baris)=>el("details",{className:"bantu"},el("summary",{textContent:"Cara mengisi"}),el("p",{textContent:ringkas}),el("ul",{},...baris.map(x=>el("li",{textContent:x}))));
function item(g,q,i){const k=g+i,bar=el("div",{className:"s",role:"group",ariaLabel:"Skor "+q[0]+", 1 sampai 5"});
for(let v=1;v<=5;v++){const b=el("button",{type:"button",textContent:v,className:cur.s[k]==v?"on":"",ariaPressed:String(cur.s[k]==v),onclick:()=>{cur.s[k]=cur.s[k]==v?0:v;draft();[...bar.children].forEach((x,j)=>{const on=cur.s[k]==j+1;x.className=on?"on":"";x.setAttribute("aria-pressed",String(on))})}});bar.append(b)}
const ni=el("input",{placeholder:"Bukti / catatan singkat",ariaLabel:"Catatan "+q[0],value:cur.n[k]||"",style:"margin-top:8px",oninput:e=>{cur.n[k]=e.target.value;draft();sinkron()}}),
cek=t=>(cur.n[k]||"").split("; ").includes(t),qn=el("div",{className:"qn",role:"group",ariaLabel:"Catatan cepat untuk "+q[0]}),
sinkron=()=>[...qn.children].forEach((b,j)=>{const on=cek(CAT[g][j]);b.setAttribute("aria-pressed",on);b.className=on?"on":""});
CAT[g].forEach(t=>qn.append(el("button",{type:"button",textContent:t,onclick:()=>{const a=(cur.n[k]||"").split("; ").filter(Boolean);cur.n[k]=(a.includes(t)?a.filter(x=>x!=t):[...a,t]).join("; ");ni.value=cur.n[k];draft();sinkron()}})));sinkron();
return el("div",{className:"card"},el("b",{className:"jd",textContent:(i+1)+". "+q[0]+(g=="wali"?"":" ("+q[1]+")")}),el("div",{className:"qs",textContent:q[2]}),bar,
el("div",{className:"rb r5"},el("b",{textContent:"5"}),q[3]),el("div",{className:"rb r3"},el("b",{textContent:"3"}),q[4]),el("div",{className:"rb r1"},el("b",{textContent:"1"}),q[5]),
ni,qn)}

/* ---- Spider chart profil per bagian (skor 1 sampai 5 tiap butir) ---- */
function radarSvg(g,d){const L=Q[g],n=L.length,cx=130,cy=120,R=78,ang=i=>(-90+i*360/n)*Math.PI/180,pt=(i,v)=>[cx+R*v/5*Math.cos(ang(i)),cy+R*v/5*Math.sin(ang(i))],r1=x=>Math.round(x*10)/10;
const val=i=>d.s[g+i]||0,ring=k=>L.map((_,i)=>pt(i,k).map(r1).join(",")).join(" ");
const al="Profil "+(g=="quran"?"Al-Qur'an":"butir")+": "+L.map((q,i)=>q[0]+" "+(val(i)||"belum dinilai")).join(", ");
let h='<svg class="radar" viewBox="-62 0 384 240" role="img" aria-label="'+al+'" xmlns="http://www.w3.org/2000/svg">';
for(let k=1;k<=5;k++)h+='<polygon class="cincin" points="'+ring(k)+'" fill="none" stroke="currentColor" stroke-opacity="'+(k==5?.45:.2)+'" stroke-width="1"/>';
L.forEach((q,i)=>{const[x,y]=pt(i,5),[lx,ly]=pt(i,5.95),c=Math.cos(ang(i));h+='<line class="sumbu" x1="'+cx+'" y1="'+cy+'" x2="'+r1(x)+'" y2="'+r1(y)+'" stroke="currentColor" stroke-opacity=".3"/><text x="'+r1(lx)+'" y="'+r1(ly+4)+'" text-anchor="'+(c>.3?"start":c<-.3?"end":"middle")+'" font-size="12.5" fill="currentColor">'+q[0]+" "+(val(i)||"–")+'</text>'});
h+='<polygon class="data" points="'+L.map((_,i)=>pt(i,val(i)).map(r1).join(",")).join(" ")+'" fill="var(--a,#016e8d)" fill-opacity=".28" stroke="var(--a,#016e8d)" stroke-width="2.5" stroke-linejoin="round"/>';
L.forEach((_,i)=>{if(val(i)){const[x,y]=pt(i,val(i));h+='<circle cx="'+r1(x)+'" cy="'+r1(y)+'" r="4" fill="var(--a,#016e8d)"/>'}});
return h+"</svg>"}
const radarCard=(g,d)=>{const w=el("div",{className:"card"},el("b",{textContent:"Profil Al-Qur'an"}),el("div",{className:"rdr",innerHTML:radarSvg(g,d)}),el("div",{className:"m",textContent:"Jarak dari titik tengah = skor butir (1 sampai 5). Makin luas bidangnya, makin kuat. Butir belum dinilai berada di titik tengah."}));return w};
function result(){const c=el("div",{className:"hs"}),q=score(cur,"quran"),s=score(cur,"santri"),w=score(cur,"wali"),a=ak(cur),end=endv(cur),lengkap=full(cur),k=end==null?"kosong":end>=70?"n3":end>=50?"n2":"n1";
c.append(el("div",{className:"card hero "+k},el("div",{className:"big",textContent:f(end)}),el("div",{className:"tf",textContent:end==null?"Nilai akhir belum bisa dihitung":"Nilai akhir: "+tafsir(end)}),
el("span",{className:"tag2 "+(lengkap?"ok2":"w2"),textContent:lengkap?"Semua butir dinilai":"Belum lengkap"}),
el("div",{className:"m",textContent:"Qur'an 40% · Akademik 30% · Santri 30%"})));
const kurang=[["quran","Al-Qur'an",1],["santri","Santri",2]].map(([g,l,t])=>[l,t,Q[g].length-score(cur,g).n]).filter(x=>x[2]>0);
if(kurang.length)c.append(el("div",{className:"card miss"},el("b",{textContent:"Masih ada butir belum dinilai"}),...kurang.map(([l,t,n])=>el("button",{type:"button",className:"p gol",textContent:"Isi "+l+" ("+n+" butir lagi)",onclick:()=>{tab=t;render();scrollTo(0,0)}}))));
const row=(l,x)=>el("div",{className:"rr"},el("span",{textContent:l}),el("b",{textContent:f(x.v)}));
c.append(el("div",{className:"card"},row("Al-Qur'an",q),row("Wawancara santri",s),row("Wawancara wali (tidak masuk nilai akhir)",w),field("Nilai akademik (0–100)","akademik",{type:"number",inputMode:"decimal",min:0,max:100,onchange:render})),
radarCard("quran",cur),el("div",{className:"card"},el("b",{textContent:"Perlu ditindaklanjuti tim?"}),check("Anak menolak mondok","flag1"),check("Cara mengatasi masalah merugikan diri / orang lain","flag2"),fieldCC("Rekomendasi dan alasan (1–3 kalimat)","rek",{rows:3},CAT.rek)));return c}
let delRec="";
async function delRecord(id){try{if(db)await db.doc("penilaian/"+id).delete();else{const rest={...rows};delete rest[id];if(!ls.set("rows",rest))throw 0}
delete rows[id];if(cur.id==id){cur=blank(cur.penguji);ls.set("draft",cur);dirty=false}msg="Penilaian dihapus."}catch{msg="Gagal menghapus. Coba lagi."}delRec="";render()}
const endv=r=>{const q=score(r,"quran").v,s=score(r,"santri").v,a=ak(r);return q!=null&&s!=null&&a!=null?q*.4+a*.3+s*.3:null};
const tgl=r=>{const d=new Date(r.waktu);return isNaN(d)?"":d.toLocaleDateString("id-ID",{day:"2-digit",month:"short",year:"numeric"})},jam=r=>{const d=new Date(r.waktu);return isNaN(d)?"":d.toLocaleTimeString("id-ID",{hour:"2-digit",minute:"2-digit"}).replace(":",".")};

/* ---- Ringkasan panitia ---- */
function ringkas(){const L=Object.values(rows),avg=a=>{a=a.filter(x=>x!=null);return a.length?a.reduce((x,y)=>x+y,0)/a.length:null};
const daftar=calonList().filter(c=>c.nama),dinilai=new Set(L.map(r=>rkey(r)));
const jen={};L.forEach(r=>{const j=r.jenjang||"Tanpa jenjang";(jen[j]=jen[j]||[]).push(r)});
const per=Object.keys(jen).sort().map(j=>({jenjang:j,n:jen[j].length,quran:avg(jen[j].map(r=>score(r,"quran").v)),santri:avg(jen[j].map(r=>score(r,"santri").v)),akademik:avg(jen[j].map(ak)),akhir:avg(jen[j].map(endv))}));
const sebar={};L.forEach(r=>{const e=endv(r);if(e!=null){const t=tafsir(e);sebar[t]=(sebar[t]||0)+1}});
const tl=L.filter(r=>r.flag1||r.flag2).map(r=>({nama:r.nama,penguji:r.penguji,alasan:[r.flag1?"Anak menolak mondok":"",r.flag2?"Cara mengatasi masalah merugikan diri / orang lain":""].filter(Boolean),rek:r.rek||""}));
const tanya=L.filter(r=>(r.tanya||"").trim()).map(r=>({nama:r.nama,teks:r.tanya.trim()}));
const spp=L.filter(r=>(r.sppTgl&&!r.sppTgl.startsWith("Sanggup"))||(r.spp||"").startsWith("Perlu")).map(r=>({nama:r.nama,jawab:[r.sppTgl&&!r.sppTgl.startsWith("Sanggup")?"SPP tgl 1–10: "+r.sppTgl:"",(r.spp||"").startsWith("Perlu")?"Rencana pembayaran: "+r.spp:""].filter(Boolean).join("; ")}));
const belum=daftar.filter(c=>![...dinilai].includes(rkey(c))).map(c=>c.nama);
return{totalCalon:daftar.length,calonDinilai:daftar.filter(c=>dinilai.has(rkey(c))).length,penilaian:L.length,per,sebar,tl,tanya,spp,belum}}
function ringkasanCard(){const R=ringkas(),c=el("div",{className:"card rsm"});
c.append(el("h2",{textContent:"Ringkasan panitia"}),el("p",{textContent:R.calonDinilai+" dari "+R.totalCalon+" calon sudah dinilai ("+R.penilaian+" penilaian tersimpan)."+(R.belum.length?" Belum dinilai: "+R.belum.join(", ")+".":"")}));
const t=el("table",{className:"rk"},el("thead",{},el("tr",{},...["Jenjang","Penilaian","Qur'an","Santri","Akademik","Nilai akhir"].map(x=>el("th",{scope:"col",textContent:x})))));const tb=el("tbody");
R.per.forEach(x=>tb.append(el("tr",{},el("th",{scope:"row",textContent:x.jenjang}),el("td",{className:"nm",textContent:x.n}),el("td",{className:"nm",textContent:f(x.quran)}),el("td",{className:"nm",textContent:f(x.santri)}),el("td",{className:"nm",textContent:f(x.akademik)}),el("td",{className:"nm",textContent:f(x.akhir)}))));t.append(tb);c.append(el("div",{className:"tb rkw"},t));
const sb=Object.entries(R.sebar);if(sb.length)c.append(el("p",{className:"m",textContent:"Sebaran nilai akhir: "+sb.map(([k,v])=>k+" "+v).join(", ")+"."}));
const dl=(cls,jd,arr,fn,kosong)=>c.append(el("div",{className:cls},el("b",{textContent:jd+" ("+arr.length+")"}),arr.length?el("ul",{},...arr.map(x=>el("li",{textContent:fn(x)}))):el("p",{className:"m",textContent:kosong})));
dl("rs-tl","Perlu ditindaklanjuti tim",R.tl,x=>x.nama+" — "+x.alasan.join(", ")+(x.rek?". Rekomendasi: "+x.rek:""),"Tidak ada.");
dl("rs-spp","SPP perlu dibicarakan",R.spp,x=>x.nama+" — "+x.jawab,"Tidak ada.");
dl("rs-q","Pertanyaan dari wali",R.tanya,x=>x.nama+": "+x.teks,"Belum ada pertanyaan.");return c}
let rq="",rj="",rs="",ru="terbaru";
const STATUS={lengkap:["Semua butir dinilai",r=>full(r)],belum:["Belum lengkap",r=>!full(r)],tl:["Perlu tindak lanjut tim",r=>r.flag1||r.flag2],tanya:["Ada pertanyaan wali",r=>(r.tanya||"").trim()]};
function saringRekap(L){const q=rq.trim().toLowerCase();let x=L.filter(r=>(!q||((r.nama||"")+" "+(r.noreg||"")+" "+(r.penguji||"")).toLowerCase().includes(q))&&(!rj||(r.jenjang||"")==rj)&&(!rs||STATUS[rs][1](r)));
const nm=(a,b)=>(a.nama||"").localeCompare(b.nama||"","id");
if(ru=="nama")x.sort(nm);else if(ru=="nilai")x.sort((a,b)=>{const ea=endv(a),eb=endv(b);return ea==null&&eb==null?nm(a,b):ea==null?1:eb==null?-1:eb-ea||nm(a,b)});else x.sort((a,b)=>(b.waktu||"").localeCompare(a.waktu||""));return x}
function filterRekap(){const sel=(lb,v,opts,set)=>{const s=el("select",{ariaLabel:lb,onchange:e=>{set(e.target.value);render()}},...opts.map(([k,t])=>el("option",{value:k,textContent:t})));s.value=v;return s};
const box=el("input",{type:"search",placeholder:"Cari nama, nomor, atau penguji",ariaLabel:"Cari penilaian",value:rq,oninput:e=>{rq=e.target.value;const pos=e.target.selectionStart;render();const n=document.querySelector('input[aria-label="Cari penilaian"]');if(n){n.focus();n.setSelectionRange(pos,pos)}}});
return el("div",{className:"bar fl"},box,sel("Jenjang",rj,[["","Semua jenjang"],["SMP","SMP"],["SMA","SMA"]],v=>rj=v),sel("Status",rs,[["","Semua status"],...Object.entries(STATUS).map(([k,v])=>[k,v[0]])],v=>rs=v),sel("Urutkan",ru,[["terbaru","Terbaru"],["nama","Nama A sampai Z"],["nilai","Nilai akhir tertinggi"]],v=>ru=v))}
function recap(){const c=el("div",{className:"rekap-wide"});if(ready&&Object.keys(rows).length)c.append(ringkasanCard());
if(!ready)c.append(el("p",{className:"m",textContent:"Memuat data…"}));
else if(!Object.keys(rows).length)c.append(el("p",{className:"m",textContent:"Belum ada penilaian tersimpan."}));
else{const semua=Object.values(rows),list=saringRekap(semua),H=["No","Calon santri","Penguji","Tanggal uji","Jam","Qur'an","Santri","Wali","Akademik","Nilai akhir","Rekaman","Catatan","Aksi"];
const t=el("table",{className:"rk"},el("thead",{},el("tr",{},...H.map(x=>el("th",{scope:"col",className:(x=="No"?"hm ":"")+(["Qur'an","Santri","Wali","Akademik","Nilai akhir"].includes(x)?"nm":""),textContent:x})))));const tb=el("tbody");
list.forEach((r,i)=>{const e=endv(r),n=[];if(!full(r))n.push(["w","Belum lengkap"]);if(r.flag1||r.flag2)n.push(["w","Tindak lanjut tim"]);if((r.spp||"").startsWith("Perlu"))n.push(["w","SPP: bendahara"]);if(r.sppTgl&&!r.sppTgl.startsWith("Sanggup"))n.push(["w","SPP tgl 1–10: "+r.sppTgl.toLowerCase()]);if((r.tanya||"").trim())n.push(["w","Ada pertanyaan wali"]);
if(delRec==r.id){tb.append(el("tr",{className:"rk-hapus"},el("td",{colSpan:H.length},el("span",{className:"w",textContent:"Hapus penilaian "+r.nama+" oleh "+(r.penguji||"tanpa nama")+"? Tidak bisa dikembalikan. "}),el("button",{textContent:"Batal",onclick:()=>{delRec="";render()}}),el("button",{className:"danger",textContent:"Ya, hapus",onclick:()=>delRecord(r.id)}))));return}
tb.append(el("tr",{},el("td",{className:"hm",textContent:i+1}),el("th",{scope:"row"},el("div",{textContent:r.nama}),el("div",{className:"m",textContent:r.noreg||"tanpa nomor"})),el("td",{textContent:r.penguji||"tanpa nama"}),el("td",{textContent:tgl(r)}),el("td",{textContent:jam(r)}),
el("td",{className:"nm",textContent:f(score(r,"quran").v)}),el("td",{className:"nm",textContent:f(score(r,"santri").v)}),el("td",{className:"nm",textContent:f(score(r,"wali").v)}),el("td",{className:"nm",textContent:f(ak(r))}),el("td",{className:"nm"},e!=null?el("span",{className:"nb "+(e>=70?"n3":e>=50?"n2":"n1"),title:tafsir(e),textContent:f(e)}):el("span",{className:"m",textContent:"–"})),
el("td",{className:"rekc"},jmlRek(r)?el("span",{className:"ok",textContent:"Ada"+(jmlRek(r)>1?" ("+jmlRek(r)+")":"")}):el("span",{className:"m",textContent:"Belum"})),el("td",{className:"cat"},...(n.length?n.map(([k,x])=>el("span",{className:"tag",textContent:x})):[el("span",{className:"m",textContent:"–"})])),
el("td",{className:"ak"},el("button",{textContent:"Cetak",ariaLabel:"Cetak penilaian "+r.nama,onclick:()=>cetak(r)}),el("button",{textContent:"Edit",onclick:()=>{if(dirty&&content(cur)){msg="Simpan penilaian yang sedang diisi dulu.";return render()}cur=JSON.parse(JSON.stringify({...blank(),...r}));ls.set("draft",cur);tab=0;msg="Mode edit: ubah isian, lalu tekan Simpan.";render()}}),el("button",{textContent:"Hapus",onclick:()=>{delRec=r.id;render()}}))))});
t.append(tb);c.append(filterRekap(),list.length?el("p",{className:"m",textContent:"Menampilkan "+list.length+" dari "+semua.length+" penilaian. Geser tabel ke samping untuk melihat semua kolom."}):null,list.length?el("div",{className:"tb rkw"},t):el("p",{className:"m",textContent:"Tidak ada penilaian yang cocok dengan pencarian atau saringan. Ubah atau kosongkan kolom cari."}))}
c.append(rekapRekam());c.append(el("div",{className:"bar aksi"},el("button",{className:"p",textContent:"Unduh semua data (ZIP)",onclick:unduhSemua}),el("button",{textContent:"Unduh rekap (Excel)",onclick:xlsx})));return c}
async function xlsxBlob(){
const list=Object.values(rows).sort((a,b)=>a.nama.localeCompare(b.nama));if(!list.length)return null;
const wb=new ExcelJS.Workbook(),num=v=>v==null?null:Math.round(v*10)/10;
const line={style:"thin",color:{argb:"FFB7C4BB"}},box={top:line,left:line,bottom:line,right:line};
const paint=(c,bg,fg,size)=>{c.fill={type:"pattern",pattern:"solid",fgColor:{argb:bg}};c.font={bold:true,color:{argb:fg},size:size||11};c.alignment={vertical:"middle",horizontal:"center",wrapText:true};c.border=box};
const COL=["FF075A73","FF1D4E89","FF7C4A03","FF5B2A6E","FF8A1C1C"],SOFT=["FFD6EBF2","FFDCE8F7","FFFBEBD0","FFEFE0F5","FFF9DEDE"];
{const R=ringkas(),ws=wb.addWorksheet("Ringkasan",{pageSetup:{paperSize:9,orientation:"portrait",fitToPage:true,fitToWidth:1,fitToHeight:0}});ws.columns=[{width:30},{width:14},{width:14},{width:14},{width:14},{width:14}];
const T=ws.addRow(["RINGKASAN PANITIA SELEKSI SANTRI BARU"]);ws.mergeCells(T.number,1,T.number,6);paint(T.getCell(1),COL[0],"FFFFFFFF",14);T.height=26;
ws.addRow(["Calon sudah dinilai",R.calonDinilai+" dari "+R.totalCalon]);ws.addRow(["Penilaian tersimpan",R.penilaian]);if(R.belum.length)ws.addRow(["Belum dinilai",R.belum.join(", ")]);ws.addRow([]);
const H=ws.addRow(["Jenjang","Penilaian","Qur'an","Santri","Akademik","Nilai akhir"]);H.eachCell(c=>paint(c,SOFT[0],"FF10242B"));
R.per.forEach(x=>{const r=ws.addRow([x.jenjang,x.n,num(x.quran),num(x.santri),num(x.akademik),num(x.akhir)]);r.eachCell(c=>{c.border=box})});ws.addRow([]);
const blok=(jd,arr,fn)=>{const h=ws.addRow([jd+" ("+arr.length+")"]);ws.mergeCells(h.number,1,h.number,6);paint(h.getCell(1),SOFT[4],"FF10242B");h.getCell(1).alignment={horizontal:"left"};arr.forEach(x=>{const r=ws.addRow([fn(x)]);ws.mergeCells(r.number,1,r.number,6);r.getCell(1).alignment={wrapText:true,vertical:"top"};r.height=Math.max(18,Math.ceil(fn(x).length/95)*16)});if(!arr.length)ws.addRow(["Tidak ada."]);ws.addRow([])};
blok("Perlu ditindaklanjuti tim",R.tl,x=>x.nama+" - "+x.alasan.join(", ")+(x.rek?". Rekomendasi: "+x.rek:""));blok("SPP perlu dibicarakan",R.spp,x=>x.nama+" - "+x.jawab);blok("Pertanyaan dari wali",R.tanya,x=>x.nama+": "+x.teks)}
function sheet(name,title,groups,data){const cols=groups.flatMap(g=>g[1]),n=cols.length;
const ws=wb.addWorksheet(name,{views:[{state:"frozen",xSplit:2,ySplit:5}],pageSetup:{paperSize:9,orientation:"landscape",fitToPage:true,fitToWidth:1,fitToHeight:0,printTitlesRow:"4:5"}});
[[title,16,30],["Pesantren Modern Al-Falah Abu Lam U · Penerimaan Santri Baru 2027/2028",12,20],["Diunduh: "+new Date().toLocaleString("id-ID"),9,16]].forEach(([t,size,h],i)=>{const r=i+1;ws.getCell(r,1).value=t;ws.mergeCells(r,1,r,n);ws.getRow(r).height=h;const c=ws.getCell(r,1);if(i<2)paint(c,"FF14532D","FFFFFFFF",size);else c.font={italic:true,size,color:{argb:"FF5D6A61"}}});
let at=1;groups.forEach(([label,cs,k])=>{ws.getCell(4,at).value=label;if(cs.length>1)ws.mergeCells(4,at,4,at+cs.length-1);cs.forEach((c,j)=>{paint(ws.getCell(4,at+j),COL[k],"FFFFFFFF");const h=ws.getCell(5,at+j);h.value=c[0];paint(h,SOFT[k],"FF1B241E",10);ws.getColumn(at+j).width=c[1]});at+=cs.length});
ws.getRow(4).height=22;ws.getRow(5).height=34;
data.forEach((vals,i)=>{const r=ws.addRow(vals);for(let j=1;j<=n;j++){const c=r.getCell(j);c.border=box;c.alignment={vertical:"top",wrapText:true,horizontal:typeof c.value=="number"?"center":"left"};if(i%2)c.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FFF3F6F3"}}}});
ws.autoFilter={from:{row:5,column:1},to:{row:5+data.length,column:n}};return ws}
const id=[["Nama calon",24],["No. daftar",13],["Jenjang",9],["Penguji",18],["Tanggal uji",13],["Jam",8]],who=r=>[r.nama,r.noreg,r.jenjang,r.penguji,tgl(r),jam(r)];
sheet("Rekap","REKAP PENILAIAN SELEKSI SANTRI BARU",[["IDENTITAS",id,0],["NILAI",[["Al-Qur'an",11],["Akademik",11],["Wawancara santri",13],["Nilai akhir",11],["Tafsir",13],["Wawancara wali",13]],1],["TINDAK LANJUT",[["Status SPP",20],["SPP tgl 1–10",20],["Anak menolak mondok",13],["Cara merugikan diri / orang lain",15],["Rekomendasi dan alasan",45],["Pertanyaan wali",40]],4]],
list.map(r=>{const q=score(r,"quran").v,s=score(r,"santri").v,a=ak(r),end=q!=null&&s!=null&&a!=null?q*.4+a*.3+s*.3:null;return[...who(r),num(q),a,num(s),num(end),tafsir(end)+(end!=null&&!full(r)?" (belum lengkap)":""),num(score(r,"wali").v),r.spp,r.sppTgl||"",r.flag1?"Ya":"",r.flag2?"Ya":"",r.rek,r.tanya||""]}));
const parts=[["quran","AL-QUR'AN (skor 1–5)",1],["santri","WAWANCARA SANTRI (skor 1–5)",2],["wali","WAWANCARA WALI (skor 1–5)",3]];
sheet("Rincian skor","RINCIAN SKOR PER BUTIR",[["IDENTITAS",id,0],...parts.map(([g,l,k])=>[l,Q[g].map(q=>[q[0],14]),k]),["PENEMPATAN",[["Soal tajwid benar (dari 5)",13],["Huruf/harakat dasar",13]],0]],
list.map(r=>[...who(r),...parts.flatMap(([g])=>Q[g].map((q,i)=>r.s[g+i]||null)),r.tajwid===""?null:+r.tajwid,r.dasar]));
sheet("Catatan","BUKTI DAN CATATAN PENGUJI",[["IDENTITAS",id,0],...parts.map(([g,l,k])=>[l.replace(" (skor 1–5)",""),Q[g].map(q=>[q[0],28]),k])],
list.map(r=>[...who(r),...parts.flatMap(([g])=>Q[g].map((q,i)=>r.n[g+i]||""))]));
return new Blob([await wb.xlsx.writeBuffer()],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}
async function xlsx(){try{const data=await xlsxBlob();if(!data){msg="Belum ada penilaian tersimpan.";return render()}const now=new Date(),p2=x=>String(x).padStart(2,"0"),
who2=(ls.get("penguji")||cur.penguji||"").replace(/[^\p{L}\p{N} ._-]/gu," ").replace(/\s+/g," ").trim()||"Penguji",
filename=who2+"-"+now.getFullYear()+"-"+p2(now.getMonth()+1)+"-"+p2(now.getDate())+"-"+p2(now.getHours())+"."+p2(now.getMinutes())+".xlsx";
const d=window.claude&&await window.claude.use("downloads");if(d)await d.save({filename,data});else el("a",{href:URL.createObjectURL(data),download:filename}).click()
}catch(e){console.error(e);msg="Unduhan dibatalkan atau gagal.";render()}}
let saving=false;
async function save(){if(saving)return;if(rec.state!="idle"){msg="Hentikan rekaman dulu (tombol merah), lalu simpan.";return render()}if(!ready){msg="Data masih dimuat, coba lagi sebentar.";return render()}if(!cur.nama.trim()||!cur.penguji.trim()){msg="Isi nama calon dan nama penguji dulu.";tab=0;return render()}
if(Object.values(rows).some(r=>r.id!=cur.id&&same(r,cur)&&r.penguji.trim()==cur.penguji.trim())){msg="Calon ini sudah pernah Anda nilai. Buka dari tab Rekap untuk mengubahnya.";return render()}
const tanpaRek=izinGet(rkey(cur))&&!jmlRek(cur);
saving=true;msg="Menyimpan…";render();const r=JSON.parse(JSON.stringify({...cur,waktu:new Date().toISOString()}));
try{if(db)await db.doc("penilaian/"+r.id).set(r);if(!db&&!ls.set("rows",{...rows,[r.id]:r}))throw 0;rows[r.id]=r;const ok=(db?"Tersimpan: ":"Tersimpan di perangkat ini saja: ")+r.nama+(tanpaRek?" Catatan: belum ada rekaman untuk calon ini.":"");
if(stable(cur)===stable({...r,id:cur.id})){cur=blank(ls.get("penguji")||r.penguji);ls.set("draft",cur);dirty=false;tab=0;const nx=calonBerikut(r);if(nx){cur.nama=nx.nama;cur.noreg=nx.noreg;cur.jenjang=nx.jenjang||"";draft();msg=ok+" Calon berikutnya: "+nx.nama+"."}else msg=ok+(calonList().some(c=>c.nama)?" Semua calon sudah Anda nilai.":". Siap untuk calon berikutnya.");scrollTo(0,0)}else{dirty=true;msg=ok+". Ada perubahan baru, tekan Simpan lagi."}}catch{msg="Gagal menyimpan. Isian masih ada, coba lagi."}saving=false;render()}
let armed=false,calon=ls.get("calon")||{},calonReady=false,delId="",paste="";
if(!cur.penguji)cur.penguji=ls.get("penguji")||"";
const uid=()=>"c"+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const calonList=()=>Object.values(calon).sort((a,b)=>(a.noreg||"").localeCompare(b.noreg||"","id",{numeric:true})||(a.nama||"").localeCompare(b.nama||""));
const same=(a,b)=>a.noreg&&b.noreg?a.noreg.trim().toLowerCase()==b.noreg.trim().toLowerCase():a.nama.trim().toLowerCase()==b.nama.trim().toLowerCase();
async function putCalon(c){if(c.noreg&&Object.values(calon).some(o=>o.id!=c.id&&(o.noreg||"").toLowerCase()==c.noreg.toLowerCase())){msg="No. pendaftaran "+c.noreg+" sudah dipakai calon lain.";render();return false}calon[c.id]=c;if(!db){ls.set("calon",calon);return}if(!c.nama.trim())return;
try{await db.doc("calon/"+c.id).set(c);msg="Daftar calon tersimpan."}catch{msg="Gagal menyimpan daftar calon."}document.querySelector("#ft span").textContent=msg}
async function delCalon(id){try{if(db)await db.doc("calon/"+id).delete();delete calon[id];if(!db)ls.set("calon",calon);msg="Calon dihapus dari daftar. Nilai tersimpan tidak ikut terhapus."}catch{msg="Gagal menghapus."}delId="";render()}
function pilihCalon(id){const c=calon[id];if(!c)return;if(rec.state!="idle"){msg="Selesaikan rekaman dulu.";return render()}
if(cur.nama&&!same(cur,c)){if(dirty&&content(cur)){msg="Simpan dulu sebelum memilih calon lain.";return render()}cur=blank(cur.penguji);dirty=false}
const old=!content(cur)&&Object.values(rows).find(r=>same(r,c)&&r.penguji==cur.penguji);
if(old){cur=JSON.parse(JSON.stringify({...blank(),...old}));ls.set("draft",cur);dirty=false;msg="Membuka penilaian yang sudah tersimpan."}
else{cur.nama=c.nama;cur.noreg=c.noreg;cur.jenjang=c.jenjang||"";msg="";draft()}render()}
let cari="";
const sudahNilai=(c,pg)=>Object.values(rows).some(r=>same(r,c)&&(r.penguji||"").trim()==(pg||"").trim());
function calonBerikut(r){const L=calonList().filter(c=>c.nama),i=L.findIndex(c=>same(c,r)),u=c=>!sudahNilai(c,r.penguji)&&!same(c,r);return L.slice(i+1).find(u)||L.find(u)||null}
function pick(){const w=el("div",{},el("label",{textContent:"Daftar calon santri ("+calonList().filter(c=>c.nama).length+")"}));
const L=calonList().filter(c=>c.nama);
if(!L.length){w.append(el("p",{className:"m",textContent:"Belum ada calon. Isi daftar di tab Setting."}));return w}
const box=el("input",{type:"search",placeholder:"Cari nama atau nomor",ariaLabel:"Cari calon",value:cari,oninput:e=>{cari=e.target.value;const pos=e.target.selectionStart;render();const n=document.querySelector('input[type=search]');if(n){n.focus();n.setSelectionRange(pos,pos)}}});
const q=cari.trim().toLowerCase(),V=L.filter(c=>!q||(c.nama+" "+c.noreg).toLowerCase().includes(q));
const t=el("table",{className:"rk cl"},el("thead",{},el("tr",{},...["No","Calon santri","No. daftar","Jenjang","Status","Aksi"].map(x=>el("th",{scope:"col",textContent:x})))));const tb=el("tbody");
V.forEach((c,i)=>{const mine=Object.values(rows).filter(r=>same(r,c)),ini=mine.find(r=>r.penguji==cur.penguji),aktif=cur.nama&&same(cur,c);
const st=ini?el("span",{className:"ok",textContent:"Sudah dinilai · "+tgl(ini)+" "+jam(ini)}):aktif&&content(cur)?el("span",{className:"w",textContent:"Sedang dinilai"}):el("span",{className:"m",textContent:"Belum dinilai"}),lain=mine.length&&!ini?el("div",{className:"m",textContent:"Dinilai penguji lain: "+mine.length}):null;
tb.append(el("tr",{className:aktif?"aktif":""},el("td",{textContent:i+1}),el("th",{scope:"row",textContent:c.nama}),el("td",{textContent:c.noreg||"–"}),el("td",{textContent:c.jenjang||"–"}),el("td",{},st,lain),
el("td",{},el("button",{className:aktif?"p":"",textContent:aktif?"Dipilih":ini?"Buka":"Nilai",ariaLabel:(ini?"Buka penilaian ":"Nilai ")+c.nama,onclick:()=>pilihCalon(c.id)}))))});
if(!V.length)tb.append(el("tr",{},el("td",{colSpan:6,className:"m",textContent:"Tidak ada calon yang cocok."})));
t.append(tb);const sdh=L.filter(c=>sudahNilai(c,cur.penguji)).length;w.append(el("p",{className:"m",textContent:"Sudah Anda nilai: "+sdh+" dari "+L.length+(sdh<L.length?". Belum: "+(L.length-sdh)+".":". Semua selesai.")}),box,el("div",{className:"tb rkw",style:"margin-top:8px"},t));return w}

/* ---- PWA: daftar service worker + tombol pasang ---- */
let pasang=null;const iosSafari=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!window.MSStream;
const terpasang=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
addEventListener("beforeinstallprompt",e=>{e.preventDefault();pasang=e;if(tab==6)render()});
addEventListener("online",()=>render());addEventListener("offline",()=>render());
addEventListener("appinstalled",()=>{pasang=null;msg="Aplikasi terpasang.";render()});
if("serviceWorker"in navigator&&(location.protocol=="https:"||location.hostname=="localhost"||location.hostname=="127.0.0.1"))addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
function kartuTentang(){const v=el("span",{textContent:"memeriksa…"}),o=el("span",{textContent:"memeriksa…"}),k=el("span",{textContent:"memeriksa…"}),pm=el("span",{textContent:"memeriksa…"});
const mb=n=>(n/1048576).toFixed(n<1048576*10?1:0).replace(".",",")+" MB";
(async()=>{try{const ks=(await caches.keys()).filter(x=>x.startsWith("psb-wawancara-"));v.textContent=ks.length?[...ks].sort().pop():"belum ada (buka lewat HTTPS)";
const ready=!!ks.length&&!!(navigator.serviceWorker&&navigator.serviceWorker.controller);o.textContent=ready?"ya":(ks.length?"ya, setelah aplikasi dibuka ulang":"belum")}catch{v.textContent="tidak tersedia";o.textContent="belum"}
try{const e=await navigator.storage.estimate();k.textContent=mb(e.usage||0)+" dari sekitar "+mb(e.quota||0)}catch{k.textContent="tidak diketahui"}
try{pm.textContent=(await navigator.storage.persisted())?"ya":"belum (browser bisa menghapus bila ruang habis)"}catch{pm.textContent="tidak diketahui"}})();
const br=(l,x)=>el("div",{className:"rr"},el("span",{textContent:l}),x);
return el("div",{className:"card"},el("h2",{textContent:"Tentang aplikasi"}),br("Versi aplikasi (cache)",v),br("Siap dipakai tanpa sinyal",o),br("Penyimpanan terpakai",k),br("Penyimpanan permanen",pm),
el("p",{className:"m",textContent:"Bila penguji melaporkan tampilan lama, cocokkan versi di sini dengan versi terbaru di sw.js."}))}
function kartuPasang(){if(terpasang())return null;
const b=pasang?el("button",{className:"p",textContent:"Pasang aplikasi",onclick:async()=>{pasang.prompt();try{await pasang.userChoice}catch{}pasang=null;render()}}):null;
const t=pasang?"Pasang di layar utama supaya terbuka seperti aplikasi dan tetap jalan tanpa sinyal.":iosSafari?"Di iPhone atau iPad: ketuk tombol Bagikan di Safari, pilih Tambahkan ke Layar Utama.":"Di Chrome Android: buka menu titik tiga, pilih Instal aplikasi atau Tambahkan ke layar utama. Perlu dibuka lewat alamat HTTPS.";
return el("div",{className:"card"},el("h2",{textContent:"Pasang aplikasi"}),el("p",{className:"m",textContent:t}),b)}

/* ---- Cadangan data: satu berkas JSON, tanpa rekaman suara ---- */
const CAD="psb-wawancara-cadangan";
const unduhTeks=(nama,teks,tipe)=>{const u=URL.createObjectURL(new Blob([teks],{type:tipe}));el("a",{href:u,download:nama}).click();setTimeout(()=>URL.revokeObjectURL(u),4000)};
const cadangObj=d=>({format:CAD,versi:1,dibuat:d.toISOString(),data:{penguji:ls.get("penguji")||"",calon,rows,izin:ls.get("izin")||{}}});
function cadangUnduh(){const d=new Date(),p2=x=>String(x).padStart(2,"0");
const o=cadangObj(d);
unduhTeks("Cadangan-Wawancara-PSB-"+d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())+"-"+p2(d.getHours())+"."+p2(d.getMinutes())+".json",JSON.stringify(o),"application/json");
msg="Cadangan diunduh ("+Object.keys(rows).length+" penilaian, "+Object.keys(calon).length+" calon). Rekaman suara tidak ikut, unduh terpisah dari tab Rekap.";render()}
async function cadangPulih(file){if(!file)return;
try{const o=JSON.parse(await file.text());
if(!o||o.format!=CAD||!o.data||typeof o.data.rows!="object"||typeof o.data.calon!="object"||Array.isArray(o.data.rows)||Array.isArray(o.data.calon)){msg="Berkas ini bukan berkas cadangan aplikasi ini (tidak dikenali). Data tidak diubah.";return render()}
let nr=0,nc=0;const adaNoreg=n=>n&&Object.values(calon).some(x=>(x.noreg||"").trim().toLowerCase()==n.trim().toLowerCase());
for(const[id,c]of Object.entries(o.data.calon)){if(!c||typeof c.nama!="string"||calon[id]||adaNoreg(c.noreg))continue;calon[id]=c;nc++;if(db)await db.doc("calon/"+id).set(c)}
for(const[id,r]of Object.entries(o.data.rows)){if(!r||typeof r.nama!="string"||typeof r.s!="object"||rows[id])continue;rows[id]=r;nr++;if(db)await db.doc("penilaian/"+id).set(r)}
const iz=ls.get("izin")||{};for(const k in o.data.izin||{})if(!(k in iz))iz[k]=o.data.izin[k];ls.set("izin",iz);
if(!db){ls.set("rows",rows)}ls.set("calon",calon);if(!ls.get("penguji")&&o.data.penguji)ls.set("penguji",o.data.penguji);
msg="Cadangan dipulihkan: "+nr+" penilaian dan "+nc+" calon ditambahkan. Data yang sudah ada di perangkat ini tidak ditimpa."}
catch{msg="Berkas cadangan tidak bisa dibaca. Data tidak diubah."}render()}

/* ---- ZIP tanpa kompresi (rekaman sudah terkompresi), ditulis sendiri agar tanpa pustaka ---- */
const CRCT=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c>>>0}return t})();
const crc32=u=>{let c=0xFFFFFFFF;for(let i=0;i<u.length;i++)c=CRCT[(c^u[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0};
async function buatZip(files){const te=new TextEncoder(),parts=[],cen=[];let off=0,n=new Date();
const dt=((n.getHours()<<11)|(n.getMinutes()<<5)|(n.getSeconds()>>1))&0xFFFF,dd=(((n.getFullYear()-1980)<<9)|((n.getMonth()+1)<<5)|n.getDate())&0xFFFF;
for(const f of files){const u=new Uint8Array(await f.blob.arrayBuffer()),nm=te.encode(f.name),crc=crc32(u),sz=u.length;if(sz>=0xFFFFFFFF||off>=0xFFFFFFFF)throw new Error("zip64");
const h=new DataView(new ArrayBuffer(30));h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x0800,true);h.setUint16(8,0,true);h.setUint16(10,dt,true);h.setUint16(12,dd,true);h.setUint32(14,crc,true);h.setUint32(18,sz,true);h.setUint32(22,sz,true);h.setUint16(26,nm.length,true);h.setUint16(28,0,true);
parts.push(h.buffer,nm,f.blob);
const c=new DataView(new ArrayBuffer(46));c.setUint32(0,0x02014b50,true);c.setUint16(4,20,true);c.setUint16(6,20,true);c.setUint16(8,0x0800,true);c.setUint16(10,0,true);c.setUint16(12,dt,true);c.setUint16(14,dd,true);c.setUint32(16,crc,true);c.setUint32(20,sz,true);c.setUint32(24,sz,true);c.setUint16(28,nm.length,true);c.setUint32(42,off,true);
cen.push(c.buffer,nm);off+=30+nm.length+sz}
let cs=0;cen.forEach(x=>cs+=x.byteLength);const e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
return new Blob([...parts,...cen,e.buffer],{type:"application/zip"})}
async function unduhSemua(){if(rec.state!="idle"){msg="Hentikan rekaman dulu (tombol merah), lalu unduh.";return render()}
msg="Menyiapkan unduhan semua data…";render();
try{try{recs=await recAll()}catch{}
const now=new Date(),p2=x=>String(x).padStart(2,"0"),aman=t=>(t||"").replace(/[^\p{L}\p{N} ._-]/gu," ").replace(/\s+/g," ").trim(),files=[];
files.push({name:"Cadangan-data.json",blob:new Blob([JSON.stringify(cadangObj(now))],{type:"application/json"})});
const x=Object.keys(rows).length?await xlsxBlob():null;if(x)files.push({name:"Rekap-penilaian.xlsx",blob:x});
const pakai=new Set();let nr=0;recs.filter(r=>r.blob).sort((a,b)=>a.mulai.localeCompare(b.mulai)).forEach(r=>{let n=namaRek(r),i=1;while(pakai.has(n))n=namaRek(r).replace(/(\.[^.]+)$/,"-"+(++i)+"$1");pakai.add(n);files.push({name:"Rekaman/"+n,blob:r.blob});nr++});
const z=await buatZip(files),who=aman(ls.get("penguji")||cur.penguji)||"Penguji",
filename=who+" - "+now.getFullYear()+"-"+p2(now.getMonth()+1)+"-"+p2(now.getDate())+" "+p2(now.getHours())+"."+p2(now.getMinutes())+".zip";
const d=window.claude&&await window.claude.use("downloads");if(d)await d.save({filename,data:z});else{const u=URL.createObjectURL(z);el("a",{href:u,download:filename}).click();setTimeout(()=>URL.revokeObjectURL(u),8000)}
msg="Unduhan siap: "+Object.keys(rows).length+" penilaian, "+nr+" rekaman ("+(z.size/1048576).toFixed(1).replace(".",",")+" MB). Simpan di tempat aman."}
catch(e){console.error(e);msg=e&&e.message=="zip64"?"Data terlalu besar untuk satu berkas ZIP. Unduh rekaman satu per satu dari tab Rekap.":"Unduhan semua data gagal. Coba lagi."}render()}

/* ---- Gabung data banyak penguji: baca ZIP "Unduh semua data" atau JSON cadangan, tanpa mengubah data di perangkat ini ---- */
async function zipBaca(file){const td=new TextDecoder(),tail=await file.slice(Math.max(0,file.size-70000)).arrayBuffer(),dv=new DataView(tail);let e=-1;
for(let i=tail.byteLength-22;i>=0;i--)if(dv.getUint32(i,true)==0x06054b50){e=i;break}
if(e<0)throw new Error("bukan zip");const n=dv.getUint16(e+10,true),cs=dv.getUint32(e+12,true),co=dv.getUint32(e+16,true);
const cb=await file.slice(co,co+cs).arrayBuffer(),c=new DataView(cb),out=[];let o=0;
for(let i=0;i<n;i++){if(c.getUint32(o,true)!=0x02014b50)throw new Error("zip rusak");const m=c.getUint16(o+10,true),sz=c.getUint32(o+20,true),nl=c.getUint16(o+28,true),xl=c.getUint16(o+30,true),kl=c.getUint16(o+32,true),lh=c.getUint32(o+42,true),nm=td.decode(new Uint8Array(cb,o+46,nl));o+=46+nl+xl+kl;
if(nm.endsWith("/"))continue;
out.push({name:nm,get:async()=>{const h=new DataView(await file.slice(lh,lh+30).arrayBuffer()),st=lh+30+h.getUint16(26,true)+h.getUint16(28,true),raw=file.slice(st,st+sz);
if(m==0)return raw;if(m==8&&typeof DecompressionStream!="undefined")return await new Response(raw.stream().pipeThrough(new DecompressionStream("deflate-raw"))).blob();throw new Error("kompresi zip tidak didukung")}})}
return out}
const cadangValid=o=>o&&o.format==CAD&&o.data&&o.data.rows&&typeof o.data.rows=="object"&&!Array.isArray(o.data.rows)&&o.data.calon&&typeof o.data.calon=="object"&&!Array.isArray(o.data.calon);
let gab=null,gabBusy=false;
async function gabungBaca(files){gabBusy=true;gab=null;msg="Membaca berkas…";render();
const src=[],galat=[];
for(const f of files){try{let o,rek=[],pg="";
if(/\.zip$/i.test(f.name)){const en=await zipBaca(f),cj=en.find(x=>/(^|\/)Cadangan-data\.json$/.test(x.name));if(!cj)throw new Error("tidak ada Cadangan-data.json");o=JSON.parse(await(await cj.get()).text());pg=(f.name.split(" - ")[0]||"").trim();rek=en.filter(x=>x.name.startsWith("Rekaman/")).map(x=>({nama:x.name.split("/").pop(),get:x.get}))}
else o=JSON.parse(await f.text());
if(!cadangValid(o))throw new Error("tidak dikenali");
src.push({berkas:f.name,penguji:(o.data.penguji||pg||"Tanpa nama").trim()||"Tanpa nama",data:o.data,rek})}
catch(e){galat.push({berkas:f.name,alasan:e&&/tidak ada Cadangan|bukan zip|zip rusak|kompresi/.test(e.message)?e.message:"tidak dikenali sebagai cadangan aplikasi ini"})}}
const rowsM={},calonM={...calon},recM=new Map();let dup=0;const kk=r=>rkey(r)+"|"+(r.penguji||"").trim().toLowerCase();
for(const sr of src){for(const[id,r]of Object.entries(sr.data.rows)){if(!r||typeof r.nama!="string"||typeof r.s!="object"){dup++;continue}const ex=Object.values(rowsM).find(x=>x.id==r.id||kk(x)==kk(r));if(ex){dup++;if((r.waktu||"")>(ex.waktu||"")){delete rowsM[ex.id];rowsM[r.id||id]={...r,id:r.id||id}}}else rowsM[r.id||id]={...r,id:r.id||id}}
for(const[id,c]of Object.entries(sr.data.calon)){if(!c||typeof c.nama!="string")continue;const ada=Object.values(calonM).some(x=>x.id==c.id||same(x,c));if(!ada)calonM[id]=c}
sr.rek.forEach(x=>{const key=sr.penguji.toLowerCase()+"|"+x.nama;if(recM.has(key))dup++;else recM.set(key,{pg:sr.penguji,nama:x.nama,get:x.get})})}
gab={src,galat,rows:rowsM,calon:calonM,rek:[...recM.values()],dup};gabBusy=false;
msg=src.length?"Berkas dibaca. Periksa ringkasan di bawah, lalu unduh hasil gabungan.":"Tidak ada berkas yang bisa dibaca.";render()}
async function xlsxGabung(){const r0=rows,c0=calon;rows=gab.rows;calon=gab.calon;try{return await xlsxBlob()}finally{rows=r0;calon=c0}}
const simpanBerkas=async(filename,data)=>{const d=window.claude&&await window.claude.use("downloads");if(d)await d.save({filename,data});else{const u=URL.createObjectURL(data);el("a",{href:u,download:filename}).click();setTimeout(()=>URL.revokeObjectURL(u),8000)}};
const stempel=()=>{const n=new Date(),p2=x=>String(x).padStart(2,"0");return n.getFullYear()+"-"+p2(n.getMonth()+1)+"-"+p2(n.getDate())+" "+p2(n.getHours())+"."+p2(n.getMinutes())};
async function gabungUnduh(saja){if(!gab)return;msg="Menyiapkan hasil gabungan…";render();
try{const aman=t=>(t||"").replace(/[^\p{L}\p{N} ._-]/gu," ").replace(/\s+/g," ").trim()||"Tanpa nama";
const x=Object.keys(gab.rows).length?await xlsxGabung():null;
if(saja){if(!x){msg="Belum ada penilaian untuk digabung.";return render()}await simpanBerkas("Rekap Gabungan - "+stempel()+".xlsx",x);msg="Excel gabungan diunduh.";return render()}
const files=[{name:"Cadangan-gabungan.json",blob:new Blob([JSON.stringify({format:CAD,versi:1,dibuat:new Date().toISOString(),data:{penguji:"",calon:gab.calon,rows:gab.rows,izin:{}}})],{type:"application/json"})}];
if(x)files.push({name:"Rekap-gabungan.xlsx",blob:x});
for(const r of gab.rek)files.push({name:"Rekaman/"+aman(r.pg)+"/"+r.nama,blob:await r.get()});
const z=await buatZip(files);await simpanBerkas("Gabungan Penguji - "+stempel()+".zip",z);
msg="Hasil gabungan diunduh: "+Object.keys(gab.rows).length+" penilaian, "+gab.rek.length+" rekaman ("+(z.size/1048576).toFixed(1).replace(".",",")+" MB)."}
catch(e){console.error(e);msg=e&&e.message=="zip64"?"Data terlalu besar untuk satu ZIP. Gabungkan lebih sedikit berkas sekaligus.":"Hasil gabungan gagal dibuat. Coba lagi."}render()}
function kartuGabung(){const w=el("div",{className:"card",id:"gabung"},el("h2",{textContent:"Gabung data banyak penguji"}),
el("p",{className:"m",textContent:"Untuk panitia. Pilih semua berkas hasil \"Unduh semua data (ZIP)\" dari tiap penguji, boleh juga berkas cadangan JSON. Data di perangkat ini tidak diubah, hasil gabungan hanya diunduh sebagai berkas."}),
el("label",{className:"btnfile"},gabBusy?"Membaca…":"Pilih berkas penguji (ZIP atau JSON)",el("input",{type:"file",multiple:true,accept:".zip,.json,application/zip,application/json",ariaLabel:"Pilih berkas untuk digabung",onchange:e=>{const fs=[...e.target.files];e.target.value="";if(fs.length)gabungBaca(fs)}})));
if(!gab)return w;
const pgs=new Set(Object.values(gab.rows).map(r=>(r.penguji||"Tanpa nama").trim()));
w.append(el("p",{textContent:pgs.size+" penguji, "+Object.keys(gab.rows).length+" penilaian, "+gab.rek.length+" rekaman."+(gab.dup?" "+gab.dup+" duplikat dilewati.":"")}));
const u=el("ul",{className:"rl"});gab.src.forEach(x=>u.append(el("li",{textContent:x.berkas+": "+x.penguji+", "+Object.keys(x.data.rows).length+" penilaian, "+x.rek.length+" rekaman"})));gab.galat.forEach(x=>u.append(el("li",{className:"w",textContent:x.berkas+": "+x.alasan+". Dilewati."})));w.append(u);
if(Object.keys(gab.rows).length||gab.rek.length)w.append(el("div",{className:"bar aksi"},el("button",{className:"p",textContent:"Unduh hasil gabungan (ZIP)",onclick:()=>gabungUnduh(false)}),el("button",{textContent:"Unduh Excel gabungan saja",onclick:()=>gabungUnduh(true)}),el("button",{textContent:"Bersihkan",onclick:()=>{gab=null;msg="";render()}})));
return w}
function kartuCadangan(){return el("div",{className:"card"},el("h2",{textContent:"Cadangan data"}),
el("p",{className:"m",textContent:"Nilai dan daftar calon hanya ada di perangkat ini. Unduh cadangan sebelum ujian selesai dan simpan di tempat aman. Rekaman suara tidak ikut cadangan."}),
el("div",{className:"bar aksi"},el("button",{className:"p",textContent:"Unduh semua data (ZIP)",onclick:unduhSemua}),el("button",{textContent:"Unduh cadangan",onclick:cadangUnduh}),
el("label",{className:"btnfile"},"Pulihkan dari cadangan",el("input",{type:"file",accept:"application/json,.json",ariaLabel:"Pilih berkas cadangan",onchange:e=>{cadangPulih(e.target.files[0]);e.target.value=""}}))),
el("p",{className:"m",textContent:"Memulihkan hanya menambah data yang belum ada, tidak menimpa yang sudah ada."}))}

/* ---- Cetak satu lembar per penilaian (pakai Cetak browser, bisa Simpan sebagai PDF) ---- */
function cetak(r){let z=document.getElementById("cetak");if(!z){z=el("div",{id:"cetak"});document.body.append(z)}z.textContent="";z.style.zoom="";
const e=endv(r),dt=v=>{const d=el("div",{className:"dt"});for(let k=1;k<=5;k++)d.append(el("i",{className:k<=v?"on":""}));d.append(el("em",{textContent:v||"–"}));return d},
bar=(g,jd,ket)=>{const x=score(r,g);return el("section",{className:"sc"},el("h3",{},el("span",{textContent:jd}),el("b",{textContent:"nilai "+f(x.v)+(ket||"")})),
...Q[g].map((q,i)=>el("div",{className:"r"},el("div",{className:"t"},el("b",{textContent:q[0]}),g=="wali"?null:el("small",{textContent:"bobot "+q[1]})),dt(r.s[g+i]||0),el("div",{className:"n",textContent:(r.n||{})[g+i]||""}))))},
bx=(lb,tx,tall)=>el("div",{},el("div",{className:"lb",textContent:lb}),el("div",{className:"bx"+(tall?" tall":""),textContent:tx||"–"})),
dd=(a,b)=>[el("dt",{textContent:a}),el("dd",{textContent:b||"–"})],
tl=[r.flag1?"Anak menolak mondok":"",r.flag2?"Cara mengatasi masalah merugikan diri / orang lain":""].filter(Boolean).join(", ")||"Tidak";
z.append(el("div",{className:"lm"},
el("aside",{className:"sd"},el("img",{src:"img/psb-logo.webp",alt:"",width:"120"}),el("h1",{textContent:"Lembar Penilaian Wawancara"}),el("div",{className:"sub",textContent:"Penerimaan Santri Baru 2027/2028, Pesantren Modern Al-Falah Abu Lam U"}),
el("div",{className:"nm",textContent:r.nama}),el("dl",{},...dd("No. pendaftaran",r.noreg),...dd("Jenjang",r.jenjang),...dd("Penguji",r.penguji),...dd("Tanggal dan jam uji",tgl(r)+" "+jam(r))),
el("div",{className:"nk"},el("span",{textContent:"Nilai akhir"}),el("b",{textContent:e==null?"Belum lengkap":f(e)}),el("small",{textContent:e==null?"Butir belum lengkap dinilai":tafsir(e)})),
el("div",{className:"rad"},el("div",{className:"rdr",innerHTML:radarSvg("quran",r).replace("-62 0 384 240","-78 0 440 240")})),
el("div",{className:"mini"},el("div",{},el("span",{textContent:"Al-Qur'an (40%)"}),el("b",{textContent:f(score(r,"quran").v)})),el("div",{},el("span",{textContent:"Akademik (30%)"}),el("b",{textContent:f(ak(r))})),el("div",{},el("span",{textContent:"Santri (30%)"}),el("b",{textContent:f(score(r,"santri").v)})))),
el("div",{className:"mn"},bar("quran","Al-Qur'an"),bar("santri","Wawancara santri"),bar("wali","Wawancara wali"," · tidak masuk nilai akhir"),
el("div",{className:"g2"},bx("Penempatan","Soal tajwid benar "+(r.tajwid||"–")+" dari 5 · Hijaiyah dasar "+(r.dasar||"–")),bx("Perlu ditindaklanjuti tim",tl),bx("SPP, rencana pembayaran",(r.spp||"–")+"\nSPP tgl 1 sampai 10: "+(r.sppTgl||"–")),bx("Pertanyaan dari wali",r.tanya)),
bx("Rekomendasi dan alasan",r.rek,1),
el("div",{className:"ttd"},el("div",{},"Penguji",el("br"),el("br"),el("br"),el("b",{textContent:r.penguji||""}))))));
/* muat satu lembar A4: coba skala 100% turun bertahap sampai tinggi isi muat (lebar tata letak ikut melebar saat dikecilkan) */
const sv=z.style.cssText,maks=273*96/25.4-4,lm=z.firstChild;let zm=1;for(;zm>=.55;zm=Math.round((zm-.05)*100)/100){z.style.cssText="display:block;position:absolute;left:-9999px;top:0;width:"+(186/zm)+"mm;font:9.5px/1.35 system-ui,sans-serif";lm.style.minHeight="0";if(z.scrollHeight*zm<=maks)break}
z.style.cssText=sv;if(zm<1)z.style.zoom=String(Math.max(.55,zm));lm.style.minHeight=(273/Math.max(.55,zm))+"mm";
try{window.print()}catch{}}
function setting(){const c=el("div");c.append(kartuCadangan(),kartuGabung(),kartuPasang()||"",kartuTentang());
c.append(el("div",{className:"card"},el("label",{textContent:"Nama penguji (di perangkat ini)"}),el("input",{ariaLabel:"Nama penguji di perangkat ini",value:ls.get("penguji")||"",oninput:e=>{const before=ls.get("penguji")||"";ls.set("penguji",e.target.value);if(!cur.penguji||cur.penguji==before){cur.penguji=e.target.value;ls.set("draft",cur)}}}),el("div",{className:"m",textContent:"Otomatis terisi setiap aplikasi dibuka."})));
if(db&&!calonReady){c.append(el("p",{className:"m",textContent:"Memuat daftar calon…"}));return c}
const t=el("table",{className:"rk rs"},el("thead",{},el("tr",{},...["No","Nama calon santri","No. pendaftaran","Jenjang","Penilaian","Aksi"].map(x=>el("th",{scope:"col",textContent:x})))));const tb=el("tbody");
calonList().forEach((r,i)=>{const inp=(k,l)=>el("input",{value:r[k],ariaLabel:l+" baris "+(i+1),onchange:e=>putCalon({...calon[r.id],[k]:e.target.value.trim()})});
const j=el("select",{ariaLabel:"Jenjang baris "+(i+1),onchange:e=>putCalon({...calon[r.id],jenjang:e.target.value})},...["","SMP","SMA"].map(o=>el("option",{value:o,textContent:o||"—"})));j.value=r.jenjang;
const nn=Object.values(rows).filter(x=>r.nama&&same(x,r)).length;tb.append(el("tr",{},el("td",{textContent:i+1}),el("td",{},inp("nama","Nama")),el("td",{},inp("noreg","Nomor")),el("td",{},j),el("td",{},nn?el("span",{className:"ok",textContent:"Sudah dinilai "+nn+"×"}):el("span",{className:"m",textContent:"Belum dinilai"})),el("td",{className:"ak"},el("button",{className:delId==r.id?"danger":"",textContent:delId==r.id?"Ya, hapus":"Hapus",ariaLabel:"Hapus baris "+(i+1),onclick:()=>{if(delId==r.id)return delCalon(r.id);delId=r.id;render()}}))))});t.append(tb);
c.append(el("div",{className:"bar"},el("h2",{textContent:"Daftar calon santri ("+calonList().length+")"}),el("button",{className:"p",textContent:"+ Tambah baris",onclick:()=>{const id=uid();calon[id]={id,nama:"",noreg:"",jenjang:""};if(!db)ls.set("calon",calon);render()}})),el("div",{className:"card tb rkw"},t),
el("div",{className:"card"},el("label",{textContent:"Tempel dari Excel (kolom: nama, no. pendaftaran, jenjang)"}),el("textarea",{rows:4,ariaLabel:"Tempel daftar calon",value:paste,oninput:e=>paste=e.target.value}),el("button",{textContent:"Masukkan ke tabel",onclick:async()=>{let n=0,skip=0;for(const line of paste.split(/\r?\n/)){const[nama="",noreg="",j=""]=line.split(/\t|;/).map(x=>x.trim());if(!nama||/^nama/i.test(nama))continue;const x={id:uid(),nama,noreg,jenjang:["SMP","SMA"].includes(j.toUpperCase())?j.toUpperCase():""};if(Object.values(calon).some(o=>same(o,x))){skip++;continue}if(await putCalon(x)===false){skip++;continue}n++}paste="";msg=n+" calon ditambahkan"+(skip?", "+skip+" dilewati karena sudah ada.":".");render()}})));
return c}

/* ---- Perekam suara: disimpan di IndexedDB perangkat ini, diunduh manual ---- */
const izinGet=n=>(ls.get("izin")||{})[n],izinSet=(n,v)=>{const o=ls.get("izin")||{};o[n]=v;ls.set("izin",o)};
const rkey=d=>((d.noreg||d.nama)||"").trim().toLowerCase();
let kunciTab=null,rec={state:"idle"},recs=[],delRek="",wl=null,tick=null;
const idb=()=>new Promise((ok,no)=>{if(!window.indexedDB)return no(new Error("idb"));const r=indexedDB.open("psb-rekam",1);r.onupgradeneeded=()=>{const d=r.result;d.createObjectStore("rec",{keyPath:"id"});d.createObjectStore("chunk",{autoIncrement:true}).createIndex("rid","rid")};r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const itx=async(st,mode,fn)=>{const d=await idb();return new Promise((ok,no)=>{const t=d.transaction(st,mode);let r;try{r=fn(t)}catch(e){return no(e)}t.oncomplete=()=>{d.close();ok(r&&r.result)};t.onerror=t.onabort=()=>{d.close();no(t.error)}})};
const recPut=o=>itx(["rec"],"readwrite",t=>t.objectStore("rec").put(o));
const recAll=()=>itx(["rec"],"readonly",t=>t.objectStore("rec").getAll());
const chunkAdd=(rid,seq,blob)=>itx(["chunk"],"readwrite",t=>t.objectStore("chunk").add({rid,seq,blob}));
const chunksOf=rid=>itx(["chunk"],"readonly",t=>t.objectStore("chunk").index("rid").getAll(rid));
const recDel=id=>itx(["rec","chunk"],"readwrite",t=>{t.objectStore("rec").delete(id);const i=t.objectStore("chunk").index("rid").openKeyCursor(IDBKeyRange.only(id));i.onsuccess=()=>{const c=i.result;if(c){t.objectStore("chunk").delete(c.primaryKey);c.continue()}}});
const mmss=ms=>{const s=Math.floor(ms/1000),h=Math.floor(s/3600),m=Math.floor(s%3600/60),d=s%60,p=x=>String(x).padStart(2,"0");return(h?h+":":"")+p(m)+":"+p(d)};
const durNow=()=>rec.state=="rec"?rec.acc+Date.now()-rec.seg:rec.acc||0;
const ext=m=>/mp4|aac/.test(m||"")?"m4a":/ogg/.test(m||"")?"ogg":"webm";
async function kunci(){try{if(navigator.wakeLock)wl=await navigator.wakeLock.request("screen")}catch{}}
function lepasKunci(){try{wl&&wl.release()}catch{}wl=null}
document.addEventListener("visibilitychange",()=>{if(rec.state=="rec"&&document.visibilityState=="visible")kunci()});
addEventListener("beforeunload",e=>{if(rec.state!="idle"){e.preventDefault();e.returnValue=""}});
async function rekamMulai(){
if(!cur.nama.trim()||!cur.penguji.trim()){msg="Isi nama calon dan nama penguji dulu.";tab=0;return render()}
if(!navigator.mediaDevices||!window.MediaRecorder||!window.indexedDB){msg="Perekam tidak didukung browser ini. Buka lewat alamat HTTPS di Chrome atau Safari terbaru.";return render()}
let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}})}catch{msg="Mikrofon tidak bisa dipakai. Izinkan mikrofon untuk situs ini, dan buka lewat alamat HTTPS.";return render()}
const mime=["audio/webm;codecs=opus","audio/webm","audio/mp4","audio/ogg;codecs=opus"].find(m=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(m))||"";
let mr;try{mr=new MediaRecorder(stream,mime?{mimeType:mime}:{})}catch{stream.getTracks().forEach(t=>t.stop());msg="Perekam gagal dimulai.";return render()}
const id="r"+Date.now().toString(36)+Math.random().toString(36).slice(2,6),meta={id,nama:cur.nama,noreg:cur.noreg,jenjang:cur.jenjang,penguji:cur.penguji,mulai:new Date().toISOString(),mime:mr.mimeType||mime,status:"merekam",durasi:0,size:0};
try{await recPut(meta);try{navigator.storage&&navigator.storage.persist&&navigator.storage.persist()}catch{}}catch{stream.getTracks().forEach(t=>t.stop());msg="Penyimpanan perangkat tidak bisa dipakai (mode privat?).";return render()}
let seq=0;mr.ondataavailable=e=>{if(e.data&&e.data.size)chunkAdd(id,seq++,e.data).catch(()=>{rec.galat=true})};
mr.onstop=()=>rekamSelesai(meta);
if(navigator.locks)navigator.locks.request("psb-rekam-"+id,()=>new Promise(r=>{kunciTab=r})).catch(()=>{});
mr.start(1000);rec={state:"rec",mr,stream,meta,acc:0,seg:Date.now()};kunci();clearInterval(tick);tick=setInterval(()=>{const n=document.getElementById("rt");if(n)n.textContent=mmss(durNow())},500);msg="Merekam…";render()}
function rekamJeda(){if(rec.state=="rec"){rec.mr.pause();rec.acc+=Date.now()-rec.seg;rec.state="pause";render()}else if(rec.state=="pause"){rec.mr.resume();rec.seg=Date.now();rec.state="rec";render()}}
function rekamStop(){if(rec.state=="idle")return;if(rec.state=="rec")rec.acc+=Date.now()-rec.seg;rec.state="menyimpan";rec.mr.stop();rec.stream.getTracks().forEach(t=>t.stop());render()}
async function rekamRakit(meta,durasi,status){const cs=await chunksOf(meta.id),blob=new Blob(cs.map(c=>c.blob),{type:meta.mime||"audio/webm"});
await recPut({...meta,status,durasi,size:blob.size,blob});await itx(["chunk"],"readwrite",t=>{const i=t.objectStore("chunk").index("rid").openKeyCursor(IDBKeyRange.only(meta.id));i.onsuccess=()=>{const c=i.result;if(c){t.objectStore("chunk").delete(c.primaryKey);c.continue()}}});return blob.size}
async function rekamSelesai(meta){const d=rec.acc,galat=rec.galat,bu=rec.discard;clearInterval(tick);lepasKunci();
if(bu){try{await recDel(meta.id)}catch{}if(kunciTab){kunciTab();kunciTab=null}rec={state:"idle"};try{recs=await recAll()}catch{}msg="Rekaman dibuang.";return render()}
try{const n=await rekamRakit(meta,d,"selesai");msg=(n?"Rekaman tersimpan di perangkat ini ("+mmss(d)+"). Unduh dari tab Rekap.":"Rekaman kosong, tidak tersimpan.")+(galat?" Ada bagian yang gagal disimpan.":"");if(!n)await recDel(meta.id)}catch{msg="Rekaman gagal disimpan. Penyimpanan perangkat mungkin penuh."}
if(kunciTab){kunciTab();kunciTab=null}rec={state:"idle"};try{recs=await recAll()}catch{}render()}
async function rekamPulih(){try{recs=await recAll();for(const r of recs.filter(x=>x.status=="merekam")){if(navigator.locks&&!await navigator.locks.request("psb-rekam-"+r.id,{ifAvailable:true},l=>!!l))continue;await rekamRakit(r,0,"terputus")}recs=await recAll();if(recs.some(r=>r.status=="terputus")){msg="Ada rekaman yang terputus (aplikasi tertutup saat merekam). Potongan yang sempat tersimpan ada di tab Rekap."}}catch{}render()}
const namaRek=r=>{const p2=x=>String(x).padStart(2,"0"),d=new Date(r.mulai),nm=(r.nama+" "+(r.noreg||"")).replace(/[^\p{L}\p{N} ._-]/gu," ").replace(/\s+/g," ").trim();return "Rekaman-"+nm+"-"+d.getFullYear()+"-"+p2(d.getMonth()+1)+"-"+p2(d.getDate())+"-"+p2(d.getHours())+"."+p2(d.getMinutes())+"."+ext(r.mime)};
function unduhRek(r){const fn=namaRek(r);
const u=URL.createObjectURL(r.blob);el("a",{href:u,download:fn}).click();setTimeout(()=>URL.revokeObjectURL(u),4000)}
const IK={jeda:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M7 5h3.5v14H7zm6.5 0H17v14h-3.5z"/></svg>',lanjut:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="currentColor" d="M8 5v14l11-7z"/></svg>',buang:'<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M9 7V4.5h6V7m-8 0 1 12.5h8L17 7M10 11v5m4-5v5"/></svg>',stop:'<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><rect x="5" y="5" width="14" height="14" rx="2" fill="currentColor"/></svg>',mic:'<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><circle cx="12" cy="12" r="6" fill="currentColor"/></svg>'};
const ikb=(ik,cls,label,fn)=>el("button",{type:"button",className:"ib "+cls,innerHTML:ik,ariaLabel:label,title:label,onclick:fn});
function rekamBuang(){if(rec.state=="idle")return;if(!rec.konfirmBuang){rec.konfirmBuang=true;msg="Ketuk tombol tempat sampah sekali lagi untuk membuang rekaman ini.";return render()}rec.discard=true;rekamStop()}
function rbar(){
if(rec.state=="idle"&&!cur.nama)return el("div",{className:"rbar"},el("span",{className:"m izin",textContent:"Pilih calon di tab Data dulu, lalu centang izin wali untuk mulai merekam."}),el("button",{type:"button",className:"pill rmulai",disabled:true,ariaLabel:"Mulai merekam (pilih calon dulu)"},el("span",{innerHTML:IK.mic}),el("span",{textContent:"Rekam"})));
if(rec.state=="idle"){const k=rkey(cur),ok=!!izinGet(k);
return el("div",{className:"rbar"},el("label",{className:"izin"},el("input",{type:"checkbox",checked:ok,onchange:e=>{izinSet(k,e.target.checked);render()}}),el("span",{textContent:"Wali mengizinkan wawancara direkam"})),
el("button",{type:"button",className:"pill rmulai",disabled:!ok,ariaLabel:"Mulai merekam wawancara "+cur.nama,onclick:rekamMulai},el("span",{innerHTML:IK.mic}),el("span",{textContent:"Rekam"})))}
if(rec.state=="menyimpan")return el("div",{className:"rbar rec"},el("span",{className:"m",textContent:"Menyimpan rekaman…"}));
const jd=rec.state=="pause";
return el("div",{className:"rbar rec"+(jd?" jeda":"")},el("div",{className:"pilbar"},
ikb(jd?IK.lanjut:IK.jeda,"",jd?"Lanjutkan rekaman":"Jeda rekaman",rekamJeda),
ikb(IK.buang,rec.konfirmBuang?"warn":"","Buang rekaman",rekamBuang),
el("span",{className:"sep","aria-hidden":"true"}),
el("button",{type:"button",className:"pill stop",ariaLabel:"Selesai dan simpan rekaman",onclick:rekamStop},el("span",{innerHTML:IK.stop}),el("span",{className:"rt",id:"rt",role:"timer",textContent:mmss(durNow())}))),
el("div",{className:"rcap"},el("span",{className:"dot","aria-hidden":"true"}),el("span",{className:"m",textContent:(jd?"Dijeda":"Merekam")+" · "+rec.meta.nama})))}
const ukuran=n=>n<1048576?Math.max(1,Math.round(n/1024))+" KB":(n/1048576).toFixed(1).replace(".",",")+" MB";
const jmlRek=r=>recs.filter(x=>x.status!="merekam"&&rkey(x)==rkey(r)&&(x.penguji||"").trim()==(r.penguji||"").trim()).length;
function rekapRekam(){const L=recs.slice().sort((a,b)=>b.mulai.localeCompare(a.mulai));const c=el("div",{className:"rkm"});
c.append(el("h2",{textContent:"Rekaman wawancara ("+L.length+")"}),el("p",{className:"m",textContent:"Rekaman hanya ada di perangkat ini. Unduh lalu simpan di tempat aman milik panitia. Jangan diunggah ke repositori umum. Menghapus data browser ikut menghapus rekaman."}));
if(!L.length){c.append(el("p",{className:"m",textContent:"Belum ada rekaman."}));return c}
const t=el("table",{className:"rk"},el("thead",{},el("tr",{},...["Calon santri","Penguji","Tanggal","Jam","Durasi","Ukuran","Putar","Aksi"].map(x=>el("th",{scope:"col",textContent:x})))));const tb=el("tbody");
L.forEach(r=>{const d=new Date(r.mulai);
if(delRek==r.id){tb.append(el("tr",{className:"rk-hapus"},el("td",{colSpan:8},el("span",{className:"w",textContent:"Hapus rekaman "+r.nama+"? Tidak bisa dikembalikan. "}),el("button",{textContent:"Batal",onclick:()=>{delRek="";render()}}),el("button",{className:"danger",textContent:"Ya, hapus",onclick:async()=>{try{await recDel(r.id);recs=await recAll();msg="Rekaman dihapus."}catch{msg="Gagal menghapus rekaman."}delRek="";render()}}))));return}
const au=r.blob?el("audio",{controls:true,preload:"none",src:URL.createObjectURL(r.blob),ariaLabel:"Putar rekaman "+r.nama}):el("span",{className:"m",textContent:"–"});
tb.append(el("tr",{},el("th",{scope:"row"},el("div",{textContent:r.nama}),el("div",{className:"m",textContent:r.noreg||"tanpa nomor"})),el("td",{textContent:r.penguji}),el("td",{textContent:tgl({waktu:r.mulai})}),el("td",{textContent:jam({waktu:r.mulai})}),
el("td",{className:"nm",textContent:r.durasi?mmss(r.durasi):"–"}),el("td",{className:"nm",textContent:r.size?ukuran(r.size):"–"}),el("td",{},au,r.status=="terputus"?el("span",{className:"tag",textContent:"Terputus"}):null),
el("td",{className:"ak"},el("button",{textContent:"Unduh",disabled:!r.blob,onclick:()=>unduhRek(r)}),el("button",{textContent:"Hapus",onclick:()=>{delRek=r.id;render()}}))))});
t.append(tb);c.append(el("div",{className:"tb rkw card"},t));return c}
function render(){const y=scrollY,a=$("app");a.textContent="";a.className=tab==5?"lebar":"";
a.append(el("div",{className:"brand"},el("img",{className:"logo",src:"img/psb-logo.webp",alt:"PSB, Penerimaan Santri Baru, Pesantren Modern Al-Falah Abu Lam U",width:"140",height:"72"}),el("div",{},el("h1",{textContent:"Penilaian Wawancara PSB 2027/2028"}),el("div",{className:"m hd"},"Penguji",cur.nama?el("span",{className:"chip",textContent:cur.nama}):null,navigator.onLine===false?el("span",{className:"chip off",textContent:"Offline"}):null))),
el("div",{className:"stick"},el("div",{className:"navrow"},el("nav",{ariaLabel:"Menu utama"},...TABS.map((t,i)=>el("button",{textContent:t,className:i==tab?"on":"",ariaCurrent:i==tab?"page":null,onclick:()=>{tab=i;render();scrollTo(0,0)}}))),rbar())));
if(tab==0)a.append(el("div",{className:"card"},pick(),field("Nama calon santri","nama"),field("Nomor pendaftaran","noreg"),choose("Jenjang","jenjang",["SMP","SMA"]),field("Nama penguji","penguji")),
el("p",{className:"m",textContent:"Jika ragu, pilih skor lebih rendah dan catat. Butir yang tidak diuji biarkan kosong. Nilai mandiri sebelum berdiskusi; jangan memberi label psikologis."}),labelPsi());
else if(K[tab]){const g=K[tab];if(g=="santri")a.append(el("p",{className:"m",textContent:"Awali obrolan hangat 2–3 menit (tidak dinilai). Bacakan pertanyaan sama persis dan berurutan."}),labelPsi());if(g=="wali")a.append(labelPsi());
if(g=="quran")a.append(el("p",{className:"m",textContent:"Al-Fatihah dan 10 ayat pilihan."}));
Q[g].forEach((q,i)=>a.append(item(g,q,i)));
if(g=="quran")a.append(el("div",{className:"card"},seg("Soal tajwid benar (penempatan, tidak dinilai)","tajwid",["0","1","2","3","4","5"]),bantuan("Tetapkan 5 soal pengetahuan tajwid (2 mudah, 2 sedang, 1 sulit), lalu tekan jumlah jawaban yang benar. Angka itu bukan nomor soal. Misalnya anak menjawab benar 3 dari 5 soal, tekan 3.",["Contoh soal (ilustrasi saja, bukan dari bank soal pesantren):","Mudah: Bila nun mati bertemu huruf ba, hukumnya apa? (Iqlab)","Sedang: Sebutkan huruf-huruf qalqalah. (ق ط ب ج د)","Sulit: Apa perbedaan idgham bighunnah dan bilaghunnah? (Yang pertama disertai dengung, yang kedua tidak)"]),seg("Huruf hijaiyah dan harakat dasar (jika makhraj / kelancaran = 1)","dasar",["Ya","Belum"]),bantuan("Isi bagian ini hanya bila skor Makhraj atau Kelancaran = 1. Cek apakah anak mengenal huruf hijaiyah serta fathah, kasrah, dan dhammah.",["Ya: sudah mengenal dasar, tetapi bacaannya masih perlu dilatih.","Belum: perlu masuk pembinaan dasar.","Bila skor Makhraj dan Kelancaran di atas 1, bagian ini dikosongkan saja."])));
if(g=="wali")a.append(el("div",{className:"card"},el("b",{textContent:"SPP (tidak diberi skor)"}),el("div",{className:"m",textContent:"SPP mencakup pendidikan, asrama, konsumsi. Tanyakan rencana pembayaran dan langkah bila ada kesulitan. Jangan tanyakan gaji atau minta bukti penghasilan. Keringanan lewat jalur tertulis panitia."}),choose("Status","spp",["Sudah dipahami","Perlu tindak lanjut bendahara"])),el("div",{className:"card"},el("b",{textContent:"Pertanyaan tambahan untuk wali (tidak diberi skor)"}),el("div",{className:"qs",textContent:"1. Apakah Bapak/Ibu sanggup dan bersedia membayar SPP setiap bulan pada tanggal 1 sampai 10?"}),el("div",{className:"m",textContent:"Sampaikan kepada wali: SPP dipakai untuk menyediakan makan anak-anak dan membayar honor guru, sehingga harus dibayar tepat waktu. Dana yang sudah dibayarkan tidak dapat dikembalikan."}),seg("Jawaban wali","sppTgl",["Sanggup dan bersedia","Perlu penjelasan lagi","Belum bersedia"]),el("div",{className:"qs",style:"margin-top:14px",textContent:"2. Adakah hal yang ingin Bapak/Ibu tanyakan tentang pesantren?"}),fieldCC("Pertanyaan dari wali (kosongkan bila tidak ada)","tanya",{rows:3},CAT.tanya)))}
else a.append(tab==4?result():tab==5?recap():setting());
const ft=$("ft");ft.textContent="";ft.append(el("button",{className:"p",textContent:"Simpan",disabled:saving,onclick:save}),
el("button",{textContent:armed?"Ketuk lagi: buang isian belum disimpan":"Calon baru",onclick:()=>{if(rec.state!="idle"){msg="Selesaikan rekaman dulu.";return render()}if(dirty&&!armed){armed=true;return render()}armed=false;cur=blank(ls.get("penguji")||cur.penguji);ls.set("draft",cur);dirty=false;msg="";tab=0;render()}}),
el("span",{className:"m",textContent:msg,role:"status"}));{const on=document.querySelector("nav .on");if(on)on.parentNode.scrollLeft=Math.max(0,on.offsetLeft-24)}scrollTo(0,y)}
const unsaved=()=>rows[cur.id]?stable(rows[cur.id])!==stable(cur):!!(cur.nama||content(cur));
dirty=unsaved();render();
(async()=>{try{db=window.claude?await window.claude.use("db"):null}catch{db=null}
if(!db){ready=true;return render()}rows={};calon={};
db.collection("calon").onSnapshot(s=>{calon=Object.fromEntries(Object.entries(calon).filter(([k,v])=>!v.nama));s.docs.forEach(d=>calon[d.id]=JSON.parse(JSON.stringify(d.data())));calonReady=true;if((tab==6||tab==0)&&!/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))render()},()=>{msg="Daftar calon tidak bisa dimuat.";calonReady=true;render()});
db.collection("penilaian").onSnapshot(s=>{rows={};s.docs.forEach(d=>rows[d.id]=JSON.parse(JSON.stringify(d.data())));ready=true;dirty=unsaved();if(tab==5)render()},()=>{msg="Data bersama tidak bisa dimuat.";ready=true;render()})})();
rekamPulih();
