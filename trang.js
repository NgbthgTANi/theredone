/* Phần chữ, tìm kiếm, lọc màu và khung chi tiết. Phần 3D nằm ở khong-gian.js và chỉ đọc biến TT. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],H=document.documentElement;
const esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const bo=s=>s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/đ/g,"d").trim();
const anh=t=>`<span class="anh ${t.loai=="Logo"?"vuong":""}" style="--c:${MAU[t.mau[0]][1]};--t:${t.mau[0]=="trang"?"#2a1416":"#f1e6e0"}">${t.img?`<img src="${esc(t.img)}" alt="${esc(t.ten)}">`:`<em>Ảnh ${esc(t.loai.toLowerCase())}</em>`}</span>`;
const TT={ds:TRANH,tuong:false,mo:null,cham:-1}; // trạng thái: danh sách đang hiện, xem tất cả, tranh đang mở, chi tiết đang soi
const CT=$("#ct"); let mau="";

function den(i,muot){ // tới chặng thứ i: 0 là mở đầu, 1 là tranh đầu tiên
  H.style.scrollSnapType="none"; scrollTo({top:i*$("#dau").offsetHeight,behavior:muot?"smooth":"instant"}); setTimeout(()=>H.style.scrollSnapType="",muot?1200:300)}

const sang=(s,q)=>{s=String(s).normalize("NFC");const i=q?bo(s).indexOf(q):-1; // tô sáng phần chữ khớp
  return i<0||bo(s).length!=s.length?esc(s):esc(s.slice(0,i))+"<mark>"+esc(s.slice(i,i+q.length))+"</mark>"+esc(s.slice(i+q.length))};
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
  $("#ds").innerHTML=TT.ds.length?TT.ds.map(t=>`<section class="chang"><button class="man" data-id="${t.id}">${anh(t)}<span class="chu"><b>${sang(t.ten,q)}</b><small>${sang(t.credit,q)}</small></span></button></section>`).join("")
    :`<section class="chang rong"><p>${lh?'<a href="#lien-he">Đi tới phần Liên hệ</a>':"Chưa có tác phẩm nào khớp. Thử bỏ bớt màu hoặc từ khóa."}</p></section>`;
  $$("[data-mau]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.mau==mau));
  const loc=!!(q||mau),n=TT.ds.length,id=TT.ds.map(t=>t.id).join();
  $("#so-kq").textContent=loc?(n?`${n} tác phẩm`:"Không thấy"):"";$("#xoa-tim").hidden=!$("#tim").value;
  $(".o-tim").classList.toggle("khong-thay",loc&&!n);
  if(!dau){$("#ds").classList.add("hien");if(id!=truocDs)TT.bung=performance.now()} // tranh cháy hiện lại, sao lướt như đang bay tới
  truocDs=id;$$("#ds .chu b").forEach(b=>thay.observe(b));
  if(!dau)den(1);
}
function tuong(bat){TT.tuong=bat;H.classList.toggle("tuong",bat);const n=$("#nut-tuong");n.setAttribute("aria-pressed",bat);n.textContent=bat?"Xem từng tranh":"Xem tất cả"}

function mo(i){
  i=(i+TT.ds.length)%TT.ds.length; const t=TT.ds[i]; TT.mo=t.id; TT.cham=-1;
  const nut=t.tiet.map((x,k)=>`<button class="cham" data-k="${k}" style="left:${x.x}%;top:${x.y}%" aria-label="Chi tiết ${k+1}">${k+1}</button>`).join("");
  CT.innerHTML=`<button class="dong">Đóng</button><div class="ct-anh"><div class="khung">${anh(t)}${nut}</div></div><div class="ct-chu"><h2 id="ct-ten">${esc(t.ten)}</h2><p><em>${esc(t.credit)}</em></p><ol>${t.tiet.map((x,k)=>`<li><button data-k="${k}" aria-pressed="false">${esc(x.chu)}</button></li>`).join("")}</ol><p class="ct-di"><button data-b="-1">← Trước</button><button data-b="1">Sau →</button></p></div>`;
  giaiMa(CT.querySelector("#ct-ten"));
  if(!CT.open){CT.showModal();H.classList.add("dang-mo")}
  CT.scrollTop=0; if(!TT.tuong)den(i+1);
}
function soi(k){ // bấm lần nữa vào chi tiết đang soi thì lùi ra
  TT.cham=TT.cham==k?-1:k; const x=TRANH[TT.mo].tiet[TT.cham],f=CT.querySelector(".khung");
  f.style.transformOrigin=x?`${x.x}% ${x.y}%`:""; f.classList.toggle("gan",!!x);
  CT.querySelectorAll("[data-k]").forEach(b=>{const c=b.dataset.k==TT.cham;b.classList.toggle("dang",c);if(b.hasAttribute("aria-pressed"))b.setAttribute("aria-pressed",c)})}
const viTriMo=()=>TT.ds.findIndex(t=>t.id==TT.mo);

$("#mau").innerHTML=Object.entries(MAU).map(([k,[ten,c]])=>`<button data-mau="${k}" aria-label="${ten}" title="${ten}" aria-pressed="false"><i style="background:${c}"></i></button>`).join("");
$("#mau").addEventListener("click",e=>{const b=e.target.closest("button");if(b){mau=mau==b.dataset.mau?"":b.dataset.mau;ve()}});
let hen;$("#tim").addEventListener("input",()=>{clearTimeout(hen);$(".o-tim").classList.add("dang-go");hen=setTimeout(()=>{$(".o-tim").classList.remove("dang-go");ve()},260)});
$("#xoa-tim").addEventListener("click",()=>{$("#tim").value="";ve();$("#tim").focus()});
$("#nut-tuong").addEventListener("click",()=>tuong(!TT.tuong));
$("#vao").addEventListener("click",()=>den(1,true));
document.addEventListener("click",e=>{if(e.target.closest('a[href^="#"]'))tuong(false)},true);
addEventListener("keydown",e=>{if(e.key=="Escape"&&TT.tuong&&!CT.open)tuong(false)});
$("#ds").addEventListener("click",e=>{const b=e.target.closest("[data-id]");if(b)mo(TT.ds.findIndex(t=>t.id==b.dataset.id))});
CT.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;if(b.dataset.b)mo(viTriMo()+ +b.dataset.b);else if(b.dataset.k)soi(+b.dataset.k);else CT.close()});
CT.addEventListener("keydown",e=>{const b={ArrowLeft:-1,ArrowRight:1}[e.key];if(b)mo(viTriMo()+b)});
CT.addEventListener("close",()=>{const id=TT.mo;TT.mo=null;TT.cham=-1;H.classList.remove("dang-mo");$(`[data-id="${id}"]`)?.focus({preventScroll:true})});
TRANH_MAU.then(()=>ve(true));
