# Trang quản trị TheRedOne

Mở `admin.html` để đăng nhập rồi thêm, sửa, xóa và sắp thứ tự tác phẩm. Đăng xong, tác phẩm hiện nổi bật giữa màn hình, bấm Đóng để về danh sách; trang chính tự có tác phẩm mới. Khi đã có ít nhất một tác phẩm thật, tranh mẫu tự ẩn.

Web đã được nối sẵn với dự án Supabase trong `kho.js`. Còn 3 bước làm một lần trên supabase.com:

1. **Tạo tài khoản quản trị.** Authentication > Users > Add user > Create new user. Điền email, mật khẩu và tích "Auto Confirm User".
2. **Tắt đăng ký tự do.** Authentication > Sign In / Providers, tắt "Allow new users to sign up".
3. **Tạo bảng và kho ảnh.** SQL Editor, dán toàn bộ `supabase-cai-dat.sql`, bấm Run. File tự lấy tài khoản ở bước 1 làm quản trị.

Muốn thêm người được đăng: tạo tài khoản cho họ như bước 1, rồi chạy trong SQL Editor:
`insert into public.quan_tri values ('email-cua-ho');`

Phải xem qua link web, vì mở file trực tiếp trên máy thì trình duyệt chặn 3D khi có ảnh thật.
Nếu để trống hai dòng đầu của `kho.js`, trang admin quay về chế độ thử, chỉ lưu trên máy đang dùng.

## Album ảnh

Làm một lần: vào Supabase > SQL Editor, dán `supabase-album.sql`, bấm Run. Tác phẩm cũ không bị ảnh hưởng.

Sau đó bấm Thêm tác phẩm, chọn loại **Album ảnh**, chọn nhiều ảnh một lần (tối đa 60). Kéo ảnh để đổi thứ tự, bấm **Bìa** để chọn ảnh hiện ngoài trang chính. Ảnh tự thu nhỏ còn cạnh dài 2000 điểm ảnh và bỏ thông tin vị trí chụp; hãy giữ bản gốc ở máy.

## Màu

Chọn ảnh xong, trang tự nhận màu và tích sẵn, màu đầu là màu chính. Thấy chưa đúng thì bấm chọn lại. Với tác phẩm cũ, bấm Sửa rồi **Nhận màu từ ảnh**. Album lấy màu theo ảnh bìa.

## Màu trang

Bấm **Màu trang** ở đầu trang quản trị, chọn một trong bảy màu để xem trước, rồi bấm **Dùng cho cả trang**. Mọi người xem đều thấy màu đó, trễ nhất khoảng nửa phút; trang đang mở sẵn thì tải lại mới đổi. Lựa chọn lưu ở ảnh nhỏ `giao-dien.png` trong kho `tranh`, đừng xóa ảnh này.

## Bảo mật

- Ai cũng mở được `admin.html`, nhưng không đăng nhập thì không làm gì được.
- Chỉ email có trong bảng `quan_tri` mới thêm, sửa hay xóa được. Supabase tự kiểm tra việc này.
- Khóa anon nằm công khai trong `kho.js` là bình thường. Khóa đó chỉ cho phép đúng những việc ở trên.
- Đổi mật khẩu trong Supabase > Authentication > Users.
