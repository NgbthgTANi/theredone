/* Album ảnh: mở ra như cuốn album giấy, lật từng trang, bấm ảnh để xem lớn. trang.js gọi moAlbum(tacPham). */
const AL=$("#alb");
const moAlbum=(()=>{
  const hai=matchMedia("(min-width:1001px) and (min-aspect-ratio:6/5)"),nghi=ms=>new Promise(r=>setTimeout(r,ms));
  let A=null,P=[],tr=0,lat=null,xem=-1; // P: các trang (bìa, từng ảnh, trang trống cuối) · tr: trang trái đang mở · xem: ảnh đang xem lớn
  const o=s=>AL.querySelector(s),buoc=()=>hai.matches?2:1,het=()=>hai.matches?P.length:A.anh.length+1;
  const trang=i=>{const x=P[i];if(!x)return'<div class="trong"></div>';
    if(x=="bia")return`<div class="bia"><i class="hoa"></i><h2>${esc(A.ten)}</h2>${A.credit?`<p>${esc(A.credit)}</p>`:""}<i class="hoa"></i><small>${A.anh.length} ảnh</small></div>`;
    return`<figure><div class="cho-anh"><button class="dan" data-xem="${i-1}" style="--r:${x.r||1}" aria-label="Xem lớn ảnh ${i}${x.chu?": "+esc(x.chu):""}"><img src="${esc(x.img)}" alt="${esc(x.chu||"")}" draggable="false"></button><figcaption>${esc(x.chu||"")}</figcaption></div></figure><i class="so-tr">${i}</i>`};
  const san=i=>{const x=P[i];if(!x?.img)return Promise.resolve();const m=new Image();m.src=x.img;return m.decode().catch(()=>{})}; // tải trước ảnh của trang
  const dat=(cho,i)=>{const e=o(cho);e.innerHTML=trang(i);e.dataset.i=i};
  function bay(){ // bày trang đang mở
    if(hai.matches)tr-=tr%2;const h=hai.matches;
    if(h)dat(".trai",tr);dat(".phai",h?tr+1:tr);o(".la").hidden=true;so();for(let i=0;i<buoc()*2;i++){san(tr+buoc()+i)}}
  function so(){const n=A.anh.length,a=Math.max(1,tr),b=Math.min(n,hai.matches?tr+1:tr);
    o(".alb-so").textContent=tr==0&&!hai.matches?"Bìa":a>=b?`${b} / ${n}`:`${a}–${b} / ${n}`;
    o('[data-l="-1"]').disabled=tr<=0;o('[data-l="1"]').disabled=tr+buoc()>=het()}
  async function giGiay(d){ // lật tới (1) hoặc lui (-1)
    if(lat){lat.finish();return}
    const b=buoc(),cu=tr,moi=tr+d*b;if(moi<0||moi>=het())return;
    const day=document.activeElement?.dataset?.l;tr=moi;so();
    if(day&&document.activeElement==document.body||o(`[data-l="${day}"]`)?.disabled)o(`[data-l="${-day}"]`).focus();
    if(yen.matches)return bay();
    lat={finish(){}};await Promise.race([Promise.all([san(moi),b>1&&san(moi+1)]),nghi(1500)]);
    if(!AL.open||!A){lat=null;return}
    const la=o(".la"),h=b>1;dat(".truoc",h?(d>0?cu+1:moi+1):d>0?cu:moi);dat(".sau",h?(d>0?moi:cu):-1);la.hidden=false;
    if(h){dat(".trai",d>0?cu:moi);dat(".phai",d>0?moi+1:cu+1)}else dat(".phai",d>0?moi:cu);
    const K=h?[{transform:"rotateY(0deg)"},{transform:"rotateY(-180deg)"}]:[{transform:"rotateY(0deg)",opacity:1},{opacity:1,offset:.7},{transform:"rotateY(-92deg)",opacity:0}]; // có opacity thì trình duyệt ép phẳng, mặt sau tờ giấy bị ngược
    lat=la.animate(K,{duration:h?1050:620,easing:"cubic-bezier(.45,.05,.25,1)",direction:d>0?"normal":"reverse",fill:"both"});
    lat.onfinish=()=>{lat.cancel();lat=null;if(A)bay()}}
  function phong(k){ // xem lớn, k=-1 là về lại cuốn album
    const X=o(".xem"),cu=xem;xem=k;
    if(k<0){X.hidden=true;o(".sach").inert=o(".alb-di").inert=false;tr=cu+1;bay();o(`.phai [data-xem="${cu}"],.trai [data-xem="${cu}"]`)?.focus({preventScroll:true});return}
    const n=A.anh.length;xem=k=(k+n)%n;const x=A.anh[k],im=X.querySelector("img"),moi=X.hidden;
    im.src=x.img;im.alt=x.chu||"";if(!yen.matches)im.animate([{opacity:0,transform:moi?"scale(.94)":"none"},{opacity:1,transform:"none"}],{duration:450,easing:"ease-out"});
    X.querySelector("p").textContent=x.chu||"";X.querySelector("output").textContent=`${k+1} / ${n}`;
    if(moi){X.hidden=false;o(".sach").inert=o(".alb-di").inert=true;X.querySelector('[data-x="1"]').focus()}
    for(const j of[k+1,k+2])san((j%n)+1)}
  const di=d=>xem>=0?phong(xem+d):giGiay(d);

  AL.addEventListener("click",e=>{if(performance.now()-vuot<350)return;const b=e.target.closest("button");
    if(!b){if(xem>=0&&e.target.classList.contains("xem"))phong(-1);return}
    if(b.dataset.l)giGiay(+b.dataset.l);else if(b.dataset.x)phong(xem+ +b.dataset.x);else if(b.dataset.xem){if(!lat)phong(+b.dataset.xem)}
    else if("ve" in b.dataset)phong(-1);else AL.close()});
  AL.addEventListener("keydown",e=>{const d={ArrowLeft:-1,ArrowRight:1,PageUp:-1,PageDown:1}[e.key];if(d){e.preventDefault();di(d)}else if(e.key=="Escape"&&xem>=0){e.preventDefault();phong(-1)}});
  AL.addEventListener("cancel",e=>{if(xem>=0){e.preventDefault();phong(-1)}});
  let x0=null,y0=0,vuot=-1e9; // vuốt ngang trên điện thoại
  AL.addEventListener("pointerdown",e=>{if(e.pointerType!="mouse"&&e.isPrimary){x0=e.clientX;y0=e.clientY}else x0=null});
  AL.addEventListener("pointerup",e=>{if(x0==null)return;const d=e.clientX-x0;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(e.clientY-y0)*1.4){vuot=performance.now();di(d<0?1:-1)}x0=null});
  AL.addEventListener("pointercancel",()=>x0=null);
  hai.addEventListener("change",()=>{if(A){lat?.finish();bay()}});
  AL.addEventListener("close",()=>{const id=A?.id;A=null;lat?.cancel?.();lat=null;xem=-1;AL.innerHTML="";TT.album=false;H.classList.remove("mo-album");$(`[data-id="${id}"]`)?.focus({preventScroll:true})});

  return t=>{
    A=t;P=["bia",...t.anh];if(P.length%2)P.push(null);tr=0;xem=-1;
    AL.innerHTML=`<button class="dong">Đóng</button><div class="sach"><div class="mat trai"></div><div class="mat phai"></div><div class="la" hidden><div class="mat truoc"></div><div class="mat sau"></div></div></div>
      <div class="alb-di"><button data-l="-1">← Trước</button><output class="alb-so" aria-live="polite"></output><button data-l="1">Sau →</button></div>
      <div class="xem" hidden><img alt=""><p></p><div><button data-x="-1">← Trước</button><output aria-live="polite"></output><button data-x="1">Sau →</button><button data-ve>Về album</button></div></div>`;
    AL.setAttribute("aria-label","Album "+t.ten);bay();AL.showModal();H.classList.add("mo-album");o('[data-l="1"]').focus({preventScroll:true});
    setTimeout(()=>{if(AL.open)TT.album=true},700)}; // cuốn album che kín rồi thì cảnh 3D phía sau nghỉ
})();
