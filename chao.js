/* Trang lời chào, nằm giữa tên trang và tranh đầu tiên. Khung hoa vẽ nét tay bằng SVG, tính theo đúng cỡ màn hình nên không méo.
   Chữ trong trang nằm ở index.html, phần #chao. Màu nền là chao trong mau.js. */
(()=>{
  const C=$("#chao"),K=C.querySelector(".chao-khung"),nen=$("#chao-nen");
  TRANH_SAN.then(()=>{$("#chao-vao").textContent=`Xem ${TRANH.length} tác phẩm`});
  $("#chao-vao").addEventListener("click",()=>den(DAU,true));
  // Nền giấy phủ dần lên cảnh 3D khi cuộn tới, rút đi khi cuộn qua
  const phu=()=>{const d=Math.abs(scrollY/$("#dau").offsetHeight-1),o=TT.tuong?0:Math.max(0,Math.min(1,1.75-d*2.4));nen.style.opacity=o;nen.style.visibility=o?"visible":"hidden";H.classList.toggle("o-chao",o>.5)};
  addEventListener("scroll",phu,{passive:true});$("#nut-tuong").addEventListener("click",phu);

  function ve(){
    const W=K.clientWidth,Hh=K.clientHeight;if(!W||!Hh)return;
    let hat=77;const ng=()=>(hat=(hat*1664525+1013904223)>>>0)/4294967296,rung=a=>(ng()-.5)*2*a,s=v=>v.toFixed(1);
    const nho=W<560,A=nho?15:24,c=nho?56:104,c1=c*1.12,Rg=c*.78,Tg=c*.55,buoc=nho?92:138,le=A+8,x0=le,y0=le,x1=W-le,y1=Hh-le;
    const tron=(P,kin)=>{const n=P.length,o=i=>P[kin?(i+n)%n:Math.max(0,Math.min(n-1,i))];let d=`M${s(P[0][0])} ${s(P[0][1])}`; // nối các điểm thành đường cong mềm
      for(let i=0;i<(kin?n:n-1);i++){const[a,b,e,f]=[o(i-1),o(i),o(i+1),o(i+2)];d+=`C${s(b[0]+(e[0]-a[0])/6)} ${s(b[1]+(e[1]-a[1])/6)} ${s(e[0]-(f[0]-b[0])/6)} ${s(e[1]-(f[1]-b[1])/6)} ${s(e[0])} ${s(e[1])}`}return d};
    // Bốn cạnh: gốc, hướng đi, hướng ra ngoài, chiều dài. Mỗi cạnh là số lẻ các múi, hai góc là hai múi lớn
    const canh=[[x0,y0,1,0,0,-1,x1-x0],[x1,y0,0,1,1,0,y1-y0],[x1,y1,-1,0,0,1,x1-x0],[x0,y1,0,-1,-1,0,y1-y0]],vien=[],quat=[],hoa=[],la=[],cham=[];
    const vao=e=>(t,ra)=>[e[0]+e[2]*t+e[4]*ra,e[1]+e[3]*t+e[5]*ra];
    canh.forEach((e,k)=>{const q=vao(e),L=e[6]-2*c1;let m=Math.max(1,Math.round(L/buoc));if(!(m%2))m++;const b=L/m;
      const goc=(a,cuoi)=>{const t=Tg+Rg*Math.sin(a);return q(cuoi?e[6]-t:t,Rg*Math.cos(a)-Tg)}; // góc là một cung tròn lớn
      vien.push(goc(-.38),goc(.05),goc(.5),q(c1,-A*.3));
      for(let i=0;i<m;i++){const t=c1+i*b,cao=i%2==(m>1&&(m>>1)%2?1:0)?1:.62;vien.push(q(t+b*.2,A*.45*cao),q(t+b*.5,A*cao),q(t+b*.8,A*.45*cao),q(t+b,-A*.28));
        if(cao==1)quat.push([q(t+b*.5,-c*.5),e[4],e[5],1.05,b*.62]);hoa.push([q(t+b*.5,-c*.52),e[4],e[5]])}
      vien.push(goc(.5,1),goc(.05,1),goc(-.38,1),goc(-Math.PI/4,1));
      const n=canh[(k+3)%4],hx=(e[4]+n[4])/Math.SQRT2,hy=(e[5]+n[5])/Math.SQRT2,g=[e[0]-(e[4]+n[4])*c*.62,e[1]-(e[5]+n[5])*c*.62];quat.push([g,hx,hy,1.15,c*1.5]);hoa.push([g,hx,hy]);
      // dây leo chạy dọc cạnh, uốn nhẹ giữa các bông hoa, mỗi khoảng có một cặp lá
      const moc=[c*.62,...Array.from({length:m},(_,i)=>c1+(i+.5)*b),e[6]-c*.62];
      for(let i=0;i<moc.length-1;i++){const a=moc[i]+11,z=moc[i+1]-11,o0=i?-c*.52:-c*.62,o1=i<moc.length-2?-c*.52:-c*.62,u=(i%2?1:-1)*A*.3,P=[0,.25,.5,.75,1].map(f=>q(a+(z-a)*f+rung(1),o0+(o1-o0)*f+Math.sin(f*Math.PI*2)*u+rung(1.2)));
        la.push([tron(P),"day"]);for(const f of[.36,.64]){const G=P[f<.5?1:3],h=q(0,0),v=q(1,0),goc=Math.atan2(v[1]-h[1],v[0]-h[0])+(f<.5?1:-1)*.75*(i%2?1:-1)+(f<.5?0:Math.PI),r=nho?10:15,x=G[0]+Math.cos(goc)*r,y=G[1]+Math.sin(goc)*r,nx=-Math.sin(goc)*r*.36,ny=Math.cos(goc)*r*.36,mx=(G[0]+x)/2,my=(G[1]+y)/2;
          la.push([`M${s(G[0])} ${s(G[1])}Q${s(mx+nx)} ${s(my+ny)} ${s(x)} ${s(y)}Q${s(mx-nx)} ${s(my-ny)} ${s(G[0])} ${s(G[1])}`,"la"])}
        const D=q((a+z)/2,(o0+o1)/2-A*.95);for(let j=0;j<3;j++)cham.push([D[0]+[-5,5,0][j]*e[2]+[0,0,6][j]*e[4]+rung(1.5),D[1]+[-5,5,0][j]*e[3]+[0,0,6][j]*e[5]+rung(1.5)])}
    });
    let net="";for(let k=0;k<3;k++)net+=`<path pathLength="1" class="vien" style="--k:${k}" stroke-width="${[2.6,1.7,1.5][k]}" d="${tron(vien.map(([x,y])=>[x+rung(k?2.4:.8)+(k==2?1.5:0),y+rung(k?2.4:.8)]),true)}"/>`;
    // nan quạt ở các múi lớn: từ tâm tỏa ra, dừng sát đường viền
    const mau=document.createElementNS("http://www.w3.org/2000/svg","path");mau.setAttribute("d",tron(vien,true));const T=mau.getTotalLength(),V=Array.from({length:700},(_,i)=>{const p=mau.getPointAtLength(T*i/700);return[p.x,p.y]});let i=0;
    for(const[g,hx,hy,mo,tam]of quat){const goc=Math.atan2(hy,hx),n=nho?13:21,gan=V.filter(p=>Math.hypot(p[0]-g[0],p[1]-g[1])<tam*1.25);let d="";
      for(let j=0;j<n;j++){const a=goc+mo*((j/(n-1))*2-1)+rung(.02);let r=0,sai=.12;for(const p of gan){const x=Math.abs(Math.atan2(Math.sin(Math.atan2(p[1]-g[1],p[0]-g[0])-a),Math.cos(Math.atan2(p[1]-g[1],p[0]-g[0])-a)));if(x<sai){sai=x;r=Math.hypot(p[0]-g[0],p[1]-g[1])}}
        if(!r)continue;const r1=r-6-ng()*5,r0=Math.max(nho?14:21,r*(.4+ng()*.14+(j%2?.12:0)));if(r1-r0>5)d+=`M${s(g[0]+Math.cos(a)*r0)} ${s(g[1]+Math.sin(a)*r0)}L${s(g[0]+Math.cos(a+rung(.015))*r1)} ${s(g[1]+Math.sin(a+rung(.015))*r1)}`}
      net+=`<path class="hien" style="--i:${i++}" stroke-width="1.7" d="${d}"/>`}
    i=0;for(const[d,l]of la)net+=`<path class="hien" style="--i:${i++}" stroke-width="${l=="day"?1.8:1.6}" d="${d}"/>`;
    i=0;for(const[[x,y],hx,hy]of hoa){const goc=Math.atan2(hy,hx),r=nho?8:11.5;let d="";
      for(const a of[0,2.15,-2.15]){const g=goc+a+rung(.12),q=(f,w)=>s(x+Math.cos(g)*r*f-Math.sin(g)*r*w)+" "+s(y+Math.sin(g)*r*f+Math.cos(g)*r*w);d+=`M${q(.05,0)}C${q(.45,.72)} ${q(1.35,.62)} ${q(1.25,.02)}C${q(1.35,-.6)} ${q(.5,-.74)} ${q(.05,0)}`}
      net+=`<path class="hien" style="--i:${i++}" stroke-width="2" d="${d}"/>`}
    net+=`<path class="hien" style="--i:9" stroke-width="3.4" d="${cham.map(([x,y])=>`M${s(x)} ${s(y)}h.1`).join("")}"/>`;
    K.innerHTML=`<svg viewBox="0 0 ${W} ${Hh}" aria-hidden="true"><defs><filter id="net-tay" x="0" y="0" width="100%" height="100%" filterUnits="objectBoundingBox"><feTurbulence type="fractalNoise" baseFrequency=".055" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="4.5" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#net-tay)">${net}</g></svg>`}
  let hen;new ResizeObserver(()=>{clearTimeout(hen);hen=setTimeout(ve,K.firstChild?160:0)}).observe(K);
  new IntersectionObserver(d=>d.forEach(x=>C.classList.toggle("thay",x.isIntersecting)),{threshold:.35}).observe(C);phu();
})();
