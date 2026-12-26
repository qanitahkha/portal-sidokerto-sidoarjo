-- Ganti emailnya dengan email akun admin yang sudah dibuat di Authentication > Users, lalu Run.
-- Hasilnya harus "1 row". Kalau 0, emailnya salah ketik.
insert into public.admins (user_id)
select id from auth.users where email = 'GANTI@EMAIL.COM'
on conflict do nothing
returning user_id;
