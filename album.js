/* Album ảnh: mở ra như cuốn sổ dán tem: bìa ghi tên và lời giới thiệu, mỗi ảnh là một con tem răng cưa, lật từng trang, bấm ảnh để xem lớn. trang.js gọi moAlbum(tacPham). */
const AL=$("#alb");
const moAlbum=(()=>{
  const hai=matchMedia("(min-width:1001px) and (min-aspect-ratio:6/5)"),nghi=ms=>new Promise(r=>setTimeout(r,ms));
  let A=null,P=[],TH=[],tr=0,lat=null,xem=-1; // P: các trang (bìa, trang dựng theo so-tem.js, trang trống cuối) · TH: ảnh theo thứ tự dán trong sổ · tr: trang trái đang mở · xem: ảnh đang xem lớn
  const o=s=>AL.querySelector(s),buoc=()=>hai.matches?2:1,het=()=>hai.matches?P.length:P.filter(Boolean).length;
  const trang=i=>{const x=P[i];if(!x)return'<div class="trong"></div>';
    if(x=="bia")return`<div class="bo-tem bia"><h2>${esc(A.ten)}</h2><i class="gach" aria-hidden="true"></i>${A.credit?`<p>${esc(A.credit)}</p>`:""}<small>${TH.length} ảnh</small></div>`;
    return SO.ve(x,i,A.anh)};
  const anhCua=x=>(x?.v||[]).filter(c=>c?.k=="anh"&&A.anh[c.i]).map(c=>c.i);
  const nap=u=>{const m=new Image();m.src=u;return m.decode().catch(()=>{})};
  // mỗi trang chỉ dựng một lần rồi chuyển qua lại giữa tờ đang lật và mặt sổ, ảnh đã giải mã thì không phải làm lại nên không khựng
  let N=[];const nut=i=>N[i]||=(()=>{const d=document.createElement("div");d.innerHTML=trang(i);return[...d.childNodes]})();
  const san=i=>P[i]?Promise.all(nut(i).flatMap(n=>[...n.querySelectorAll?.("img")||[]]).map(m=>m.decode().catch(()=>{}))):0; // giải mã sẵn ảnh của trang
  const dat=(cho,i)=>{const e=o(cho),toi=e.querySelector(":scope>.toi");if(P[i])e.replaceChildren(...nut(i));else e.innerHTML=trang(i);if(toi)e.append(toi);e.dataset.i=i};
  const khoHinh=k=>Promise.all(["nen","so","to",...(k=="vong"?["vong","tren"]:[])].map(h=>nap(`so/${k||"kraft"}-${h}.webp`))),kieuCua=t=>t.kieuSo&&SO.KIEU[t.kieuSo]?t.kieuSo:""; // hình cuốn sổ, xem album.css
  addEventListener("load",()=>setTimeout(()=>{if(!navigator.connection?.saveData)for(const k of new Set(TRANH.filter(t=>t.loai=="Album").map(kieuCua)))khoHinh(k)},5000)); // tải sẵn lúc rảnh để mở sổ là thấy ngay
  function bay(){ // bày trang đang mở
    if(hai.matches)tr-=tr%2;const h=hai.matches;
    if(h)dat(".trai",tr);dat(".phai",h?tr+1:tr);o(".la").hidden=true;so();for(let i=0;i<buoc()*2;i++)san(tr+buoc()+i);for(let i=1;i<=buoc();i++)san(tr-i)}
  function so(){const n=P.filter(Boolean).length-1,a=Math.max(1,tr),b=Math.min(n,hai.matches?tr+1:tr);
    o(".alb-so").textContent=!tr?"Bìa":a==b?`Trang ${b} / ${n}`:`Trang ${a}–${b} / ${n}`;
    o('[data-l="-1"]').disabled=tr<=0;o('[data-l="1"]').disabled=tr+buoc()>=het()}
  async function giGiay(d){ // lật tới (1) hoặc lui (-1)
    if(lat){lat.finish();return}
    const b=buoc(),cu=tr,moi=tr+d*b;if(moi<0||moi>=het())return;
    const day=document.activeElement?.dataset?.l;tr=moi;so();
    if(day&&document.activeElement==document.body||o(`[data-l="${day}"]`)?.disabled)o(`[data-l="${-day}"]`).focus();
    if(yen.matches)return bay();
    lat={finish(){}};await Promise.race([Promise.all([san(moi),b>1&&san(moi+1)]),nghi(1500)]);
    if(!AL.open||!A){lat=null;return}
    const la=o(".la"),h=b>1,u=o(".sach").offsetHeight/10; // u: một đơn vị dựng hình, đọc trước khi đổi trang để khỏi tính bố cục hai lần
    dat(".truoc",h?(d>0?cu+1:moi+1):d>0?cu:moi);dat(".sau",h?(d>0?moi:cu):-1);la.hidden=false;
    if(h){dat(".trai",d>0?cu:moi);dat(".phai",d>0?moi+1:cu+1)}else dat(".phai",d>0?moi:cu);
    // Tờ giấy quay quanh gáy; ở sổ vòng bấm nó còn nhích lên theo vòng, và vòng tách làm hai lớp: lớp dưới tờ giấy (.vong) và lớp trên (.cat), lớp trên chỉ hiện tới chỗ lỗ giấy.
    // Mọi chuyển động chỉ dùng transform (px) và opacity để card đồ họa chạy cùng một nhịp; dùng clip-path hay % là trình duyệt phải vẽ lại từng khung, giấy và vòng lệch nhau.
    // Đơn vị như lúc dựng hình: hai trang 15 x 10, khung 19 x 13, lỗ cách gáy 0,72, vòng cao 0,86 và nghiêng nên đỉnh nhích lên 0,41
    const V=AL.dataset.kieu=="vong",W=19*u,NN=36,goc=h?180:92,K=[],C={P:[],pP:[],T:[],pT:[]},tam=h?0:3.75;
    for(let k=0;k<=NN;k++){const g=k/NN*goc,a=g*Math.PI/180,f=k/NN,l=2600/(2600-.72*Math.sin(a)*u),x=(tam+(.72*Math.cos(a)-tam)*l)*u; // x: lỗ giấy trên màn hình, tính từ gáy
      K.push({offset:f,transform:`translateY(${V?-.41*Math.sin(a)*u:0}px) rotateY(${-g}deg)`,...(h?{}:{opacity:f<=.7?1:(1-f)/.3})}); // hai mặt giấy (h) mà có opacity thì trình duyệt ép phẳng, mặt sau bị ngược
      const them=(n,d)=>{C[n].push({offset:f,transform:`translateX(${d}px)`});C["p"+n].push({offset:f,transform:`translateX(${-d}px)`})};
      if(g<=90)them("P",x-W/2);if(g>=90){if(g==90)them("P",-W);them("T",W/2+x)}else if(g+goc/NN>=90)them("T",W);else if(!k)them("T",W)}
    const T={duration:h?1150:680,easing:"cubic-bezier(.42,.04,.3,1)",direction:d>0?"normal":"reverse",fill:"both"},phu=[];
    for(const n in C){const c=C[n];if(c.at(-1).offset<1)c.push({...c.at(-1),offset:1});if(c[0].offset>0)c.unshift({...c[0],offset:0})}
    lat=la.animate(K,T);
    for(const[c,m]of[[".truoc",[0,.5,.5]],[".sau",[.5,.5,0]]])phu.push(o(c+">.toi").animate(m.map(v=>({opacity:v})),T));
    if(V){o(".tren").hidden=false;for(const n of["P","T"]){const e=o(".cat."+n);phu.push(e.animate(C[n],T),e.firstChild.animate(C["p"+n],T))}
      phu.push(o(".mo.P").animate([{opacity:1},{opacity:0,offset:.09},{opacity:0}],T),o(".mo.T").animate(h?[{opacity:0},{opacity:0,offset:.91},{opacity:1}]:[{opacity:0},{opacity:0}],T))}
    lat.onfinish=()=>{lat.cancel();phu.forEach(p=>p.cancel());if(A)o(".tren").hidden=true;lat=null;if(A)bay()}}
  function phong(k){ // xem lớn, k=-1 là về lại cuốn album
    const X=o(".xem"),cu=xem;xem=k;
    if(k<0){X.hidden=true;o(".sach").inert=o(".alb-di").inert=false;const c=TH[cu];if(![P[tr],hai.matches&&P[tr+1]].some(x=>anhCua(x).includes(c)))tr=P.findIndex(x=>anhCua(x).includes(c));bay();o(`.phai [data-xem="${c}"],.trai [data-xem="${c}"]`)?.focus({preventScroll:true});return}
    const n=TH.length;xem=k=(k+n)%n;const x=A.anh[TH[k]],im=X.querySelector("img"),moi=X.hidden;
    im.src=x.img;im.alt=x.chu||"";if(!yen.matches)im.animate([{opacity:0,transform:moi?"scale(.94)":"none"},{opacity:1,transform:"none"}],{duration:450,easing:"ease-out"});
    X.querySelector("p").textContent=x.chu||"";X.querySelector("output").textContent=`${k+1} / ${n}`;
    if(moi){X.hidden=false;o(".sach").inert=o(".alb-di").inert=true;X.querySelector('[data-x="1"]').focus()}
    for(const j of[k+1,k+2])nap(A.anh[TH[j%n]].img)}
  const di=d=>xem>=0?phong(xem+d):giGiay(d);

  AL.addEventListener("click",e=>{if(performance.now()-vuot<350)return;const b=e.target.closest("button");
    if(!b){if(xem>=0&&e.target.classList.contains("xem"))phong(-1);return}
    if(b.dataset.l)giGiay(+b.dataset.l);else if(b.dataset.x)phong(xem+ +b.dataset.x);else if(b.dataset.xem){if(!lat)phong(TH.indexOf(+b.dataset.xem))}
    else if("ve" in b.dataset)phong(-1);else AL.close()});
  AL.addEventListener("keydown",e=>{const d={ArrowLeft:-1,ArrowRight:1,PageUp:-1,PageDown:1}[e.key];if(d){e.preventDefault();di(d)}else if(e.key=="Escape"&&xem>=0){e.preventDefault();phong(-1)}});
  AL.addEventListener("cancel",e=>{if(xem>=0){e.preventDefault();phong(-1)}});
  let x0=null,y0=0,vuot=-1e9; // vuốt ngang trên điện thoại
  AL.addEventListener("pointerdown",e=>{if(e.pointerType!="mouse"&&e.isPrimary){x0=e.clientX;y0=e.clientY}else x0=null});
  AL.addEventListener("pointerup",e=>{if(x0==null)return;const d=e.clientX-x0;if(Math.abs(d)>45&&Math.abs(d)>Math.abs(e.clientY-y0)*1.4){vuot=performance.now();di(d<0?1:-1)}x0=null});
  AL.addEventListener("pointercancel",()=>x0=null);
  hai.addEventListener("change",()=>{if(A){lat?.finish();bay()}});
  AL.addEventListener("close",()=>{const id=A?.id;A=null;N=[];lat?.cancel?.();lat=null;xem=-1;AL.innerHTML="";TT.album=false;H.classList.remove("mo-album");$(`[data-id="${id}"]`)?.focus({preventScroll:true})});

  return t=>{
    A=t;N=[];P=["bia",...(t.so?.length?t.so:SO.tuXep(t.anh))];TH=[...new Set(P.flatMap(anhCua))];if(P.length%2)P.push(null);
    tr=0;xem=-1;
    AL.innerHTML=`<button class="dong">Đóng</button><div class="sach"><div class="mat trai"></div><div class="mat phai"></div><i class="vong"></i><div class="la" hidden><div class="mat truoc"><i class="toi"></i></div><div class="mat sau"><i class="toi"></i></div></div><div class="tren" hidden><i class="mo P"></i><i class="mo T"></i><i class="cat P"><i></i></i><i class="cat T"><i></i></i></div></div>
      <div class="alb-di"><button data-l="-1">← Trước</button><output class="alb-so" aria-live="polite"></output><button data-l="1">Sau →</button></div>
      <div class="xem" hidden><img alt=""><p></p><div><button data-x="-1">← Trước</button><output aria-live="polite"></output><button data-x="1">Sau →</button><button data-ve>Về album</button></div></div>`;
    AL.dataset.kieu=kieuCua(t);AL.classList.add("doi");Promise.race([khoHinh(kieuCua(t)),nghi(3500)]).then(()=>{if(A==t)AL.classList.remove("doi")});AL.setAttribute("aria-label","Album "+t.ten);bay();AL.showModal();H.classList.add("mo-album");o('[data-l="1"]').focus({preventScroll:true});
    setTimeout(()=>{if(AL.open)TT.album=true},700)}; // cuốn album che kín rồi thì cảnh 3D phía sau nghỉ
})();
