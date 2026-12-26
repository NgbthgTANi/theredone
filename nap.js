/* Nạp tác phẩm đã đăng thay cho tranh mẫu. Phải đứng sau du-lieu.js và kho.js trong index.html */
let quaLau=false; // mạng chậm quá 6 giây thì cứ hiện tranh mẫu, không thay giữa chừng
const TRANH_SAN=Promise.race([(async()=>{
  try{const ds=await KHO.ds();
    if(ds.length&&!quaLau)TRANH.splice(0,TRANH.length,...ds.map((t,i)=>{const mau=(t.mau||[]).filter(m=>MAU[m]);
      const anh=t.loai=="Album"&&Array.isArray(t.anh)?t.anh.filter(x=>x?.img):[];
      return{loai:anh.length?"Album":t.loai=="Logo"?"Logo":"Poster",anh,so:anh.length?t.anh.find(x=>Array.isArray(x?.so))?.so:null,kieuSo:anh.length?t.anh.find(x=>x?.kieu&&!x.img)?.kieu:"",ten:t.ten||"",credit:t.credit||"",img:t.img||"",tiet:Array.isArray(t.tiet)?t.tiet:[],mau:mau.length?mau:["den"],id:i}}))}
  catch(e){console.warn("Không tải được tác phẩm đã đăng, đang dùng tranh mẫu.",e)}})(),new Promise(x=>setTimeout(()=>{quaLau=true;x()},6000))]);
