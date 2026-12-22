/* Màn chờ lúc mở trang: mặt trời đỏ từ bên trái, mặt trăng từ bên phải lao một mạch vào nhau, bùng sáng thành nhật thực,
   rồi giữ nguyên cảnh sáng đó tới khi tải xong thì trang mở ra từ giữa. Chuyển động chạy theo nhịp riêng, không theo % tải.
   Vẽ bằng WebGL thuần (không thư viện) để hiện ngay; máy không chạy được thì dùng bản CSS trong style.css.
   Các file khác gọi CHO.them(số) khi tải xong một phần (tổng 100) và CHO.xong() khi đã sẵn sàng.
   Việc nặng (dựng 3D, vẽ tranh) phải chờ CHO.sang, tức là sau cú va, để hai bên lao vào nhau không bị khựng. */
// Phông chữ tải song song để không chặn trang; ai cần vẽ chữ thì chờ biến này (tối đa 4 giây)
const PHONG=new Promise(x=>{const l=document.getElementById("phong");if(l.media=="all")return x();l.addEventListener("load",x);l.addEventListener("error",x);setTimeout(x,4000)});
const troiCho=el=>{ // trả về hàm ve(p: 0..1 quãng đường đã đi, tau: số giây từ lúc va nhau, t: giây) hoặc null
  const c=document.createElement("canvas"),g=c.getContext("webgl",{alpha:false,antialias:false,depth:false,failIfMajorPerformanceCaveat:true});if(!g)return null;
  const dinh="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",mau=`precision highp float;uniform vec2 K;uniform float R,p,tau,t;uniform sampler2D A,B;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n3(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec2 c=texture2D(A,(i.xy+vec2(37.,239.)*i.z+f.xy+.5)/256.).rg;return mix(c.x,c.y,f.z);} // nhiễu 3D đọc từ ảnh tính sẵn
float f3(vec3 q){return n3(q)*.53+n3(q*2.1+7.)*.28+n3(q*4.3+3.)*.19;}
mat2 xoay(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){
  vec2 u=(gl_FragCoord.xy-.5*K)/R;u.y-=.35;float hw=.5*K.x/R,D=7.,i=tau,no=step(1e-4,tau),px=1.6/R;
  if(no>.5){u+=vec2(sin(i*61.),cos(i*47.))*.05*exp(-i*6.);u*=1.-.1*exp(-i*3.5);} // máy quay giật và dồn tới lúc va
  // hai quả cầu bay chéo theo chiều sâu, mặt trăng ở gần hơn, va nhau rồi trượt vào thẳng hàng
  float x=(hw+1.2)*1.3*(1.-p),e=min(x/1.5,1.),z=.96*sqrt(max(0.,1.-e*e));
  vec3 S=vec3(-x,-.1*x,-z-.3*x),M=vec3(x*.82,.1*x,z+.22*x);float rs=1.,rm=.86;
  vec3 ro=vec3(0,0,D),rd=normalize(vec3(u,-D));
  float ts=dot(S-ro,rd),tm=dot(M-ro,rd);vec3 qs=ro+rd*ts-S,qm=ro+rd*tm-M;float ds=length(qs),dm=length(qm),r=length(u),kc=length(S-M);
  float gan=smoothstep(4.6,1.9,kc),che=smoothstep(rm+px,rm-px,dm);
  // nền: sao nhiều lớp trôi lệch nhau và khói đỏ có chiều sâu
  vec2 troi=vec2(t*.05+p*.5,sin(t*.2)*.05);vec3 col=vec3(.03,.017,.019);
  for(int k=0;k<3;k++){float l=float(k);vec2 q=(u+troi*(.4+l*.9))*(3.4-l*.9)+l*9.,o=floor(q);float a=h(o);vec2 c=fract(q)-.5-.6*(vec2(h(o+3.),h(o+8.))-.5);col+=vec3(1.,.72,.62)*step(.8,a)*exp(-dot(c,c)*(2200.-l*700.))*(.5+.4*sin(t*2.+a*90.))*(.5+l*.35);}
  float khoi=f3(vec3(u*.42+troi*.6,t*.05)),kh2=f3(vec3(u*.9+troi*1.5+khoi*1.6,2.+t*.08));
  col+=mix(vec3(.2,.012,.03),vec3(.62,.07,.05),kh2)*pow(khoi*kh2*2.6,2.6)*(.13+.5*exp(-dot(u-S.xy*.85,u-S.xy*.85)*.09))*(.8+.8*no*exp(-i*.8));
  float hien=1.;
  // mặt trời: bề mặt lửa cuộn theo quả cầu đang quay
  vec3 hs=qs/max(ds,1e-3);float luoi=f3(hs*2.3+vec3(0,-t*.35,t*.2)),luoi2=n3(hs*7.+vec3(t*.5,-t*.8,0));
  float xs=max(ds-rs,0.),tan=mix(1.,.0,no*(1.-exp(-i*9.)));
  col+=step(rs,ds)*tan*(vec3(1.5,.32,.1)*exp(-xs*(11.-9.*luoi*luoi2*1.6))*(.35+luoi)+vec3(.85,.07,.05)*exp(-xs*1.5)*.6+vec3(.4,.02,.04)*exp(-xs*.55)*.35);
  if(ds<rs+px){vec3 N=(qs-rd*sqrt(max(0.,rs*rs-ds*ds)))/rs;float mu=max(0.,-dot(N,rd));vec3 q=N;q.xz*=xoay(t*.35);q.yz*=xoay(.3);
    float w=f3(q*2.2+t*.12),v=f3(q*3.4+w*2.4+vec3(0,t*.16,0)),hat=n3(q*17.+w*6.+t*.6),tia=pow(1.-abs(2.*v-1.),5.),vet=smoothstep(.38,.2,f3(q*1.7+9.));
    vec3 da=mix(vec3(.2,.0,.01),vec3(1.15,.07,.025),smoothstep(.22,.62,v));da=mix(da,vec3(2.6,.62,.14),tia*(.45+.55*hat));da*=(.7+.5*hat)*(1.-.75*vet)*(.35+.75*pow(mu,.55));da+=vec3(1.7,.3,.09)*pow(1.-mu,3.5)*.9;
    da+=vec3(2.6,1.,.45)*gan*pow(max(0.,dot(N,normalize(M-S))),7.)*1.3; // nóng lên ở phía sắp va
    col=mix(col,da,smoothstep(rs+px,rs-px,ds)*tan);}
  // lửa bị mặt trăng kéo sang
  vec3 noi=normalize(M-S);float doc=dot(vec3(u,0.)-S,noi),tl=clamp(doc/kc,0.,1.);vec3 C=S+(M-S)*tl;float bk=length(cross(rd,C-ro)),cu2=n3(vec3(doc*3.-t*7.,u.y*5.,t));
  col+=vec3(1.8,.5,.16)*gan*(1.-no)*exp(-bk*(6.+9.*tl)/(.35+cu2))*smoothstep(0.,.25,tl)*smoothstep(1.,.8,tl)*1.5;
  // nhật hoa: tia có vân chảy ra ngoài
  vec2 cu=u/max(r,1e-3);float bung=no*(1.-exp(-i*6.)),k=bung*(1.05+.07*sin(i*1.5)+.7*exp(-i*2.2)),xa=max(r-1.,0.);
  float t1=n3(vec3(cu*2.4,t*.12)),t2=n3(vec3(cu*7.,r*.7-t*.5)),t3=n3(vec3(cu*21.,r*.5-t*.7)),tia=t1*.75+pow(t2,2.)*.8+pow(t3,3.)*.55;
  col+=k*step(.96,r)*(vec3(1.6,1.05,.8)*exp(-xa*15.)*1.2+vec3(1.5,.34,.16)*exp(-xa*(4.6-2.5*min(tia,1.05)))*(.12+tia)+vec3(.7,.045,.06)*exp(-xa*(1.25-.6*t1))*(.25+.6*tia));
  // vành lửa nghiêng quanh nhật thực, vòng sóng xung kích nằm cùng mặt phẳng
  vec3 np=normalize(vec3(-.2,1.,.27));float tp=-dot(ro,np)/dot(rd,np);vec3 H=ro+rd*tp;float rho=length(H);
  vec3 lua=vec3(0.);
  if(no>.5&&tp>0.&&rho<30.){vec3 e1=normalize(cross(np,vec3(0,0,1))),e2=cross(np,e1);vec2 pl=vec2(dot(H,e1),dot(H,e2));
    vec2 qv=xoay(-t*1.1/pow(max(rho,.6),1.1)-rho*.5)*pl/rho;float soi=n3(vec3(qv*3.,rho*5.))*.6+n3(vec3(qv*7.,rho*15.))*.4,mo2=1.55+1.2*(1.-exp(-i*2.));
    float vanh=smoothstep(1.35,1.6,rho)*exp(-max(rho-1.6,0.)*1.15)*smoothstep(mo2+1.4,mo2,rho)*bung;
    lua+=(vec3(1.7,.42,.14)*pow(soi,2.2)*3.2+vec3(2.2,1.2,.6)*pow(soi,7.)*9.)*vanh*(.62+.38*pl.x/rho);
    float v=rho-1.-i*9.;lua+=vec3(1.7,.3,.12)*(exp(-v*v*9.)*1.2+.4*exp(-abs(v)*.9)*step(v,0.)*soi)*exp(-i*2.1);}
  float truoc=step(0.,H.z);col+=lua*(1.-truoc)*(1.-che);
  // mặt trăng: hố lồi lõm, bắt ánh đỏ của mặt trời
  if(dm<rm+px){vec3 N=(qm-rd*sqrt(max(0.,rm*rm-dm*dm)))/rm,q=N;q.xz*=xoay(1.2-t*.12);vec3 bd=texture2D(B,vec2(atan(q.z,q.x)*.1591549+.5,acos(clamp(q.y,-1.,1.))*.3183099)).rgb,dg=normalize(vec3(-q.z,1e-3,q.x)),G=((bd.r-.5)*dg+(bd.g-.5)*cross(q,dg))*3.;float c0=bd.b*.1;G.xz*=xoay(-1.2+t*.12);
    vec3 Bm=normalize(N-G),L=normalize(S-M);float mu=max(0.,-dot(N,rd)),sang=max(0.,dot(Bm,L))*smoothstep(-.15,.25,dot(N,L)),vien=pow(1.-mu,3.);
    vec3 da=vec3(.012,.007,.008)+vec3(.09,.022,.02)*max(0.,dot(Bm,normalize(vec3(-.5,.7,.6))))*(.35+c0*4.)*(1.-.5*no);
    da+=vec3(1.7,.36,.15)*sang*(.25+2.4/(1.+kc*kc*.35))*(.45+c0*5.)*.75*(1.-no);da+=vec3(1.3,.16,.08)*vien*(.1+.5*gan*smoothstep(-.5,.6,dot(N,L))+.5*bung*(.4+t1));
    da+=vec3(1.4,.3,.12)*bung*max(0.,dot(Bm,normalize(vec3(-.1,-.8,.45))))*.16*smoothstep(.2,-.7,N.y); // vành lửa hắt lên
    col=mix(col,da,che);}
  col+=lua*truoc;
  // va: lóe ở điểm chạm, chớp, tàn lửa, điểm sáng kim cương ở mép
  float cham=exp(-pow((x-.75)*4.5,2.))*(1.-no);vec2 cv=u-(S.xy+M.xy)*.5;col+=vec3(2.,1.1,.6)*cham*(exp(-length(cv)*3.)+.05/(abs(cv.y)*3.+.05)*exp(-abs(cv.x)*.9)*.8);
  if(no>.5){col+=vec3(1.3,.26,.13)*exp(-i*9.)*exp(-r*.5);
    for(int l=0;l<2;l++){float fl=float(l),goc=atan(u.y,u.x)*(15.+fl*11.),o=floor(goc),zz=h(vec2(o,3.+fl)),toc=.9+(1.6+5.5*zz)*(1.-exp(-i*(1.5+fl))),dai=.03+.45*exp(-i*3.);
      col+=vec3(1.8,.6,.25)*step(.55,h(vec2(o,8.+fl)))*smoothstep((.2+.15*fl)/r,0.,abs(fract(goc)-.5))*smoothstep(toc-dai,toc,r)*step(r,toc)*exp(-i*1.4)*1.5;}
    vec2 d=u-vec2(.7,.73);float kk=length(d);vec2 q=abs(d);float l=smoothstep(.05,.25,i)*(.5+.08*sin(i*2.3)+.7*exp(-max(i-.25,0.)*1.6));
    col+=l*(vec3(1.8,1.4,1.1)*exp(-kk*kk*110.)*1.6+vec3(1.4,.42,.24)*exp(-kk*3.8)*.5+vec3(1.4,.8,.6)*(exp(-q.y*70.-q.x*1.5)+.6*exp(-q.x*70.-q.y*2.6))*.5);}
  col*=1.-.32*smoothstep(1.,3.6,length((gl_FragCoord.xy/K-.5)*vec2(2.6,2.2)));
  col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);col=pow(clamp(col,0.,1.),vec3(.88));col+=(h(gl_FragCoord.xy+fract(t))-.5)*.018;gl_FragColor=vec4(col,1.);}`;
  const P=g.createProgram();for(const[loai,ma]of[[g.VERTEX_SHADER,dinh],[g.FRAGMENT_SHADER,mau]]){const o=g.createShader(loai);g.shaderSource(o,ma);g.compileShader(o);g.attachShader(P,o)}
  g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS)){console.warn("Màn chờ dùng bản CSS:",g.getProgramInfoLog(P));return null}
  g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,"a");g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  // hai ảnh tính sẵn để shader ngắn, card đồ họa dịch nhanh: A là nhiễu, B là độ dốc và độ cao mặt trăng
  let hat=20251;const ng=()=>(hat=(hat*1664525+1013904223)>>>0)/4294967296,anh=(k,w,h,d,ten)=>{g.activeTexture(g.TEXTURE0+k);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,d);
    for(const[x,y]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,x,y);g.uniform1i(g.getUniformLocation(P,ten),k)};
  const N=new Uint8Array(65536).map(()=>ng()*256),dA=new Uint8Array(262144);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4;dA[i]=N[y*256+x];dA[i+1]=N[(y+239&255)*256+(x+37&255)]}anh(0,256,256,dA,"A");
  const W=512,Hh=256,cao=new Float32Array(W*Hh),dB=new Uint8Array(W*Hh*4),tron=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
  for(let k=0;k<150;k++){const y=ng()*2-1,a=ng()*Math.PI*2,rr=.035+.2*Math.pow(ng(),3.2),b=Math.sqrt(1-y*y),cx=Math.cos(a)*b,cz=Math.sin(a)*b,vi=Math.acos(y)/Math.PI*Hh,dv=rr*1.5/Math.PI*Hh;
    for(let j=Math.max(0,vi-dv|0);j<Math.min(Hh,vi+dv+1);j++){const th=(j+.5)/Hh*Math.PI,st=Math.sin(th),ct=Math.cos(th);for(let i=0;i<W;i++){const l=((i+.5)/W-.5)*Math.PI*2,c=st*Math.cos(l)*cx+ct*y+st*Math.sin(l)*cz;if(c<Math.cos(rr*1.5))continue;
      const d=Math.acos(Math.min(1,c))/rr;cao[j*W+i]+=rr*(d<1?-.42*(1-tron((d-.45)/.55))+.2*tron((d-.6)/.4):.2*(1-tron((d-1)/.5)))}}}
  for(let j=0;j<Hh;j++)for(let i=0;i<W;i++)cao[j*W+i]+=(N[(j>>1)*256+(i>>1)]+N[(j>>3)*256+(i>>3)]*1.5)/255*.0035;
  for(let j=0;j<Hh;j++){const st=Math.max(.08,Math.sin((j+.5)/Hh*Math.PI)),b=Math.PI/Hh*2;for(let i=0;i<W;i++){const k=j*W+i,dx=(cao[j*W+(i+1)%W]-cao[j*W+(i+W-1)%W])/(b*st),dy=(cao[Math.min(Hh-1,j+1)*W+i]-cao[Math.max(0,j-1)*W+i])/b;
    dB[k*4]=Math.max(0,Math.min(255,127.5+dx*85));dB[k*4+1]=Math.max(0,Math.min(255,127.5+dy*85));dB[k*4+2]=Math.max(0,Math.min(255,140+cao[k]*1400))}}anh(1,W,Hh,dB,"B");
  const U=Object.fromEntries(["K","R","p","tau","t"].map(x=>[x,g.getUniformLocation(P,x)]));
  c.addEventListener("webglcontextlost",()=>{c.remove();el.classList.remove("co-gl")});
  el.prepend(c);el.classList.add("co-gl");
  const ve=(p,tau,t)=>{const w=innerWidth,hh=innerHeight,m=Math.min(devicePixelRatio||1,1.5,Math.sqrt(1.6e6/(w*hh))),W=Math.round(w*m),H=Math.round(hh*m); // giới hạn số điểm ảnh cho máy yếu
    if(c.width!=W||c.height!=H){c.width=W;c.height=H;g.viewport(0,0,W,H)}
    g.uniform2f(U.K,W,H);g.uniform1f(U.R,Math.min(w*.2,hh*.17,140)*m);g.uniform1f(U.p,p);g.uniform1f(U.tau,tau);g.uniform1f(U.t,t);g.drawArrays(g.TRIANGLES,0,3)};
  ve.bo=()=>g.getExtension("WEBGL_lose_context")?.loseContext();ve(1,.3,0);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));ve(0,0,0);return ve}; // vẽ nháp một lần để card đồ họa dịch sẵn
const CHO=(()=>{
  const el=document.getElementById("cho"),G=document.documentElement;
  const it=matchMedia("(prefers-reduced-motion:reduce)").matches;let dich=0,san=it,dong=false,baoMo,baoSang;const troi=it?null:troiCho(el),mo=new Promise(x=>baoMo=x),sang=new Promise(x=>baoSang=x);
  const khoa=k=>[...document.body.children].forEach(x=>{if(x!=el&&x.tagName!="SCRIPT")x.inert=k});
  G.classList.add("dang-cho");document.addEventListener("DOMContentLoaded",()=>{if(!dong)khoa(true)});
  const LAO=1.7,GIU=1; // giây: lao vào nhau, rồi bùng sáng trước khi cho làm việc nặng
  let t=0,truoc=0,deu=0,bat=0;
  const quay=bay=>{
    if(!el.isConnected)return;const dt=(bay-(truoc||bay))/1000;truoc=bay;bat||=bay;
    if(deu<14){deu=dt>0&&dt<.03?deu+1:0;if(bay-bat>1200)deu=14}else t+=Math.min(.04,dt); // đợi máy chạy đều mới xuất phát; máy khựng thì chạy tiếp từ chỗ cũ, không nhảy cóc
    const p=Math.pow(Math.min(1,t/LAO),2.3),tau=Math.max(0,t-LAO);
    if(troi)troi(p,tau,t);else el.style.setProperty("--p",p);
    if(tau)el.classList.add("toan-phan");if(tau>GIU)daSang();requestAnimationFrame(quay)};
  function daSang(){if(san&&!it)return;san=true;baoSang();if(dich>=100)moMan()}
  if(!it)requestAnimationFrame(quay);if(it||document.hidden)daSang();setTimeout(daSang,6000);
  function moMan(){
    if(dong)return;dong=true;clearTimeout(cham);clearTimeout(het);khoa(false);G.classList.remove("dang-cho");el.classList.add("mo");baoMo();setTimeout(()=>{el.remove();troi?.bo()},1500)}
  const cham=setTimeout(()=>{el.querySelector("p").textContent="Mạng hơi chậm, vẫn đang tải";const b=el.querySelector("button");b.hidden=false;b.onclick=moMan},8000),
    het=setTimeout(moMan,25000); // không bao giờ bắt khách chờ mãi
  const ghi=()=>el.setAttribute("aria-valuenow",Math.round(dich));
  return{mo,sang,them(n){if(dich<100){dich=Math.min(97,dich+n);ghi()}},xong(){dich=100;ghi();if(san||document.hidden)moMan()}}
})();
