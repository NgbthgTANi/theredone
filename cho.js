/* Màn chờ lúc mở trang: vòng nhật thực đỏ khép dần theo phần đã tải thật.
   Các file khác gọi CHO.them(số) khi tải xong một phần (tổng 100) và CHO.xong() khi đã sẵn sàng. */
// Phông chữ tải song song để không chặn trang; ai cần vẽ chữ thì chờ biến này (tối đa 4 giây)
const PHONG=new Promise(x=>{const l=document.getElementById("phong");if(l.media=="all")return x();l.addEventListener("load",x);l.addEventListener("error",x);setTimeout(x,4000)});
const CHO=(()=>{
  const el=document.getElementById("cho"),G=document.documentElement,vong=el.querySelector(".vong"),so=el.querySelector("b");
  let dich=0,hien=0,dong=false,baoMo;const mo=new Promise(x=>baoMo=x);
  const khoa=k=>[...document.body.children].forEach(x=>{if(x!=el&&x.tagName!="SCRIPT")x.inert=k});
  G.classList.add("dang-cho");document.addEventListener("DOMContentLoaded",()=>{if(!dong)khoa(true)});
  const ve=()=>{
    hien+=(dich-hien)*.12;if(dich-hien<.4)hien=dich;
    const n=Math.round(hien);so.textContent=n;el.setAttribute("aria-valuenow",n);vong.style.strokeDashoffset=100-hien;
    if(dich>=100&&hien>=100)return moMan();
    if(!dong)requestAnimationFrame(ve)};
  function moMan(){
    if(dong)return;dong=true;clearTimeout(cham);clearTimeout(het);khoa(false);G.classList.remove("dang-cho");el.classList.add("mo");baoMo();setTimeout(()=>el.remove(),1500)}
  const cham=setTimeout(()=>{el.querySelector("p").textContent="Mạng hơi chậm, vẫn đang tải";const b=el.querySelector("button");b.hidden=false;b.onclick=moMan},8000),
    het=setTimeout(moMan,25000); // không bao giờ bắt khách chờ mãi
  requestAnimationFrame(ve);
  return{mo,them(n){dich=Math.min(97,dich+n)},xong(){dich=100;if(document.hidden)moMan()}}
})();
