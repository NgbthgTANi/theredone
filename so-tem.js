/* Trang trong sổ album. Trang chính (album.js) và admin (dung-trang.js) dùng chung cách vẽ này nên xem trước giống hệt bên ngoài.
   Mỗi trang là tờ giấy rộng 100, cao 134, trên đó dán tự do: {d: 1 hoặc 2 nếu có dấu bưu điện (phải, trái), v: [món, món…]}, món sau nằm đè lên món trước.
   Một món có x, y (tâm), r (rộng), g (độ nghiêng) và:
   {k:"anh", i: số thứ tự ảnh, kieu: tem | in | bang} · {k:"chu", t: nội dung, c: cỡ chữ, kieu: thuong | tieu | may | giay} · {k:"o", h: cao}: ô chờ dán, khách không thấy.
   Cả danh sách trang nằm trong một mục {so:[…]} ở cuối cột anh. Album không có mục này thì tự xếp. Mục đó còn có thể ghi kieu: kiểu sổ. */
const SO=(()=>{
  const CAO=134,e=s=>String(s??"").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
  // mẫu xếp sẵn: từng ô là [trái, trên, rộng, cao] trên tờ giấy 100 x 134
  const BO={
    trang:{ten:"Trang trống",o:[]},
    mot:{ten:"Một ô lớn",o:[[0,4,100,122]]},
    chong:{ten:"Hai ô trên dưới",o:[[0,0,88,63],[12,68,88,63]]},
    sole:{ten:"Hai ô so le",o:[[0,0,60,72],[40,59,60,72]]},
    anhchu:{ten:"Ô lớn trên, ô nhỏ dưới",o:[[0,0,100,88],[4,94,92,37]]},
    chuanh:{ten:"Ô nhỏ trên, ô lớn dưới",o:[[4,0,92,32],[0,38,100,93]]},
    cot:{ten:"Hai cột",o:[[0,11,48,110],[52,11,48,110]]},
    ba:{ten:"Một lớn, hai nhỏ",o:[[0,0,100,75],[0,81,48,50],[52,81,48,50]]},
    bac:{ten:"Ba ô so le",o:[[0,0,58,56],[62,5,38,46],[14,62,86,69]]},
    bon:{ten:"Bốn ô",o:[[0,0,48,64],[52,0,48,64],[0,68,48,63],[52,68,48,63]]}};
  let dem=0;
  const dau=(n="",lop="")=>{const id="vong-tem-"+ ++dem;return`<svg class="dau-buu ${lop}" viewBox="0 0 210 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2"><circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="29"/>${[26,38,50,62,74].map(y=>`<path d="M98 ${y}q13-9 26 0t26 0 26 0 26 0"/>`).join("")}</g><path id="${id}" d="M50 85a35 35 0 1 1 .1 0" fill="none"/><text><textPath href="#${id}" startOffset="3%" textLength="200">REDONE • ALBUM ẢNH •</textPath></text><text class="so" x="50" y="58" text-anchor="middle">${n}</text></svg>`};
  const so=(v,min,max,mac)=>Number.isFinite(+v)&&v!==null&&v!==""?Math.min(max,Math.max(min,+v)):mac;
  const NGHIENG=[-1.9,1.5,-1.1,2.1,-1.6,1.2,-2.2];
  const ruot=(x,anh,sua)=>{
    if(x.k=="anh"){const a=anh[x.i];if(!a)return"";const chu=e(a.chu||""),kieu=["in","bang"].includes(x.kieu)?x.kieu:"tem",the=sua?"div":"button";
      return`<figure class="tem kieu-${kieu}" style="--tl:${+a.r||1}"><div class="bong-tem"><${the} class="dan"${sua?"":` data-xem="${+x.i}" aria-label="Xem lớn ảnh${chu?": "+chu:" "+(x.i+1)}"`}><img src="${e(a.xem||a.img)}" alt="${chu}" draggable="false"></${the}>${kieu=="bang"?'<i class="bang"></i><i class="bang"></i>':""}</div>${chu?`<figcaption>${chu}</figcaption>`:""}</figure>`}
    if(x.k=="chu"&&(x.t?.trim()||sua))return`<div class="o-chu kieu-${["tieu","may","giay"].includes(x.kieu)?x.kieu:"thuong"}" style="--c:${so(x.c,1.5,40,4.6)}">${e(x.t?.trim()||"Chữ của bạn")}</div>`;
    if(x.k=="o"&&sua)return`<div class="o-trong" style="height:${so(x.h,5,CAO,40)}cqw">+</div>`;
    return""};
  const vitri=x=>`--x:${so(x.x,-10,110,50)};--y:${so(x.y,-10,CAO+10,CAO/2)};--rg:${so(x.r,4,140,50)};--g:${so(x.g,-360,360,0)}`;
  // sua: true thì vẽ để sửa trong admin (có ô chờ, không bấm xem lớn)
  const ve=(p,n,anh,sua)=>`<div class="bo-tem tu-do"><div class="to">${(p.v||[]).map((x,j)=>{const r=x&&ruot(x,anh,sua);return r?`<div class="mon" data-j="${j}" style="${vitri(x)}">${r}</div>`:""}).join("")}${p.d?dau(n,p.d==2?"ben-trai":""):""}</div></div><i class="so-tr">${n}</i>`;
  // đặt một tấm ảnh vừa khít vào ô [trái, trên, rộng, cao]
  const vuaAnh=([l,t,w,h],a,g=0)=>{const vien=6,r=Math.max(12,Math.min(w,(h-(a.chu?13:0)-vien)*(+a.r||1)+vien));return{x:l+w/2,y:t+h/2,r:Math.round(r*10)/10,g}};
  const oCho=([l,t,w,h])=>({k:"o",x:l+w/2,y:t+h/2,r:w,h,g:0});
  // tự xếp 2, 2 rồi 1 con tem mỗi trang; lẻ trang thì tách một cặp ra để không có trang trắng
  function tuXep(anh,them){const G=[];for(let i=0,k=0;i<anh.length;k++){const n=k%3==2?1:2;G.push(anh.slice(i,i+n).map((_,j)=>i+j));i+=n}
    if(!them&&G.length%2==0){const c=G.findLastIndex(x=>x.length==2);if(c>=0)G.splice(c,1,[G[c][0]],[G[c][1]])}
    return G.map((x,t)=>{const bo=x.length<2?"mot":x.every(k=>(anh[k].r||1)<.95)?"sole":"chong";return{d:bo=="mot"?1:2,v:x.map((i,j)=>({k:"anh",i,kieu:"tem",...vuaAnh(BO[bo].o[j],anh[i],NGHIENG[(t*2+j)%7])}))}})}
  const KIEU={"":"Giấy kraft",vong:"Vòng bấm",da:"Da đỏ",thao:"Bản thảo cổ",den:"Giấy đen"}; // kiểu sổ, hình dáng nằm ở album.css
  return{KIEU,CAO,BO,ve,dau,tuXep,vuaAnh,oCho}})();
