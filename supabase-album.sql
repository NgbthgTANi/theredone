-- Bật phần Album ảnh. Dán vào Supabase > SQL Editor > Run (chạy một lần, chạy lại cũng không sao).
-- Chỉ thêm chỗ chứa mới, không đụng tới tác phẩm đã đăng.
alter table public.tac_pham add column if not exists anh jsonb not null default '[]';
alter table public.tac_pham drop constraint if exists tac_pham_loai_check;
alter table public.tac_pham add constraint tac_pham_loai_check check (loai in ('Poster','Logo','Album'));
notify pgrst, 'reload schema';
select 'Xong. Da dang duoc album.' as ket_qua;
