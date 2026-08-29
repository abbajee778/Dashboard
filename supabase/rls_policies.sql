-- RLS policies for the MVP (no auth yet).
-- Run this in the Supabase SQL editor on an existing database.
-- Idempotent: safe to run multiple times.

DROP POLICY IF EXISTS "Allow public site reads" ON public.sites;
DROP POLICY IF EXISTS "Allow public site creation" ON public.sites;
DROP POLICY IF EXISTS "Allow public view inserts" ON public.page_views;
DROP POLICY IF EXISTS "Allow public view reads" ON public.page_views;

CREATE POLICY "Allow public site reads"
  ON public.sites FOR SELECT
  USING (true);

CREATE POLICY "Allow public site creation"
  ON public.sites FOR INSERT
  WITH CHECK (domain IS NOT NULL AND length(domain) > 0);

CREATE POLICY "Allow public view inserts"
  ON public.page_views FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Allow public view reads"
  ON public.page_views FOR SELECT
  USING (true);

-- Note: when Supabase Auth is added, replace these with user_id-scoped
-- policies (sites.user_id -> auth.uid()) so each owner only sees their data.
