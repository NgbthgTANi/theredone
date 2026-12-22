/* Màn chờ lúc mở trang: mặt trời đỏ từ bên trái, mặt trăng từ bên phải, lại gần nhau theo phần đã tải thật.
   Tải đủ thì chạm nhau ở giữa, bùng sóng xung kích, thành nhật thực rồi trang mở ra từ giữa.
   Vẽ bằng WebGL thuần (không thư viện) để hiện ngay; máy không chạy được thì dùng bản CSS trong style.css.
   Các file khác gọi CHO.them(số) khi tải xong một phần (tổng 100) và CHO.xong() khi đã sẵn sàng. */
// Phông chữ tải song song để không chặn trang; ai cần vẽ chữ thì chờ biến này (tối đa 4 giây)
const PHONG=new Promise(x=>{const l=document.getElementById("phong");if(l.media=="all")return x();l.addEventListener("load",x);l.addEventListener("error",x);setTimeout(x,4000)});
const troiCho=el=>{ // trả về hàm ve(p: 0..1 phần đã tải, tau: số giây từ lúc tải đủ, t: giây) hoặc null
  const c=document.createElement("canvas"),g=c.getContext("webgl",{alpha:false,antialias:false,depth:false,failIfMajorPerformanceCaveat:true});if(!g)return null;
  const dinh="attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}",mau=`precision highp float;uniform vec2 K;uniform float R,p,tau,t;
float h(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+1.),f.x),f.y);}
float f3(vec2 q){return n(q)*.55+n(q*2.1+7.)*.3+n(q*4.3+3.)*.15;}
void main(){
  vec2 u=(gl_FragCoord.xy-.5*K)/R;u.y-=.35;float hw=.5*K.x/R;
  float gop=clamp(tau/.42,0.,1.),x=tau>0.?1.-gop*gop*gop:mix(hw+.15,1.,p),i=tau-.42,no=step(0.,i);
  float gan=smoothstep(3.2,1.,x)*(1.-gop);
  if(no>.5)u+=normalize(u+1e-4)*.16*exp(-i*3.)*sin((length(u)-i*7.)*3.)*exp(-pow(length(u)-1.-i*7.,2.)*.6);
  vec2 s=u+vec2(x,0.),m=u-vec2(x,0.);
  float a=smoothstep(0.,1.6,s.x)*gan; s.x-=a*.16*exp(-s.y*s.y*5.); // mặt trời bị hút về phía mặt trăng
  float ds=length(s),dm=length(m),r=length(u),px=1.5/R;
  vec3 col=vec3(.043,.027,.027);
  float sao=h(floor(u*R/3.));col+=vec3(.75,.55,.5)*step(.9988,sao)*(.35+.35*sin(t*2.+sao*9e3));
  col+=vec3(.42,.05,.06)*f3(u*.7+vec2(t*.05,0.))*exp(-r*.45)*(.35+.65*p); // khói đỏ
  float chop=.9+.1*sin(t*3.);
  // mặt trời
  vec2 cs=s/max(ds,1e-3);float lua=f3(cs*2.6+vec2(t*.25,-t*.2)+ds*.7);
  float sang=1.-gop;
  col+=(vec3(1.,.2,.1)*exp(-(ds-1.)*3.4)*(.55+.7*lua)+vec3(.6,.05,.06)*exp(-(ds-1.)*1.05)*.55)*step(1.,ds)*mix(1.,.35,gop)*chop;
  if(ds<1.+px){float mu=sqrt(max(0.,1.-ds*ds)),hat=f3(s*4.5/(.45+mu)+t*.18);
    vec3 da=mix(vec3(.55,.01,.03),vec3(1.5,.2,.09),pow(mu,.6));da=mix(da,vec3(2.2,.75,.32),pow(mu,2.5)*smoothstep(.35,.8,hat));da*=.45+1.1*hat;
    col=mix(da,col,smoothstep(1.-px,1.+px,ds));}
  // dải lửa bị kéo sang mặt trăng khi lại gần
  float giua=smoothstep(-x-.1,-x+1.,u.x)*smoothstep(x,x-1.4,u.x);
  col+=vec3(1.,.36,.18)*giua*gan*gan*1.4*exp(-abs(u.y+.1*sin(u.x*5.-t*6.))*(7.-3.*n(vec2(u.x*3.-t*4.,u.y*5.))))*n(vec2(u.x*4.-t*5.,u.y*9.));
  // vành nhật hoa sau cú chạm
  float no2=no*(1.-exp(-i*5.)),k=no2*(1.+.5*exp(-i*2.5));vec2 cu=u/max(r,1e-3);
  float tia=pow(n(cu*3.1+vec2(2.,t*.1)),1.6)*.9+pow(n(cu*8.+vec2(t*.16,5.)),2.5)*.7+pow(n(cu*23.+9.),4.)*.6,xa=max(r-1.,0.);tia=1.15*(1.-exp(-tia*1.15));
  col+=k*step(.98,r)*(vec3(1.,.82,.7)*exp(-xa*9.)*1.1+vec3(1.,.27,.16)*exp(-xa*(3.6-2.4*tia))*(.25+tia)+vec3(.55,.03,.06)*exp(-xa*.9)*.5*(.5+tia));
  // mặt trăng
  float che=smoothstep(1.012+px,1.012-px,dm);
  vec3 dat=vec3(.028,.016,.017)*(.6+.8*f3(m*3.+4.));
  float vien=pow(clamp(dm,0.,1.),14.)*smoothstep(.1,-1.,m.x/max(dm,1e-3));dat+=vec3(1.,.2,.12)*vien*(.18+.9*gan)*(1.-gop);
  dat+=vec3(.35,.06,.06)*pow(clamp(dm,0.,1.),20.)*.5*(1.-gop);
  col=mix(col,dat,che);
  // chạm: tia lửa ở điểm tiếp xúc, lóe, sóng xung kích, tàn lửa
  float cham=exp(-pow((tau-.05)*9.,2.))*step(1e-4,tau);
  col+=vec3(1.,.75,.55)*cham*(.05/(abs(u.x)*2.+.05)*exp(-abs(u.y)*1.6)+.5*exp(-r*2.5));
  if(no>.5){
    col+=vec3(1.,.34,.22)*exp(-i*9.)*.8*exp(-r*.28);
    float v=r-1.-i*7.;col+=vec3(1.,.24,.15)*(exp(-v*v*40.)+.28*exp(-abs(v)*1.6)*step(v,0.))*exp(-i*2.6)*(.6+.8*n(cu*6.));
    float goc=atan(u.y,u.x)*22.,o=floor(goc),z=h(vec2(o,3.)),toc=1.05+(1.5+4.5*z)*(1.-exp(-i*2.2)),dai=.05+.4*exp(-i*3.);
    col+=vec3(1.,.5,.28)*step(.45,h(vec2(o,8.)))*smoothstep(.32/r,0.,abs(fract(goc)-.5))*smoothstep(toc-dai,toc,r)*step(r,toc)*exp(-i*1.7)*1.6;
    float kc=length(u-vec2(.72,.71));vec2 q=abs(u-vec2(.72,.71));float l=smoothstep(.05,.22,i)*exp(-max(i-.2,0.)*1.7);
    col+=l*(vec3(1.,.9,.8)*exp(-kc*kc*70.)*1.6+vec3(1.,.4,.28)*exp(-kc*3.4)*.55+vec3(1.,.8,.7)*(exp(-q.y*60.-q.x*2.4)+exp(-q.x*60.-q.y*2.4))*.6);
  }
  col=1.-exp(-col*1.25);col+=(h(gl_FragCoord.xy+fract(t))-.5)*.012;gl_FragColor=vec4(col,1.);}`;
  const P=g.createProgram();for(const[loai,ma]of[[g.VERTEX_SHADER,dinh],[g.FRAGMENT_SHADER,mau]]){const o=g.createShader(loai);g.shaderSource(o,ma);g.compileShader(o);g.attachShader(P,o)}
  g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS)){console.warn("Màn chờ dùng bản CSS:",g.getProgramInfoLog(P));return null}
  g.useProgram(P);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);const a=g.getAttribLocation(P,"a");g.enableVertexAttribArray(a);g.vertexAttribPointer(a,2,g.FLOAT,false,0,0);
  const U=Object.fromEntries(["K","R","p","tau","t"].map(x=>[x,g.getUniformLocation(P,x)]));
  c.addEventListener("webglcontextlost",()=>{c.remove();el.classList.remove("co-gl")});
  el.prepend(c);el.classList.add("co-gl");
  const ve=(p,tau,t)=>{const w=innerWidth,hh=innerHeight,m=Math.min(devicePixelRatio||1,1.5,Math.sqrt(1.6e6/(w*hh))),W=Math.round(w*m),H=Math.round(hh*m); // giới hạn số điểm ảnh cho máy yếu
    if(c.width!=W||c.height!=H){c.width=W;c.height=H;g.viewport(0,0,W,H)}
    g.uniform2f(U.K,W,H);g.uniform1f(U.R,Math.min(w*.2,hh*.17,140)*m);g.uniform1f(U.p,p);g.uniform1f(U.tau,tau);g.uniform1f(U.t,t);g.drawArrays(g.TRIANGLES,0,3)};
  ve.bo=()=>g.getExtension("WEBGL_lose_context")?.loseContext();return ve};
const CHO=(()=>{
  const el=document.getElementById("cho"),G=document.documentElement,so=el.querySelector("b");
  const it=matchMedia("(prefers-reduced-motion:reduce)").matches;let dich=0,hien=0,truoc=0,du=0;const troi=it?null:troiCho(el);let dong=false,baoMo;const mo=new Promise(x=>baoMo=x);
  const khoa=k=>[...document.body.children].forEach(x=>{if(x!=el&&x.tagName!="SCRIPT")x.inert=k});
  G.classList.add("dang-cho");document.addEventListener("DOMContentLoaded",()=>{if(!dong)khoa(true)});
  // vẽ trời riêng, chạy tiếp cả lúc màn đang mở ra
  const quay=t=>{if(!el.isConnected)return;troi(hien/100,du?(t-du)/1000:0,t/1000);requestAnimationFrame(quay)};if(troi)requestAnimationFrame(quay);
  const ve=bay=>{
    const dt=Math.min(.05,(bay-(truoc||bay))/1000);truoc=bay; // mạng nhanh mấy cũng cho hai bên khoảng một giây để lại gần
    hien=Math.min(dich,hien+Math.min(Math.max((dich-hien)*(1-Math.exp(-dt*7)),dt*12),dt*95));
    const n=Math.round(hien);so.textContent=n;el.setAttribute("aria-valuenow",n);el.style.setProperty("--p",hien/100);
    if(dich>=100&&hien>=100){du=bay;el.classList.add("toan-phan");return void setTimeout(moMan,it?0:1500)}
    if(!dong)requestAnimationFrame(ve)};
  function moMan(){
    if(dong)return;dong=true;clearTimeout(cham);clearTimeout(het);khoa(false);G.classList.remove("dang-cho");el.classList.add("mo");baoMo();setTimeout(()=>{el.remove();troi?.bo()},1500)}
  const cham=setTimeout(()=>{el.querySelector("p span").textContent="Mạng hơi chậm, vẫn đang tải";const b=el.querySelector("button");b.hidden=false;b.onclick=moMan},8000),
    het=setTimeout(moMan,25000); // không bao giờ bắt khách chờ mãi
  requestAnimationFrame(ve);
  return{mo,them(n){dich=Math.min(97,dich+n)},xong(){dich=100;if(document.hidden)moMan()}}
})();
