-- PERBAIKAN REAL COUNT PILKADES PELANGAN
-- Tidak menghapus data, akun, TPS, calon, maupun penugasan.

-- 1) Pastikan laporan draft milik saksi dapat dibaca oleh pemiliknya.
--    Kondisi ini setara dengan owns_submission(), tetapi tidak perlu
--    melakukan SELECT kembali ke tabel tps_submissions dari dalam policy.
DROP POLICY IF EXISTS "Scoped read submissions" ON public.tps_submissions;

CREATE POLICY "Scoped read submissions"
ON public.tps_submissions
FOR SELECT
TO anon, authenticated
USING (
  (auth.uid() IS NULL AND status = 'submitted')
  OR public.is_admin()
  OR (
    submitted_by = (SELECT auth.uid())
    AND public.is_assigned_witness(tps_id, team_number)
  )
  OR (
    status = 'submitted'
    AND public.can_view_team(team_number::integer)
  )
);

-- 2) Perbaiki kalkulasi total agar suara tambahan ikut dihitung.
CREATE OR REPLACE FUNCTION public.calculate_tps_total_votes()
RETURNS trigger
LANGUAGE plpgsql
AS $function$
BEGIN
  NEW.valid_votes := COALESCE(NEW.valid_votes, 0);
  NEW.invalid_votes := COALESCE(NEW.invalid_votes, 0);
  NEW.additional_votes := COALESCE(NEW.additional_votes, 0);
  NEW.unused_votes := COALESCE(NEW.unused_votes, 0);

  NEW.total_votes :=
      NEW.valid_votes +
      NEW.invalid_votes +
      NEW.additional_votes +
      NEW.unused_votes;

  RETURN NEW;
END;
$function$;

-- 3) Pastikan role aplikasi boleh menjalankan fungsi pemeriksaan penugasan.
GRANT EXECUTE ON FUNCTION public.is_assigned_witness(uuid, smallint)
TO authenticated;

-- Verifikasi hasil perubahan.
SELECT
  policyname,
  cmd,
  roles,
  qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'tps_submissions'
  AND policyname = 'Scoped read submissions';

SELECT pg_get_functiondef(
  'public.calculate_tps_total_votes()'::regprocedure
) AS fungsi_total_suara;
