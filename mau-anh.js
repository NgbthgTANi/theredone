/* Tự nhận màu từ ảnh, chạy ngay trong trình duyệt. nhanMau(blob) trả về {mau: nhóm màu để lọc, màu chính đứng đầu; ma: các mã màu chủ đạo kèm tỉ lệ} */
async function nhanMau(blob){
  const bm=await createImageBitmap(blob),k=Math.min(1,96/Math.max(bm.width,bm.height)),c=document.createElement("canvas");
  c.width=Math.max(1,Math.round(bm.width*k));c.height=Math.max(1,Math.round(bm.height*k));const g=c.getContext("2d",{willReadFrequently:true});g.imageSmoothingQuality="high";g.drawImage(bm,0,0,c.width,c.height);bm.close();
  const d=g.getImageData(0,0,c.width,c.height).data,P=[],tl=x=>(x/=255)<=.04045?x/12.92:((x+.055)/1.055)**2.4;
  for(let i=0;i<d.length;i+=4){if(d[i+3]<128)continue;const r=tl(d[i]),v=tl(d[i+1]),b=tl(d[i+2]), // sang OKLab, gần với cách mắt người thấy màu
      l=Math.cbrt(.4122*r+.5363*v+.0515*b),m=Math.cbrt(.2119*r+.6807*v+.1074*b),s=Math.cbrt(.0883*r+.2817*v+.63*b);
    P.push([.2105*l+.7936*m-.0041*s,1.978*l-2.4286*m+.4506*s,.0259*l+.7828*m-.8087*s,d[i],d[i+1],d[i+2]])}
  if(!P.length)return{mau:[],ma:[]};
  // nhóm màu để lọc: màu tươi được tính nặng hơn nền xám, đen
  const D={do:0,den:0,trang:0,vang:0,lam:0,luc:0,tim:0};let xam=0,A=0,B=0,n=0;
  const nhom=h=>h<52||h>=350?"do":h<107?"vang":h<185?"luc":h<285?"lam":"tim";
  for(const[L,a,b]of P){const C=Math.hypot(a,b),h=(Math.atan2(b,a)*180/Math.PI+360)%360;
    if(C<.035||L<.2){if(L>.12&&L<.75){A+=a;B+=b;n++}if(L<.42)D.den++;else if(L>.8)D.trang++;else xam++;continue}
    const w=.6+C*9*Math.min(1,L*2);if(h>172&&h<215){D.luc+=w/2;D.lam+=w/2}else D[nhom(h)]+=w} // xanh cổ vịt tính cho cả lam lẫn lá
  const tuoi=["do","vang","luc","lam","tim"].sort((x,y)=>D[y]-D[x]),tong=Object.values(D).reduce((x,y)=>x+y,xam),ti=k=>D[k]/tong;
  const chinh=ti(tuoi[0])>.12?tuoi[0]:D.den>=D.trang?"den":"trang";
  const mau=[chinh,...Object.keys(D).filter(k=>k!=chinh&&ti(k)>(k=="den"||k=="trang"?.3:.2)).sort((x,y)=>D[y]-D[x])].slice(0,3);
  if((chinh=="den"||chinh=="trang")&&n>P.length*.15&&Math.hypot(A,B)/n>.006){const k=nhom((Math.atan2(B,A)*180/Math.PI+360)%360);if(!mau.includes(k))mau.splice(1,0,k);mau.length=Math.min(3,mau.length)} // ảnh tối nhưng ám một màu thì thêm màu đó làm màu phụ
  // mã màu chủ đạo: gom điểm ảnh giống nhau thành 5 cụm
  const xa=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2*2+(p[2]-q[2])**2*2,T=[P[P.length>>1]];
  while(T.length<5){let x=null,y=-1;for(let i=0;i<P.length;i+=3){const e=Math.min(...T.map(t=>xa(P[i],t)));if(e>y){y=e;x=P[i]}}if(y<.002)break;T.push(x)}
  let G;for(let v=0;v<10;v++){G=T.map(()=>[0,0,0,0,0,0,0]);for(const p of P){let j=0,e=9;T.forEach((t,i)=>{const z=xa(p,t);if(z<e){e=z;j=i}});for(let i=0;i<6;i++)G[j][i]+=p[i];G[j][6]++}
    G.forEach((o,i)=>{if(o[6])T[i]=o.slice(0,6).map(x=>x/o[6])})}
  const ma=G.map((o,i)=>({ma:"#"+T[i].slice(3).map(x=>Math.round(x).toString(16).padStart(2,"0")).join("").toUpperCase(),ti:Math.round(o[6]/P.length*100)})).filter(x=>x.ti>1).sort((x,y)=>y.ti-x.ti);
  return{mau,ma}}
