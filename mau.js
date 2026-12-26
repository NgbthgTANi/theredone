/* Màu của website. CHON là bản dùng khi admin chưa chọn; mọi trang và phần 3D đều lấy màu từ đây.
   nen nền · chu chữ · mo chữ phụ · do màu nhấn · tren chữ trên màu nhấn · vien viền · sang chữ đang chọn/khớp · trang chữ nổi nhất · the ô nhập
   quang, luc quầng sáng sau tranh và độ mạnh · khoi1, khoi2 khói · chao nền trang lời chào
   khac: màu tranh khắc nhật thực (giay nền, muc nét trên nền, do tia và mặt trời, sang và toi hai tông của mặt trăng, hao vầng sáng)
   coDien, phucHung: kiểu cổ điển với trời đêm, hàng cột đá và nền gạch (hai màu hiện có đều dùng) · canh: màu của cảnh đó (troi từ trên xuống dưới, may mây, bong bóng đổ, ten chữ tên trang, vom sáng hắt trên/dưới, trang ánh trăng, den đèn, da cột, san nền) */
const CHON=7;
const BM=(()=>{
  const goc={ten:"Nâu cổ",nen:"#312822",chu:"#c6b18f",mo:"#b5a180",do:"#7a3f34",tren:"#f0e2c4",vien:"#5a452d",o:"#7d6544",sang:"#e9d6ae",trang:"#f0e2c4",the:"#3b3029",cho:"#231c18",quang:"#7a3f34",luc:.62,den:"#c6b18f",khoi1:[.42,.2,.15],khoi2:[.78,.66,.5],mep:"#5a452d",sangNen:false};
  const B={
    6:{...goc,ten:"Màn đêm",kieu:"Xanh đêm, vàng đồng",nen:"#0a1424",chu:"#ece3d0",mo:"#b9b4a6",do:"#b04a26",tren:"#fff3dc",vien:"#4a4a45",o:"#6f7078",sang:"#e8c27a",trang:"#fff8e8",the:"#13203a",cho:"#0e1b32",choChu:"#ece3d0",khac:{giay:"#13233f",muc:"#b99a5e",do:"#b8542c",sang:"#ecd9ac",toi:"#0a1426",hao:"#54383a"},chao:"#13233f",quang:"#c2481c",luc:.8,den:"#ffd9a0",khoi1:[.5,.17,.06],khoi2:[.2,.3,.52],mep:"#c9a35a",coDien:true,phucHung:true,muc:"#e0bd78",
      canh:{troi:["#040a18","#0a1d3f","#172a4e","#2a2a42","#141a2c","#070c16"],may:["196,92,48","70,112,176","3,8,20"],bong:"#02050c",ten:["#fffaf0","#efe2c6","#d0a050"],vom:["#6f90c8","#0a0d16"],trang:"#a8c4f2",den:"#ffa566",da:"#8f8a80",san:"#4a4b52"}},
    7:{...goc,ten:"Bích họa",kieu:"Nâu đất, đỏ gạch",nen:"#211a15",chu:"#eadcc0",mo:"#c6b18f",o:"#8a7150",sang:"#dcc08c",the:"#312822",cho:"#c6b18f",choChu:"#312822",khac:{giay:"#c6b18f",muc:"#2b221c",do:"#7a3f34",sang:"#c6b18f",toi:"#2b221c",hao:"#f2d8af"},chao:"#5b352b",luc:.8,mep:"#c6b18f",coDien:true,phucHung:true,muc:"#c6b18f",
      canh:{troi:["#17110d","#312822","#5a452d","#7a3f34","#2c221c","#17110d"],may:["198,150,96","198,177,143","16,11,8"],bong:"#0d0806",ten:["#fff6e2","#eadcc0","#b8935c"],vom:["#b59c74","#130d09"],trang:"#f0d9a8",den:"#ffb070",da:"#a8987c",san:"#5c4a38"}}};
  // Quản trị chọn màu trong admin.html, lựa chọn nằm ở KHO.mauUrl (ảnh nhỏ có bề ngang bằng số bản màu). Máy khách nhớ lại số đó để lần sau vào đúng màu ngay
  const G=document.documentElement,nho=n=>{try{localStorage.setItem("giao-dien",n);return localStorage.getItem("giao-dien")==n}catch{return false}};
  const ap=k=>{const c=B[k];for(const x of["nen","chu","mo","do","tren","vien","o","sang","trang","the","cho","choChu","chao"])c[x]?G.style.setProperty("--"+x,c[x]):G.style.removeProperty("--"+x);G.classList.toggle("co-dien",!!c.coDien);G.classList.toggle("phuc-hung",!!c.phucHung);G.style.colorScheme=c.sangNen?"light":"dark"};
  const thu=new URLSearchParams(location.search).get("mau"),xemThu=!!B[thu]; // thêm ?mau=số vào địa chỉ để xem thử, không đổi gì của người khác
  let k=CHON;if(xemThu)k=thu;else try{const x=localStorage.getItem("giao-dien");if(B[x])k=x}catch{}
  k=+k;ap(k);const c=B[k];window.GIAO_DIEN={B,k,ap,nho};
  const url=typeof KHO!="undefined"&&KHO.mauUrl();
  if(url&&!xemThu){const a=new Image();a.onload=()=>{const n=a.naturalWidth;if(!B[n]||n==GIAO_DIEN.k)return;const duoc=nho(n);
      if(document.querySelector("#ql")){GIAO_DIEN.k=n;ap(n);dispatchEvent(new Event("giao-dien"))}else if(duoc&&performance.now()<5000)location.reload()};a.src=url+"?t="+Math.floor(Date.now()/3e4)} // vào chưa lâu thì tải lại cho đúng màu, còn không để lần sau
  return c})();
