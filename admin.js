/* Trang quản trị: đăng nhập, thêm, sửa, xóa, đổi thứ tự tác phẩm. Phần lưu trữ nằm ở kho.js. */
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
const SUA=$("#sua"),F=$("#f-sua"),ANH=$("#xem-anh"),LOP=$("#cham-lop");
let DS=[],dang=null,url="";

/* ---------- đăng nhập ---------- */
function moVao(){$("#vao").hidden=false;$("#ql").hidden=true;$("#ra").hidden=true;$("#ai").textContent="";(KHO.THAT?$("#f-vao input"):$("#f-vao button")).focus()}
async function moQuanLy(u){$("#vao").hidden=true;$("#ql").hidden=false;$("#ra").hidden=false;$("#ai").textContent=u.email||"";await tai()}
$("#f-vao").addEventListener("submit",async e=>{
  e.preventDefault();const f=e.target,b=f.querySelector("button"),l=f.querySelector(".loi");
  b.disabled=true;l.textContent="";
  try{await KHO.dangNhap(f.email.value.trim(),f.mk.value);f.mk.value="";await moQuanLy(await KHO.ai())}catch(x){l.textContent=x.message}
  b.disabled=false});
$("#ra").onclick=async()=>{await KHO.dangXuat().catch(()=>{});moVao()};

/* ---------- danh sách ---------- */
async function tai(){
  $("#danh-sach").innerHTML='<li class="cho">Đang tải…</li>';
  try{DS=await KHO.ds()}catch(x){$("#danh-sach").innerHTML=`<li class="cho">${esc(x.message)}</li>`;return}
  veDs()}
const soAnh=t=>(t.anh||[]).filter(x=>x?.img).length;
function veDs(){
  $("#dem").textContent=DS.length?`(${DS.length})`:"";
  $("#danh-sach").innerHTML=DS.length?DS.map((t,i)=>`<li data-i="${i}"><img src="${esc(t.img)}" alt="">
    <div class="ten"><b>${esc(t.ten)}</b><small>${esc(t.loai)}${t.loai=="Album"?` (${soAnh(t)} ảnh)`:""} · ${t.mau.map(m=>MAU[m]?.[0]||m).join(", ")}${t.tiet?.length?` · ${t.tiet.length} chi tiết`:""}</small></div>
    <span class="nut"><button data-l="-1" aria-label="Đưa ${esc(t.ten)} lên trước" ${i?"":"disabled"}>↑</button><button data-l="1" aria-label="Đưa ${esc(t.ten)} ra sau" ${i<DS.length-1?"":"disabled"}>↓</button>
    <button data-sua>Sửa</button><button data-xoa class="nguy">Xóa</button></span></li>`).join("")
    :'<li class="cho">Chưa đăng tác phẩm nào. Trang chính đang hiện tranh mẫu; đăng tác phẩm đầu tiên thì tranh mẫu tự ẩn.</li>'}
$("#danh-sach").addEventListener("click",async e=>{
  const b=e.target.closest("button"),li=e.target.closest("li[data-i]");if(!b||!li)return;
  const i=+li.dataset.i,t=DS[i];
  if(b.dataset.l){const j=i+ +b.dataset.l;[DS[i],DS[j]]=[DS[j],DS[i]];veDs();
    $(`li[data-i="${j}"] [data-l="${b.dataset.l}"]:not(:disabled)`)?.focus()||$(`li[data-i="${j}"] [data-sua]`).focus();
    try{await KHO.xepLai(DS)}catch(x){alert(x.message);tai()}}
  else if("sua" in b.dataset)moSua(t);
  else if("xoa" in b.dataset&&confirm(`Xóa "${t.ten}" khỏi trang? ${t.loai=="Album"?`Cả ${soAnh(t)} ảnh trong album`:"Ảnh"} cũng bị xóa và không lấy lại được.`)){
    b.disabled=true;try{await KHO.xoa(t);DS.splice(i,1);veDs();$("#them").focus()}catch(x){alert(x.message);b.disabled=false}}});
$("#them").onclick=()=>moSua(null);

/* ---------- khung thêm / sửa ---------- */
function moSua(t){
  dang={ma:t?.ma,img:t?.img||"",anh:null,mau:[...(t?.mau||[])],alb:(t?.anh||[]).filter(x=>x?.img).map(x=>({...x})),so:null,kieuSo:"",tr:0,chon:-1,lui:[],bia:null,daTai:new Set(),tuMau:!t,ban:false,tiet:(t?.tiet||[]).map(x=>({...x}))};
  F.reset();dang.goc=dang.alb.map(x=>x.img);dang.bia=dang.alb.find(x=>x.img==t.img)||dang.alb[0]||null;dangBo="";
  const so=t?.anh?.find(x=>Array.isArray(x?.so))?.so;if(so)dang.so=vaoSua(so);const ks=t?.anh?.find(x=>x?.kieu&&!x.img)?.kieu;dang.kieuSo=SO.KIEU[ks]?ks:""; // các trang đã dựng tay
  F.ten.value=t?.ten||"";F.credit.value=t?.credit||"";F.loai.value=t?.loai||"Poster";F.querySelector(".loi").textContent="";
  $("#luu").textContent=t?"Lưu thay đổi":"Lưu và đăng";
  for(const r of F.loai)r.disabled=!!t&&(t.loai=="Album")!=(r.value=="Album"); // đã đăng rồi thì không đổi qua lại giữa album và tác phẩm đơn
  doiLoai();veAlb();veAnh();veMau();veMa([]);veTiet();SUA.showModal();veSo();F.ten.focus()}
$("#huy").onclick=()=>SUA.close();
SUA.addEventListener("cancel",e=>{if(dang?.ban)e.preventDefault()});
SUA.addEventListener("close",()=>{for(const x of dang.alb)boXem(x);for(const u of dang.daTai)KHO.xoaAnh(u).catch(()=>{});dang.daTai.clear();dang.dong=true; // chưa lưu mà đóng thì dọn ảnh đã tải lên
  if(url){URL.revokeObjectURL(url);url=""}});

function veAnh(){
  if(url){URL.revokeObjectURL(url);url=""}
  const src=dang.anh?(url=URL.createObjectURL(dang.anh.blob)):dang.img;
  $(".khung-anh").hidden=!src;$(".trong-anh").hidden=!!src;if(src)ANH.src=src}
async function chuanBi(file,alb){ // thu nhỏ ảnh quá lớn; chế độ thử thu nhỏ nhiều hơn vì bộ nhớ trình duyệt ít
  const bm=await createImageBitmap(file),lon=Math.max(bm.width,bm.height),toi=KHO.THAT?alb?2000:2400:alb?900:1200,s=Math.min(1,toi/lon);
  const duoi=f=>({"image/png":"png","image/webp":"webp"})[f]||"jpg";
  if(KHO.THAT&&!alb&&s==1&&file.size<6e5)return{blob:file,duoi:duoi(file.type)};
  const c=document.createElement("canvas");c.width=Math.round(bm.width*s);c.height=Math.round(bm.height*s);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);
  const blob=await new Promise(r=>c.toBlob(r,"image/webp",KHO.THAT&&!alb?.9:.86)); // WebP nhẹ hơn PNG nhiều lần, vẫn giữ nền trong
  if(KHO.THAT&&!alb&&s==1&&file.size<=blob.size)return{blob:file,duoi:duoi(file.type)};
  return{blob,duoi:duoi(blob.type),r:Math.round(c.width/c.height*1e3)/1e3}} // ảnh album luôn nén lại, nhờ vậy vị trí chụp (GPS) ghi trong ảnh cũng bị bỏ
$("#file").addEventListener("change",async e=>{
  const f=e.target.files[0],l=F.querySelector(".loi");if(!f)return;l.textContent="";
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)){l.textContent="Chỉ nhận ảnh JPG, PNG hoặc WebP.";return}
  try{dang.anh=await chuanBi(f);veAnh();tuNhan()}catch{l.textContent="Không đọc được ảnh này."}
  if(!F.ten.value.trim())F.ten.value=f.name.replace(/\.[^.]+$/,"").replace(/[-_]+/g," ").slice(0,60)});

function veMau(){
  $("#chon-mau").innerHTML=Object.entries(MAU).map(([k,[ten,c]])=>{const n=dang.mau.indexOf(k);
    return`<button type="button" data-m="${k}" style="--c:${c}" aria-pressed="${n>=0}">${ten}${n>=0?`<i>${n?"phụ":"chính"}</i>`:""}</button>`}).join("")}
$("#chon-mau").addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(!b)return;const k=b.dataset.m,n=dang.mau.indexOf(k);
  dang.tuMau=false;n>=0?dang.mau.splice(n,1):dang.mau.push(k);veMau();$(`[data-m="${k}"]`).focus()});

// tự nhận màu từ ảnh. Người đăng đã tự chọn màu thì không ghi đè, trừ khi bấm nút "Nhận màu từ ảnh"
function veMa(ma){$("#ma-mau").innerHTML=ma.map(x=>`<span style="--c:${x.ma}">${x.ma} <small>${x.ti}%</small></span>`).join("")}
async function tuNhan(ep){
  const D=dang,x=laAlb()?D.bia:null,l=F.querySelector(".loi");let b=laAlb()?x?.blob:D.anh?.blob;const u=laAlb()?x?.img:D.img;
  if(!b&&!u){if(ep)l.textContent="Chọn ảnh trước đã.";return}
  try{b||=await fetch(u).then(r=>{if(!r.ok)throw 0;return r.blob()});const k=await nhanMau(b);
    if(dang!=D||D.dong||(laAlb()?D.bia!=x:D.anh&&D.anh.blob!=b))return; // đã đổi ảnh khác trong lúc chờ
    veMa(k.ma);if(ep||D.tuMau){D.mau=k.mau;veMau()}}
  catch{if(ep)l.textContent="Không đọc được màu của ảnh này, bạn chọn tay giúp."}}
$("#tu-mau").onclick=()=>{F.querySelector(".loi").textContent="";tuNhan(true)};

function veTiet(){
  LOP.innerHTML=dang.tiet.map((x,k)=>`<button type="button" class="cham" data-k="${k}" style="left:${x.x}%;top:${x.y}%" aria-label="Chi tiết ${k+1}, kéo để dời">${k+1}</button>`).join("");
  $("#ds-tiet").innerHTML=dang.tiet.map((x,k)=>`<li><span class="so">${k+1}</span><textarea data-k="${k}" rows="2" maxlength="200" aria-label="Giải thích chi tiết ${k+1}" placeholder="Giải thích chi tiết này">${esc(x.chu)}</textarea><button type="button" data-bo="${k}">Bỏ</button></li>`).join("");
  $("#tiet-trong").hidden=dang.tiet.length>0}
$("#ds-tiet").addEventListener("input",e=>{const k=e.target.dataset.k;if(k!=null)dang.tiet[k].chu=e.target.value});
$("#ds-tiet").addEventListener("click",e=>{const k=e.target.dataset.bo;if(k==null)return;dang.tiet.splice(k,1);veTiet()});

// bấm lên ảnh để thêm chi tiết, kéo số để dời chỗ
const viTri=e=>{const r=ANH.getBoundingClientRect(),g=v=>Math.round(Math.min(100,Math.max(0,v))*10)/10;return{x:g((e.clientX-r.left)/r.width*100),y:g((e.clientY-r.top)/r.height*100)}};
let keo=null;
$(".khung-anh").addEventListener("pointerdown",e=>{
  const c=e.target.closest(".cham");
  if(c){keo={k:+c.dataset.k,el:c,x:e.clientX,y:e.clientY,doi:false};c.setPointerCapture(e.pointerId);e.preventDefault();return}
  if(e.button)return;dang.tiet.push({...viTri(e),chu:""});veTiet();$(`#ds-tiet textarea[data-k="${dang.tiet.length-1}"]`).focus()});
LOP.addEventListener("pointermove",e=>{if(!keo)return;if(Math.hypot(e.clientX-keo.x,e.clientY-keo.y)>3)keo.doi=true;if(!keo.doi)return;
  const p=viTri(e);Object.assign(dang.tiet[keo.k],p);keo.el.style.left=p.x+"%";keo.el.style.top=p.y+"%"});
LOP.addEventListener("pointerup",()=>{if(keo&&!keo.doi)$(`#ds-tiet textarea[data-k="${keo.k}"]`).focus();keo=null});
LOP.addEventListener("keydown",e=>{const c=e.target.closest(".cham"),d={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1]}[e.key];if(!c||!d)return; // dời bằng phím mũi tên
  e.preventDefault();const t=dang.tiet[c.dataset.k];t.x=Math.min(100,Math.max(0,t.x+d[0]));t.y=Math.min(100,Math.max(0,t.y+d[1]));c.style.left=t.x+"%";c.style.top=t.y+"%"});

F.addEventListener("submit",async e=>{
  e.preventDefault();const l=F.querySelector(".loi"),b=$("#luu"),ten=F.ten.value.trim();l.textContent="";
  if(laAlb()){if(!dang.alb.length){l.textContent="Album chưa có ảnh nào.";return}if(chuaBat()){l.textContent=KHO.CHUA_ALBUM;return}}
  else if(!dang.img&&!dang.anh){l.textContent="Chưa chọn ảnh tác phẩm.";return}
  if(!ten){l.textContent="Chưa điền tên.";F.ten.focus();return}
  if(!dang.mau.length){l.textContent="Chọn ít nhất một màu để khách lọc được.";return}
  const thua=laAlb()?anhThua().length:0;
  if(thua&&!confirm(`Còn ${thua} ảnh chưa dán vào trang nào. Lưu xong, ${thua} ảnh này sẽ bị xóa khỏi album và không lấy lại được. Vẫn lưu?`))return;
  const nhan=b.textContent;b.disabled=true;b.textContent="Đang lưu…";let moi="";const D=dang;D.ban=true;$("#huy").disabled=true;
  try{
    if(laAlb())await luuAlb(ten,b);else{
    const img=dang.anh?(moi=await KHO.taiAnh(dang.anh.blob,dang.anh.duoi)):dang.img;
    const tp={loai:F.loai.value,ten,credit:F.credit.value.trim(),mau:dang.mau,img,tiet:dang.tiet.filter(x=>x.chu.trim()).map(x=>({x:x.x,y:x.y,chu:x.chu.trim()}))};
    if(dang.ma)tp.ma=dang.ma;else tp.thu_tu=DS.reduce((m,t)=>Math.max(m,(t.thu_tu??0)+1),0);
    await KHO.luu(tp);
    if(moi&&dang.img)KHO.xoaAnh(dang.img).catch(()=>{}); // đổi ảnh thì xóa ảnh cũ
    const anhMoi=dang.ma?null:dang.anh.blob;moi=""; // đã lưu xong, lỗi về sau không được xóa ảnh
    SUA.close();if(anhMoi)raMat(tp,anhMoi).catch(console.warn).then(()=>$("#them").focus())}
    await tai()}
  catch(x){l.textContent=x.message;if(moi)KHO.xoaAnh(moi).catch(()=>{})}
  D.ban=false;$("#huy").disabled=false;b.disabled=false;b.textContent=nhan});

/* ---------- album ảnh ---------- */
const TOI=60,laAlb=()=>F.loai.value=="Album",ADS=$("#alb-ds");
const chuaBat=()=>KHO.THAT&&DS.length&&!("anh" in DS[0]); // bảng chưa có chỗ chứa album
const boXem=x=>{if(x.xem){URL.revokeObjectURL(x.xem);x.xem=""}};
function doiLoai(){const a=laAlb();F.classList.toggle("la-album",a);SUA.classList.toggle("rong",a);if(a)veSo();$("#sua-tieu").textContent=(dang.ma?"Sửa ":"Thêm ")+(a?"album ảnh":"tác phẩm");
  F.querySelector(".loi").textContent=a&&chuaBat()?KHO.CHUA_ALBUM:""}
F.addEventListener("change",e=>{if(e.target.name=="loai")doiLoai()});
function veAlb(){
  $("#alb-dem").textContent=dang.alb.length?`${dang.alb.length} ảnh`:"Chưa có ảnh nào.";
  ADS.innerHTML=dang.alb.map((x,k)=>{if(x.blob)x.xem||=URL.createObjectURL(x.blob);const n=k+1;return`<li draggable="true" data-k="${k}"${x==dang.bia?' class="bia"':""}><img src="${esc(x.xem||x.img)}" alt="Ảnh ${n}" draggable="false">
    <input data-chu maxlength="140" value="${esc(x.chu)}" placeholder="Ghi chú (không bắt buộc)" aria-label="Ghi chú ảnh ${n}">
    <span><button type="button" data-d="-1" aria-label="Đưa ảnh ${n} lên trước"${k?"":" disabled"}>←</button><button type="button" data-d="1" aria-label="Đưa ảnh ${n} ra sau"${n<dang.alb.length?"":" disabled"}>→</button><button type="button" data-bia aria-pressed="${x==dang.bia}">Bìa</button><button type="button" data-bo aria-label="Bỏ ảnh ${n}">Bỏ</button></span></li>`}).join("");veSo()}
const doiCho=(a,b)=>{const[x]=dang.alb.splice(a,1);dang.alb.splice(b,0,x);veAlb()};
ADS.addEventListener("input",e=>{if("chu" in e.target.dataset)dang.alb[e.target.closest("li").dataset.k].chu=e.target.value});
ADS.addEventListener("change",e=>{if("chu" in e.target.dataset)veSo()});
ADS.addEventListener("keydown",e=>{if(e.key=="Enter"&&e.target.matches("input"))e.preventDefault()});
ADS.addEventListener("click",e=>{const b=e.target.closest("button"),k=+e.target.closest("li")?.dataset.k;if(!b||dang.ban)return;const x=dang.alb[k];
  if(b.dataset.d){const j=k+ +b.dataset.d;doiCho(k,j);const q=`li[data-k="${j}"] `;(ADS.querySelector(q+`[data-d="${b.dataset.d}"]:not(:disabled)`)||ADS.querySelector(q+"[data-bia]")).focus()}
  else if("bia" in b.dataset){dang.bia=x;veAlb();tuNhan();ADS.querySelector(`li[data-k="${k}"] [data-bia]`).focus()}
  else{boXem(x);dang.alb.splice(k,1);if(dang.bia==x){dang.bia=dang.alb[0]||null;tuNhan()}veAlb();(ADS.querySelector(`li[data-k="${Math.min(k,dang.alb.length-1)}"] [data-bo]`)||$("#file-alb")).focus()}});
let keoAlb=-1;
ADS.addEventListener("dragstart",e=>{const li=e.target.closest?.("li");if(!li||dang.ban||e.target.matches("input"))return e.preventDefault();keoAlb=+li.dataset.k;e.dataTransfer.effectAllowed="move";li.classList.add("keo")});
ADS.addEventListener("dragover",e=>{if(keoAlb<0)return;e.preventDefault();const li=e.target.closest("li");ADS.querySelector(".toi")?.classList.remove("toi");li?.classList.add("toi")});
ADS.addEventListener("drop",e=>{if(keoAlb<0)return;e.preventDefault();const li=e.target.closest("li"),a=keoAlb;keoAlb=-1;if(li&&+li.dataset.k!=a)doiCho(a,+li.dataset.k);else veAlb()});
ADS.addEventListener("dragend",()=>{if(keoAlb>=0){keoAlb=-1;veAlb()}});

$("#file-alb").addEventListener("change",e=>{const f=[...e.target.files];e.target.value="";nhapAnh(f)});
async function nhapAnh(het){
  const D=dang,l=F.querySelector(".loi"),b=$("#luu"),o=$("#file-alb"),hong=[],moi=[];if(!het.length)return;
  const cho=TOI-D.alb.length,fs=het.slice(0,Math.max(0,cho));l.textContent="";b.disabled=o.disabled=true;
  const V=D.taiVao,truoc=D.so;D.taiVao=false;if(V){nhoLai();chot()} // tải từ phần dựng trang thì ảnh vào thẳng trang đang mở
  for(const[i,f]of fs.entries()){
    if(D.dong)break;$("#alb-dem").textContent=`Đang chuẩn bị ảnh ${i+1}/${fs.length}…`;
    try{if(!/^image\/(jpeg|png|webp)$/.test(f.type))throw 0;const x={...await chuanBi(f,true),chu:""};if(D.dong)break;D.alb.push(x);moi.push(x);D.bia||=x}catch{hong.push(f.name)}}
  b.disabled=o.disabled=false;if(D.dong)return;
  if(V){moi.forEach((x,i)=>danAnh(x,i||V===true?undefined:V));if(!moi.length){D.so=truoc;D.lui.pop()}}
  veAlb();tuNhan();
  l.textContent=[het.length>fs.length&&`Album tối đa ${TOI} ảnh, bỏ bớt ${het.length-fs.length} ảnh cuối.`,hong.length&&`Không đọc được: ${hong.join(", ")}. Chỉ nhận JPG, PNG, WebP.`].filter(Boolean).join(" ")}

async function luuAlb(ten,b){ // tải 3 ảnh một lượt; mất mạng giữa chừng thì bấm lưu lại, ảnh đã tải không phải tải lại
  const D=dang,thua=anhThua(),giu=D.alb.filter(x=>!thua.includes(x)),so=D.so?.length?raSo():null; // ảnh không dán vào trang nào thì không tải lên, có sẵn thì xóa sau khi lưu
  so?.forEach(p=>p.v.forEach(m=>{if(m.k=="anh")m.i=giu.indexOf(D.alb[m.i])}));
  const cho=giu.filter(x=>!x.img),tong=cho.length;let xong=0,loi=null;
  const lam=async()=>{for(let x;!loi&&(x=cho.shift());){b.textContent=`Đang tải ảnh ${xong+1}/${tong}…`;try{x.img=await KHO.taiAnh(x.blob,x.duoi);D.daTai.add(x.img);xong++}catch(e){loi=e}}};
  await Promise.all([lam(),lam(),lam()]);if(loi)throw new Error(`${loi.message} Đã tải ${xong}/${tong} ảnh, bấm lưu để tải tiếp.`);
  b.textContent="Đang lưu…";
  const tp={loai:"Album",ten,credit:F.credit.value.trim(),mau:D.mau,img:D.bia.img,tiet:[],anh:[...giu.map(x=>({img:x.img,chu:(x.chu||"").trim(),r:x.r||1})),...(so||D.kieuSo?[{...(so&&{so}),...(D.kieuSo&&{kieu:D.kieuSo})}]:[])]},moi=!D.ma;
  if(D.ma)tp.ma=D.ma;else tp.thu_tu=DS.reduce((m,t)=>Math.max(m,(t.thu_tu??0)+1),0);
  await KHO.luu(tp);
  const con=new Set(tp.anh.map(x=>x.img));for(const u of new Set([...D.goc,...D.daTai]))if(!con.has(u))KHO.xoaAnh(u).catch(()=>{}); // ảnh bị bỏ khỏi album
  D.daTai.clear();SUA.close();if(moi)raMat(tp,D.bia.blob).catch(console.warn).then(()=>$("#them").focus())}

/* ---------- bắt đầu ---------- */
$("#thu").hidden=KHO.THAT;
if(!KHO.THAT){$$("#f-vao .o").forEach(o=>{o.hidden=true;o.querySelector("input").required=false});$("#f-vao button").textContent="Vào chế độ thử"}
KHO.ai().then(u=>u?moQuanLy(u):moVao()).catch(()=>moVao());

/* ---------- màu trang ---------- */
let gdChon=GIAO_DIEN.k;
function veGd(){
  $("#gd-ds").innerHTML=Object.entries(GIAO_DIEN.B).map(([i,c])=>`<label style="background:${c.nen};color:${c.chu}"><input type="radio" name="gd" value="${i}"${i==gdChon?" checked":""}>
    <b>RedOne</b><span class="gd-dai">${[c.canh?c.canh.troi[3]:c.the,c.do,c.vien,c.muc||c.chu].map(x=>`<i style="background:${x}"></i>`).join("")}</span><span class="gd-ten">${esc(c.ten)}<small style="color:${c.mo}">${esc(c.kieu)}${i==GIAO_DIEN.k?" · đang dùng":""}</small></span></label>`).join("");
  veGdNut()}
function veGdNut(){$("#gd-luu").disabled=gdChon==GIAO_DIEN.k;$("#gd-xem").href="index.html?mau="+gdChon}
$("#gd-ds").addEventListener("change",e=>{gdChon=+e.target.value;GIAO_DIEN.ap(gdChon);$("#gd-bao").textContent="";veGdNut()});
$("#gd-luu").onclick=async()=>{const n=gdChon,b=$("#gd-luu"),l=$("#gd-bao");b.disabled=true;l.className="";l.textContent="Đang lưu…";
  try{await KHO.datMau(n);GIAO_DIEN.nho(n);GIAO_DIEN.k=n;veGd();l.textContent=`Trang chính đã đổi sang màu ${GIAO_DIEN.B[n].ten}. Trang đang mở sẵn thì tải lại mới thấy.`}
  catch(x){l.className="loi";l.textContent=x.message;veGdNut()}};
$("#toi-gd").onclick=()=>{$("#gd").scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});$("#gd-ds :checked").focus({preventScroll:true})};
addEventListener("giao-dien",()=>{gdChon=GIAO_DIEN.k;veGd()});veGd();
