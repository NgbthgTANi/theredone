/* ===== THÊM, SỬA TÁC PHẨM Ở ĐÂY =====
   img    "images/poster-1.jpg". Để "" thì dùng tranh mẫu (ve) hoặc khung trống
   ve     tên tranh mẫu trong tranh-mau.js, xóa dòng này khi đã có ảnh thật
   mau    một hoặc nhiều màu trong MAU, màu đầu tiên là màu chính
   credit một dòng ngắn hiện dưới tên
   tiet   các chi tiết muốn giải thích: x, y là vị trí trên tranh tính bằng % (0,0 là góc trên bên trái) */
const MAU={do:["Đỏ","#a3121d"],den:["Đen","#2a211f"],trang:["Trắng","#eae2d8"],vang:["Vàng","#b98a2e"],lam:["Xanh lam","#23456b"],luc:["Xanh lá","#2d5140"],tim:["Tím","#50305e"]};
const TRANH=[
  {loai:"Poster",ten:"Đêm Đỏ",ve:"dem-do",mau:["do","den"],credit:"Poster triển lãm, mặt trời lặn cắt bằng những vạch đen.",
   tiet:[{x:50,y:30,chu:"Mặt trời chuyển từ cam sang đỏ thẫm để tạo chiều sâu."},{x:50,y:48,chu:"Các vạch đen dày dần như mặt trời đang chìm xuống."},{x:30,y:84,chu:"Tên dùng chữ có chân Cormorant cho cảm giác cổ điển."}]},
  {loai:"Poster",ten:"Tĩnh Lặng",ve:"tinh-lang",mau:["trang","do"],credit:"Bìa tuyển tập ảnh, một chấm đỏ giữa khoảng trống.",
   tiet:[{x:28,y:74,chu:"Các vòng cung đồng tâm kéo mắt về góc dưới."},{x:69,y:29,chu:"Chấm đỏ duy nhất là điểm nhấn của cả tranh."},{x:88,y:72,chu:"Chữ xoay dọc để chừa khoảng trống cho hình."}]},
  {loai:"Poster",ten:"Bóng Tối",ve:"bong-toi",mau:["den","do"],credit:"Poster kịch câm, một chữ B phóng thật lớn.",
   tiet:[{x:30,y:45,chu:"Chữ B chỉ giữ nét viền đỏ, phần trong để tối."},{x:12,y:20,chu:"Chữ bị cắt khỏi khung như đang bước vào bóng tối."},{x:76,y:88,chu:"Tên đặt nhỏ ở góc để chữ B làm chủ đạo."}]},
  {loai:"Poster",ten:"Hồi Âm",ve:"hoi-am",mau:["vang","den"],credit:"Poster hòa nhạc, chấm tròn lan ra như tiếng vang.",
   tiet:[{x:85,y:12,chu:"Chấm to nhất ở góc trên, như nơi âm thanh bắt đầu."},{x:35,y:55,chu:"Chấm nhỏ dần tạo độ chuyển mà chỉ cần một màu."},{x:30,y:87,chu:"Chữ đen trên nền vàng để đọc rõ từ xa."}]},
  {loai:"Poster",ten:"Biển Sâu",ve:"bien-sau",mau:["lam","den"],credit:"Bìa tuyển tập ảnh dưới nước, trăng soi trên mặt sóng.",
   tiet:[{x:72,y:22,chu:"Trăng đặt lệch phải để cân với tên tranh."},{x:50,y:62,chu:"Ba mươi bảy đường sóng, càng xuống càng sáng."},{x:28,y:15,chu:"Tên nằm trên bầu trời, phía trên mặt biển."}]},
  {loai:"Poster",ten:"Mộng",ve:"mong",mau:["tim"],credit:"Poster triển lãm, hình vuông xoay thành vòng xoáy.",
   tiet:[{x:50,y:41,chu:"Hình vuông xoay dần tạo vòng xoáy như giấc mơ."},{x:84,y:22,chu:"Nét mảnh mờ dần khi ra xa tâm."},{x:50,y:85,chu:"Chữ nghiêng mềm hợp với chủ đề giấc mơ."}]},
  {loai:"Poster",ten:"Rừng Đêm",ve:"rung-dem",mau:["luc","den"],credit:"Poster phim ngắn, rừng cây dựng từ những cột thẳng.",
   tiet:[{x:30,y:70,chu:"Cột cao thấp ngẫu nhiên gợi thân cây trong rừng."},{x:55,y:45,chu:"Vài nét sáng như ánh trăng lọt qua tán lá."},{x:32,y:13,chu:"Chữ đặt trên cao, nơi rừng thưa nhất."}]},
  {loai:"Logo",ten:"Trà Mộc",ve:"tra-moc",mau:["trang","den"],credit:"Logo quán trà, chiếc lá cắt âm bản trong hình tròn.",
   tiet:[{x:50,y:43,chu:"Chiếc lá cắt âm bản từ hình tròn đen."},{x:50,y:62,chu:"Gân lá là một nét thẳng, giữ logo đơn giản."},{x:50,y:84,chu:"Chữ giãn rộng cho cảm giác thanh lịch."}]},
  {loai:"Logo",ten:"Sao Đỏ",ve:"sao-do",mau:["do"],credit:"Logo nhóm nhạc, ngôi sao tám cánh.",
   tiet:[{x:50,y:20,chu:"Tám cánh dài ngắn xen kẽ cho cảm giác cân bằng."},{x:50,y:44,chu:"Lỗ tròn ở giữa giúp logo vẫn rõ khi in nhỏ."},{x:50,y:85,chu:"Chữ in hoa giãn cách, đứng vững dưới biểu tượng."}]}
].map((t,i)=>({img:"",credit:"",tiet:[],...t,id:i}));
