/* Tranh mẫu vẽ bằng code (không phải ảnh AI), chỉ để xem thử bố cục và hiệu ứng.
   Khi có tác phẩm thật: điền img trong du-lieu.js, tranh mẫu của mục đó tự bỏ. Xóa hẳn file này cũng được. */
const TRANH_MAU=(async()=>{
  await CHO.sang;await TRANH_SAN; // đã đăng tác phẩm thật thì không cần vẽ mẫu
  if(TRANH.every(t=>t.img||!t.ve))return;
  await new Promise(x=>{const l=document.createElement("link");l.rel="stylesheet";l.href="https://fonts.googleapis.com/css2?family=Cormorant:ital,wght@0,500;0,600;1,500&family=EB+Garamond:ital@0;1&display=swap";l.onload=l.onerror=x;document.head.append(l);setTimeout(x,4000)});await Promise.race([Promise.all(['500 100px "Cormorant"','600 100px "Cormorant"','italic 500 100px "Cormorant"','italic 40px "EB Garamond"','40px "EB Garamond"'].map(f=>document.fonts.load(f))).catch(()=>{}),new Promise(x=>setTimeout(x,2500))]);
  const TUA='"Cormorant","Palatino Linotype","Times New Roman",serif',THAN='"EB Garamond","Palatino Linotype","Times New Roman",serif',KEM="#f1e6e0",MUC="#171112";
  const ngau=s=>()=>(s=(s*1664525+1013904223)>>>0)/4294967296; // ngẫu nhiên nhưng lần nào vẽ cũng giống nhau
  const chu=(g,txt,x,y,co,mau,canh="left",kc=0)=>{g.font=co;g.fillStyle=mau;g.textAlign=canh;g.letterSpacing=kc+"px";g.fillText(txt,x,y);g.letterSpacing="0px"};
  const tron=(g,x,y,r,mau)=>{g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=mau;g.fill()};
  const VE={
    "dem-do"(g,w,h){g.fillStyle="#0d0909";g.fillRect(0,0,w,h);
      let q=g.createRadialGradient(500,560,250,500,560,700);q.addColorStop(0,"#5a0c1288");q.addColorStop(1,"#0d090900");g.fillStyle=q;g.fillRect(0,0,w,h);
      q=g.createLinearGradient(0,260,0,860);q.addColorStop(0,"#ef4a36");q.addColorStop(1,"#7d0a12");tron(g,500,560,300,q);
      g.fillStyle="#0d0909";for(let i=0;i<9;i++)g.fillRect(150,580+i*34,700,3+i*2.6);
      chu(g,"No. 01",70,110,`600 28px ${THAN}`,"#c9b4ad","left",8);chu(g,"Đêm Đỏ",62,1290,`500 200px ${TUA}`,KEM);
      g.fillStyle="#f1e6e055";g.fillRect(70,1335,860,1);chu(g,"triển lãm đồ họa · tháng ba",70,1395,`italic 40px ${THAN}`,"#c9b4ad")},
    "tinh-lang"(g,w,h){g.fillStyle="#eae2d8";g.fillRect(0,0,w,h);g.strokeStyle=MUC;
      for(let i=1;i<15;i++){g.lineWidth=i%4?2:7;g.beginPath();g.arc(0,h,i*78,-Math.PI/2,0);g.stroke()}
      tron(g,690,430,70,"#a3121d");chu(g,"Tuyển tập ảnh tĩnh",70,110,`italic 36px ${THAN}`,MUC);
      g.save();g.translate(930,1420);g.rotate(-Math.PI/2);chu(g,"Tĩnh Lặng",0,0,`500 160px ${TUA}`,MUC);g.restore()},
    "bong-toi"(g,w,h){g.fillStyle="#1c1514";g.fillRect(0,0,w,h);
      g.font=`500 1700px ${TUA}`;g.strokeStyle="#c81e2b";g.lineWidth=5;g.textAlign="left";g.strokeText("B",-150,1330);
      g.font=`500 1700px ${TUA}`;g.strokeStyle="#c81e2b44";g.lineWidth=2;g.strokeText("B",-120,1300);
      chu(g,"Bóng Tối",930,1330,`500 140px ${TUA}`,KEM,"right");chu(g,"một đêm kịch câm",930,1395,`italic 40px ${THAN}`,"#c9b4ad","right")},
    "hoi-am"(g,w,h){g.fillStyle="#b98a2e";g.fillRect(0,0,w,h);
      for(let y=25;y<1150;y+=50)for(let x=25;x<w;x+=50){const f=Math.max(0,1-Math.hypot(w-x,y)/1300)**1.4;if(f>.02)tron(g,x,y,25*f,"#1a1210")}
      chu(g,"Hồi Âm",60,1330,`600 210px ${TUA}`,"#1a1210");chu(g,"hòa nhạc thử nghiệm · đêm thứ bảy",66,1400,`italic 40px ${THAN}`,"#1a1210")},
    "bien-sau"(g,w,h){let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,"#2c5a8a");q.addColorStop(1,"#08121f");g.fillStyle=q;g.fillRect(0,0,w,h);
      tron(g,720,330,120,"#eae2d8");g.lineWidth=2;
      for(let k=0;k<37;k++){g.beginPath();for(let x=0;x<=w;x+=8){const y=620+k*22+Math.sin(x*.012+k*.5)*(10+k*1.2);x?g.lineTo(x,y):g.moveTo(x,y)}g.strokeStyle=`rgba(234,226,216,${.15+k*.022})`;g.stroke()}
      chu(g,"Biển Sâu",66,250,`500 170px ${TUA}`,KEM);chu(g,"tuyển tập ảnh dưới nước",72,315,`italic 38px ${THAN}`,"#cfdcea")},
    "mong"(g,w,h){g.fillStyle="#50305e";g.fillRect(0,0,w,h);g.lineWidth=2;
      for(let i=0;i<30;i++){const s=40+i*27;g.save();g.translate(500,620);g.rotate(i*.09);g.strokeStyle=`rgba(229,201,240,${.75-i*.02})`;g.strokeRect(-s/2,-s/2,s,s);g.restore()}
      chu(g,"Mộng",500,1300,`italic 500 230px ${TUA}`,KEM,"center");chu(g,"những giấc mơ lặp lại",500,1370,`italic 40px ${THAN}`,"#e5c9f0","center")},
    "rung-dem"(g,w,h){let q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,"#0e1c15");q.addColorStop(1,"#2d5140");g.fillStyle=q;g.fillRect(0,0,w,h);const r=ngau(7);
      for(let i=0;i<42;i++){const x=i*24+r()*10,c=400+r()*900;g.fillStyle=r()<.5?"#3b6a52":"#1d3a2b";g.fillRect(x,h-c,8+r()*10,c)}
      g.fillStyle="#eae2d8";for(let i=0;i<5;i++)g.fillRect(120+r()*760,400+r()*300,2,1100);
      chu(g,"Rừng Đêm",66,200,`500 160px ${TUA}`,KEM);chu(g,"phim ngắn · 18 phút",72,262,`italic 38px ${THAN}`,"#cfe0d4")},
    "tra-moc"(g,w,h){g.fillStyle="#eae2d8";g.fillRect(0,0,w,h);tron(g,500,430,260,MUC);
      g.beginPath();g.moveTo(500,265);g.bezierCurveTo(640,350,640,520,500,600);g.bezierCurveTo(360,520,360,350,500,265);g.fillStyle="#eae2d8";g.fill();
      g.strokeStyle=MUC;g.lineWidth=7;g.beginPath();g.moveTo(500,310);g.lineTo(500,640);g.stroke();
      chu(g,"TRÀ MỘC",500,850,`600 96px ${TUA}`,MUC,"center",14);chu(g,"trà và gỗ",500,915,`italic 40px ${THAN}`,MUC,"center")},
    "sao-do"(g,w,h){g.fillStyle="#a3121d";g.fillRect(0,0,w,h);g.beginPath();
      for(let i=0;i<16;i++){const a=i*Math.PI/8-Math.PI/2,r=i%2?105:265;g.lineTo(500+Math.cos(a)*r,440+Math.sin(a)*r)}g.closePath();g.fillStyle=KEM;g.fill();
      tron(g,500,440,48,"#a3121d");chu(g,"SAO ĐỎ",500,860,`600 104px ${TUA}`,KEM,"center",20)}
  };
  for(const t of TRANH){if(t.img||!VE[t.ve])continue;
    const c=document.createElement("canvas");c.width=1000;c.height=t.loai=="Logo"?1000:1500;const g=c.getContext("2d");VE[t.ve](g,c.width,c.height);
    const d=g.getImageData(0,0,c.width,c.height),r=ngau(t.id+1);for(let i=0;i<d.data.length;i+=4){const n=(r()-.5)*14;d.data[i]+=n;d.data[i+1]+=n;d.data[i+2]+=n}g.putImageData(d,0,0); // hạt in
    g.globalCompositeOperation="difference";chu(g,"MẪU",c.width-36,c.height-30,`600 24px ${THAN}`,"#808080","right",4);
    t.img=c.toDataURL("image/jpeg",.9)}
})();
