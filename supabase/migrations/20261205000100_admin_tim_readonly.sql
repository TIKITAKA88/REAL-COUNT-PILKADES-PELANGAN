-- Admin Tim 1/2/3: akses baca dashboard hanya untuk tim masing-masing.
-- Super Admin tetap menggunakan role 'admin' dan tetap memiliki akses penuh.

create or replace function public.can_view_team(p_team_number integer)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    where ur.user_id = auth.uid()
      and (
        ur.role = 'admin'
        or (ur.role = 'admin_tim_1' and p_team_number = 1)
        or (ur.role = 'admin_tim_2' and p_team_number = 2)
        or (ur.role = 'admin_tim_3' and p_team_number = 3)
        or (
          ur.role = 'witness'
          and exists (
            select 1
            from public.witness_tps_assignments a
            where a.user_id = ur.user_id
              and a.team_number = p_team_number
          )
        )
      )
  );
$$;

grant execute on function public.can_view_team(integer) to anon, authenticated;

-- Ganti seluruh policy SELECT pada tabel laporan dengan aturan yang jelas.
-- Policy INSERT/UPDATE/DELETE yang sudah ada tidak disentuh.
do $$
declare p record;
begin
  for p in
    select schemaname, tablename, policyname
    from pg_policies
    where schemaname = 'public'
      and tablename in ('tps_submissions', 'candidate_votes', 'witness_tps_assignments')
      and cmd = 'SELECT'
  loop
    execute format('drop policy if exists %I on %I.%I', p.policyname, p.schemaname, p.tablename);
  end loop;
end $$;

-- Publik (tanpa login) dapat membaca laporan terkirim untuk dashboard publik.
-- User login hanya dapat membaca laporan timnya, laporan miliknya sendiri,
-- atau semua laporan jika ia Super Admin.
create policy "Scoped read submissions"
on public.tps_submissions
for select
to anon, authenticated
using (
  (auth.uid() is null and status = 'submitted')
  or public.is_admin()
  or public.owns_submission(id)
  or (status = 'submitted' and public.can_view_team(team_number))
);

create policy "Scoped read candidate votes"
on public.candidate_votes
for select
to anon, authenticated
using (
  exists (
    select 1
    from public.tps_submissions s
    where s.id = candidate_votes.submission_id
      and (
        (auth.uid() is null and s.status = 'submitted')
        or public.is_admin()
        or public.owns_submission(s.id)
        or (s.status = 'submitted' and public.can_view_team(s.team_number))
      )
  )
);

create policy "Scoped read team assignments"
on public.witness_tps_assignments
for select
to authenticated
using (
  user_id = auth.uid()
  or public.is_admin()
  or public.can_view_team(team_number)
);
