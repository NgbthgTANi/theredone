# Trang quản trị TheRedOne

Mở `admin.html` để đăng nhập rồi thêm, sửa, xóa và sắp thứ tự tác phẩm. Đăng xong, trang chính tự hiện tác phẩm mới. Khi đã có ít nhất một tác phẩm thật, tranh mẫu tự ẩn.

## Chế độ thử (chưa cần làm gì)

Khi `kho.js` chưa điền Supabase, trang admin chạy chế độ thử:
- Bấm "Vào chế độ thử", không cần mật khẩu.
- Tác phẩm chỉ lưu trong trình duyệt của máy đó. Người khác không thấy.
- Chỉ chứa được khoảng chục ảnh.

Chế độ này dùng để xem thử cách đăng, chưa phải đăng thật.

## Đăng thật: nối Supabase (miễn phí, khoảng 10 phút)

1. Vào supabase.com, tạo tài khoản, rồi tạo một project mới. Chọn vùng Singapore cho nhanh.
2. **Tạo tài khoản quản trị.** Vào Authentication > Users > Add user > Create new user. Điền email và mật khẩu cho người đăng tranh, nhớ tích "Auto confirm user".
3. **Tắt đăng ký tự do.** Vào Authentication > Sign In / Providers và tắt "Allow new users to sign up". Như vậy người lạ không tự tạo tài khoản được.
4. **Chạy file cài đặt.**
   - Mở `supabase-cai-dat.sql` và sửa `EMAIL_QUAN_TRI@vi-du.com` thành email ở bước 2.
   - Vào SQL Editor, dán toàn bộ nội dung file vào, bấm Run.
   - Muốn thêm người được đăng thì chạy thêm lệnh này:
     `insert into quan_tri values ('email-khac@...');`
5. **Lấy địa chỉ và khóa.**
   - Vào Project Settings > API (hoặc API Keys).
   - Chép **Project URL** và khóa **anon public** (có nơi ghi là **publishable**).
   - Dán hai giá trị đó vào hai dòng đầu của `kho.js`.
   - Không dán khóa `service_role` hay `secret`. Khóa đó mở được mọi thứ.
6. **Đưa web lên mạng.** Ví dụ kéo cả thư mục `TheRedOne-moi` vào app.netlify.com/drop, hoặc dùng Vercel hay GitHub Pages.
   - Khi đã có ảnh thật, phải xem qua link web mới thấy 3D, vì mở file trực tiếp trên máy thì 3D sẽ tắt.
   - Trang admin nằm ở `link-web/admin.html`.

## Bảo mật

- Ai cũng mở được `admin.html`, nhưng không đăng nhập thì không làm gì được.
- Chỉ email có trong bảng `quan_tri` mới thêm, sửa hay xóa được. Supabase tự kiểm tra việc này.
- Khóa anon nằm công khai trong `kho.js` là bình thường. Khóa đó chỉ cho phép đúng những việc ở trên.
- Đổi mật khẩu trong Supabase > Authentication > Users.
