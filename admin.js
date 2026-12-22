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
function veDs(){
  $("#dem").textContent=DS.length?`(${DS.length})`:"";
  $("#danh-sach").innerHTML=DS.length?DS.map((t,i)=>`<li data-i="${i}"><img src="${esc(t.img)}" alt="">
    <div class="ten"><b>${esc(t.ten)}</b><small>${esc(t.loai)} · ${t.mau.map(m=>MAU[m]?.[0]||m).join(", ")}${t.tiet?.length?` · ${t.tiet.length} chi tiết`:""}</small></div>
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
  else if("xoa" in b.dataset&&confirm(`Xóa "${t.ten}" khỏi trang? Ảnh cũng bị xóa và không lấy lại được.`)){
    b.disabled=true;try{await KHO.xoa(t);DS.splice(i,1);veDs();$("#them").focus()}catch(x){alert(x.message);b.disabled=false}}});
$("#them").onclick=()=>moSua(null);

/* ---------- khung thêm / sửa ---------- */
function moSua(t){
  dang={ma:t?.ma,img:t?.img||"",anh:null,mau:[...(t?.mau||[])],tiet:(t?.tiet||[]).map(x=>({...x}))};
  F.reset();$("#sua-tieu").textContent=t?"Sửa tác phẩm":"Thêm tác phẩm";
  F.ten.value=t?.ten||"";F.credit.value=t?.credit||"";F.loai.value=t?.loai||"Poster";F.querySelector(".loi").textContent="";
  $("#luu").textContent=t?"Lưu thay đổi":"Lưu và đăng";
  veAnh();veMau();veTiet();SUA.showModal();F.ten.focus()}
$("#huy").onclick=()=>SUA.close();
SUA.addEventListener("close",()=>{if(url){URL.revokeObjectURL(url);url=""}});

function veAnh(){
  if(url){URL.revokeObjectURL(url);url=""}
  const src=dang.anh?(url=URL.createObjectURL(dang.anh.blob)):dang.img;
  $(".khung-anh").hidden=!src;$(".trong-anh").hidden=!!src;if(src)ANH.src=src}
async function chuanBi(file){ // thu nhỏ ảnh quá lớn; chế độ thử thu nhỏ nhiều hơn vì bộ nhớ trình duyệt ít
  const bm=await createImageBitmap(file),lon=Math.max(bm.width,bm.height),toi=KHO.THAT?2400:1200,s=Math.min(1,toi/lon);
  const duoi=f=>({"image/png":"png","image/webp":"webp"})[f]||"jpg";
  if(KHO.THAT&&s==1&&file.size<4e6)return{blob:file,duoi:duoi(file.type)};
  const c=document.createElement("canvas");c.width=Math.round(bm.width*s);c.height=Math.round(bm.height*s);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);
  const kieu=KHO.THAT?(file.type=="image/png"?"image/png":"image/jpeg"):"image/webp";
  const blob=await new Promise(r=>c.toBlob(r,kieu,.86));return{blob,duoi:duoi(blob.type)}}
$("#file").addEventListener("change",async e=>{
  const f=e.target.files[0],l=F.querySelector(".loi");if(!f)return;l.textContent="";
  if(!/^image\/(jpeg|png|webp)$/.test(f.type)){l.textContent="Chỉ nhận ảnh JPG, PNG hoặc WebP.";return}
  try{dang.anh=await chuanBi(f);veAnh()}catch{l.textContent="Không đọc được ảnh này."}
  if(!F.ten.value.trim())F.ten.value=f.name.replace(/\.[^.]+$/,"").replace(/[-_]+/g," ").slice(0,60)});

function veMau(){
  $("#chon-mau").innerHTML=Object.entries(MAU).map(([k,[ten,c]])=>{const n=dang.mau.indexOf(k);
    return`<button type="button" data-m="${k}" style="--c:${c}" aria-pressed="${n>=0}">${ten}${n>=0?`<i>${n?"phụ":"chính"}</i>`:""}</button>`}).join("")}
$("#chon-mau").addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(!b)return;const k=b.dataset.m,n=dang.mau.indexOf(k);
  n>=0?dang.mau.splice(n,1):dang.mau.push(k);veMau();$(`[data-m="${k}"]`).focus()});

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
  if(!dang.img&&!dang.anh){l.textContent="Chưa chọn ảnh tác phẩm.";return}
  if(!ten){l.textContent="Chưa điền tên.";F.ten.focus();return}
  if(!dang.mau.length){l.textContent="Chọn ít nhất một màu để khách lọc được.";return}
  const nhan=b.textContent;b.disabled=true;b.textContent="Đang lưu…";let moi="";
  try{
    const img=dang.anh?(moi=await KHO.taiAnh(dang.anh.blob,dang.anh.duoi)):dang.img;
    const tp={loai:F.loai.value,ten,credit:F.credit.value.trim(),mau:dang.mau,img,tiet:dang.tiet.filter(x=>x.chu.trim()).map(x=>({x:x.x,y:x.y,chu:x.chu.trim()}))};
    if(dang.ma)tp.ma=dang.ma;else tp.thu_tu=DS.reduce((m,t)=>Math.max(m,(t.thu_tu??0)+1),0);
    await KHO.luu(tp);
    if(moi&&dang.img)KHO.xoaAnh(dang.img).catch(()=>{}); // đổi ảnh thì xóa ảnh cũ
    SUA.close();await tai()}
  catch(x){l.textContent=x.message;if(moi)KHO.xoaAnh(moi).catch(()=>{})}
  b.disabled=false;b.textContent=nhan});

/* ---------- bắt đầu ---------- */
$("#thu").hidden=KHO.THAT;
if(!KHO.THAT){$$("#f-vao .o").forEach(o=>{o.hidden=true;o.querySelector("input").required=false});$("#f-vao button").textContent="Vào chế độ thử"}
KHO.ai().then(u=>u?moQuanLy(u):moVao()).catch(()=>moVao());
