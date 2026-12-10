DROP POLICY IF EXISTS testimony_public_read ON public.published_testimonies;
CREATE POLICY testimony_public_read ON public.published_testimonies
  FOR SELECT TO anon, authenticated
  USING (published_at <= now());