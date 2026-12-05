-- Pengaturan header bersama untuk seluruh perangkat/dashboard.
create table if not exists public.app_settings (
  id integer primary key check (id = 1),
  header_settings jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
insert into public.app_settings (id, header_settings)
values (1, '{"creator":"CREATED BY AHMAD AFANDI","title":"REAL COUNT PILKADES PELANGAN","period":"PERIODE 2027 SD 2035","eyebrow":"SISTEM INFORMASI PEMILIHAN KEPALA DESA"}'::jsonb)
on conflict (id) do nothing;
alter table public.app_settings enable row level security;
drop policy if exists "Public read app settings" on public.app_settings;
create policy "Public read app settings" on public.app_settings for select to anon, authenticated using (true);
drop policy if exists "Admins update app settings" on public.app_settings;
create policy "Admins update app settings" on public.app_settings for all to authenticated
using (exists (select 1 from public.user_roles ur where ur.user_id = auth.uid() and ur.role in ('admin','admin_tim_1','admin_tim_2','admin_tim_3')))
with check (exists (select 1 from public.user_roles ur where ur.user_id = auth.uid() and ur.role in ('admin','admin_tim_1','admin_tim_2','admin_tim_3')));
grant select on public.app_settings to anon, authenticated;
grant insert, update on public.app_settings to authenticated;

-- Beri izin upload/update/hapus aset branding kepada Super Admin dan Admin Tim.
-- Akses dibatasi pada folder branding; tidak membuka folder foto calon.
drop policy if exists "Admin team manage village branding" on storage.objects;
create policy "Admin team manage village branding" on storage.objects
for all to authenticated
using (
  bucket_id = 'candidate-photos'
  and (storage.foldername(name))[1] in ('village-logo','header-custom')
  and exists (select 1 from public.user_roles ur where ur.user_id = auth.uid() and ur.role in ('admin','admin_tim_1','admin_tim_2','admin_tim_3'))
)
with check (
  bucket_id = 'candidate-photos'
  and (storage.foldername(name))[1] in ('village-logo','header-custom')
  and exists (select 1 from public.user_roles ur where ur.user_id = auth.uid() and ur.role in ('admin','admin_tim_1','admin_tim_2','admin_tim_3'))
);
