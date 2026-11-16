DROP POLICY "Participantes registram o próprio resultado" ON public.quiz_results;
REVOKE INSERT ON public.quiz_results FROM anon, authenticated;
ALTER POLICY public_settings ON public.site_settings USING (key IN ('institution', 'donations', 'construction_donations', 'department_visuals', 'service_rotation', 'live_notifications'));
