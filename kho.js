/* Nơi lưu tác phẩm đăng từ trang admin.html.
   Điền 2 dòng dưới sau khi tạo dự án Supabase (cách làm ở HUONG-DAN-ADMIN.md).
   Để trống thì chạy CHẾ ĐỘ THỬ: tác phẩm chỉ lưu trong trình duyệt của máy đang dùng, người khác không thấy. */
const SUPABASE_URL="https://afiftsoqxjmwscebmjre.supabase.co";
const SUPABASE_KEY="sb_publishable_fQN8y_E3mSo72gFaraPZNA_I-SQ_Xfi"; // khóa "publishable", để công khai được. Tuyệt đối không dán khóa service_role / secret

const KHO=(()=>{
  const THAT=!!(SUPABASE_URL&&SUPABASE_KEY),O="theredone-tac-pham",VAO="theredone-thu";
  const maMoi=()=>crypto.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
  const CHUA="Supabase chưa có bảng tác phẩm. Chạy file supabase-cai-dat.sql trước (xem hướng dẫn).";
  const CHUA_ALBUM="Supabase chưa bật phần album. Vào SQL Editor chạy file supabase-album.sql một lần rồi thử lại.";
  let sb;
  const kn=async()=>sb||(sb=(await import("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm")).createClient(SUPABASE_URL,SUPABASE_KEY));
  const dich=m=>/invalid login/i.test(m)?"Sai email hoặc mật khẩu."
    :/not confirmed/i.test(m)?"Email này chưa được xác nhận trong Supabase."
    :/'anh' column|loai_check/i.test(m)?CHUA_ALBUM
    :/row-level security|violates|unauthorized|403/i.test(m)?"Tài khoản này chưa có quyền đăng. Kiểm tra email trong bảng quan_tri (xem hướng dẫn)."
    :/find the table|bucket not found/i.test(m)?CHUA
    :/fetch|network/i.test(m)?"Không kết nối được Supabase. Kiểm tra mạng hoặc địa chỉ trong kho.js.":m;
  const loi=e=>{if(e)throw new Error(dich(e.message||String(e)))};
  // chế độ thử
  const doc=()=>{try{return JSON.parse(localStorage.getItem(O))||[]}catch{return[]}};
  const ghi=a=>{try{localStorage.setItem(O,JSON.stringify(a))}catch{throw new Error("Bộ nhớ trình duyệt đã đầy. Chế độ thử chỉ chứa được ít ảnh, hãy nối Supabase để đăng thật.")}};
  const thuTu=a=>a.sort((x,y)=>(x.thu_tu??0)-(y.thu_tu??0));
  const sangChu=b=>new Promise((ok,hong)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=hong;r.readAsDataURL(b)});

  return{THAT,CHUA_ALBUM,
    async ds(){
      if(!THAT)return thuTu(doc());
      const r=await fetch(`${SUPABASE_URL}/rest/v1/tac_pham?select=*&order=thu_tu.asc,tao_luc.asc`,{headers:{apikey:SUPABASE_KEY}});
      if(r.status==404)throw new Error(CHUA);if(!r.ok)throw new Error("Không tải được tác phẩm (lỗi "+r.status+").");return r.json()},
    async ai(){
      if(!THAT)return sessionStorage.getItem(VAO)?{email:"Chế độ thử"}:null;
      const{data}=await(await kn()).auth.getSession();return data.session?.user||null},
    async dangNhap(email,mk){
      if(!THAT){sessionStorage.setItem(VAO,"1");return}
      const{error}=await(await kn()).auth.signInWithPassword({email,password:mk});loi(error)},
    async dangXuat(){if(!THAT){sessionStorage.removeItem(VAO);return}await(await kn()).auth.signOut()},
    async taiAnh(blob,duoi){ // trả về địa chỉ ảnh
      if(!THAT)return sangChu(blob);
      const ten=`${maMoi()}.${duoi}`,kho=(await kn()).storage.from("tranh");
      const{error}=await kho.upload(ten,blob,{contentType:blob.type,cacheControl:"31536000"});loi(error);
      return kho.getPublicUrl(ten).data.publicUrl},
    mauUrl:()=>THAT?`${SUPABASE_URL}/storage/v1/object/public/tranh/giao-dien.png`:"",
    async datMau(n){ // kho chỉ nhận ảnh, nên ghi số bản màu bằng bề ngang của một ảnh nhỏ
      if(!THAT)return;const c=document.createElement("canvas");c.width=n;c.height=1;c.getContext("2d").fillRect(0,0,n,1);
      const b=await new Promise(x=>c.toBlob(x,"image/png")),{error}=await(await kn()).storage.from("tranh").upload("giao-dien.png",b,{contentType:"image/png",cacheControl:"30",upsert:true});loi(error)},
    async xoaAnh(url){
      if(!THAT||!url)return;const k=url.split("/object/public/tranh/")[1];
      if(k){const{error}=await(await kn()).storage.from("tranh").remove([decodeURIComponent(k)]);loi(error)}},
    async luu(tp){ // có ma thì sửa, không có thì thêm mới
      const{ma,...x}=tp;
      if(!THAT){const a=doc(),i=a.findIndex(t=>t.ma==ma);if(i>=0)a[i]={...a[i],...x};else a.push({...x,ma:maMoi()});ghi(a);return}
      const c=(await kn()).from("tac_pham"),{error}=ma?await c.update(x).eq("ma",ma):await c.insert(x);loi(error)},
    async xoa(tp){
      if(!THAT){ghi(doc().filter(t=>t.ma!=tp.ma));return}
      const{error}=await(await kn()).from("tac_pham").delete().eq("ma",tp.ma);loi(error);
      for(const u of new Set([tp.img,...(tp.anh||[]).map(x=>x.img)]))await this.xoaAnh(u).catch(()=>{})},
    async xepLai(ds){ // ds theo thứ tự mới
      if(!THAT){const a=doc();ds.forEach((t,i)=>{const x=a.find(y=>y.ma==t.ma);if(x)x.thu_tu=i;t.thu_tu=i});ghi(a);return}
      const c=(await kn()).from("tac_pham");
      for(const[i,t]of ds.entries())if(t.thu_tu!==i){const{error}=await c.update({thu_tu:i}).eq("ma",t.ma);loi(error);t.thu_tu=i}}
  }
})();

// Trang chính: đã đăng tác phẩm thì thay toàn bộ tranh mẫu bằng tác phẩm đã đăng
let quaLau=false; // mạng chậm quá 6 giây thì cứ hiện tranh mẫu, không thay giữa chừng
const TRANH_SAN=typeof TRANH=="undefined"||!document.getElementById("ds")?Promise.resolve():Promise.race([(async()=>{
  try{const ds=await KHO.ds();
    if(ds.length&&!quaLau)TRANH.splice(0,TRANH.length,...ds.map((t,i)=>{const mau=(t.mau||[]).filter(m=>MAU[m]);
      const anh=t.loai=="Album"&&Array.isArray(t.anh)?t.anh.filter(x=>x?.img):[];
      return{loai:anh.length?"Album":t.loai=="Logo"?"Logo":"Poster",anh,ten:t.ten||"",credit:t.credit||"",img:t.img||"",tiet:Array.isArray(t.tiet)?t.tiet:[],mau:mau.length?mau:["den"],id:i}}))}
  catch(e){console.warn("Không tải được tác phẩm đã đăng, đang dùng tranh mẫu.",e)}})(),new Promise(x=>setTimeout(()=>{quaLau=true;x()},6000))]);
