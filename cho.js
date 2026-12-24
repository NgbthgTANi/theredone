/* Màn chờ lúc mở trang: mặt trời đỏ từ bên trái, mặt trăng từ bên phải trôi chậm vào nhau, từ từ che kín rồi sáng dần thành nhật thực,
   rồi giữ nguyên cảnh sáng đó tới khi tải xong thì trang mở ra từ giữa. Chuyển động chạy theo nhịp riêng, không theo % tải.
   Vẽ bằng WebGL thuần (không thư viện) để hiện ngay; máy không chạy được thì dùng bản CSS trong style.css.
   Các file khác gọi CHO.them(số) khi tải xong một phần (tổng 100) và CHO.xong() khi đã sẵn sàng.
   Việc nặng (dựng 3D, vẽ tranh) phải chờ CHO.sang, tức là sau cú va, để hai bên lao vào nhau không bị khựng. */
// Phông chữ tải song song để không chặn trang; ai cần vẽ chữ thì chờ biến này (tối đa 4 giây)
// S mặt trời luôn ở lớp sau, M mặt trăng luôn ở lớp trước (z cố định): đổi độ sâu giữa chừng sẽ làm hai bên trông như né nhau
/* Kiểu tranh khắc, dùng khi mau.js bật coDien */
const CHO_KHAC=`precision highp float;uniform vec2 K;uniform float R,p,tau,t;uniform sampler2D A,B;const float PI=3.14159265;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n3(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec2 c=texture2D(A,(i.xy+vec2(37.,239.)*i.z+f.xy+.5)/256.).rg;return mix(c.x,c.y,f.z);}
mat2 xoay(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float net(float v,float f,float dam){float d=abs(fract(v*f)-.5)*2.,a=min(.5,2.*f/R);return smoothstep(1.-dam-a,1.-dam+a,d);} // nét khắc: dam 0..1 là độ đậm
float vach(float d,float w){return smoothstep(w+1.2/R,w-.2/R,abs(d));}
void main(){ // kiểu tranh khắc trong sách thiên văn cổ: giấy, mực nâu, đỏ gạch
  vec2 u=(gl_FragCoord.xy-.5*K)/R;u.y-=.3;u*=1.+.09*exp(-t*.3);float hw=.5*K.x/R,D=7.,no=step(1e-4,tau),mo=no*(1.-exp(-tau*1.25)),r=length(u),g=atan(u.y,u.x),px=1.2/R;
  float x=(hw+1.2)*1.06*(1.-p),z=.96;vec3 S=vec3(-x,0.,-z),M=vec3(x*.82,0.,z);float rs=1.,rm=.86;
  vec3 ro=vec3(0,0,D),rd=normalize(vec3(u,-D)),qs=ro+rd*dot(S-ro,rd)-S,qm=ro+rd*dot(M-ro,rd)-M;float ds=length(qs),dm=length(qm);
  vec2 gg=gl_FragCoord.xy/K-.5;vec3 MUC=vec3(.17,.135,.11),DO=vec3(.478,.247,.204),giay=vec3(.776,.694,.561);
  giay*=1.+.07*(n3(vec3(u*1.3,3.))-.5)+.06*(n3(vec3(u*22.,1.))-.5)+.05*(n3(vec3(u.x*90.,u.y*14.,5.))-.5);giay*=1.-dot(gg,gg)*.55;vec3 col=giay;
  // vòng độ và sao trên bản đồ
  float gq=g+t*.012,vong=vach(r-2.02,.006)+vach(r-2.14,.003)+vach(r-2.78,.003)+vach(r-1.62,.002)*.7;
  float vd=abs(fract(gq*180./PI/2.)-.5),v10=abs(fract(gq*18./PI)-.5);vong+=step(2.02,r)*step(r,2.08)*smoothstep(.12,.06,.5-vd)*.8+step(2.02,r)*step(r,2.14)*smoothstep(.03,.012,.5-v10);
  vong+=step(2.14,r)*step(r,2.78)*vach((fract(gq*6./PI)-.5)*r*PI/6.,.003)*.8;
  vec2 q0=xoay(t*.012)*u*2.3,o=floor(q0);float a0=h(o);vec2 c0=fract(q0)-.2-.6*vec2(h(o+3.),h(o+8.));float cs=length(c0),ca=atan(c0.y,c0.x);
  float sao=step(.62,a0)*smoothstep(.012,.0,cs-(.018+.035*h(o+6.))*(.55+.45*cos(ca*5.+a0*9.)));
  col=mix(col,MUC,clamp(vong*.42+sao*.75,0.,1.)*(1.-.35*mo));
  // tia mặt trời: xen kẽ tia thẳng và tia lượn, vươn dài khi che kín
  vec2 us=u-vec2(S.x,S.y)*D/(D-S.z);float ts=D/(D-S.z),rr=length(us)/ts,ga=atan(us.y,us.x)+t*.03,kk=ga*16./PI,so=floor(kk),le=mod(so,2.),dai=mix(.42,.3,le)+mo*(mix(.72,.36,le)+.22*(h(vec2(so,3.))-.5)),s=(rr-1.06)/dai;
  float lech=le*sin(rr*17.-t*1.2)*.13*smoothstep(0.,.4,s),be=abs(fract(kk)-.5+lech)*2.,mep=(1.-s)*.82;
  if(s>0.&&s<1.){float trong=smoothstep(mep+.09,mep-.02,be),vien=trong*smoothstep(mep-.2,mep-.06,be),gan=step(0.,fract(kk)-.5+lech);
    col=mix(col,mix(giay*1.06,DO,.18+.5*gan*net(rr,34.,.62)),trong*.95);col=mix(col,mix(DO,MUC,.55),vien);}
  // hào quang: nét khắc tỏa tròn, dày ở mép rồi thưa dần
  if(mo>0.){float xa=max(r-1.,0.),d=exp(-xa*2.1)*(.62+.5*n3(vec3(cos(g)*9.,sin(g)*9.,2.)));float n=net(g/PI+.0008*sin(r*9.),150.,clamp(d*.75,0.,.85));col=mix(col,mix(giay*1.22,col,smoothstep(0.,.5,xa)),mo*.9*step(1.,r));col=mix(col,DO*.9,n*mo*step(1.03,r)*smoothstep(1.15,.0,xa)*.8);}
  if(ds<rs+px){vec3 N=(qs-rd*sqrt(max(0.,rs*rs-ds*ds)))/rs;float mu=max(0.,-dot(N,rd));N.xy*=xoay(.4);float to=1.-pow(mu,.7),lo=n3(vec3(N.xy*3.,t*.1))*.6+n3(vec3(N.xy*9.,2.))*.4;
    vec3 m=mix(giay*vec3(1.02,.86,.72),DO,.5+.4*to);float v=net(asin(clamp(N.y,-1.,1.))/PI+.012*sin(N.x*6.+t*.3),38.,.18+.6*to+.35*(lo-.5));m=mix(m,DO*.55,v*.8);
    m=mix(m,MUC,smoothstep(rs-.03,rs-.012,ds));col=mix(col,m,smoothstep(rs+px,rs-px,ds));}
  if(dm<rm+px){vec3 N=(qm-rd*sqrt(max(0.,rm*rm-dm*dm)))/rm,q=N;q.xz*=xoay(1.2-t*.05);vec3 bd=texture2D(B,vec2(atan(q.z,q.x)*.1591549+.5,acos(clamp(q.y,-1.,1.))*.3183099)).rgb,dg=normalize(vec3(-q.z,1e-3,q.x)),G=((bd.r-.5)*dg+(bd.g-.5)*cross(q,dg))*2.6;G.xz*=xoay(-1.2+t*.05);
    float sg=smoothstep(-.12,.95,dot(normalize(N-G),normalize(S-M+vec3(0,0,1.2))))*(1.-smoothstep(1.5,.2,x));vec2 c=xoay(.75)*N.xy;
    float n1=net(asin(clamp(c.y,-1.,1.))/PI,44.,clamp(1.08-sg*1.25,.1,1.)),n2=net(asin(clamp(c.x,-1.,1.))/PI,44.,clamp(.62-sg*1.5,0.,1.));vec3 m=mix(giay*1.04,MUC,max(n1*.95,n2*.9));m=mix(m,MUC*.86,smoothstep(rm-.03,rm-.012,dm));
    m=mix(m,MUC*.8,(1.-sg)*.55);col=mix(col,m,smoothstep(rm+px,rm-px,dm));}
  float kim=smoothstep(.14,.0,x)*exp(-tau*1.3);vec2 dd=u-vec2(-.83,.575);float l=length(dd),ta=atan(dd.y,dd.x);kim*=exp(-l*l*22.)+.9*smoothstep(.55,.0,l)*pow(abs(cos(ta*4.)),22.);col=mix(col,vec3(1.,.95,.82),clamp(kim*1.3,0.,1.));
  col+=(h(floor(gl_FragCoord.xy))-.5)*.022;gl_FragColor=vec4(col,1.);}`;
const PHONG=Promise.race([Promise.all(['40px "Asther"','20px "Big Bang"'].map(f=>document.fonts.load(f))).catch(()=>{}),new Promise(x=>setTimeout(x,4000))]);
const troiCho=el=>{ // trả về hàm ve(p: 0..1 quãng đường đã đi, tau: số giây từ lúc va nhau, t: giây) hoặc null
  const c=document.createElement("canvas"),g=c.getContext("webgl",{alpha:false,antialias:false,depth:false,failIfMajorPerformanceCaveat:true});if(!g)return null;
  const dinh="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",mau=`precision highp float;uniform vec2 K;uniform float R,p,tau,t;uniform sampler2D A,B;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n3(vec3 q){vec3 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);vec2 c=texture2D(A,(i.xy+vec2(37.,239.)*i.z+f.xy+.5)/256.).rg;return mix(c.x,c.y,f.z);} // nhiễu 3D đọc từ ảnh tính sẵn
float f3(vec3 q){return n3(q)*.53+n3(q*2.1+7.)*.28+n3(q*4.3+3.)*.19;}
mat2 xoay(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
void main(){ // giống ảnh chụp nhật thực bằng phim: nền nâu đen, chỉ đỏ gạch và vàng cát, không khói, không tia đều
  vec2 u=(gl_FragCoord.xy-.5*K)/R;u.y-=.3;u*=1.+.09*exp(-t*.3);float hw=.5*K.x/R,D=7.,i=tau,no=step(1e-4,tau),px=1.4/R;
  float x=(hw+1.2)*1.06*(1.-p),z=.96;
  vec3 S=vec3(-x,0.,-z),M=vec3(x*.82,0.,z);float rs=1.,rm=.86;
  vec3 ro=vec3(0,0,D),rd=normalize(vec3(u,-D)),qs=ro+rd*dot(S-ro,rd)-S,qm=ro+rd*dot(M-ro,rd)-M;
  float ds=length(qs),dm=length(qm),r=length(u),kc=length(S-M),gan=smoothstep(4.6,1.9,kc),che=smoothstep(rm+px,rm-px,dm),mo=no*(1.-exp(-i*1.25)),toi=smoothstep(1.7,.1,kc);
  vec3 col=vec3(${BM.troi.map(x=>x.toFixed(4))})*(1.-.35*mo),NGA=vec3(1.,.85,.62),DO=vec3(.5,.2,.145);
  vec2 q0=u*2.1+vec2(t*.012+p*.12,0.),o=floor(q0);float a0=h(o);vec2 c0=fract(q0)-.2-.6*vec2(h(o+3.),h(o+8.));
  col+=mix(NGA,vec3(1.,.72,.5),h(o+5.))*step(.72,a0)*exp(-dot(c0,c0)*(5200.-3000.*h(o+2.)))*(.05+.5*pow(h(o+6.),4.))*(.55+1.5*toi)*(.8+.2*sin(t*.9+a0*40.));
  // mặt trời nhìn qua kính lọc: đỏ thẫm, tối dần ra mép, hạt mịn và vài sợi tối
  float con=1.-smoothstep(0.,.8,i)*no,xs=max(ds-rs,0.);vec3 hs=qs/max(ds,1e-3);
  col+=con*step(rs,ds)*(DO*exp(-xs*9.)*.5+DO*exp(-xs*1.7)*.1+vec3(.8,.34,.24)*pow(n3(hs*7.+vec3(0,t*.1,3.))*.6+n3(hs*19.+vec3(t*.2,0,xs*9.))*.4,4.)*exp(-xs*26.)*3.);
  if(ds<rs+px){vec3 N=(qs-rd*sqrt(max(0.,rs*rs-ds*ds)))/rs;float mu=max(0.,-dot(N,rd));vec3 q=N;q.xz*=xoay(t*.07);q.yz*=xoay(.35);
    float w=f3(q*2.+3.),v=f3(q*5.+w*3.),m2=n3(q*38.+w*5.+t*.25)*.6+n3(q*71.-t*.2)*.4,soi=smoothstep(.055,.0,abs(f3(q*2.6+w*2.2+11.)-.5))*smoothstep(.45,.6,n3(q*2.3+5.));
    float sg=(.3+.7*pow(mu,.55))*(.62+.5*v)*(.74+.52*m2);sg*=1.-.55*soi;sg+=.35*smoothstep(.62,.78,v)*mu;
    col=mix(col,mix(vec3(.1,.034,.024),vec3(.62,.215,.14),clamp(sg,0.,1.))*sg*.95,smoothstep(rs+px,rs-px,ds)*con);}
  // quầng nhật hoa: vài búp dài lệch nhau, sợi mảnh hơi cong, tắt nhanh khi ra xa
  if(mo>0.){float xa=max(r-1.,0.);vec2 cu=u/max(r,1e-3);cu*=xoay(.38+.16*(n3(vec3(cu*1.6,r*.5))-.5)*xa);
    float ph=atan(cu.y,cu.x),bup=pow(max(0.,cos(ph-.12)),5.)*1.+pow(max(0.,cos(ph-2.75)),7.)*.85+pow(max(0.,cos(ph+2.35)),16.)*.6+pow(max(0.,cos(ph-1.05)),26.)*.42+pow(max(0.,cos(ph+.85)),20.)*.5;
    float s1=n3(vec3(cu*5.,r*.22-t*.05)),s2=n3(vec3(cu*17.,r*.35+4.)),s3=n3(vec3(cu*46.,r*.3-t*.03)),soi=.5+.55*s1+.5*(s2-.5)*(.6+xa)+.38*(s3-.5);
    float trong=pow(r,-9.)*1.15+pow(r,-5.)*.34,ngoai=pow(r,-4.1+1.5*min(bup,1.))*(.07+.42*bup);
    float L=(trong*(.72+.45*soi)+ngoai*soi*soi*1.1)*step(.97,r)*mo*(1.+.55*exp(-i*1.6)+.1*sin(i*.75));
    col+=L*mix(NGA*.95,vec3(.58,.27,.19),smoothstep(.0,.85,xa+.22*(1.-s1)));
    col+=vec3(.7,.28,.19)*smoothstep(1.035,1.,r)*step(.985,r)*(.25+.9*s1)*mo;
    for(int k=0;k<4;k++){float l=float(k),g0=2.05+l*1.37+h(vec2(l,4.))*.9,dg=atan(sin(ph-g0),cos(ph-g0)),cao=.05+.075*h(vec2(l,9.)),y=(r-1.)/cao; // tai lửa nhỏ ở mép
      float vong=abs(length(vec2(dg/(.035+.03*h(vec2(l,2.))),y*.95))-.8+.35*(n3(vec3(dg*40.,y*2.,l+t*.15))-.5));col+=vec3(1.1,.44,.3)*smoothstep(.34,.0,vong)*step(.0,y)*mo*.9;}}
  // mặt trăng: gần như chỉ còn bóng, lưỡi sáng mảnh ở phía mặt trời
  if(dm<rm+px){vec3 N=(qm-rd*sqrt(max(0.,rm*rm-dm*dm)))/rm,q=N;q.xz*=xoay(1.2-t*.05);vec3 bd=texture2D(B,vec2(atan(q.z,q.x)*.1591549+.5,acos(clamp(q.y,-1.,1.))*.3183099)).rgb,dg=normalize(vec3(-q.z,1e-3,q.x)),G=((bd.r-.5)*dg+(bd.g-.5)*cross(q,dg))*2.2;G.xz*=xoay(-1.2+t*.05);
    vec3 Bm=normalize(N-G),L=normalize(S-M);float sg=max(0.,dot(Bm,L))*smoothstep(-.05,.3,dot(N,L)),xam=.55+.5*f3(q*3.)+(bd.b-.55)*.7;
    vec3 da=vec3(.011,.0085,.0065)+vec3(.016,.012,.008)*max(0.,dot(Bm,normalize(vec3(-.4,.5,.75))))*xam;da+=vec3(.6,.37,.23)*sg*xam*(.22+1.5/(1.+kc*kc*.3))*.62*(1.-no);col=mix(col,da,che);}
  // khoảnh khắc va: ánh sáng lọt qua mép núi thành chuỗi hạt, rồi còn một điểm sáng tắt dần
  float ke=smoothstep(.13,.01,x)*exp(-i*2.),gm=atan(u.y,u.x),hh=n3(vec3(cos(gm)*13.,sin(gm)*13.,2.))*.65+n3(vec3(cos(gm)*31.,sin(gm)*31.,6.))*.35,ben=smoothstep(.1,.95,dot(u/max(r,1e-3),normalize(vec2(-.82,.57))));
  col+=NGA*ke*ben*pow(smoothstep(.38,.8,hh),1.6)*(exp(-pow((r-1.008)*75.,2.))*4.+exp(-abs(r-1.)*16.)*.5);
  vec2 d=u-vec2(-.83,.575);float kk=dot(d,d),kim=smoothstep(.16,.0,x)*exp(-i*1.15);col+=kim*(NGA*exp(-kk*150.)*3.+NGA*.5*exp(-kk*16.)+DO*.35*exp(-sqrt(kk)*2.1));
  // phim: lóa nhẹ, tối góc, hạt
  vec2 g2=gl_FragCoord.xy/K-.5;col*=1.-.55*dot(g2,g2)*2.7;col=1.-exp(-col*1.45);col=pow(col,vec3(.8,.84,.84));
  float lum=dot(col,vec3(.4,.4,.2)),hat=h(floor(gl_FragCoord.xy/1.25)+floor(t*14.)*7.3)+h(gl_FragCoord.xy+floor(t*14.)*3.1)-1.;col+=hat*(.022+.05*sqrt(lum)*(1.-lum));
  gl_FragColor=vec4(col+vec3(.01,.008,.007),1.);}`;
  const P=g.createProgram();for(const[loai,ma]of[[g.VERTEX_SHADER,dinh],[g.FRAGMENT_SHADER,BM.coDien&&!BM.phucHung?CHO_KHAC:mau]]){const o=g.createShader(loai);g.shaderSource(o,ma);g.compileShader(o);g.attachShader(P,o)}
  g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS)){console.warn("Màn chờ dùng bản CSS:",g.getProgramInfoLog(P));return null}
  g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,"a");g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  // hai ảnh tính sẵn để shader ngắn, card đồ họa dịch nhanh: A là nhiễu, B là độ dốc và độ cao mặt trăng
  let hat=20251;const ng=()=>(hat=(hat*1664525+1013904223)>>>0)/4294967296,anh=(k,w,h,d,ten)=>{g.activeTexture(g.TEXTURE0+k);g.bindTexture(g.TEXTURE_2D,g.createTexture());g.texImage2D(g.TEXTURE_2D,0,g.RGBA,w,h,0,g.RGBA,g.UNSIGNED_BYTE,d);
    for(const[x,y]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR]])g.texParameteri(g.TEXTURE_2D,x,y);g.uniform1i(g.getUniformLocation(P,ten),k)};
  const N=new Uint8Array(65536).map(()=>ng()*256),dA=new Uint8Array(262144);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4;dA[i]=N[y*256+x];dA[i+1]=N[(y+239&255)*256+(x+37&255)]}anh(0,256,256,dA,"A");
  const W=512,Hh=256,cao=new Float32Array(W*Hh),dB=new Uint8Array(W*Hh*4),tron=v=>{v=Math.min(1,Math.max(0,v));return v*v*(3-2*v)};
  const cL=[],sL=[];for(let i=0;i<W;i++){const l=((i+.5)/W-.5)*Math.PI*2;cL.push(Math.cos(l));sL.push(Math.sin(l))}
  for(let k=0;k<150;k++){const y=ng()*2-1,a=ng()*Math.PI*2,rr=.035+.2*Math.pow(ng(),3.2),b=Math.sqrt(1-y*y),cx=Math.cos(a)*b,cz=Math.sin(a)*b,vi=Math.acos(y)/Math.PI*Hh,gh=Math.cos(rr*1.5),dv=rr*1.5/Math.PI*Hh;
    for(let j=Math.max(0,vi-dv|0);j<Math.min(Hh,vi+dv+1);j++){const th=(j+.5)/Hh*Math.PI,st=Math.sin(th),ct=Math.cos(th);for(let i=0;i<W;i++){const c=st*cL[i]*cx+ct*y+st*sL[i]*cz;if(c<gh)continue;
      const d=Math.acos(Math.min(1,c))/rr;cao[j*W+i]+=rr*(d<1?-.42*(1-tron((d-.45)/.55))+.2*tron((d-.6)/.4):.2*(1-tron((d-1)/.5)))}}}
  for(let j=0;j<Hh;j++)for(let i=0;i<W;i++)cao[j*W+i]+=(N[(j>>1)*256+(i>>1)]+N[(j>>3)*256+(i>>3)]*1.5)/255*.0035;
  for(let j=0;j<Hh;j++){const st=Math.max(.08,Math.sin((j+.5)/Hh*Math.PI)),b=Math.PI/Hh*2;for(let i=0;i<W;i++){const k=j*W+i,dx=(cao[j*W+(i+1)%W]-cao[j*W+(i+W-1)%W])/(b*st),dy=(cao[Math.min(Hh-1,j+1)*W+i]-cao[Math.max(0,j-1)*W+i])/b;
    dB[k*4]=Math.max(0,Math.min(255,127.5+dx*85));dB[k*4+1]=Math.max(0,Math.min(255,127.5+dy*85));dB[k*4+2]=Math.max(0,Math.min(255,140+cao[k]*1400))}}anh(1,W,Hh,dB,"B");
  const U=Object.fromEntries(["K","R","p","tau","t"].map(x=>[x,g.getUniformLocation(P,x)]));
  c.addEventListener("webglcontextlost",()=>{c.remove();el.classList.remove("co-gl")});
  el.prepend(c);el.classList.add("co-gl");
  const ve=(p,tau,t)=>{const w=innerWidth,hh=innerHeight,m=Math.min(devicePixelRatio||1,1.5,Math.sqrt(1.6e6/(w*hh))),W=Math.round(w*m),H=Math.round(hh*m); // giới hạn số điểm ảnh cho máy yếu
    if(c.width!=W||c.height!=H){c.width=W;c.height=H;g.viewport(0,0,W,H)}
    g.uniform2f(U.K,W,H);g.uniform1f(U.R,Math.min(w*.25,hh*.215,200)*m);g.uniform1f(U.p,p);g.uniform1f(U.tau,tau);g.uniform1f(U.t,t);g.drawArrays(g.TRIANGLES,0,3)};
  ve.bo=()=>g.getExtension("WEBGL_lose_context")?.loseContext();ve(1,.3,0);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,new Uint8Array(4));ve(0,0,0);return ve}; // vẽ nháp một lần để card đồ họa dịch sẵn
const CHO=(()=>{
  const el=document.getElementById("cho"),G=document.documentElement;
  const it=matchMedia("(prefers-reduced-motion:reduce)").matches;let dich=0,san=it,dong=false,baoMo,baoSang;const troi=it?null:troiCho(el),mo=new Promise(x=>baoMo=x),sang=new Promise(x=>baoSang=x);
  const khoa=k=>[...document.body.children].forEach(x=>{if(x!=el&&x.tagName!="SCRIPT")x.inert=k});
  G.classList.add("dang-cho");if(!it)G.classList.add("dang-lao");document.addEventListener("DOMContentLoaded",()=>{if(!dong)khoa(true)});
  const LAO=4.4,GIU=.9,CHAY=troi?.45:.05; // giây: trôi vào nhau, rồi sáng dần trước khi cho làm việc nặng
  let t=0,truoc=0,deu=0,bat=0;
  const quay=bay=>{
    if(!el.isConnected)return;const dt=(bay-(truoc||bay))/1000;truoc=bay;bat||=bay;
    if(deu<CHAY){deu=dt<.05?deu+dt:0;if(bay-bat>1600)deu=CHAY}else t+=Math.min(.04,dt); // card đồ họa hay khựng nửa giây sau lần vẽ đầu, đợi qua đoạn đó mới xuất phát; máy khựng thì chạy tiếp từ chỗ cũ, không nhảy cóc
    const s=Math.min(1,t/LAO),p=.5*s+.5*s*s*(3-2*s),tau=Math.max(0,t-LAO);
    if(troi)troi(p,tau,t);else el.style.setProperty("--p",p);
    if(tau)el.classList.add("toan-phan");if(tau>GIU)daSang();requestAnimationFrame(quay)};
  function daSang(){if(san&&!it)return;san=true;G.classList.remove("dang-lao");baoSang();if(dich>=100)moMan()}
  if(!it)requestAnimationFrame(quay);if(it||document.hidden)daSang();setTimeout(daSang,10000);
  function moMan(){
    if(dong)return;dong=true;G.classList.remove("dang-lao");clearTimeout(cham);clearTimeout(het);khoa(false);G.classList.remove("dang-cho");el.classList.add("mo");baoMo();setTimeout(()=>{el.remove();troi?.bo()},1500)}
  const cham=setTimeout(()=>{el.querySelector("p").textContent="Mạng hơi chậm, vẫn đang tải";const b=el.querySelector("button");b.hidden=false;b.onclick=moMan},12000),
    het=setTimeout(moMan,25000); // không bao giờ bắt khách chờ mãi
  const ghi=()=>el.setAttribute("aria-valuenow",Math.round(dich));
  return{mo,sang,them(n){if(dich<100){dich=Math.min(97,dich+n);ghi()}},xong(){dich=100;ghi();if(san||document.hidden)moMan()}}
})();
