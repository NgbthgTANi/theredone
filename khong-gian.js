/* Căn phòng 3D, dùng Three.js tải từ mạng. Không có mạng hoặc máy không hỗ trợ thì trang tự dùng bản phẳng.
   Trình duyệt cấm đưa ảnh vào 3D khi mở file trực tiếp, nên khi đã có ảnh thật phải xem qua link web. */
(async()=>{
  if(matchMedia("(prefers-reduced-motion:reduce)").matches)return;
  const chu=PHONG.then(()=>Promise.race([Promise.all([document.fonts.load('200px "Asther"'),document.fonts.load('30px "Big Bang"')]).catch(()=>{}),new Promise(x=>setTimeout(x,2500))]));
  chu.then(()=>CHO.them(10));let T,r;
  // Tải ảnh ngay trong lúc nhật thực chạy, mỗi lượt 3 ảnh theo đúng thứ tự xem
  const layAnh=u=>fetch(u).then(x=>x.ok?x.blob():Promise.reject(new Error("Lỗi ảnh "+x.status))),san1=new Map();
  TRANH_SAN.then(()=>{const L=TRANH.filter(t=>t.img).map(t=>{let ok,hong;const p=new Promise((a,b)=>{ok=a;hong=b});p.catch(()=>{});san1.set(t.img,p);return()=>layAnh(t.img).then(ok,hong)});const lam=()=>L.shift()?.().then(lam);for(let i=0;i<3;i++)lam()});
  const veAnh=async(u,lon)=>{let b=await createImageBitmap(await(san1.get(u)||layAnh(u)),{imageOrientation:"flipY"});const k=lon/Math.max(b.width,b.height); // thu nhỏ ngoài luồng chính để không khựng
    if(k<1){const n=await createImageBitmap(b,{resizeWidth:Math.round(b.width*k),resizeHeight:Math.round(b.height*k),resizeQuality:"high"});b.close();b=n}return b};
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
c.rgb+=vec3(.85,.55,.32)*smoothstep(.08,.0,e)*2.2*c.a;
c.rgb+=vec3(1.,.93,.85)*uGl.y*((1.-smoothstep(0.,.17,abs(vMapUv.x*.8+vMapUv.y*.6-uGl.x)))*.7+(1.-smoothstep(0.,.035,abs(vMapUv.x*.8+vMapUv.y*.6-uGl.x-.11)))*.6)*c.a;diffuseColor*=c;`;
  const ao=(mat,sc)=>{const u={uLo:{value:0},uGl:{value:new T.Vector2()},uSc:{value:new T.Vector2(...sc)},uT:UT,uToc:UTOC};mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,u);sh.fragmentShader=sh.fragmentShader.replace("#include <common>","#include <common>\n"+KHAI).replace("#include <map_fragment>",TAN)};mat.customProgramCacheKey=()=>"ao";return u};

  const CONG=BM.sangNen?{blending:T.CustomBlending,blendEquation:T.ReverseSubtractEquation,blendSrc:T.SrcAlphaFactor,blendDst:T.OneFactor,blendSrcAlpha:T.ZeroFactor,blendDstAlpha:T.OneFactor}:{blending:T.AdditiveBlending}; // nền tối thì cộng sáng, nền sáng thì trừ đi cho sẫm
  const s=new T.Scene(),cam=new T.PerspectiveCamera(40,1,.05,90),NEN=new T.Color(BM.nen),K=Math.tan(Math.PI/9),CACH=8,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
  s.background=NEN; s.fog=new T.Fog(NEN,11,30);
  const kep=x=>Math.min(1,Math.max(0,x)),mem=x=>(x=kep(x),x*x*(3-2*x)),tron=(a,b,t)=>a+(b-a)*t;
  const vai=(w,h,f)=>{const c=document.createElement("canvas");c.width=w;c.height=h;f(c.getContext("2d"),w,h);const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;return x};

  // Kiểu cổ điển: giấy cũ, bản đồ sao vẽ mực, khung chạm. Tất cả vẽ bằng code
  const CD=!!BM.coDien,PH=!!BM.phucHung,MC=BM.canh,LE=CD?.215:0;let banDo=null,m0=null;
  if(CD){
    s.background=PH?vai(1280,800,(g,w,h)=>{const q=g.createLinearGradient(0,0,0,h);for(const[k,c]of[0,.3,.46,.56,.64,1].map((k,i)=>[k,MC.troi[i]]))q.addColorStop(k,c);g.fillStyle=q;g.fillRect(0,0,w,h);
      for(let i=0;i<70;i++){const x=Math.random()*w,y=h*(.1+Math.random()*.5),r=60+Math.random()*230,z=g.createRadialGradient(0,0,0,0,0,r),c=MC.may[y>h*.42?0:Math.random()<.5?1:2];z.addColorStop(0,`rgba(${c},.075)`);z.addColorStop(1,`rgba(${c},0)`);g.save();g.translate(x,y);g.scale(1.7,.5);g.fillStyle=z;g.fillRect(-r,-r,r*2,r*2);g.restore()} // mây đêm quét kiểu sơn dầu
      const I=g.getImageData(0,0,w,h),D=I.data;for(let i=0;i<D.length;i+=4){const n=(Math.random()-.5)*5;D[i]+=n;D[i+1]+=n;D[i+2]+=n}g.putImageData(I,0,0)})
    :vai(1280,800,(g,w,h)=>{g.fillStyle=BM.nen;g.fillRect(0,0,w,h);
      for(let i=0;i<46;i++){const x=Math.random()*w,y=Math.random()*h,r=30+Math.random()**2*220,q=g.createRadialGradient(x,y,0,x,y,r),c=Math.random()<.5?"90,69,45":"235,220,185";q.addColorStop(0,`rgba(${c},.07)`);q.addColorStop(1,`rgba(${c},0)`);g.fillStyle=q;g.fillRect(0,0,w,h)}
      g.lineWidth=.6;for(let i=0;i<900;i++){const x=Math.random()*w,y=Math.random()*h,a=Math.random()*7,l=4+Math.random()*16;g.strokeStyle=`rgba(70,50,30,${Math.random()*.1})`;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+Math.cos(a)*l,y+Math.sin(a)*l,x+Math.cos(a+.6)*l*1.6,y+Math.sin(a+.6)*l*1.6);g.stroke()}
      const q=g.createRadialGradient(w/2,h/2,h*.35,w/2,h/2,w*.62);q.addColorStop(0,"rgba(90,60,35,0)");q.addColorStop(1,"rgba(90,60,35,.34)");g.fillStyle=q;g.fillRect(0,0,w,h)});
    const m=new T.MeshBasicMaterial({map:vai(2048,2048,(g,w)=>{const c=w/2,v=(r,d)=>{g.lineWidth=d;g.beginPath();g.arc(c,c,r,0,7);g.stroke()},diem=(r,a)=>[c+Math.cos(a)*r,c+Math.sin(a)*r];let k=77;const ng=()=>(k=(k*1664525+1013904223)>>>0)/4294967296;
      g.strokeStyle=g.fillStyle=BM.muc||"#312822";for(const[r,d]of[[1010,5],[996,1.5],[930,1.5],[918,3],[640,2],[632,1],[330,2],[120,1.5]])v(r,d);
      for(let i=0;i<360;i++){const a=i*Math.PI/180,l=i%10?i%5?16:28:66;g.lineWidth=i%10?1.2:2.4;g.beginPath();g.moveTo(...diem(996,a));g.lineTo(...diem(996-l,a));g.stroke()}
      for(let i=0;i<24;i++){const a=i*Math.PI/12;g.lineWidth=1;g.beginPath();g.moveTo(...diem(i%2?640:120,a));g.lineTo(...diem(918,a));g.stroke()}
      g.lineWidth=2;g.beginPath();g.ellipse(c+90,c-60,560,520,.4,0,7);g.stroke();g.setLineDash([10,9]);g.beginPath();g.ellipse(c-110,c+70,600,560,-.3,0,7);g.stroke();g.setLineDash([]);
      g.font='44px "Asther",serif';g.textAlign="center";g.textBaseline="middle";["I","II","III","IV","V","VI","VII","VIII","IX","X","XI","XII"].forEach((x,i)=>{const a=(i+.5)*Math.PI/6;g.save();g.translate(...diem(780,a));g.rotate(a+Math.PI/2);g.fillText(x,0,0);g.restore()});
      for(let j=0;j<15;j++){const a0=j*2.399,r0=190+j*47;let P=diem(r0,a0);const n=4+(ng()*4|0);for(let i=0;i<n;i++){const s=5+ng()*9;g.beginPath();for(let e=0;e<16;e++){const r=e%2?s*.38:s*1.25;g.lineTo(P[0]+Math.cos(e*Math.PI/8)*r,P[1]+Math.sin(e*Math.PI/8)*r)}g.closePath();g.fill(); // chòm sao
          if(i<n-1){const b=a0+(ng()-.5)*3,l=60+ng()*70,Q=[P[0]+Math.cos(b)*l,P[1]+Math.sin(b)*l],e=16/l;g.lineWidth=1.6;g.beginPath();g.moveTo(P[0]+(Q[0]-P[0])*e,P[1]+(Q[1]-P[1])*e);g.lineTo(Q[0]-(Q[0]-P[0])*e,Q[1]-(Q[1]-P[1])*e);g.stroke();P=Q}}}
    }),transparent:true,opacity:.4,depthWrite:false,depthTest:PH,fog:false});
    m0=m;banDo=new T.Mesh(new T.PlaneGeometry(1,1),m);banDo.renderOrder=-4;s.add(banDo)}
  // Khung gỗ thếp vàng chạm nổi: tính độ cao từng điểm (gờ ngoài, dải lá nguyệt quế, lòng máng gỗ, hàng hạt) rồi chiếu sáng, nên nghiêng tới đâu vàng ánh tới đó
  const anhSo=(d,w,h)=>{const x=new T.DataTexture(d,w,h);x.wrapS=x.wrapT=T.RepeatWrapping;x.magFilter=T.LinearFilter;x.minFilter=T.LinearMipmapLinearFilter;x.generateMipmaps=true;x.anisotropy=8;x.needsUpdate=true;return x};
  const hoaVan=CD?(()=>{const W=256,H=144,cung=x=>Math.sqrt(Math.max(0,1-x*x)),sm=(a,b,x)=>mem((x-a)/(b-a)); // ngang: từ mép ngoài vào trong; dọc: một chiếc lá, bốn hạt
    const cao=(t,f)=>{if(t<.08)return[.4*cung(1-t/.08),.7,0];
      if(t<.46){const x=(t-.27)/.19,v=Math.abs(x/.98);let r=0;for(let k=0;k<3;k++){const o=(f+1-k*.5)/1.5;if(o<0||o>1)continue;const w=(k==1?.98:.92)*Math.sin(Math.PI*o**.72)**.75,e=v/Math.max(w,.01);
          if(e<1)r=Math.max(r,(1-e*e*.55)*(.55+.45*o)*(1-sm(.62,1,e))-.24*(1-sm(0,.16,v))*(1-sm(.7,.98,o))-.07*(.5+.5*Math.sin((v*1.4-o)*15))*sm(.15,.5,e))}return[.36+.2*cung(x)+.24*r,sm(.05,.6,r),0]}
      if(t<.5)return[.27,.12,0];if(t<.76){const u=1-(t-.5)/.26;return[.17+.3*u*u,.45+.55*u,1]}if(t<.8)return[.24,.6,0];
      if(t<.91){const h=cung(Math.min(1,Math.hypot(((f*4)%1-.5)*.14,t-.855)/.055));return[.17+.08*h,.1+.9*h,0]}return[.24-.9*(t-.91),.75,0]};
    const C=[],d=new Uint8Array(W*H*4);for(let y=0;y<H;y++)for(let x=0;x<W;x++)C.push(cao((x+.5)/W,(y+.5)/H));
    const m=v=>Math.max(0,Math.min(255,127.5+Math.max(-2.2,Math.min(2.2,v))/4.4*255));
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,a=C[y*W+Math.max(0,x-3)],b=C[y*W+Math.min(W-1,x+3)],e=C[(y+H-3)%H*W+x],g=C[(y+3)%H*W+x];d.set([m((b[0]-a[0])*W/(Math.min(W-1,x+3)-Math.max(0,x-3))),m((g[0]-e[0])*H/6/.56),C[i][1]*255,C[i][2]*255],i*4)}
    const t=anhSo(d,W,H);t.wrapS=T.ClampToEdgeWrapping;return t})():null;
  const taoKhung=()=>new T.ShaderMaterial({transparent:true,uniforms:{uK:{value:new T.Vector2()},uO:{value:1},uS:{value:1},uGo:{value:new T.Color(BM.khungGo||"#4a2a1c")},uAm:{value:PH?1:.35},uHv:{value:hoaVan}},
    vertexShader:"varying vec2 vP;varying vec3 vN,vX,vY,vV;void main(){vP=position.xy;mat3 m=mat3(modelMatrix);vX=normalize(m[0]);vY=normalize(m[1]);vN=normalize(m[2]);vec4 w=modelMatrix*vec4(position,1.);vV=cameraPosition-w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader:`uniform vec2 uK;uniform float uO,uS,uAm;uniform sampler2D uHv;float uPx;uniform vec3 uGo;varying vec2 vP;varying vec3 vN,vX,vY,vV;const float LE=${LE.toFixed(3)};
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
vec3 to(vec2 p,vec3 V){vec2 q=uK-abs(p);bool ng=q.y<q.x;float t=min(q.x,q.y)/LE,doc=ng?p.x:p.y,L=(ng?uK.x:uK.y)-.27*LE,nhip=L/max(2.,floor(L/(LE*.56)+.5));
  vec4 k0=texture2D(uHv,vec2(t,abs(doc)/nhip));vec2 m=(k0.rg-.5)*4.4*vec2(-1.,1.);vec3 c=vec3(0.,k0.b,k0.a);vec2 g=ng?vec2(m.y*sign(p.x),m.x*sign(p.y)):vec2(m.x*sign(p.x),m.y*sign(p.y));
  float n1=nz(p*23.),n2=nz(p*90.),mon=smoothstep(.6,.85,n1*.6+n2*.4)*smoothstep(.55,.95,c.y);g+=(vec2(nz(p*140.),nz(p*140.+9.))-.5)*.16;g=clamp(g,-2.2,2.2);
  vec3 N=normalize(vN-vX*g.x-vY*g.y),R=reflect(-V,N),L1=normalize(vec3(-.45,.8,.6)),L2=normalize(vec3(.15,-.75,.65));
  float k=max(dot(R,L1),0.),d=max(dot(N,L1),0.),am=max(dot(R,L2),0.);
  float sg=.1+.2*(.5+.5*R.y)+.62*pow(k,3.)+.9*pow(k,22.)+.3*d;
  vec3 V1=mix(vec3(.3,.13,.04),vec3(.78,.5,.19),smoothstep(.1,.75,sg));V1=mix(V1,vec3(1.,.86,.56),smoothstep(.8,1.7,sg));
  vec3 vang=V1*sg+vec3(1.,.42,.14)*pow(am,4.)*.22*uAm;
  vang=mix(vang,vec3(.2,.045,.022)*(.35+d+.6*pow(k,10.)),mon*.7); // vàng mòn lộ lớp đất son đỏ
  vang*=mix(.16,1.,smoothstep(0.,.75,c.y))*(.82+.3*n1);
  vec2 b=abs(uK-abs(p)).y<abs(uK-abs(p)).x?p:p.yx;float tho=nz(b*vec2(5.,120.))*.6+nz(b*vec2(14.,300.))*.4;
  vec3 go=uGo*(.35+.5*tho)*(.35+1.1*d)+vec3(1.,.85,.62)*(.05*pow(k,4.)+.3*pow(k,40.))+vec3(1.,.4,.15)*pow(am,5.)*.05*uAm;go*=mix(.35,1.,c.y);
  return mix(vang,go,c.z);}
void main(){vec2 q=uK-abs(vP),dx=dFdx(vP)*.25,dy=dFdy(vP)*.25;float t=min(q.x,q.y);uPx=4.*max(length(dx),length(dy));
  float a=.62*exp(-max(uK.y-LE-vP.y,0.)/.035)+.42*exp(-max(uK.x-LE+vP.x,0.)/.028)+.25*exp(-max(min(uK.x-LE-vP.x,uK.y-LE+vP.y),0.)/.01);a=min(a,.75); // bóng khung đổ lên mép tranh
  float co=clamp((LE-t)/uPx+.5,0.,1.);if(co<=0.){if(a<.004)discard;gl_FragColor=vec4(.01,.006,.004,a*uO);return;}
  vec3 c=to(vP,normalize(vV));
  gl_FragColor=vec4(mix(vec3(.01,.006,.004),c*uS,co),mix(a,clamp(t/uPx,0.,1.),co)*uO);
  #include <colorspace_fragment>
}`});
  const mBong=CD?vai(256,256,(g,w)=>{g.filter="blur(16px)";g.fillStyle=PH?MC.bong:"#1f140b";g.fillRect(34,34,w-68,w-68)}):null;
  const dongKhung=m=>{if(!CD)return;const w=m.w*m.m.scale.x,h=m.h*m.m.scale.y;if(m.fr){m.fr.geometry.dispose();m.bong.geometry.dispose();m.g.remove(m.fr,m.bong)}
    const f=m.fr?.material||taoKhung(),b=m.bong?.material||new T.MeshBasicMaterial({map:mBong,transparent:true,depthWrite:false});f.uniforms.uK.value.set(w/2+LE,h/2+LE);
    m.fr=new T.Mesh(new T.PlaneGeometry(w+2*LE,h+2*LE),f);m.fr.position.z=.05;m.fr.renderOrder=3;m.bong=new T.Mesh(new T.PlaneGeometry((w+2*LE)*1.42,(h+2*LE)*1.36),b);m.bong.position.set(.07,-.12,-.12);m.bong.renderOrder=2;m.g.add(m.fr,m.bong)};

  // Kiểu Phục Hưng: hai hàng cột đá có vòm chạy về cuối lối, nền gạch phối cảnh, đèn lồng cam dưới chân tranh, trăng xanh từ trên
  let den=null,hanh=null,trang=null;const O=4; // O: khoảng cách hai cột
  if(PH){
    s.fog=new T.Fog(new T.Color("#0d1528"),7,33);hanh=new T.Group();s.add(hanh);
    s.add(new T.HemisphereLight(...MC.vom,.62));trang=new T.DirectionalLight(MC.trang,1.25);trang.position.set(-2.5,5,-9);s.add(trang,trang.target); // trăng ở phía sau hàng cột: cột tối, chỉ mép đá bắt sáng
    den=new T.PointLight(MC.den,9,6.2,1.9);s.add(den);
    // đá thật: loang màu, vết ố chảy dọc, mặt đá sần, khe hốc tối dần
    const oN=new Uint8Array(65536).map(()=>Math.random()*256),dN=new Uint8Array(262144);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4;dN[i]=oN[y*256+x];dN[i+1]=oN[(y+239&255)*256+(x+37&255)]}const uNh={value:anhSo(dN,256,256)};
    const NH=`uniform sampler2D uNh;varying vec3 vP;float h3(vec3 p){p=fract(p*vec3(.1031,.103,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 c=textureLod(uNh,(i.xy+vec2(37.,239.)*i.z+f.xy+.5)/256.,0.).rg;return mix(c.x,c.y,f.z);}
float f3(vec3 p){return n3(p)*.5+n3(p*2.1+3.)*.27+n3(p*4.3+7.)*.15+n3(p*9.+1.)*.08;}`;
    const uTr={value:s.background},uCo={value:new T.Vector2(1,1)};hanh.userData.co=uCo;
    const tac=(m,mau,san)=>{m.onBeforeCompile=h=>{h.uniforms.uTr=uTr;h.uniforms.uNh=uNh;h.uniforms.uCo=uCo;h.vertexShader=h.vertexShader.replace("#include <common>","#include <common>\nvarying vec3 vP;").replace("#include <project_vertex>","vec4 vq=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nvq=instanceMatrix*vq;\n#endif\nvP=vq.xyz;\n#include <project_vertex>");
        h.fragmentShader=h.fragmentShader.replace("#include <common>","#include <common>\nuniform sampler2D uTr;uniform vec2 uCo;\n"+NH).replace("#include <opaque_fragment>","#include <opaque_fragment>\n{float x=smoothstep(5.,38.,length(vViewPosition));gl_FragColor.rgb=mix(gl_FragColor.rgb,texture2D(uTr,gl_FragCoord.xy/uCo).rgb,x*(2.-x)*.97+.03*step(.98,x));}").replace("#include <fog_fragment>","").replace("#include <map_fragment>","#include <map_fragment>\n"+mau).replace("#include <normal_fragment_maps>",`{float k=${san};vec3 q=vP*vec3(9.,7.,9.);float mo=1.-smoothstep(.12,.5,length(fwidth(q)));k*=mo;float b=f3(q)+.4*f3(q*2.3)*mo;vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition),r1=cross(dy,normal),r2=cross(normal,dx);float dt=dot(dx,r1);normal=normalize(abs(dt)*normal-k*sign(dt)*(dFdx(b)*r1+dFdy(b)*r2));}`)};return m};
    const da=tac(new T.MeshLambertMaterial({color:MC.da}),`{float a=f3(vP*1.3),v=f3(vec3(vP.x*7.,vP.y*.55,vP.z*7.)),l=mix(.5,f3(vP*11.),1.-smoothstep(.012,.05,length(fwidth(vP))));
      diffuseColor.rgb*=mix(vec3(.5,.49,.5),vec3(1.12,1.07,.98),smoothstep(.3,.68,a));diffuseColor.rgb*=1.-.55*smoothstep(.5,.72,v);diffuseColor.rgb*=.78+.4*l;diffuseColor.rgb*=1.-.7*smoothstep(.62,.7,l)*smoothstep(.45,.6,a);
      float ao=smoothstep(-.1,.75,vP.y)*.6+.4;ao*=1.-.6*smoothstep(3.1,3.72,vP.y)*(1.-smoothstep(3.95,4.15,vP.y));ao*=1.-.45*smoothstep(4.2,6.2,vP.y);diffuseColor.rgb*=ao;}`,".035");
    const than=new T.CylinderGeometry(.27,.33,3.5,120,14,true),tp=than.attributes.position;
    for(let i=0;i<tp.count;i++){const a=Math.atan2(tp.getZ(i),tp.getX(i)),y=tp.getY(i)/3.5+.5,k=(1-.13*Math.sqrt(Math.abs(Math.sin(a*10))))*(1+.035*Math.sin(Math.PI*y));tp.setX(i,tp.getX(i)*k);tp.setZ(i,tp.getZ(i)*k)}than.computeVertexNormals(); // rãnh dọc, thân hơi phình như cột Hy Lạp
    than.translate(0,2.05,0);
    const de=new T.LatheGeometry([[.46,.12],[.475,.15],[.475,.19],[.45,.22],[.385,.24],[.37,.27],[.385,.3],[.41,.315],[.405,.35],[.36,.365],[.2,.37],[.2,3.72],[.3,3.73],[.315,3.755],[.3,3.78],[.275,3.79],[.28,3.83],[.33,3.9],[.4,3.96],[.43,4],[.43,4.02]].map(v=>new T.Vector2(...v)),48),vom=new T.Shape();
    vom.moveTo(-O/2,0);vom.lineTo(-O/2,2.5);vom.lineTo(O/2,2.5);vom.lineTo(O/2,0);vom.lineTo(O/2-.4,0);vom.absarc(0,0,O/2-.4,0,Math.PI,false);vom.lineTo(-O/2,0);
    const gv=new T.ExtrudeGeometry(vom,{depth:.62,bevelEnabled:false,curveSegments:40}).translate(0,0,-.31).rotateY(Math.PI/2).translate(0,4.18,O/2),gv2=new T.TorusGeometry(O/2-.2,.035,6,48,Math.PI).rotateY(Math.PI/2).translate(0,4.18,O/2);
    const SO=11,dung=()=>[-1,1].map(b=>{const g=new T.Group();for(const x of[than,de,new T.BoxGeometry(.98,.13,.98).translate(0,.06,0),new T.BoxGeometry(.94,.14,.94).translate(0,4.09,0),gv,gv2.clone().translate(-b*.31,0,0),new T.BoxGeometry(.8,.09,O).translate(0,6.5,O/2),new T.BoxGeometry(.95,.14,O).translate(0,6.62,O/2)]){
        const m=new T.InstancedMesh(x,da,SO),M4=new T.Matrix4();for(let i=0;i<SO;i++)m.setMatrixAt(i,M4.makeTranslation(0,0,O-i*O));m.frustumCulled=false;g.add(m)}g.userData.b=b;return g});
    const that=dung(),bong=dung(),lat=new T.Group();lat.scale.y=-1;lat.add(...bong);hanh.add(...that,lat);hanh.userData.ben=[...that,...bong]; // bản lật ngược là bóng in trên nền đá
    const nen=new T.Mesh(new T.PlaneGeometry(40,48).rotateX(-Math.PI/2).translate(0,0,-18),tac(new T.MeshStandardMaterial({color:MC.san,roughness:.6,transparent:true,depthWrite:false}),`{vec2 o=vP.xz/vec2(2.,2.);o.x+=.5*mod(floor(o.y),2.);vec2 c=floor(o),f=abs(fract(o)-.5);float t=h3(vec3(c,3.)),a=f3(vec3(vP.xz*.9+t*9.,t*5.)),l=mix(.5,f3(vec3(vP.xz*5.,2.)),1.-smoothstep(.02,.09,length(fwidth(vP.xz)))),px=fwidth(o.y)+.004;
      float ma=smoothstep(.488-px,.496,max(f.x,f.y))*(1.-smoothstep(.02,.16,px)),van=smoothstep(.035,.0,abs(a-.5))*.5;
      diffuseColor.rgb*=(.62+.45*t)*mix(.6,1.25,a)*(.8+.35*l)+van*.35;diffuseColor.rgb*=1.-.8*ma;diffuseColor.a=mix(.93,.72,smoothstep(.35,.65,a))+.2*ma;}`,".005"));nen.renderOrder=0;hanh.add(nen)}

  // Quầng sáng đỏ và luồng đèn, vẽ từng điểm có pha nhiễu để không bị sọc
  const sang=(f,mau,tron=CONG)=>new T.MeshBasicMaterial({map:vai(256,256,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const v=f(x/w*2-1,y/h)*255+(Math.random()-.5)*3,i=(y*w+x)*4;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)}),color:mau,transparent:true,...tron,depthWrite:false,fog:false});
  const mQuang=sang((x,y)=>Math.pow(kep(1-Math.hypot(x,y*2-1)),1.6),BM.quang),mDen=sang((x,y)=>{const w=.14+y*.8;return mem(1-Math.abs(x)/w)*(1-mem((y-.35)/.65))*.5*mem(y*9)},BM.den,{blending:T.AdditiveBlending});
  const quang=new T.Mesh(new T.PlaneGeometry(13,9),mQuang),chum=new T.Mesh(new T.PlaneGeometry(5,6.5),mDen);
  // vẽ trước tranh để không bao giờ ám màu lên tác phẩm
  quang.renderOrder=1; chum.renderOrder=2; mQuang.depthTest=mDen.depthTest=false; s.add(quang,chum);
  // Sàn như sơn mài đen: bóng là bản lật ngược nằm dưới một lớp sàn mờ
  const san=new T.Mesh(new T.PlaneGeometry(120,400).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:NEN,transparent:true,opacity:.82,depthWrite:false})); s.add(san);
  // Khói đỏ trôi sát sàn, cuộn mạnh hơn khi lướt nhanh
  const mKhoi=new T.ShaderMaterial({transparent:true,depthWrite:false,...CONG,uniforms:{uT:UT,uToc:UTOC,uCz:{value:0},uAn:{value:1}},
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
  gl_FragColor=vec4(mix(vec3(${BM.khoi1.map(x=>x.toFixed(3))}),vec3(${BM.khoi2.map(x=>x.toFixed(3))}),smoothstep(.62,.95,f))*a*.38,1.);}`});
  const khoi=new T.Mesh(new T.PlaneGeometry(60,60).rotateX(-Math.PI/2),mKhoi);khoi.renderOrder=1;khoi.frustumCulled=false;s.add(khoi);
  // Trời sao: sao gần trôi quanh lối đi, khi cuộn thì kéo thành vệt theo tốc độ; sao xa là bầu trời phía sau
  const tron32=vai(32,32,g=>{const d=g.createRadialGradient(16,16,0,16,16,16);d.addColorStop(0,"#fff");d.addColorStop(.25,"#ffffff80");d.addColorStop(1,"#000");g.fillStyle=d;g.fillRect(0,0,32,32)});
  const N=PH?620:CD?450:innerWidth<800?900:1600,DAI=64,S0=new Float32Array(N*3),SM=new Float32Array(N*3),SN=new Float32Array(N*2);
  for(let i=0;i<N;i++){let x,y;do{x=(Math.random()-.5)*30;y=Math.random()*12-1.4}while(Math.abs(x)<2.6&&y<3.4); // chừa chỗ cho tranh
    S0.set([x,y,-Math.random()*DAI],i*3);const d=Math.random()<.16,b=.5+Math.random()**3*.9;SM.set(d||PH&&y<3?[b,b*.55,b*(PH?.25:.45)]:[b,b*.89,b*.72],i*3);SN.set([1+Math.random()*3,Math.random()*7],i*2)}
  const vS=new Float32Array(N*3),mS=new Float32Array(N*3),vV=new Float32Array(N*6),mV=new Float32Array(N*6);
  const gS=new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(vS,3)).setAttribute("color",new T.BufferAttribute(mS,3));
  const gV=new T.BufferGeometry().setAttribute("position",new T.BufferAttribute(vV,3)).setAttribute("color",new T.BufferAttribute(mV,3));
  const phu={transparent:true,depthWrite:false,...CONG,vertexColors:true};
  const sao=new T.Points(gS,new T.PointsMaterial({...phu,size:.09,map:tron32})),vet=new T.LineSegments(gV,new T.LineBasicMaterial(phu));
  sao.frustumCulled=vet.frustumCulled=false;s.add(sao,vet);
  const M=CD&&!PH?300:innerWidth<800?1600:2600,tr=new Float32Array(M*3),mt=new Float32Array(M*3); // bầu trời xa, đi theo máy quay
  for(let i=0;i<M;i++){const a=Math.random()*Math.PI*2,c=Math.random()*.9-.25,r=48,k=Math.sqrt(1-c*c),b=.3+Math.random()**3*.7;tr.set([Math.cos(a)*k*r,c*r,Math.sin(a)*k*r-14],i*3);mt.set([b,b*.89,b*.72],i*3)}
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
      troC[a]=f;troC[a+1]=f*(.5+.35*c*c);troC[a+2]=f*(.25+.3*c)}
    gTro.attributes.position.needsUpdate=gTro.attributes.color.needsUpdate=true};
  // Tên web
  const mTen=new T.MeshBasicMaterial({map:vai(2048,560,(g,w,h)=>{if(PH){const q=g.createLinearGradient(0,h*.1,0,h*.9);MC.ten.forEach((c,i)=>q.addColorStop(i/2,c));g.fillStyle=q}else g.fillStyle=BM.chu;g.textAlign="center";g.textBaseline="alphabetic";let c=440;do g.font=`${c-=8}px "Asther","Palatino Linotype","Times New Roman",serif`;while(g.measureText("TheRedOne").width>w*.96);g.fillText("TheRedOne",w/2,h*.8)}),transparent:true,depthWrite:false});
  const uTen=ao(mTen,[33,9]),ten=new T.Mesh(new T.PlaneGeometry(1,560/2048),mTen),tenSoi=new T.Mesh(ten.geometry,mTen); ten.renderOrder=5;tenSoi.renderOrder=-2;s.add(ten,tenSoi);

  const khungTrong=t=>vai(1024,t.loai!="Poster"?1024:1536,(g,w,h)=>{ // khung trống có dấu cắt như bản in
    g.fillStyle=MAU[t.mau[0]][1];g.fillRect(0,0,w,h);g.strokeStyle=g.fillStyle=t.mau[0]=="trang"?"#2a1416":"#c6b18f";g.globalAlpha=.5;g.lineWidth=2;g.beginPath();
    for(const x of[60,w-60])for(const y of[60,h-60]){g.moveTo(x-30,y);g.lineTo(x+30,y);g.moveTo(x,y-30);g.lineTo(x,y+30)}g.stroke();
    g.globalAlpha=1;g.font='54px "Big Bang","Palatino Linotype",serif';g.textAlign="center";g.fillText("Ảnh "+t.loai.toLowerCase(),w/2,h/2)});
  let t0=Infinity;CHO.mo.then(()=>t0=performance.now()); // chữ chỉ bắt đầu hiện khi màn chờ mở ra
  const TAM=vai(8,8,(g,w)=>{g.fillStyle=BM.the;g.fillRect(0,0,w,w)});TAM.dispose=()=>{};
  const tai=[],doi=[],mon=TRANH.map((t,i)=>{
    const w=t.loai!="Poster"?2.3:2,h=t.loai!="Poster"?2.3:3,mat=new T.MeshBasicMaterial({map:t.img?TAM:khungTrong(t),transparent:true}),mep=new T.MeshBasicMaterial({color:BM.mep,transparent:true}),g=new T.Group(),m=new T.Mesh(new T.BoxGeometry(w,h,.08),[mep,mep,mep,mep,mat,mep]),soi=new T.Group(),ms=m.clone(); m.renderOrder=3; ms.renderOrder=-1;
    g.add(m);soi.add(ms);s.add(g,soi);
    if(t.img){const lam=()=>veAnh(t.img,innerWidth<800?1400:2048).then(b=>{const x=new T.Texture(b);x.flipY=false;x.needsUpdate=true;x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;mat.map.dispose();mat.map=x;const q=x.image.width/x.image.height/(w/h);m.scale.set(Math.min(1,q),Math.min(1,1/q),1);ms.scale.copy(m.scale);dongKhung(mon[i]);r.initTexture(x)}).catch(e=>{console.warn(e);mat.map=khungTrong(t)});if(tai.length<3)tai.push(lam());else doi.push([lam,i])}
    const u=ao(mat,t.loai!="Poster"?[8,8]:[6,9]);
    return{t,w,h,g,m,soi,ms,mat,mep,u,o:i+1,an:0,sg:0,to:1,lo:0,nx:0,ny:0,gn:0,tich:0}});mon.forEach(dongKhung);if(CD){san.visible=chum.visible=false;khoi.visible=PH}

  let rong,dist,lech,cao,net=Math.min(devicePixelRatio,1.75);
  const co=()=>{const a=innerWidth/innerHeight;r.setPixelRatio(net);r.setSize(innerWidth,innerHeight);cam.aspect=a;cam.updateProjectionMatrix();
    rong=innerWidth>1000&&a>1.2;dist=rong?6.3:Math.max(3/.48/2/K,2/.64/a/2/K);lech=rong?dist*K*a*.4:0;cao=rong?.1:dist*K*.24;san.material.opacity=rong?.82:.9};
  addEventListener("resize",co);co();
  let mx=0,my=0,tx=0,ty=0;addEventListener("pointermove",e=>{if(e.pointerType=="mouse"){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}});
  let goc0=null;addEventListener("deviceorientation",e=>{if(e.beta==null||matchMedia("(pointer:fine)").matches)return;goc0??=e.beta; // điện thoại: nghiêng máy thì tranh nghiêng theo
    tx=Math.max(-.5,Math.min(.5,e.gamma/50));ty=Math.max(-.5,Math.min(.5,(e.beta-goc0)/50))});

  // Xếp tất cả thành một bức tường vừa màn hình
  const oTuong=(j,n,h)=>{const z=9,a=innerWidth/innerHeight,W=z*K*2*a*(CD?.84:.92),Hg=z*K*2*(rong?.72:.7),CO=CD?2.62:2.45,HA=CD?(rong?4.15:4.5):3.6;let c=1,tl=0;
    for(let k=1;k<=n;k++){const x=Math.min(W/k/CO,Hg/Math.ceil(n/k)/HA);if(x>tl){tl=x;c=k}}tl=Math.min(tl,1.15);
    const hang=Math.ceil(n/c),h0=Math.floor(j/c),trong=h0==hang-1?n-c*(hang-1):c,x=(j%c-(trong-1)/2)*CO*tl*(rong?Math.min(1.25,W/c/CO/tl):1);
    return{x,y:((hang-1)/2-h0)*HA*tl+.1-(3-h)/2*tl,z:-z+x*x*.035,ry:-x*.045,tl}};

  let p=scrollY/innerHeight,w=0,x=0,truoc=0,cham=0,moCu=null,coTuong=false;const dP=V(),tP=V(),nhin=V(),nhinCt=V(),q=V();
  const cv=r.domElement;cv.id="khong-gian";cv.setAttribute("aria-hidden","true");document.body.prepend(cv);H.classList.add("co-3d");
  const dc=$("#den-chuot");addEventListener("pointermove",e=>{if(e.pointerType!="mouse")return;dc.classList.add("co");dc.style.translate=`${e.clientX}px ${e.clientY}px`}); // vầng sáng theo chuột

  // Làm nóng dưới màn chờ: nạp hết tranh và shader vào card hình để lúc cuộn không bị khựng
  try{await Promise.race([Promise.all(tai.slice(0,3)),new Promise(x=>setTimeout(x,9000))]);CHO.them(20);await r.compileAsync(s,cam);cam.position.set(0,0,6);r.render(s,cam)}catch(e){console.warn(e)}
  CHO.them(17);let em=0,batDau=0,tam=1;
  CHO.mo.then(async()=>{await new Promise(x=>setTimeout(x,1500));while(doi.length){let k=0;doi.forEach((x,j)=>{if(Math.abs(x[1]+1-tam)<Math.abs(doi[k][1]+1-tam))k=j});await doi.splice(k,1)[0][0]();await new Promise(x=>setTimeout(x,30))}}); // các tranh còn lại: tranh gần chỗ đang xem trước

  r.setAnimationLoop(luc=>{
    if(TT.album){truoc=luc;return} // album đang che kín
    const dt=Math.min(.1,(luc-truoc)/1000);truoc=luc;
    tam=TT.mo!=null?TT.mo+1:p;if(t0==Infinity){batDau||=luc;em=dt<.024?em+1:0;if(em>20||luc-batDau>3000)CHO.xong()} // khung hình đều rồi mới mở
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
      let lo=kep(1.9-d*1.1)*mem(p*2.4-.25)/* màn đầu chỉ có chữ, cuộn xuống tranh mới hiện */,X=ben(m.o)+ra*(rong?si*1.6:3.2),Y=cao+troi,Z=-m.o*CACH,ry=mx*.35-vao*si*.5-ra*(rong?si:1)*1.1,rx=my*.15,tl=1,sg=tron(CD?.8:.1,1,mem(1.25-Math.abs(d)*1.3));if(CD)lo*=mem((1-d)*2.1); // kiểu cổ: tranh kế tiếp chưa hiện để không nằm dưới chữ
      if(w>.002&&co){const o=oTuong(j,n,m.h),k=mem(w*1.5-j/Math.max(n,1)*.45),el=els[j],cham=el?.matches(":hover,:focus-visible");lo=Math.max(lo,k);
        X=tron(X,o.x,k);Y=tron(Y,o.y,k);Z=tron(Z,cz+dist+o.z,k);ry=tron(ry,o.ry+mx*.1,k);tl=tron(1,o.tl,k);sg=tron(sg,cham?1:.82,k);m.to+=((cham?1.06:1)-m.to)*e(8)}else m.to=1;
      if(nay){ry*=1-x;rx*=1-x;sg=1}else{sg*=1-x*.5;lo*=1-mem(x*1.3);Y+=x*x*.8}
      const ng=1-x*.75;ry+=m.nx*.55*ng;rx-=m.ny*.4*ng;
      Y+=m.an*m.an*3;if(nay)lo=1;lo*=1-m.an;if(m.g.visible&&m.lo-lo>.08&&m.lo>.05&&(dangMo||m.an>.02)){m.tich+=(m.lo-lo)*dt*300;const k=m.tich|0;if(k){m.tich-=k;phun(m,k)}}m.lo+=(lo-m.lo)*e(2.6);m.u.uLo.value=m.lo;sg*=1-m.an;m.sg+=(sg-m.sg)*e(7);
      m.g.visible=m.an<.97&&(w>.02||(d>-1&&d<3.2)||nay);
      m.g.position.set(X,Y,Z);m.g.rotation.set(rx,ry,0);m.g.scale.setScalar(tl*m.to);
      const mo=w>.02&&!dangMo&&x<.01?1:(nay?1:(1-mem((d-1.15)/.8)*(1-w))*(1-mem(x*2-1)));m.u.uGl.value.set(.8-m.nx*1.5+mx*.3,(.03+m.gn*.2)*(1-x*.85));m.mat.opacity=mo;m.mep.opacity=CD?0:mo*mem(m.lo*1.4-.4);if(mo<.01)m.g.visible=false;if(m.fr){const o=mo*mem(m.lo*1.7-.35);m.fr.material.uniforms.uO.value=o;m.fr.material.uniforms.uS.value=m.sg;m.bong.material.opacity=o*.62}
      m.soi.visible=m.g.visible&&w<.9&&!CD;m.soi.position.set(X,2*SAN-Y,Z);m.soi.rotation.set(-rx,ry,0);m.soi.scale.set(tl,-tl,tl);
      m.mat.color.setScalar(m.sg);m.mep.color.set(BM.mep).multiplyScalar(.3+m.sg*.7);
    });

    // Bay lại gần tranh đang mở, rồi tới từng chi tiết
    const M=mon[TT.mo??moCu?.t.id??0];
    if(dangMo){const P=M.g.position,S=M.g.scale.x,c=M.t.tiet[TT.cham],f=c?(rong?.42:.5):1;
      const z=(rong?3/.76/2/K:Math.max(3/(CD?.32:.40)/2/K,2/.7/a/2/K))*S*f,cx=c?(c.x/100-.5)*M.w*M.m.scale.x*S:0,cy=c?(.5-c.y/100)*M.h*M.m.scale.y*S:0;
      tP.set(P.x+cx+(rong?.35*z*K*a:0)+mx*.12*S,P.y+cy-(rong?0:(CD?.42:.46)*z*K)-my*.1*S,P.z+z);
      if(!moCu)dP.copy(tP);else dP.lerp(tP,e(3.4));moCu=M;q.set(dP.x,dP.y,dP.z-5);nhinCt.copy(q)}
    if(x>.001&&moCu){const k=mem(x);cam.position.lerp(dP,k);nhin.lerp(nhinCt,k)}else if(!dangMo)moCu=null;
    cam.lookAt(nhin);

    // Đèn theo tranh đang xem; ở màn đầu và phần Liên hệ thì về giữa
    const giua=1-mem(p)+mem(p-n),lx=tron(ben(p),0,kep(giua)),an=1-w;
    quang.position.set(lx,.3+cao,cz-3.5);mQuang.opacity=(PH?.07:CD?.3:BM.luc)*(1-x*.45)*(1-w*.55);
    chum.position.set(lx,cao+2.1,cz+.25);mDen.opacity=an*(1-x)*kep(1-giua)*.55;san.position.set(0,SAN,cz-60);khoi.position.set(0,SAN+.03,cz-14);mKhoi.uniforms.uCz.value=cam.position.z;mKhoi.uniforms.uAn.value=(1-w)*(1-x*.6);
    const bk=Math.min(6.2,dist*K*a*2*.88);ten.scale.setScalar(bk);tenSoi.scale.set(bk,-bk,bk);ten.position.set(0,rong?.1:.3,0);tenSoi.position.set(0,2*SAN-ten.position.y,0);
    mTen.opacity=an;uTen.uLo.value=mem((luc-t0)/2600)*mem(1.15-p*1.6);ten.visible=tenSoi.visible=mTen.opacity>.005;if(CD){tenSoi.visible=false;const c=rong?15.5:17*Math.max(.62,Math.min(1,a*1.25));banDo.scale.setScalar(c);banDo.position.set(cam.position.x*.6,cao*.4,cam.position.z-17);banDo.rotation.z=luc/9e4+p*.35;m0.opacity=(PH?.42:.3)*(1-x*.6)*(1-w*.45);
      if(PH){const xa=2.4;banDo.scale.multiplyScalar(xa);banDo.position.z=cam.position.z-17*xa;banDo.position.y=cao*.4+3.5;
        hanh.position.set(0,SAN,Math.floor(cam.position.z/O)*O);for(const g of hanh.userData.ben)g.position.x=g.userData.b*((rong?4.7:3)+w*11+x*2.4); // xem tất cả hay xem chi tiết thì hàng cột dạt ra
        den.position.set(lx*.8,SAN+(rong?.95:1.5),cz+(rong?.6:-1.6));r.getDrawingBufferSize(hanh.userData.co.value);trang.position.set(cam.position.x-5,6,cam.position.z-9);trang.target.position.set(cam.position.x,1,cam.position.z-3);den.intensity=(rong?1:.62)*(9+Math.sin(luc/130)*.7+Math.sin(luc/47)*.4)*(1-w)*(1-x*.55)}}
    cam.updateMatrixWorld();veSao(luc,dt);veTro(dt,luc/1000);r.render(s,cam);

    // Chữ và nút đi theo hình
    els.forEach((el,j)=>{const ch=el.lastElementChild;
      if(TT.tuong){const m=mon[ds[j].id],o=[];for(const i of[-1,1])for(const k of[-1,1]){q.set(i*m.w/2,k*m.h/2,0);m.m.localToWorld(q).project(cam);o.push([(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight])}
        const l=Math.min(...o.map(v=>v[0])),t=Math.min(...o.map(v=>v[1]));el.style.cssText=`left:${l}px;top:${t}px;width:${Math.max(...o.map(v=>v[0]))-l}px;height:${Math.max(...o.map(v=>v[1]))-t}px`;ch.style.opacity=mem(w*3-2)}
      else{if(coTuong)el.style.cssText="";ch.style.opacity=kep(1.15-Math.abs(j+1-dich)*2.6)*mem(1-w*2)}});
    coTuong=TT.tuong;$("#vao").style.opacity=kep(1-dich*4);
    if(dangMo){const chieu=(x,y)=>{q.set(x*M.w,y*M.h,.05);M.m.localToWorld(q).project(cam);return[(q.x+1)/2*innerWidth,(1-q.y)/2*innerHeight]},le=[LE/M.w/M.m.scale.x,LE/M.h/M.m.scale.y],g=[chieu(-.5-le[0],.5+le[1]),chieu(.5+le[0],-.5-le[1])];
      if(M.g.visible)xepMuiTen(M.t.tiet.map(c=>chieu(c.x/100-.5,.5-c.y/100)),[g[0][0],g[0][1],g[1][0],g[1][1]])}
  });
})().catch(e=>console.warn(e)).then(async()=>{ // bản phẳng: chờ ảnh giải mã xong rồi mở
  if(H.classList.contains("co-3d"))return;
  await TRANH_MAU;await Promise.all([...document.images].slice(0,4).map(i=>i.decode().catch(()=>{})));CHO.xong()});
