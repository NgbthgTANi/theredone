/* Ra mắt tác phẩm: vừa đăng xong thì tranh cháy hiện ra giữa màn hình (cùng kiểu với lúc tranh xuất hiện ở trang chính),
   bấm Đóng thì tan thành tro. Máy không có WebGL hoặc tắt hiệu ứng chuyển động thì chỉ mờ dần. Gọi: raMat(tacPham, blobAnh) */
async function raMat(tp,blob){
  const D=document.createElement("dialog"),url=URL.createObjectURL(blob),HIEN=2.4,TAN=1.7;D.className="ra-mat";D.setAttribute("aria-labelledby","ra-mat-ten");
  D.innerHTML=`<i class="toi" aria-hidden="true"></i><i class="hao" aria-hidden="true"></i><img alt=""><div class="ra-mat-chu"><p>Đã đăng lên trang</p><h2 id="ra-mat-ten"></h2><button type="button" class="chinh">Đóng</button></div>`;
  const im=D.querySelector("img"),chu=D.querySelector(".ra-mat-chu"),nut=D.querySelector("button");im.src=url;D.querySelector("h2").textContent=tp.ten;
  let dong=false,xong,ve=null;const het=new Promise(x=>xong=x);
  const don=()=>{D.close();D.remove();URL.revokeObjectURL(url);ve?.bo();xong()};
  const tat=()=>{if(dong)return;dong=true;D.classList.add("tan");if(!ve)setTimeout(don,650)};
  nut.onclick=tat;D.addEventListener("cancel",e=>{e.preventDefault();tat()});
  document.body.append(D);await im.decode().catch(()=>{});D.showModal();nut.focus({preventScroll:true});
  // khung tranh: chừa chỗ cho chữ ở dưới
  const khung=()=>{const W=innerWidth,H=innerHeight,tren=H*.06,cao=Math.max(120,H-chu.offsetHeight-tren*2.4),q=(im.naturalWidth||2)/(im.naturalHeight||3);let h=cao,w=h*q;if(w>W*.84){w=W*.84;h=w/q}return{W,H,w,h,x:W/2,y:tren+cao/2}};
  if(!matchMedia("(prefers-reduced-motion:reduce)").matches)try{ve=dung()}catch(e){console.warn(e)}
  if(!ve)D.classList.add("phang");
  return het;

  function dung(){
    const c=document.createElement("canvas"),g=c.getContext("webgl",{alpha:true,antialias:true});if(!g)return null;
    const lap=(v,f)=>{const P=g.createProgram();for(const[k,m]of[[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const o=g.createShader(k);g.shaderSource(o,m);g.compileShader(o);g.attachShader(P,o)}g.linkProgram(P);if(!g.getProgramParameter(P,g.LINK_STATUS))throw new Error(g.getProgramInfoLog(P));return P};
    const uni=(P,...t)=>Object.fromEntries(t.map(x=>[x,g.getUniformLocation(P,x)]));
    const A=lap(`attribute vec2 a;uniform vec2 K,C,S,N;varying vec2 v;void main(){v=a*.5+.5;vec3 p=vec3(a*S*.5,0.);
p=vec3(p.x*cos(N.x),p.y,-p.x*sin(N.x));p=vec3(p.x,p.y*cos(N.y)-p.z*sin(N.y),p.y*sin(N.y)+p.z*cos(N.y));float w=1.-p.z/1500.;gl_Position=vec4((p.xy+C*w)/K*2.,0.,w);}`,
`precision highp float;uniform sampler2D I;uniform float lo,t,gl;uniform vec2 sc;varying vec2 v;
float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float nz(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+1.),f.x),f.y);}
void main(){float m=1.-lo;vec2 u=v;u.x+=sin(u.y*18.+t*3.)*m*.007;float o=m*.012;vec4 c=texture2D(I,u);c.r=texture2D(I,u+vec2(o,0)).r;c.b=texture2D(I,u-vec2(o,0)).b;
float e=nz(v*sc)*.62+nz(v*sc*3.7)*.38-(1.-lo)*1.16+.08;if(e<0.)discard;
c.rgb=mix(c.rgb,mix(vec3(.6,.25,.16),vec3(1.,.8,.52),smoothstep(.045,.0,e))*c.a,smoothstep(.085,.03,e));float d=abs(v.x*.8+v.y*.6-gl);c.rgb+=vec3(1.,.93,.8)*.3*(1.-smoothstep(0.,.17,d))*c.a;gl_FragColor=min(c,vec4(c.a>0.?1.:0.));}`);
    const B=lap("attribute vec4 b;uniform vec2 K;uniform float m;varying float s;void main(){s=b.w;gl_Position=vec4(b.xy/K*2.,0.,1.);gl_PointSize=b.z*m;}",
"precision mediump float;varying float s;void main(){float d=length(gl_PointCoord-.5)*2.,f=pow(max(0.,1.-d),1.6)*s;gl_FragColor=vec4(vec3(1.,.5+.35*s*s,.25+.3*s)*f,0.);}");
    const uA=uni(A,"K","C","S","N","I","lo","t","gl","sc"),uB=uni(B,"K","m"),aA=g.getAttribLocation(A,"a"),aB=g.getAttribLocation(B,"b"),bA=g.createBuffer(),bB=g.createBuffer();
    g.bindBuffer(g.ARRAY_BUFFER,bA);g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),g.STATIC_DRAW);g.enable(g.BLEND);
    const m=Math.min(devicePixelRatio||1,2),k0=khung(),nho=document.createElement("canvas"),s=Math.min(1,k0.h*m*1.15/im.naturalHeight,g.getParameter(g.MAX_TEXTURE_SIZE)/Math.max(im.naturalWidth,im.naturalHeight));
    nho.width=Math.max(1,im.naturalWidth*s|0);nho.height=Math.max(1,im.naturalHeight*s|0);const n2=nho.getContext("2d");n2.imageSmoothingQuality="high";n2.drawImage(im,0,0,nho.width,nho.height);
    g.bindTexture(g.TEXTURE_2D,g.createTexture());g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL,true);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,nho);
    for(const[x,y]of[[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_MAG_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(g.TEXTURE_2D,x,y);
    const SO=700,tro=[],dl=new Float32Array(SO*4),mem=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x));let truoc=0,t=0,lo=0,du=0,mx=0,my=0,tx=0,ty=0,song=true;
    const chuot=e=>{if(e.pointerType=="mouse"){tx=e.clientX/innerWidth-.5;ty=e.clientY/innerHeight-.5}};D.addEventListener("pointermove",chuot);
    c.addEventListener("webglcontextlost",()=>{if(!song)return;song=false;ve=null;c.remove();dong?don():D.classList.add("phang")});
    D.insertBefore(c,chu);
    const quay=bay=>{
      if(!song)return;const dt=truoc?Math.min(.05,(bay-truoc)/1000):0;truoc=bay;t+=dt; // máy khựng thì chạy tiếp, không nhảy cóc
      const cu=lo;lo=dong?Math.max(0,lo-dt/TAN):Math.min(1,lo+dt/HIEN);const L=mem(lo),k=khung(),{W,H}=k;
      if(c.width!=Math.round(W*m)||c.height!=Math.round(H*m)){c.width=Math.round(W*m);c.height=Math.round(H*m);g.viewport(0,0,c.width,c.height)}
      mx+=(tx-mx)*(1-Math.exp(-dt*4));my+=(ty-my)*(1-Math.exp(-dt*4));
      const ph=dong?1+(1-L)*.05:.88+L*.12,w=k.w*ph,h=k.h*ph,cx=k.x-W/2,cy=H/2-k.y+Math.sin(t*.9)*4;
      if(lo!=cu){du+=dt*(dong?330:170);while(du>1){du--;if(tro.length<SO){const v=1.1+Math.random()*1.6;tro.push({x:cx+(Math.random()-.5)*w,y:cy+(Math.random()-.5)*h,vx:(Math.random()-.5)*46,vy:20+Math.random()*70,s:v,l:v,r:3+Math.random()*6})}}}
      g.clearColor(0,0,0,0);g.clear(g.COLOR_BUFFER_BIT);
      if(L>.001){g.blendFunc(g.ONE,g.ONE_MINUS_SRC_ALPHA);g.useProgram(A);g.bindBuffer(g.ARRAY_BUFFER,bA);g.enableVertexAttribArray(aA);g.vertexAttribPointer(aA,2,g.FLOAT,false,0,0);
        g.uniform2f(uA.K,W,H);g.uniform2f(uA.C,cx,cy);g.uniform2f(uA.S,w,h);g.uniform2f(uA.N,mx*.5+(1-L)*(dong?.12:-.45),my*.35);g.uniform1f(uA.lo,L);g.uniform1f(uA.t,t);g.uniform1f(uA.gl,dong?-1:(t-HIEN+.2)*1.5-.3);g.uniform2f(uA.sc,...(k.w/k.h>.85?[8,8]:[6,9]));g.drawArrays(g.TRIANGLE_STRIP,0,4)}
      let n=0;for(let i=tro.length;i--;){const o=tro[i];o.s-=dt;if(o.s<=0){tro.splice(i,1);continue}o.vx+=Math.sin(t*2.3+i)*dt*40;o.vy+=dt*34;o.x+=o.vx*dt;o.y+=o.vy*dt;const f=o.s/o.l;dl.set([o.x,o.y,o.r,Math.min(1,(1-f)*8)*f],n++*4)}
      if(n){g.blendFunc(g.ONE,g.ONE);g.useProgram(B);g.bindBuffer(g.ARRAY_BUFFER,bB);g.bufferData(g.ARRAY_BUFFER,dl.subarray(0,n*4),g.DYNAMIC_DRAW);g.enableVertexAttribArray(aB);g.vertexAttribPointer(aB,4,g.FLOAT,false,0,0);g.uniform2f(uB.K,W,H);g.uniform1f(uB.m,m);g.drawArrays(g.POINTS,0,n)}
      if(dong&&lo<=0){D.classList.add("het");if(!n||(du+=dt)>1.9){song=false;return don()}} // đợi tro bay hết
      requestAnimationFrame(quay)};
    requestAnimationFrame(quay);
    return{bo(){song=false;g.getExtension("WEBGL_lose_context")?.loseContext()}}}
}
