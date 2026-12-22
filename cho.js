/* Màn chờ lúc mở trang: nhật thực. Mặt trăng trôi che dần mặt trời đỏ theo phần đã tải thật,
   che kín thì vành nhật hoa bừng lên rồi trang mở ra từ giữa.
   Các file khác gọi CHO.them(số) khi tải xong một phần (tổng 100) và CHO.xong() khi đã sẵn sàng. */
// Phông chữ tải song song để không chặn trang; ai cần vẽ chữ thì chờ biến này (tối đa 4 giây)
const PHONG=new Promise(x=>{const l=document.getElementById("phong");if(l.media=="all")return x();l.addEventListener("load",x);l.addEventListener("error",x);setTimeout(x,4000)});
const CHO=(()=>{
  const el=document.getElementById("cho"),G=document.documentElement,so=el.querySelector("b");
  const it=matchMedia("(prefers-reduced-motion:reduce)").matches;let dich=0,hien=0,dong=false,baoMo;const mo=new Promise(x=>baoMo=x);
  const khoa=k=>[...document.body.children].forEach(x=>{if(x!=el&&x.tagName!="SCRIPT")x.inert=k});
  G.classList.add("dang-cho");document.addEventListener("DOMContentLoaded",()=>{if(!dong)khoa(true)});
  const ve=()=>{
    hien+=(dich-hien)*.12;if(dich-hien<.4)hien=dich;
    const n=Math.round(hien);so.textContent=n;el.setAttribute("aria-valuenow",n);el.style.setProperty("--p",hien/100);
    if(dich>=100&&hien>=100){el.classList.add("toan-phan");return void setTimeout(moMan,it?0:950)}
    if(!dong)requestAnimationFrame(ve)};
  function moMan(){
    if(dong)return;dong=true;clearTimeout(cham);clearTimeout(het);khoa(false);G.classList.remove("dang-cho");el.classList.add("mo");baoMo();setTimeout(()=>el.remove(),1500)}
  const cham=setTimeout(()=>{el.querySelector("p span").textContent="Mạng hơi chậm, vẫn đang tải";const b=el.querySelector("button");b.hidden=false;b.onclick=moMan},8000),
    het=setTimeout(moMan,25000); // không bao giờ bắt khách chờ mãi
  requestAnimationFrame(ve);
  return{mo,them(n){dich=Math.min(97,dich+n)},xong(){dich=100;if(document.hidden)moMan()}}
})();
