/* Căn phòng 3D, dùng Three.js tải từ mạng. Không có mạng hoặc máy không hỗ trợ thì trang tự dùng bản phẳng.
   Trình duyệt cấm đưa ảnh vào 3D khi mở file trực tiếp, nên khi đã có ảnh thật phải xem qua link web. */
(async()=>{
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const chu=PHONG.then(()=>Promise.race([Promise.all([document.fonts.load('500 200px "Cormorant"'),document.fonts.load('italic 30px "EB Garamond"')]).catch(()=>{}),new Promise(x=>setTimeout(x,2500))]));
  chu.then(()=>CHO.them(10));let T,r;
  const BA="https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.min.js";document.head.append(Object.assign(document.createElement("link"),{rel:"preload",as:"script",crossOrigin:"anonymous",href:BA}));
  try{
    await CHO.sang;T=await import(BA); // tải sẵn, nhưng chỉ chạy sau cú va để màn chờ không khựng
    r=new T.WebGLRenderer({antialias:true,powerPreference:"high-performance"});
  }catch(e){return}
  CHO.them(30);await chu;await TRANH_MAU;CHO.them(20);
  if(location.protocol=="file:"&&TRANH.some(t=>t.img&&!t.img.startsWith("data:")))return;
  // Hiệu ứng ảo trên tranh và chữ: tan ra, hiện lại với viền đỏ cháy, nhòe màu và gợn sóng khi bay nhanh
  const UT={value:0},UTOC={value:0},KHAI=`uniform float uLo,uT,uToc;uniform vec2 uSc,uGl;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}`,TAN=`vec2 uv=vMapUv;uv.x+=sin(uv.y*18.+uT*3.)*uToc*.007;float o=uToc*.014;
vec4 c=texture2D(map,uv);c.r=texture2D(map,uv+vec2(o,0)).r;c.b=texture2D(map,uv-vec2(o,0)).b;
float n=nz(vMapUv*uSc)*.62+nz(vMapUv*uSc*3.7)*.38,e=n-(1.-uLo)*1.16+.08;if(e<0.)discard;
c.rgb+=vec3(1.,.28,.12)*smoothstep(.08,.0,e)*2.2*c.a;
c.rgb+=vec3(1.,.93,.85)*uGl.y*((1.-smoothstep(0.,.17,abs(vMapUv.x*.8+vMapUv.y*.6-uGl.x)))*.7+(1.-smoothstep(0.,.035,abs(vMapUv.x*.8+vMapUv.y*.6-uGl.x-.11)))*.6)*c.a;diffuseColor*=c;`;
  const ao=(mat,sc)=>{const u={uLo:{value:0},uGl:{value:new T.Vector2()},uSc:{value:new T.Vector2(...sc)},uT:UT,uToc:UTOC};mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\n"+KHAI).replace("#include <map_fragment>",TAN)};mat.customProgramCacheKey=()=>"ao";return u};

  const s=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.05,90),NEN=new T.Color("#0b0707"),K=Math.tan(Math.PI/9),CACH=8,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  s.background=NEN; s.fog=new T.Fog(NEN,11,30);
  const kep=x=>Math.min(1,Math.max(0,x)),mem=x=>(x=kep(x),x*x*(3-2*x)),tron=(a,b,t)=>a+(b-a)*t;
  const vai=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;return x};

  // Quầng sáng đỏ và luồng đèn, vẽ từng điểm có pha nhiễu để không bị sọc
  const sang=(f,mau)=>new T.MeshBasicMaterial({map:vai(256,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=f(x/w*2-1,y/h)*255+(Math.random()-.5)*3,i=(y*w+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)}),color:mau,transparent:true,blending:T.AdditiveBlending,depthWrite:false,fog:false});
  const mQuang=sang((x,y)=>Math.pow(kep(1-Math.hypot(x,y*2-1)),1.6),"#a01420"),mDen=sang((x,y)=>{const w=.14+y*.8;return mem(1-Math.abs(x)/w)*(1-mem((y-.35)/.65))*.5*mem(y*9)},"#ffb9a0");
  const quang=new T.Mesh(new T.PlaneGeometry(13,9),mQuang),chum=new T.Mesh(new T.PlaneGeometry(5,6.5),mDen);
  // vẽ trước tranh để không bao giờ ám màu lên tác phẩm
  quang.renderOrder=1; chum.renderOrder=2; mQuang.depthTest=mDen.depthTest=false; s.add(quang,chum);
  // Sàn như sơn mài đen: bóng là bản lật ngược nằm dưới một lớp sàn mờ
  const san=new T.Mesh(new T.PlaneGeometry(120,400).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:NEN,transparent:true,opacity:.82,depthWrite:false})); s.add(san);
  // Khói đỏ trôi sát sàn, cuộn mạnh hơn khi lướt nhanh
  const mKhoi=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{uT:UT,uToc:UTOC,uCz:{value:0},uAn:{value:1}},
    vertexShader:"varying vec2 vW;void main(){vec4 p=modelMatrix*vec4(position,1.);vW=p.xz;gl_Position=projectionMatrix*viewMatrix*p;}",
    fragmentShader:`uniform float uT,uToc,uCz,uAn;varying vec2 vW;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
float fb(vec2 p){float v=0.,a=.5;for(int i=0;i<3;i++){v+=a*nz(p);p=p*2.03+vec2(1.7,9.2);a*=.5;}return v;}
void main(){vec2 p=vW*vec2(.24,.17);float t=uT*.06;
  vec2 w=vec2(fb(p+vec2(0.,t)),fb(p+vec2(5.2,1.3)-t*.8));
  float f=fb(p+w*(1.7+uToc*3.)+vec2(t*.7,-t));
  float d=uCz-vW.y,mo=smoothstep(.3,3.5,d)*(1.-smoothstep(13.,28.,d))*(1.-smoothstep(8.,18.,abs(vW.x)));
  float a=smoothstep(.45,.9,f)*mo*uAn*(.6+uToc*.6);
  gl_FragColor=vec4(mix(vec3(.55,.03,.05),vec3(1.,.32,.22),smoothstep(.62,.95,f))*a*.38,1.);}`});
  const khoi=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),mKhoi);khoi.renderOrder=1;khoi.frustumCulled=false;s.add(khoi);
  // Trời sao: sao gần trôi quanh lối đi, khi cuộn thì kéo thành vệt theo tốc độ; sao xa là bầu trời phía sau
  const tron32=vai(32,32,g=>{const d=g.createRadialGradient(16,16,0,16,16,16);d.addColorStop(0,"#fff");d.addColorStop(.25,"#ffffff80");d.addColorStop(1,"#000");g.fillStyle=d;g.fillRect(0,0,32,32)});
  const N=innerWidth<800?900:1600,DAI=64,S0=new Float32Array(N*3),SM=new Float32Array(N*3),SN=new Float32Array(N*2);
  for(let i=0;i<N;i++){let x,y;do{x=(Math.random()-.5)*30;y=Math.random()*12-1.4}while(Math.abs(x)<2.6&&y<3.4); // chừa chỗ cho tranh
    S0.set([x,y,-Math.random()*DAI],i*3);const d=Math.random()<.16,b=.5+Math.random()**3*.9;SM.set(d?[b,b*.42,b*.38]:[b,b*.93,b*.86],i*3);SN.set([1+Math.random()*3,Math.random()*7],i*2)}
  const vS=new Float32Array(N*3),mS=new Float32Array(N*3),vV=new Float32Array(N*6),mV=new Float32Array(N*6);
  const gS=new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(vS,3)).setAttribute("color",new T.BufferAttribute(mS,3));
  const gV=new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(vV,3)).setAttribute("color",new T.BufferAttribute(mV,3));
  const phu={transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true};
  const sao=new T.Points(gS,new T.PointsMaterial({...phu,size:.09,map:tron32})),vet=new T.LineSegments(gV,new T.LineBasicMaterial(phu));
  sao.frustumCulled=vet.frustumCulled=false;s.add(sao,vet);
  const M=innerWidth<800?1600:2600,tr=new Float32Array(M*3),mt=new Float32Array(M*3); // bầu trời xa, đi theo máy quay
  for(let i=0;i<M;i++){const a=Math.random()*Math.PI*2,c=Math.random()*.9-.25,r=48,k=Math.sqrt(1-c*c),b=.3+Math.random()**3*.7;tr.set([Math.cos(a)*k*r,c*r,Math.sin(a)*k*r-14],i*3);mt.set([b,b*.9,b*.85],i*3)}
  const troi=new T.Points(new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(tr,3)).setAttribute("color",new T.BufferAttribute(mt,3)),new T.PointsMaterial({...phu,size:innerWidth<800?2.6:3.2,map:tron32,fog:false,sizeAttenuation:false}));
  troi.renderOrder=-3;troi.frustumCulled=false;s.add(troi);
  const truocCam=V(),vCam=V();let coTruoc=false;
  const veSao=(luc,dt)=>{
    if(coTruoc&&dt>0)vCam.lerp(q.subVectors(cam.position,truocCam).divideScalar(dt),1-Math.exp(-dt*12));truocCam.copy(cam.position);coTruoc=true;
    const bu=TT.bung?kep((performance.now()-TT.bung)/1100):1,xung=Math.sin(bu*Math.PI)*(1-bu*.4); // tìm kiếm: lao vút tới kết quả
    const k=.055,vx=vCam.x*k,vy=vCam.y*k,vz=vCam.z*k-xung*3.2,dai=Math.hypot(vx,vy,vz),gioi=dai>5?5/dai:1,ln=Math.min(1,dai*4),t=luc/1000,cz=cam.position.z+5;
    for(let i=0;i<N;i++){const a=i*3,x=S0[a],y=S0[a+1],z=cz-(((cz-S0[a+2])%DAI)+DAI)%DAI,nh=.55+.45*Math.sin(t*SN[i*2]+SN[i*2+1]);
      vS[a]=x;vS[a+1]=y;vS[a+2]=z;const r=SM[a]*nh,g=SM[a+1]*nh,b=SM[a+2]*nh;mS[a]=r;mS[a+1]=g;mS[a+2]=b;
      const c=i*6;vV[c]=x;vV[c+1]=y;vV[c+2]=z;vV[c+3]=x+vx*gioi;vV[c+4]=y+vy*gioi;vV[c+5]=z+vz*gioi;
      mV[c]=r*ln;mV[c+1]=g*ln;mV[c+2]=b*ln;mV[c+3]=mV[c+4]=mV[c+5]=0}
    gS.attributes.position.needsUpdate=gS.attributes.color.needsUpdate=gV.attributes.position.needsUpdate=gV.attributes.color.needsUpdate=true;
    vet.visible=ln>.01;troi.position.copy(cam.position);
    const tc=Math.max(Math.min(1,vCam.length()/26),xung*.85);UTOC.value=tc;UT.value=t;cam.fov=40+tc*15;cam.updateProjectionMatrix(); // bay nhanh thì ống kính rộng ra
    // Sao băng thỉnh thoảng vụt qua khi đang đứng yên
    if(t>bang.lan&&tc<.05){bang.t=t;bang.lan=t+4+Math.random()*7;bang.p.set((Math.random()-.5)*50,10+Math.random()*12,-42);bang.d.set((Math.random()<.5?-1:1)*(.7+Math.random()*.3),-.3-Math.random()*.3,0).normalize().multiplyScalar(48)}
    const bt=t-bang.t,bs=bt>0&&bt<.9;sb.visible=bs;if(bs){const a=sb.geometry.attributes.position.array,h=q.copy(bang.p).addScaledVector(bang.d,bt);a.set([h.x,h.y,h.z,h.x-bang.d.x*.2,h.y-bang.d.y*.2,h.z],0);sb.geometry.attributes.position.needsUpdate=true;sb.material.opacity=Math.sin(Math.PI*bt/.9);sb.position.copy(cam.position)}};
  const sb=new T.LineSegments(new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(new Float32Array(6),3)).setAttribute("color",new T.BufferAttribute(new Float32Array([1,.95,.9,0,0,0]),3)),new T.LineBasicMaterial({...phu,fog:false}));
  sb.frustumCulled=false;s.add(sb);const bang={t:-9,lan:3,p:V(),d:V()};
  // Tro tàn: bay lên từ tranh đang cháy tan
  const P=innerWidth<800?500:900,tro=new Float32Array(P*3),troV=new Float32Array(P*3),troS=new Float32Array(P),troL=new Float32Array(P),troC=new Float32Array(P*3);let troI=0;
  const gTro=new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(tro,3)).setAttribute("color",new T.BufferAttribute(troC,3));
  const diemTro=new T.Points(gTro,new T.PointsMaterial({...phu,size:.07,map:tron32}));diemTro.frustumCulled=false;diemTro.renderOrder=4;s.add(diemTro);
  const phun=(m,k)=>{for(let i=0;i<k;i++){const j=troI=(troI+1)%P,a=j*3;q.set((Math.random()-.5)*m.w*m.m.scale.x,(Math.random()-.5)*m.h*m.m.scale.y,.06);m.m.localToWorld(q);
    tro[a]=q.x;tro[a+1]=q.y;tro[a+2]=q.z;troV[a]=(Math.random()-.5)*.6;troV[a+1]=.2+Math.random()*.9;troV[a+2]=(Math.random()-.5)*.6;troS[j]=troL[j]=1.2+Math.random()*1.8}};
  const veTro=(dt,t)=>{for(let j=0;j<P;j++){const a=j*3;if(troS[j]<=0){troC[a]=troC[a+1]=troC[a+2]=0;continue}troS[j]-=dt;const c=Math.max(0,troS[j]/troL[j]),f=Math.min(1,(1-c)*8)*c;
      troV[a]+=Math.sin(t*2.3+j)*dt*.5;troV[a+1]+=dt*.45;tro[a]+=troV[a]*dt;tro[a+1]+=troV[a+1]*dt;tro[a+2]+=troV[a+2]*dt;
      troC[a]=f;troC[a+1]=f*(.22+.45*c*c);troC[a+2]=f*.1*c}
    gTro.attributes.position.needsUpdate=gTro.attributes.color.needsUpdate=true};
  // Tên web
  const mTen=new T.MeshBasicMaterial({map:vai(2048,560,(g,w,h)=>{g.fillStyle="#f1e6e0";g.textAlign="center";g.textBaseline="alphabetic";let c=440;do g.font=`500 ${c-=8}px "Cormorant","Palatino Linotype","Times New Roman",serif`;while(g.measureText("TheRedOne").width>w*.96);g.fillText("TheRedOne",w/2,h*.8)}),transparent:true,depthWrite:false});
  const uTen=ao(mTen,[33,9]),ten=new T.Mesh(new T.PlaneGeometry(1,560/2048),mTen),tenSoi=new T.Mesh(ten.geometry,mTen); ten.renderOrder=5;tenSoi.renderOrder=-2;s.add(ten,tenSoi);

  const khungTrong=t=>vai(1024,t.loai=="Logo"?1024:1536,(g,w,h)=>{ // khung trống có dấu cắt như bản in
    g.fillStyle=MAU[t.mau[0]][1];g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle=t.mau[0]=="trang"?"#2a1416":"#f1e6e0";g.globalAlpha=.5;g.lineWidth=2;g.beginPath();
    for(const x of[60,w-60])for(const y of[60,h-60]){g.moveTo(x-30,y);g.lineTo(x+30,y);g.moveTo(x,y-30);g.lineTo(x,y+30)}g.stroke();
    g.globalAlpha=1;g.font='italic 54px "EB Garamond","Palatino Linotype",serif';g.textAlign="center";g.fillText("Ảnh "+t.loai.toLowerCase(),w/2,h/2)});
  let t0=Infinity;CHO.mo.then(()=>t0=performance.now()); // chữ chỉ bắt đầu hiện khi màn chờ mở ra
  const tai=[],mon=TRANH.map((t,i)=>{
    const w=t.loai=="Logo"?2.3:2,h=t.loai=="Logo"?2.3:3,mat=new T.MeshBasicMaterial({map:khungTrong(t),transparent:true}),mep=new T.MeshBasicMaterial({color:"#3a1418",transparent:true}),g=new T.Group(),m=new T.Mesh(new T.BoxGeometry(w,h,.08),[mep,mep,mep,mep,mat,mep]),soi=new T.Group(),ms=m.clone(); m.renderOrder=3; ms.renderOrder=-1;
    g.add(m);soi.add(ms);s.add(g,soi);
    if(t.img)tai.push(new T.TextureLoader().loadAsync(t.img).then(x=>{x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;mat.map.dispose();mat.map=x;const q=x.image.width/x.image.height/(w/h);m.scale.set(Math.min(1,q),Math.min(1,1/q),1);ms.scale.copy(m.scale)}).catch(()=>{}).then(()=>CHO.them(20/TRANH.length)));
    const u=ao(mat,t.loai=="Logo"?[8,8]:[6,9]);
    return{t,w,h,g,m,soi,ms,mat,mep,u,o:i+1,an:0,sg:0,to:1,lo:0,nx:0,ny:0,gn:0,tich:0}});

  let rong,dist,lech,cao,net=Math.min(devicePixelRatio,1.75);
  const co=()=>{const a=innerWidth/innerHeight;r.setPixelRatio(net);r.setSize(innerWidth,innerHeight);cam.aspect=a;cam.updateProjectionMatrix();
    rong=innerWidth>1000&&a>1.2;dist=rong?6.3:Math.max(3/.48/2/K,2/.64/a/2/K);lech=rong?dist*K*a*.4:0;cao=rong?.1:dist*K*.24;san.material.opacity=rong?.82:.9};
  addEventListener("resize",co);co();
  let mx=0,my=0,tx=0,ty=0;addEventListener("pointermove",e=>{if(e.pointerType=="mouse"){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}});
  let goc0=null;addEventListener("deviceorientation",e=>{if(e.beta==null||matchMedia("(pointer:fine)").matches)return;goc0??=e.beta; // điện thoại: nghiêng máy thì tranh nghiêng theo
    tx=Math.max(-.5,Math.min(.5,e.gamma/50));ty=Math.max(-.5,Math.min(.5,(e.beta-goc0)/50))});

  // Xếp tất cả thành một bức tường vừa màn hình
  const oTuong=(j,n,h)=>{const z=9,a=innerWidth/innerHeight,W=z*K*2*a*.92,Hg=z*K*2*(rong?.72:.7);let c=1,tl=0;
    for(let k=1;k<=n;k++){const x=Math.min(W/k/2.45,Hg/Math.ceil(n/k)/3.6);if(x>tl){tl=x;c=k}}tl=Math.min(tl,1.15);
    const hang=Math.ceil(n/c),h0=Math.floor(j/c),trong=h0==hang-1?n-c*(hang-1):c,x=(j%c-(trong-1)/2)*2.45*tl*(rong?Math.min(1.25,W/c/2.45/tl):1);
    return{x,y:((hang-1)/2-h0)*3.6*tl+.1-(3-h)/2*tl,z:-z+x*x*.035,ry:-x*.045,tl}};

  let p=scrollY/innerHeight,w=0,x=0,truoc=0,cham=0,moCu=null,coTuong=false;const dP=V(),tP=V(),nhin=V(),nhinCt=V(),q=V();
  const cv=r.domElement;cv.id="khong-gian";cv.setAttribute("aria-hidden","true");document.body.prepend(cv);H.classList.add("co-3d");
  const dc=$("#den-chuot");addEventListener("pointermove",e=>{if(e.pointerType!="mouse")return;dc.classList.add("co");dc.style.translate=`${e.clientX}px ${e.clientY}px`}); // vầng sáng theo chuột

  // Làm nóng dưới màn chờ: nạp hết tranh và shader vào card hình để lúc cuộn không bị khựng
  try{await Promise.all(tai);mon.forEach(m=>r.initTexture(m.mat.map));await r.compileAsync(s,cam);cam.position.set(0,0,6);r.render(s,cam)}catch(e){console.warn(e)}
  CHO.them(17);let em=0,batDau=0;

  r.setAnimationLoop(luc=>{
    const dt=Math.min(.1,(luc-truoc)/1000);truoc=luc;
    if(t0==Infinity){batDau||=luc;em=dt<.024?em+1:0;if(em>20||luc-batDau>3000)CHO.xong()} // khung hình đều rồi mới mở
    if(dt>.034&&++cham>(t0==Infinity?12:40)&&net>.75){net=Math.max(.75,net*.75);cham=0;r.setPixelRatio(net)} // máy yếu thì giảm độ nét cho mượt
    const e=k=>1-Math.exp(-dt*k),ds=TT.ds,n=ds.length,a=innerWidth/innerHeight,dich=scrollY/$("#dau").offsetHeight,dangMo=TT.mo!=null;
    p+=(dich-p)*e(5);mx+=(tx-mx)*e(4);my+=(ty-my)*e(4);w+=((TT.tuong?1:0)-w)*e(3.2);x+=((dangMo?1:0)-x)*e(3.5);
    const cz=-p*CACH,SAN=tron(rong?-1.62:cao-1.66,-7,mem(w));
    cam.position.set(mx*.7*(1-w*.5),.25-my*.4,cz+dist);nhin.set(mx*.2,.05,cz-2);

    const els=$$(".man"),ben=k=>lech*Math.cos(Math.PI*(k-1));
    mon.forEach((m,i)=>{
      const j=ds.indexOf(m.t),co=j>=0,nay=TT.mo===m.t.id; if(TT.bung!==m.bung){m.bung=TT.bung;if(co&&m.an<.5)m.lo=Math.min(m.lo,.25)} if(co)m.o+=(j+1-m.o)*e(4); m.an+=((co?0:1)-m.an)*e(3.5);
      q.copy(m.g.position).project(cam);const ok=m.g.visible&&Math.abs(q.z)<1&&Number.isFinite(q.x+q.y),hx=ok?tx*2-q.x:0,hy=ok?-ty*2-q.y:0,gan=ok?mem(1.15-Math.hypot(hx*a*.75,hy)*1.1):0; // chuột càng gần tranh, tranh càng nghiêng theo
      m.nx+=(hx*gan-m.nx)*e(6);m.ny+=(hy*gan-m.ny)*e(6);m.gn+=(gan-m.gn)*e(5);
      const d=m.o-p,ra=mem(-d*1.15),vao=kep(d),troi=Math.sin(luc/1500+i)*.035,si=Math.sign(Math.cos(Math.PI*(m.o-1)))||1;
      let lo=kep(1.9-d*1.1)*mem(p*2.4-.25)/* màn đầu chỉ có chữ, cuộn xuống tranh mới hiện */,X=ben(m.o)+ra*(rong?si*1.6:3.2),Y=cao+troi,Z=-m.o*CACH,ry=mx*.35-vao*si*.5-ra*(rong?si:1)*1.1,rx=my*.15,tl=1,sg=tron(.1,1,mem(1.25-Math.abs(d)*1.3));
      if(w>.002&&co){const o=oTuong(j,n,m.h),k=mem(w*1.5-j/Math.max(n,1)*.45),el=els[j],cham=el?.matches(":hover,:focus-visible");lo=Math.max(lo,k);
        X=tron(X,o.x,k);Y=tron(Y,o.y,k);Z=tron(Z,cz+dist+o.z,k);ry=tron(ry,o.ry+mx*.1,k);tl=tron(1,o.tl,k);sg=tron(sg,cham?1:.82,k);m.to+=((cham?1.06:1)-m.to)*e(8)}else m.to=1;
      if(nay){ry*=1-x;rx*=1-x;sg=1}else{sg*=1-x*.5;lo*=1-mem(x*1.3);Y+=x*x*.8}
      const ng=1-x*.75;ry+=m.nx*.55*ng;rx-=m.ny*.4*ng;
      Y+=m.an*m.an*3;if(nay)lo=1;lo*=1-m.an;if(m.g.visible&&m.lo-lo>.08&&m.lo>.05&&(dangMo||m.an>.02)){m.tich+=(m.lo-lo)*dt*300;const k=m.tich|0;if(k){m.tich-=k;phun(m,k)}}m.lo+=(lo-m.lo)*e(2.6);m.u.uLo.value=m.lo;sg*=1-m.an;m.sg+=(sg-m.sg)*e(7);
      m.g.visible=m.an<.97&&(w>.02||(d>-1&&d<3.2)||nay);
      m.g.position.set(X,Y,Z);m.g.rotation.set(rx,ry,0);m.g.scale.setScalar(tl*m.to);
      const mo=w>.02&&!dangMo&&x<.01?1:(nay?1:(1-mem((d-1.15)/.8)*(1-w))*(1-mem(x*2-1)));m.u.uGl.value.set(.8-m.nx*1.5+mx*.3,(.03+m.gn*.2)*(1-x*.85));m.mat.opacity=mo;m.mep.opacity=mo*mem(m.lo*1.4-.4);if(mo<.01)m.g.visible=false;
      m.soi.visible=m.g.visible&&w<.9;m.soi.position.set(X,2*SAN-Y,Z);m.soi.rotation.set(-rx,ry,0);m.soi.scale.set(tl,-tl,tl);
      m.mat.color.setScalar(m.sg);m.mep.color.set("#5a1a20").multiplyScalar(.3+m.sg*.7);
    });

    // Bay lại gần tranh đang mở, rồi tới từng chi tiết
    const M=mon[TT.mo??moCu?.t.id??0];
    if(dangMo){const P=M.g.position,S=M.g.scale.x,c=M.t.tiet[TT.cham],f=c?(rong?.42:.5):1;
      const z=(rong?3/.76/2/K:Math.max(3/.40/2/K,2/.7/a/2/K))*S*f,cx=c?(c.x/100-.5)*M.w*M.m.scale.x*S:0,cy=c?(.5-c.y/100)*M.h*M.m.scale.y*S:0;
      tP.set(P.x+cx+(rong?.35*z*K*a:0)+mx*.12*S,P.y+cy-(rong?0:.46*z*K)-my*.1*S,P.z+z);
      if(!moCu)dP.copy(tP);else dP.lerp(tP,e(3.4));moCu=M;q.set(dP.x,dP.y,dP.z-5);nhinCt.copy(q)}
    if(x>.001&&moCu){const k=mem(x);cam.position.lerp(dP,k);nhin.lerp(nhinCt,k)}else if(!dangMo)moCu=null;
    cam.lookAt(nhin);

    // Đèn theo tranh đang xem; ở màn đầu và phần Liên hệ thì về giữa
    const giua=1-mem(p)+mem(p-n),lx=tron(ben(p),0,kep(giua)),an=1-w;
    quang.position.set(lx,.3+cao,cz-3.5);mQuang.opacity=.85*(1-x*.45)*(1-w*.55);
    chum.position.set(lx,cao+2.1,cz+.25);mDen.opacity=an*(1-x)*kep(1-giua)*.55;san.position.set(0,SAN,cz-60);khoi.position.set(0,SAN+.03,cz-14);mKhoi.uniforms.uCz.value=cam.position.z;mKhoi.uniforms.uAn.value=(1-w)*(1-x*.6);
    const bk=Math.min(6.2,dist*K*a*2*.88);ten.scale.setScalar(bk);tenSoi.scale.set(bk,-bk,bk);ten.position.set(0,rong?.1:.3,0);tenSoi.position.set(0,2*SAN-ten.position.y,0);
    mTen.opacity=an;uTen.uLo.value=mem((luc-t0)/2600)*mem(1.15-p*1.6);ten.visible=tenSoi.visible=mTen.opacity>.005;
    cam.updateMatrixWorld();veSao(luc,dt);veTro(dt,luc/1000);r.render(s,cam);

    // Chữ và nút đi theo hình
    els.forEach((el,j)=>{const ch=el.lastElementChild;
      if(TT.tuong){const m=mon[ds[j].id],o=[];for(const i of[-1,1])for(const k of[-1,1]){q.set(i*m.w/2,k*m.h/2,0);m.m.localToWorld(q).project(cam);o.push([(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight])}
        const l=Math.min(...o.map(v=>v[0])),t=Math.min(...o.map(v=>v[1]));el.style.cssText=`left:${l}px;top:${t}px;width:${Math.max(...o.map(v=>v[0]))-l}px;height:${Math.max(...o.map(v=>v[1]))-t}px`;ch.style.opacity=mem(w*3-2)}
      else{if(coTuong)el.style.cssText="";ch.style.opacity=kep(1.15-Math.abs(j+1-dich)*2.6)*mem(1-w*2)}});
    coTuong=TT.tuong;$("#vao").style.opacity=kep(1-dich*4);
    if(dangMo){const chieu=(x,y)=>{q.set(x*M.w,y*M.h,.05);M.m.localToWorld(q).project(cam);return[(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight]},g=[chieu(-.5,.5),chieu(.5,-.5)];
      if(M.g.visible)xepMuiTen(M.t.tiet.map(c=>chieu(c.x/100-.5,.5-c.y/100)),[g[0][0],g[0][1],g[1][0],g[1][1]])}
  });
})().catch(e=>console.warn(e)).then(async()=>{ // bản phẳng: chờ ảnh giải mã xong rồi mở
  if(H.classList.contains("co-3d"))return;
  await TRANH_MAU;await Promise.all([...document.images].slice(0,4).map(i=>i.decode().catch(()=>{})));CHO.xong()});
