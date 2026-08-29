-- SQL Schema for Landing Page Analytics

-- Create a table for registered sites
CREATE TABLE public.sites (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid, -- If using Supabase Auth later, this connects to auth.users
  domain text NOT NULL,
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create a table for page views
CREATE TABLE public.page_views (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  site_id uuid REFERENCES public.sites(id) ON DELETE CASCADE,
  url text NOT NULL,
  pathname text NOT NULL,
  referrer text,
  visitor_id text NOT NULL, -- An anonymous, generated ID from the tracker script
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Row Level Security
ALTER TABLE public.sites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;

-- Optional: Create a view for quick dashboard queries if needed
CREATE VIEW public.dashboard_stats AS
SELECT 
  site_id,
  count(*) as total_views,
  count(distinct visitor_id) as unique_visitors
FROM public.page_views
GROUP BY site_id;

-- MVP policies: no authentication yet, so the dashboard (anon key) needs
-- read/insert access to sites and read/insert access to page views.
-- When Supabase Auth is added, replace these with user_id-scoped policies
-- (sites.user_id -> auth.uid()) and let only the site owner read their views.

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
