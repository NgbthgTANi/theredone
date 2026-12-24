-- Cài đặt Supabase cho TheRedOne. Dán toàn bộ vào Supabase > SQL Editor > Run.
-- Trước khi chạy: tạo tài khoản quản trị ở Authentication > Users. File này tự lấy tài khoản đầu tiên làm quản trị.
-- Chạy lại nhiều lần cũng không sao.

-- Ai được đăng: chỉ các email nằm trong bảng này
create table if not exists public.quan_tri (email text primary key);
alter table public.quan_tri enable row level security; -- không mở cho ai đọc qua mạng
do $$ begin
  if not exists (select 1 from public.quan_tri) then
    if not exists (select 1 from auth.users where email is not null) then
      raise exception 'Chua co tai khoan nao. Vao Authentication > Users > Add user de tao truoc, roi chay lai file nay.';
    end if;
    insert into public.quan_tri (email) select email from auth.users where email is not null order by created_at limit 1;
  end if;
end $$;

create or replace function public.la_quan_tri() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.quan_tri where lower(email) = lower(auth.jwt() ->> 'email'))
$$;

-- Tác phẩm
create table if not exists public.tac_pham (
  ma       uuid primary key default gen_random_uuid(),
  loai     text not null default 'Poster' check (loai in ('Poster','Logo','Album')),
  ten      text not null,
  credit   text not null default '',
  mau      text[] not null default '{}',
  tiet     jsonb not null default '[]',
  img      text not null default '',
  anh      jsonb not null default '[]', -- các ảnh trong album
  thu_tu   int  not null default 0,
  tao_luc  timestamptz not null default now()
);
-- bảng tạo từ trước khi có album thì thêm phần còn thiếu
alter table public.tac_pham add column if not exists anh jsonb not null default '[]';
alter table public.tac_pham drop constraint if exists tac_pham_loai_check;
alter table public.tac_pham add constraint tac_pham_loai_check check (loai in ('Poster','Logo','Album'));
alter table public.tac_pham enable row level security;

drop policy if exists "ai cung xem" on public.tac_pham;
drop policy if exists "quan tri them" on public.tac_pham;
drop policy if exists "quan tri sua" on public.tac_pham;
drop policy if exists "quan tri xoa" on public.tac_pham;
create policy "ai cung xem"   on public.tac_pham for select using (true);
create policy "quan tri them" on public.tac_pham for insert to authenticated with check (public.la_quan_tri());
create policy "quan tri sua"  on public.tac_pham for update to authenticated using (public.la_quan_tri()) with check (public.la_quan_tri());
create policy "quan tri xoa"  on public.tac_pham for delete to authenticated using (public.la_quan_tri());

grant usage on schema public to anon, authenticated;
grant select on public.tac_pham to anon, authenticated;
grant insert, update, delete on public.tac_pham to authenticated;
revoke all on public.quan_tri from anon, authenticated;
grant execute on function public.la_quan_tri() to authenticated;

-- Kho ảnh "tranh": ai cũng xem được ảnh, chỉ quản trị được tải lên, thay, xóa
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('tranh', 'tranh', true, 10485760, array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true;

drop policy if exists "quan tri doc anh" on storage.objects;
drop policy if exists "quan tri tai anh" on storage.objects;
drop policy if exists "quan tri sua anh" on storage.objects;
drop policy if exists "quan tri xoa anh" on storage.objects;
create policy "quan tri doc anh" on storage.objects for select to authenticated using (bucket_id = 'tranh' and public.la_quan_tri()); -- xóa ảnh cần quyền này
create policy "quan tri tai anh" on storage.objects for insert to authenticated with check (bucket_id = 'tranh' and public.la_quan_tri());
create policy "quan tri sua anh" on storage.objects for update to authenticated using (bucket_id = 'tranh' and public.la_quan_tri());
create policy "quan tri xoa anh" on storage.objects for delete to authenticated using (bucket_id = 'tranh' and public.la_quan_tri());

notify pgrst, 'reload schema';
select 'Xong. Email quan tri: ' || string_agg(email, ', ') as ket_qua from public.quan_tri;
