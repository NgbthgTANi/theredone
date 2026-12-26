/* Phần chữ, tìm kiếm, lọc màu và khung chi tiết. Phần 3D nằm ở khong-gian.js và chỉ đọc biến TT. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],H=document.documentElement;
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const bo=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").trim();
const anh=t=>`<span class="anh ${t.loai!="Poster"?"vuong":""}" style="--c:${MAU[t.mau[0]][1]};--t:${t.mau[0]=="trang"?"#2a1416":"#f1e6e0"}">${t.img?`<img src="${esc(t.img)}" alt="${esc(t.ten)}">`:`<em>Ảnh ${esc(t.loai.toLowerCase())}</em>`}</span>`;
const TT={ds:TRANH,tuong:false,mo:null,cham:-1}; // trạng thái: danh sách đang hiện, xem tất cả, tranh đang mở, chi tiết đang soi
const CT=$("#ct"); let mau="";

const DAU=2; // chặng của tranh đầu tiên: 0 là tên trang, 1 là lời chào
function den(i,muot){ // tới chặng thứ i
  H.style.scrollSnapType="none"; scrollTo({top:i*$("#dau").offsetHeight,behavior:muot?"smooth":"instant"}); setTimeout(()=>H.style.scrollSnapType="",muot?1200:300)}

const sang=(s,q)=>{s=String(s).normalize("NFC");const i=q?bo(s).indexOf(q):-1; // tô sáng phần chữ khớp
  return i<0||bo(s).length!=s.length?esc(s):esc(s.slice(0,i))+"<mark>"+esc(s.slice(i,i+q.length))+"</mark>"+esc(s.slice(i+q.length))};
const laMa=n=>[[100,"C"],[90,"XC"],[50,"L"],[40,"XL"],[10,"X"],[9,"IX"],[5,"V"],[4,"IV"],[1,"I"]].reduce((s,[v,c])=>{while(n>=v){s+=c;n-=v}return s},"");
let truocDs="";
const NGAU="ABCDEGHIKLMNOPQRSTUVXYĐÂÊÔƠƯ",ngau="abcdeghiklmnopqrstuvxyđâêôơư",yen=matchMedia("(prefers-reduced-motion:reduce)");
function giaiMa(el){
  if(yen.matches||el.dataset.giai)return;el.dataset.giai=1;
  const nut=[],dem=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);while(dem.nextNode())nut.push([dem.currentNode,dem.currentNode.data]);
  if(!el.hasAttribute("aria-label")&&el.tagName!="H2")el.setAttribute("aria-label",el.textContent);
  const bd=performance.now(),tong=nut.reduce((s,[,c])=>s+c.length,0)||1,buoc=Math.min(55,700/tong);
  const chay=now=>{let i=0,xong=true;
    for(const[n,goc]of nut){n.data=[...goc].map(c=>{const k=i++,toi=bd+180+k*buoc+Math.random()*90;if(now>=toi||c==" ")return c;xong=false;
      const bo=c==c.toUpperCase()?NGAU:ngau;return bo[Math.random()*bo.length|0]}).join("")}
    if(xong){for(const[n,goc]of nut)n.data=goc;delete el.dataset.giai}else requestAnimationFrame(chay)};
  requestAnimationFrame(chay)}
const thay=new IntersectionObserver(ds=>ds.forEach(d=>{if(d.isIntersecting&&!H.classList.contains("tuong"))giaiMa(d.target)}),{threshold:.6});
function ve(dau){
  const q=bo($("#tim").value),lh=q.length>1&&["lien he","contact"].some(x=>x.startsWith(q));
  TT.ds=TRANH.filter(t=>(!mau||t.mau.includes(mau))&&(!q||bo([t.ten,t.loai,t.credit,...t.mau.map(m=>MAU[m][0])].join(" ")).includes(q)));
  if(mau)TT.ds.sort((a,b)=>a.mau.indexOf(mau)-b.mau.indexOf(mau)); // tranh có màu này là màu chính đứng trước
  $("#ds").innerHTML=TT.ds.length?TT.ds.map(t=>`<section class="chang"><button class="man" data-id="${t.id}">${anh(t)}<span class="chu"><i class="so-la" aria-hidden="true">${laMa(TT.ds.indexOf(t)+1)}</i><b>${sang(t.ten,q)}</b>${t.loai=="Album"?`<i class="nhan">Album · ${t.anh.length} ảnh</i>`:""}<small>${sang(t.credit,q)}</small></span></button></section>`).join("")
    :`<section class="chang rong"><p>${lh?'<a href="#lien-he">Đi tới phần Liên hệ</a>':"Chưa có tác phẩm nào khớp. Thử bỏ bớt màu hoặc từ khóa."}</p></section>`;
  $$("[data-mau]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.mau==mau));
  const loc=!!(q||mau),n=TT.ds.length,id=TT.ds.map(t=>t.id).join();
  $("#so-kq").textContent=loc?(n?`${n} tác phẩm`:"Không thấy"):"";$("#xoa-tim").hidden=!$("#tim").value;
  $(".o-tim").classList.toggle("khong-thay",loc&&!n);
  if(!dau){$("#ds").classList.add("hien");if(id!=truocDs)TT.bung=performance.now()} // tranh cháy hiện lại, sao lướt như đang bay tới
  truocDs=id;$$("#ds .chu b").forEach(b=>thay.observe(b));
  if(!dau)den(DAU);
}
function tuong(bat){TT.tuong=bat;H.classList.toggle("tuong",bat);const n=$("#nut-tuong");n.setAttribute("aria-pressed",bat);n.textContent=bat?"Xem từng tranh":"Xem tất cả"}

function mo(i){
  i=(i+TT.ds.length)%TT.ds.length; const t=TT.ds[i];
  if(t.loai=="Album"){if(CT.open)CT.close();if(!TT.tuong)den(i+DAU);return moAlbum(t)}
  TT.mo=t.id; TT.cham=-1;
  const nut=t.tiet.map((x,k)=>`<button class="cham" data-k="${k}" style="--k:${k}" aria-label="Chi tiết ${k+1}">${k+1}</button>`).join("");
  const mui=`<svg class="mui" aria-hidden="true">${t.tiet.map((x,k)=>`<g data-k="${k}" style="--k:${k}"><path class="vien"/><path class="net"/></g>`).join("")}</svg>`;
  CT.innerHTML=`<button class="dong">Đóng</button><div class="ct-anh"><div class="khung">${anh(t)}</div>${mui}${nut}</div><div class="ct-chu"><h2 id="ct-ten">${esc(t.ten)}</h2><p><em>${esc(t.credit)}</em></p><div class="ma-mau" role="group" aria-label="Màu chủ đạo, bấm để chép mã"></div><ol>${t.tiet.map((x,k)=>`<li><button data-k="${k}" aria-pressed="false">${esc(x.chu)}</button></li>`).join("")}</ol><p class="ct-di"><button data-b="-1">← Trước</button><button data-b="1">Sau →</button></p></div>`;
  giaiMa(CT.querySelector("#ct-ten"));hienMa(t);
  if(!CT.open){CT.showModal();H.classList.add("dang-mo");requestAnimationFrame(theoPhang)}
  CT.scrollTop=0; if(!TT.tuong)den(i+DAU);
}
// Mã màu chủ đạo của tranh: đọc từ ảnh lúc mở (mau-anh.js), nhớ lại cho lần sau. Không đọc được thì ẩn
const MA=new Map();
async function hienMa(t){
  const o=CT.querySelector(".ma-mau");
  if(!t.img){o.hidden=true;return}
  if(!MA.has(t.id)){await new Promise(r=>setTimeout(r,yen.matches?0:650)); // đợi tranh bay vào xong
    if(TT.mo!=t.id||!o.isConnected)return;
    try{const r=await fetch(t.img);if(!r.ok)throw new Error("Lỗi ảnh "+r.status);MA.set(t.id,(await nhanMau(await r.blob())).ma)}catch(e){console.warn("Không đọc được màu.",e);o.hidden=true;return}}
  if(!o.isConnected)return;const L=MA.get(t.id);o.hidden=!L.length;
  o.innerHTML=L.map((x,i)=>`<button type="button" data-ma="${x.ma}" style="--c:${x.ma};--i:${i}" aria-label="Chép mã ${x.ma}"><i></i><span aria-live="polite">${x.ma}</span></button>`).join("")}
async function chepMa(b){
  const s=b.querySelector("span");let xong=true;
  try{await navigator.clipboard.writeText(b.dataset.ma)}catch{xong=false;getSelection().selectAllChildren(s)} // trình duyệt chặn thì bôi đen sẵn để tự chép
  if(xong){s.textContent="Đã chép";clearTimeout(b.hen);b.hen=setTimeout(()=>s.textContent=b.dataset.ma,1400)}}
function soi(k){ // bấm lần nữa vào chi tiết đang soi thì lùi ra
  TT.cham=TT.cham==k?-1:k; const x=TRANH[TT.mo].tiet[TT.cham],f=CT.querySelector(".khung");
  f.style.transformOrigin=x?`${x.x}% ${x.y}%`:""; f.classList.toggle("gan",!!x);CT.querySelector(".ct-anh").classList.toggle("dang-soi",!!x);
  CT.querySelectorAll("[data-k]").forEach(b=>{const c=b.dataset.k==TT.cham;b.classList.toggle("dang",c);if(b.hasAttribute("aria-pressed"))b.setAttribute("aria-pressed",c)})}
// Xếp mũi tên: diem là vị trí từng chi tiết, tranh là khung [trái, trên, phải, dưới], đều tính bằng px trên màn hình
function xepMuiTen(diem,tranh){
  const vung=CT.querySelector(".ct-anh"),v=vung.getBoundingClientRect(),t=TRANH[TT.mo],so=[...vung.querySelectorAll(".cham")],g=[...vung.querySelectorAll(".mui g")];
  const kep=(x,a,b)=>Math.max(a,Math.min(b,x)),L=diem.map(([x,y],k)=>({k,x:x-v.left,y:y-v.top,trai:t.tiet[k].x<50}));
  for(const ben of[true,false]){const ds=L.filter(o=>o.trai==ben).sort((a,b)=>a.y-b.y); // mỗi chi tiết ra mép gần nó nhất
    let duoi=-1e9;for(const o of ds)duoi=o.ny=Math.max(kep(o.y-30,26,v.height-26),duoi+46);
    let tren=v.height-22;for(const o of ds.reverse())tren=(o.ny=Math.min(o.ny,tren))-46;
    for(const o of ds)o.nx=ben?kep(tranh[0]-v.left-34,22,v.width-22):kep(tranh[2]-v.left+34,22,v.width-22)}
  for(const o of L){const b=so[o.k];if(!b)continue;b.style.transform=`translate(${o.nx}px,${o.ny}px)`;
    const h=o.trai?1:-1,x0=o.nx+h*17,y0=o.ny,x1=o.x-h*5,y1=o.y,cx=x0+(x1-x0)*.55,cy=y0,goc=Math.atan2(y1-cy,x1-cx),c=d=>`${(x1-Math.cos(goc+d)*11).toFixed(1)} ${(y1-Math.sin(goc+d)*11).toFixed(1)}`;
    const d=`M${x0.toFixed(1)} ${y0.toFixed(1)}Q${cx.toFixed(1)} ${cy.toFixed(1)} ${x1.toFixed(1)} ${y1.toFixed(1)}M${c(.45)}L${x1.toFixed(1)} ${y1.toFixed(1)}L${c(-.45)}`;
    for(const p of g[o.k].children)p.setAttribute("d",d)}}
function theoPhang(){ // bản phẳng tự tính vị trí từ ảnh, bản 3D do khong-gian.js gọi
  if(!CT.open)return;
  if(!H.classList.contains("co-3d")){const r=(CT.querySelector(".khung img")||CT.querySelector(".khung .anh")).getBoundingClientRect();
    if(r.width)xepMuiTen(TRANH[TT.mo].tiet.map(c=>[r.left+c.x/100*r.width,r.top+c.y/100*r.height]),[r.left,r.top,r.right,r.bottom])}
  requestAnimationFrame(theoPhang)}
for(const[ten,co]of[["pointerover",1],["pointerout",0]])CT.addEventListener(ten,e=>{const b=e.target.closest("button[data-k]");if(b)CT.querySelector(`.mui g[data-k="${b.dataset.k}"]`)?.classList.toggle("re",!!co)});
const viTriMo=()=>TT.ds.findIndex(t=>t.id==TT.mo);

/* Lọc màu: bảng màu mở ra từ nút ở góc dưới. Tông trầm riêng cho bảng, không đổi màu gốc trong du-lieu.js: [tên tông, mã màu, màu chữ] */
const SAC={do:["Rượu vang","#4A010A","#e6d6d6"],den:["Khói đêm","#30332C","#d3d3d3"],trang:["Sương sớm","#D3D3D3","#4a010a"],vang:["Đồng cổ","#8A6B32","#fff3d9"],lam:["Biển khuya","#1D3348","#d5dde4"],luc:["Rêu đá","#3F4F38","#e0e6da"],tim:["Mận chín","#432746","#e8dbe9"]};
const sac=k=>SAC[k]||["",MAU[k][1],k=="trang"?"#2a1416":"#fff"],MB=$("#mau");
MB.innerHTML=`<button type="button" id="mau-nut" aria-expanded="false" aria-controls="mau-bang"><span class="dai" aria-hidden="true">${Object.keys(MAU).map(k=>`<i style="background:${sac(k)[1]}"></i>`).join("")}</span><span id="mau-chu">Lọc màu</span></button><button type="button" id="mau-bo" aria-label="Bỏ lọc màu" hidden>×</button><div id="mau-bang" role="group" aria-label="Lọc theo màu" hidden></div>`;
function veBang(){ // số tác phẩm đếm lại mỗi lần mở
  $("#mau-bang").innerHTML=Object.entries(MAU).map(([k,[ten]],i)=>{const n=TRANH.filter(t=>t.mau.includes(k)).length,[tong,ma,chu]=sac(k);
    return`<button type="button" data-mau="${k}" style="--c:${ma};--t:${chu};--i:${i}" aria-pressed="${mau==k}" aria-label="${ten}, ${n} tác phẩm"${n?"":" disabled"}><b>${ten}</b><span>${tong}</span><small>${ma}</small><em>${n}</em></button>`}).join("")}
function moBang(bat,tra){const b=$("#mau-bang");if(b.hidden==!bat)return;if(bat)veBang();b.hidden=!bat;$("#mau-nut").setAttribute("aria-expanded",bat);
  if(bat)(b.querySelector('[aria-pressed=true]')||b.querySelector("button:not(:disabled)"))?.focus({preventScroll:true});else if(tra)$("#mau-nut").focus({preventScroll:true})}
function chonMau(k){mau=k;$("#mau-chu").textContent=k?MAU[k][0]:"Lọc màu";$("#mau-bo").hidden=!k;MB.classList.toggle("co-mau",!!k);MB.style.setProperty("--c",k?sac(k)[1]:"");ve()}
MB.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
  if(b.id=="mau-nut")moBang($("#mau-bang").hidden);
  else if(b.id=="mau-bo"){chonMau("");moBang(false);$("#mau-nut").focus({preventScroll:true})}
  else{const k=b.dataset.mau;moBang(false,true);chonMau(mau==k?"":k)}});
document.addEventListener("pointerdown",e=>{if(!MB.contains(e.target))moBang(false)});
addEventListener("keydown",e=>{if(e.key=="Escape"&&!$("#mau-bang").hidden){e.stopImmediatePropagation();moBang(false,true)}},true);
let hen;$("#tim").addEventListener("input",()=>{clearTimeout(hen);$(".o-tim").classList.add("dang-go");hen=setTimeout(()=>{$(".o-tim").classList.remove("dang-go");ve()},260)});
$("#xoa-tim").addEventListener("click",()=>{$("#tim").value="";ve();$("#tim").focus()});
$("#nut-tuong").addEventListener("click",()=>tuong(!TT.tuong));
$("#vao").addEventListener("click",()=>den(1,true));
document.addEventListener("click",e=>{if(e.target.closest('a[href^="#"]'))tuong(false)},true);
addEventListener("keydown",e=>{if(e.key=="Escape"&&TT.tuong&&!CT.open)tuong(false)});
$("#ds").addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(b)mo(TT.ds.findIndex(t=>t.id==b.dataset.id))});
CT.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.ma)chepMa(b);else if(b.dataset.b)mo(viTriMo()+ +b.dataset.b);else if(b.dataset.k)soi(+b.dataset.k);else CT.close()});
CT.addEventListener("keydown",e=>{const b={ArrowLeft:-1,ArrowRight:1}[e.key];if(b)mo(viTriMo()+b)});
CT.addEventListener("close",()=>{const id=TT.mo;TT.mo=null;TT.cham=-1;H.classList.remove("dang-mo");$(`[data-id="${id}"]`)?.focus({preventScroll:true})});
TRANH_MAU.then(()=>ve(true));
