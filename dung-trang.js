/* Dựng từng trang của album trong admin: kéo ảnh vào trang, kéo để dời, kéo góc để chỉnh cỡ, kéo nút tròn để xoay. Cách vẽ trang nằm ở so-tem.js.
   dang.so là null thì sổ tự xếp theo danh sách ảnh; sửa gì trong một trang thì chuyển sang danh sách trang riêng.
   Trong lúc sửa, món ảnh giữ thẳng tấm ảnh (a) chứ không giữ số thứ tự, nên đổi thứ tự hay bỏ ảnh không làm lệch. */
const SOE=$("#so"),TO=$("#so-trang"),TOI_TRANG=60;
let dangBo=""; // "them": đang chọn mẫu cho trang mới, "doi": đang xếp lại trang này theo mẫu
const kep=(v,a,b)=>Math.min(b,Math.max(a,v)),tron=v=>Math.round(v*100)/100;
const vaoSua=ds=>ds.map(p=>({d:p.d||0,v:(p.v||[]).map(m=>{if(m.k!="anh")return{...m};const{i,...r}=m;return dang.alb[i]?{...r,a:dang.alb[i]}:null}).filter(Boolean)}));
const cacTrang=()=>dang.so||vaoSua(SO.tuXep(dang.alb));
const chot=()=>dang.so||=cacTrang();
const con=m=>m.k=="anh"?dang.alb.includes(m.a):m.k!="chu"||!!m.t?.trim();
const raTrang=p=>({d:p.d||0,v:p.v.map(({a,...m})=>m.k=="anh"?{...m,i:dang.alb.indexOf(a)}:m)}); // giữ nguyên thứ tự món để vẽ
const raSo=()=>cacTrang().map(p=>raTrang({d:p.d,v:p.v.filter(con)})); // bản để lưu, bỏ món trống
const chuaDan=()=>{const co=new Set(cacTrang().flatMap(p=>p.v).map(m=>m.a));return dang.alb.filter(x=>!co.has(x))};
const anhThua=()=>dang.so?.length?chuaDan().filter(x=>x!=dang.bia):[]; // ảnh bìa treo ngoài trang chính nên luôn được giữ
const trangNay=()=>cacTrang()[dang.tr],monNay=()=>trangNay()?.v[dang.chon];

/* hoàn tác */
const nhoLai=()=>{dang.lui.push({so:dang.so?.map(p=>({...p,v:p.v.map(m=>({...m}))}))||null,tr:dang.tr});if(dang.lui.length>60)dang.lui.shift();$('[data-so="lui"]')?.removeAttribute("disabled")};
const hoanTac=()=>{const l=dang.lui.pop();if(!l)return;dang.so=l.so;dang.tr=l.tr;dang.chon=-1;veSo()};

function veKieu(){ // kiểu sổ của album này
  SOE.dataset.kieu=dang.kieuSo;
  $("#so-kieu").innerHTML="<span>Kiểu sổ</span>"+Object.entries(SO.KIEU).map(([k,t])=>`<label><input type="radio" name="kieu-so" value="${k}"${k==dang.kieuSo?" checked":""}><span class="so-mini" data-m="${k}" aria-hidden="true"></span>${t}</label>`).join("")}
$("#so-kieu").addEventListener("change",e=>{dang.kieuSo=e.target.value;SOE.dataset.kieu=dang.kieuSo});

function veSo(){
  if(!laAlb())return;veKieu();const T=cacTrang(),n=T.length;dang.tr=kep(dang.tr,0,Math.max(0,n-1));const p=T[dang.tr];if(!p?.v[dang.chon]||!con(p.v[dang.chon])&&p.v[dang.chon].k=="anh")dang.chon=-1;
  const du=anhThua().length;
  $("#so-bao").innerHTML=(!dang.so?(n?"Sổ đang tự xếp theo thứ tự ảnh. Kéo bất cứ thứ gì trên trang là chuyển sang tự dựng.":"Thêm ảnh ở trên, hoặc bấm Thêm trang để bắt đầu."):`Bạn đang tự dựng ${n} trang.${du?` Còn <b>${du} ảnh chưa dán</b>, lưu xong sẽ bị xóa khỏi album. <button type="button" data-so="dan-het">Dán vào trang mới</button>`:""} <button type="button" data-so="tu-xep">Xếp lại tự động</button>`)+` <button type="button" data-so="lui"${dang.lui.length?"":" disabled"}>Hoàn tác</button>`;
  $("#so-dai").innerHTML=T.map((p,i)=>`<li><button type="button" data-tr="${i}" aria-pressed="${i==dang.tr}" aria-label="Trang ${i+1}"><span class="mat nho" inert>${SO.ve(raTrang(p),i+1,dang.alb,true)}</span></button></li>`).join("")+`<li><button type="button" class="them-tr" data-so="them" aria-expanded="${dangBo=="them"}"${n>=TOI_TRANG?" disabled":""}><b>+</b>Thêm trang</button></li>`;
  veBo();$("#so-lam").hidden=!p;$('#so-dai [aria-pressed=true]')?.scrollIntoView({block:"nearest",inline:"nearest"});if(!p)return;
  $("#so-nut").innerHTML=`<b>Trang ${dang.tr+1}</b><button type="button" data-so="len" aria-label="Đưa trang này lên trước"${dang.tr?"":" disabled"}>←</button><button type="button" data-so="xuong" aria-label="Đưa trang này ra sau"${dang.tr<n-1?"":" disabled"}>→</button><button type="button" data-so="doi" aria-expanded="${dangBo=="doi"}">Xếp theo mẫu</button><button type="button" data-so="bo" class="nguy">Bỏ trang</button><label><input type="checkbox" id="so-dau"${p.d?" checked":""}> Dấu bưu điện</label>`;
  veTrang();veO()}
function veNho(){const q=$(`#so-dai [data-tr="${dang.tr}"] .mat`);if(q)q.innerHTML=SO.ve(raTrang(trangNay()),dang.tr+1,dang.alb,true)}
function veTrang(){TO.innerHTML=SO.ve(raTrang(trangNay()),dang.tr+1,dang.alb,true);
  const TEN={anh:"Ảnh",chu:"Chữ",o:"Ô trống"};
  for(const el of TO.querySelectorAll(".mon")){el.tabIndex=0;el.setAttribute("role","button");el.setAttribute("aria-label",TEN[trangNay().v[el.dataset.j].k]+", phím mũi tên để dời, + − để chỉnh cỡ, [ ] để xoay, Delete để xóa")}
  TO.querySelector(".to").insertAdjacentHTML("beforeend",'<i class="giong doc"></i><i class="giong ngang"></i>');veChon()}
function veChon(){ // khung chọn và các nút kéo; không vẽ lại trang để ngón tay đang giữ không bị tuột
  TO.querySelector(".khung-chon")?.remove();TO.querySelectorAll(".mon").forEach(x=>x.classList.toggle("chon",x.dataset.j==dang.chon));
  const el=TO.querySelector(".mon.chon"),m=monNay();if(!el)return;
  TO.querySelector(".to").insertAdjacentHTML("beforeend",'<div class="khung-chon">'+["-1,-1","1,-1","-1,1","1,1"].map(g=>`<i class="tay goc" data-g="${g}"></i>`).join("")+(m.k!="anh"?'<i class="tay canh"></i>':"")+'<i class="tay xoay"></i></div>');viTriMon(el,m)}
const viTriMon=(el,m)=>{const K=TO.querySelector(".khung-chon");for(const[k,v]of[["--x",m.x],["--y",m.y],["--rg",m.r],["--g",m.g||0]]){el.style.setProperty(k,v);K?.style.setProperty(k,v)}if(K)K.style.height=el.offsetHeight+"px"}; // khung chọn nằm trên cùng nên nút kéo không bị món khác che
function veBo(){const E=$("#so-bo");E.hidden=!dangBo;if(!dangBo)return;
  E.innerHTML=`<p>${dangBo=="them"?"Chọn mẫu cho trang mới. Dán xong vẫn kéo và chỉnh cỡ tùy thích.":"Xếp những thứ đang có trên trang theo mẫu:"}</p><div>${Object.entries(SO.BO).filter(([k])=>dangBo=="them"||k!="trang").map(([k,b])=>`<button type="button" data-bo-cuc="${k}"><span class="hinh" aria-hidden="true">${b.o.map(([l,t,w,h])=>`<i style="left:${l}%;top:${t/SO.CAO*100}%;width:${w}%;height:${h/SO.CAO*100}%"></i>`).join("")}</span>${b.ten}</button>`).join("")}</div>`}

/* bảng bên cạnh: chỉnh món đang chọn, rồi tới kho ảnh */
const nhomNut=(ten,ds,ht)=>`<div class="nhom" role="group" aria-label="${ten}"><span>${ten}</span>${ds.map(([k,t])=>`<button type="button" data-kieu="${k}" aria-pressed="${k==ht}">${t}</button>`).join("")}</div>`;
function veO(){
  const m=monNay(),j=dang.chon,n=trangNay()?.v.length;let s="";
  if(!m)s=`<p class="so-ten">Dán lên trang</p><p class="goi">Kéo ảnh thả vào trang, hoặc bấm vào ảnh. Bấm vào thứ đã dán để dời, chỉnh cỡ, xoay.</p>`;
  else if(m.k=="o")s=`<p class="so-ten">Ô trống</p><p class="goi">Bấm một ảnh bên dưới hoặc Thêm chữ để dán vào ô này. Khách không thấy ô trống.</p>`;
  else if(m.k=="anh")s=`<p class="so-ten">Ảnh đang chọn</p>`+nhomNut("Kiểu",[["tem","Tem răng cưa"],["in","Viền trắng"],["bang","Dán băng keo"]],m.kieu||"tem");
  else s=`<p class="so-ten">Chữ đang chọn</p><textarea id="so-chu" rows="4" maxlength="500" placeholder="Viết gì đó" aria-label="Nội dung chữ">${esc(m.t)}</textarea>`+nhomNut("Kiểu",[["thuong","Chữ thường"],["tieu","Tiêu đề"],["may","Máy đánh chữ"],["giay","Mẩu giấy"]],m.kieu||"thuong");
  if(m)s+=`<div class="nhom"><button type="button" data-lam="nho">Nhỏ lại</button><button type="button" data-lam="to">To ra</button><button type="button" data-lam="thang"${m.g?"":" disabled"}>Hết nghiêng</button><button type="button" data-lam="tren"${j<n-1?"":" disabled"}>Lên trên</button><button type="button" data-lam="duoi"${j?"":" disabled"}>Xuống dưới</button>${m.k=="o"?"":'<button type="button" data-lam="doi">Nhân đôi</button>'}<button type="button" data-lam="xoa" class="nguy">Xóa</button></div>`;
  $("#so-o").innerHTML=s+`<div class="kho-anh">${dang.alb.map((x,i)=>`<button type="button" data-anh="${i}" aria-label="Dán ảnh ${i+1}${x.chu?": "+esc(x.chu):""}"><img src="${esc(x.xem||x.img)}" alt="" draggable="false"></button>`).join("")}<button type="button" class="tai-moi" data-so="tai"><b>+</b>Tải ảnh mới</button><button type="button" class="tai-moi" data-so="chu"><b>+</b>Thêm chữ</button></div>`}
const tim=q=>SOE.querySelector(q)?.focus({preventScroll:true});
const chonMon=j=>{dang.chon=j;veChon();veO()};

/* dán món mới: vào ô được chỉ, không thì ô trống đang chọn, rồi ô trống đầu tiên, cuối cùng là giữa trang */
function dan(mon,cho){
  const p=chot()[dang.tr]||(dang.so.push({d:0,v:[]}),dang.tr=dang.so.length-1,dang.so[dang.tr]),n=p.v.length;
  let j=cho?.j??(cho?-1:monNay()?.k=="o"?dang.chon:p.v.findIndex(m=>m.k=="o"));
  if(j>=0){const o=p.v[j],hop=[o.x-o.r/2,o.y-o.h/2,o.r,o.h];p.v[j]={...mon,...(mon.k=="anh"?SO.vuaAnh(hop,mon.a,o.g||0):{x:o.x,y:o.y,r:o.r,g:o.g||0})}}
  else{const lech=(n%4)*5;p.v.push({...mon,x:cho?cho.x:46+lech,y:cho?cho.y:56+lech,r:mon.k=="anh"?Math.min(52,70*(mon.a.r||1)):64,g:0});j=n}
  dang.chon=j}
const danAnh=(a,cho)=>dan({k:"anh",a,kieu:"tem"},cho);

const LAM={
  nho:m=>coGian(m,1/1.1),to:m=>coGian(m,1.1),thang:m=>{m.g=0},
  tren:(m,v,j)=>{[v[j],v[j+1]]=[v[j+1],v[j]];dang.chon++},duoi:(m,v,j)=>{[v[j],v[j-1]]=[v[j-1],v[j]];dang.chon--},
  doi:(m,v)=>{v.push({...m,x:kep(m.x+6,0,100),y:kep(m.y+6,0,SO.CAO)});dang.chon=v.length-1},
  xoa:(m,v,j)=>{v.splice(j,1);dang.chon=-1}};
function coGian(m,s){s=kep(s,8/m.r,120/m.r);if(m.k=="chu"){s=kep(s,2/m.c,34/m.c);m.c=tron(m.c*s);m.r=tron(Math.min(100,m.r*s));return}if(m.k=="o")m.h=tron(kep(m.h*s,8,SO.CAO));m.r=tron(m.r*s)}
function lam(k){if(!monNay())return;nhoLai();const v=chot()[dang.tr].v,j=dang.chon;LAM[k](v[j],v,j);veSo()}

SOE.addEventListener("click",e=>{
  const b=e.target.closest("button");if(!b||dang.ban)return;const d=b.dataset;
  if(d.tr!=null){dang.tr=+d.tr;dang.chon=-1;if(dangBo=="doi")dangBo="";veSo();tim(`[data-tr="${dang.tr}"]`)}
  else if(d.boCuc){nhoLai();const S=chot(),B=SO.BO[d.boCuc].o;
    if(dangBo=="them"){dang.tr=S.length?dang.tr+1:0;S.splice(dang.tr,0,{d:0,v:B.map(SO.oCho)})}
    else{const p=S[dang.tr],v=p.v.filter(m=>m.k!="o"&&con(m));B.forEach((o,i)=>{const m=v[i];if(!m)v.push(SO.oCho(o));else if(m.k=="anh")Object.assign(m,SO.vuaAnh(o,m.a,m.g));else Object.assign(m,{x:o[0]+o[2]/2,y:o[1]+o[3]/2,r:o[2]})});p.v=v}
    dangBo="";dang.chon=dang.so[dang.tr].v.findIndex(m=>m.k=="o");veSo();tim(".mon.chon")}
  else if(d.anh!=null){if(performance.now()-vuaKeo<300)return;nhoLai();danAnh(dang.alb[d.anh]);veSo();tim(`[data-anh="${d.anh}"]`)}
  else if(d.kieu){nhoLai();chot()[dang.tr].v[dang.chon].kieu=d.kieu;veSo();tim(`[data-kieu="${d.kieu}"]`)}
  else if(d.lam){lam(d.lam);tim(`[data-lam="${d.lam}"]:not(:disabled)`)}
  else switch(d.so){
    case"them":case"doi":dangBo=dangBo==d.so?"":d.so;veSo();if(dangBo)tim("#so-bo button");else tim(`[data-so="${d.so}"]`);break;
    case"len":case"xuong":{nhoLai();const S=chot(),i=dang.tr,j=i+(d.so=="len"?-1:1);[S[i],S[j]]=[S[j],S[i]];dang.tr=j;veSo();tim(`[data-so="${d.so}"]:not(:disabled)`);break}
    case"bo":nhoLai();chot().splice(dang.tr,1);dang.chon=-1;dangBo="";veSo();tim('[data-so="lui"]');break;
    case"lui":hoanTac();tim('[data-so="lui"]');break;
    case"chu":nhoLai();dan({k:"chu",t:"",c:5,kieu:"thuong"});veSo();tim("#so-chu");break;
    case"tai":dang.taiVao=true;$("#file-alb").click();break;
    case"dan-het":{nhoLai();const S=chot(),L=chuaDan(),moi=SO.tuXep(L,true).map(p=>({...p,v:p.v.map(({i,...m})=>({...m,a:L[i]}))}));dang.tr=S.length;S.push(...moi.slice(0,TOI_TRANG-S.length));dang.chon=-1;veSo();break}
    case"tu-xep":nhoLai();dang.so=null;dang.tr=0;dang.chon=-1;dangBo="";veSo();tim('[data-so="lui"]')}});
let dangGo=null; // gõ liền một mạch chỉ tính là một lần hoàn tác
SOE.addEventListener("focusin",e=>{if(e.target.id!="so-chu")dangGo=null});
SOE.addEventListener("input",e=>{if(e.target.id!="so-chu")return;if(dangGo!=e.target){nhoLai();dangGo=e.target}chot()[dang.tr].v[dang.chon].t=e.target.value;veTrang();veNho()});
SOE.addEventListener("change",e=>{if(e.target.id=="so-dau"){nhoLai();chot()[dang.tr].d=e.target.checked?1:0;veSo();tim("#so-dau")}});
$("#file-alb").addEventListener("cancel",()=>{dang.taiVao=false});

/* kéo trên trang */
let k=null,vuaKeo=-1e9;
const quay=(x,y,g)=>{const a=g*Math.PI/180;return[x*Math.cos(a)-y*Math.sin(a),x*Math.sin(a)+y*Math.cos(a)]};
TO.addEventListener("pointerdown",e=>{
  if(e.button||!e.isPrimary||dang.ban)return;const tay=e.target.closest(".tay"),el=tay?TO.querySelector(".mon.chon"):e.target.closest(".mon");
  if(!el){if(dang.chon>=0)chonMon(-1);return}
  const j=+el.dataset.j;if(j!=dang.chon)chonMon(j);e.preventDefault();el.focus({preventScroll:true});
  const m=trangNay().v[j],h=TO.querySelector(".to").getBoundingClientRect();
  k={id:e.pointerId,el,j,h,U:h.width/100,x0:e.clientX,y0:e.clientY,goc:{...m},cao:el.offsetHeight/(h.width/100),kieu:!tay?"doi":tay.classList.contains("xoay")?"xoay":tay.classList.contains("canh")?"canh":"goc",dau:tay?.dataset.g?.split(",").map(Number),da:false};
  TO.setPointerCapture(e.pointerId)});
TO.addEventListener("pointermove",e=>{
  if(!k||e.pointerId!=k.id)return;if(!k.da){if(Math.hypot(e.clientX-k.x0,e.clientY-k.y0)<4)return;nhoLai();chot();k.da=true;TO.classList.add("dang-keo")}
  const m=dang.so[dang.tr].v[k.j],G=k.goc,g=G.g||0,px=(e.clientX-k.h.left)/k.U,py=(e.clientY-k.h.top)/k.U;let doc=false,ngang=false;
  if(k.kieu=="doi"){m.x=kep(G.x+(e.clientX-k.x0)/k.U,0,100);m.y=kep(G.y+(e.clientY-k.y0)/k.U,0,SO.CAO);
    if(!e.altKey){if(doc=Math.abs(m.x-50)<1.3)m.x=50;if(ngang=Math.abs(m.y-SO.CAO/2)<1.3)m.y=SO.CAO/2}}
  else if(k.kieu=="xoay"){let a=Math.atan2(py-G.y,px-G.x)*180/Math.PI+90;a=((a+180)%360+360)%360-180;for(const n of[-180,-90,0,90,180])if(Math.abs(a-n)<3)a=n;m.g=a}
  else{const[sx,sy]=k.kieu=="canh"?[1,0]:k.dau,w=G.r,h=k.cao,[ax,ay]=quay(-sx*w/2,-sy*h/2,g),neo=[G.x+ax,G.y+ay],[lx,ly]=quay(px-neo[0],py-neo[1],-g); // góc đối diện đứng yên
    if(k.kieu=="canh")m.r=kep(lx,8,120);
    else{Object.assign(m,{r:G.r,c:G.c,h:G.h});if(m.c==null)delete m.c;if(m.h==null)delete m.h;coGian(m,Math.max(.05,(lx*sx*w+ly*sy*h)/(w*w+h*h)))}
    viTriMon(k.el,m);if(m.k=="chu")k.el.querySelector(".o-chu").style.setProperty("--c",m.c);if(m.k=="o")k.el.querySelector(".o-trong").style.height=m.h+"cqw";
    const h2=k.el.offsetHeight/k.U,[cx,cy]=quay(sx*m.r/2,k.kieu=="canh"?(h2-h)/2:sy*h2/2,g);m.x=neo[0]+cx;m.y=neo[1]+cy}
  for(const q of["x","y","r","g"])m[q]=tron(m[q]||0);viTriMon(k.el,m);
  TO.querySelector(".doc").classList.toggle("hien",doc);TO.querySelector(".ngang").classList.toggle("hien",ngang)});
const tha=e=>{if(!k||e.pointerId!=k.id)return;const da=k.da,m=da&&dang.so[dang.tr].v[k.j];k=null;TO.classList.remove("dang-keo");if(!da)return;m.x=kep(m.x,0,100);m.y=kep(m.y,0,SO.CAO);veSo();tim(".mon.chon")};
TO.addEventListener("pointerup",tha);TO.addEventListener("pointercancel",tha);
TO.addEventListener("focusin",e=>{const el=e.target.closest(".mon");if(el&&+el.dataset.j!=dang.chon&&!k)chonMon(+el.dataset.j)});
TO.addEventListener("dblclick",()=>{if(monNay()?.k=="chu")$("#so-chu").focus()});
SOE.addEventListener("keydown",e=>{
  if(e.target.matches("textarea"))return;
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()=="z"){e.preventDefault();hoanTac();return}
  if(e.key=="Escape"&&dang.chon>=0){e.preventDefault();e.stopPropagation();chonMon(-1);return}
  if(!e.target.closest(".mon")||!monNay()||dang.ban)return;const b=e.shiftKey?5:1,di={ArrowLeft:[-b,0],ArrowRight:[b,0],ArrowUp:[0,-b],ArrowDown:[0,b]}[e.key];
  const f=di?m=>{m.x=tron(kep(m.x+di[0],0,100));m.y=tron(kep(m.y+di[1],0,SO.CAO))}:{"+":LAM.to,"=":LAM.to,"-":LAM.nho,"[":m=>{m.g=tron((m.g||0)-2)},"]":m=>{m.g=tron((m.g||0)+2)}}[e.key];
  if(e.key=="Delete"||e.key=="Backspace"){e.preventDefault();lam("xoa")}else if(e.key=="Enter"&&monNay().k=="chu"){e.preventDefault();$("#so-chu").focus()}
  else if(f){e.preventDefault();if(!e.repeat)nhoLai();f(chot()[dang.tr].v[dang.chon]);veSo();tim(".mon.chon")}});

/* kéo ảnh từ kho thả vào trang (chuột, bút); trên điện thoại thì chạm vào ảnh để dán */
let keoAnh=null;
const trongTrang=(x,y)=>{const r=TO.getBoundingClientRect();if(x<r.left||x>r.right||y<r.top||y>r.bottom)return null;
  const h=TO.querySelector(".to").getBoundingClientRect(),U=h.width/100,el=document.elementsFromPoint(x,y).map(q=>q.closest?.("#so-trang .mon")).find(q=>q&&trangNay().v[q.dataset.j].k=="o");
  return{x:tron(kep((x-h.left)/U,0,100)),y:tron(kep((y-h.top)/U,0,SO.CAO)),...(el?{j:+el.dataset.j}:{})}};
$("#so-o").addEventListener("pointerdown",e=>{const b=e.target.closest("[data-anh]");if(!b||e.button||e.pointerType=="touch"||dang.ban)return;keoAnh={b,x:e.clientX,y:e.clientY,a:dang.alb[b.dataset.anh],bong:null}});
addEventListener("pointermove",e=>{const q=keoAnh;if(!q)return;if(!q.bong){if(Math.hypot(e.clientX-q.x,e.clientY-q.y)<6)return;q.bong=q.b.querySelector("img").cloneNode();q.bong.className="bong-keo";SUA.append(q.bong)}
  q.bong.style.left=e.clientX+"px";q.bong.style.top=e.clientY+"px";TO.classList.toggle("don",!!trongTrang(e.clientX,e.clientY))});
addEventListener("pointerup",e=>{const q=keoAnh;keoAnh=null;if(!q?.bong)return;q.bong.remove();TO.classList.remove("don");vuaKeo=performance.now();const c=trongTrang(e.clientX,e.clientY);if(c&&dang.alb.includes(q.a)){nhoLai();danAnh(q.a,c);veSo()}});
addEventListener("pointercancel",()=>{keoAnh?.bong?.remove();keoAnh=null;TO.classList.remove("don")});

/* thả thẳng file ảnh từ máy vào trang */
const coFile=e=>[...e.dataTransfer.types].includes("Files");
TO.addEventListener("dragover",e=>{if(coFile(e)){e.preventDefault();TO.classList.add("don")}});
TO.addEventListener("dragleave",()=>TO.classList.remove("don"));
TO.addEventListener("drop",e=>{if(!coFile(e))return;e.preventDefault();TO.classList.remove("don");if(dang.ban||$("#file-alb").disabled)return;dang.taiVao=trongTrang(e.clientX,e.clientY)||true;nhapAnh([...e.dataTransfer.files])});
SUA.addEventListener("dragover",e=>{if(coFile(e))e.preventDefault()});SUA.addEventListener("drop",e=>{if(coFile(e))e.preventDefault()}); // thả trượt ra ngoài thì trình duyệt không mở ảnh đè lên trang
