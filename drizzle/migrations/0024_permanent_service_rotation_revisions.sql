CREATE TABLE public.service_rotation_revisions (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 effective_at timestamptz NOT NULL DEFAULT now(),
 config jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT ON public.service_rotation_revisions TO authenticated;
GRANT SELECT ON public.service_rotation_revisions TO anon;
GRANT ALL ON public.service_rotation_revisions TO service_role;
ALTER TABLE public.service_rotation_revisions ENABLE ROW LEVEL SECURITY;
CREATE POLICY rotation_public_read ON public.service_rotation_revisions FOR SELECT TO anon, authenticated USING (effective_at <= now());
CREATE POLICY rotation_pastor_insert ON public.service_rotation_revisions FOR INSERT TO authenticated WITH CHECK (public.is_pastor());
CREATE FUNCTION public.validate_rotation_revision() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE w jsonb; s jsonb; o jsonb;
BEGIN
 IF TG_OP <> 'INSERT' THEN RAISE EXCEPTION 'Versões anteriores são imutáveis'; END IF;
 IF (NEW.config->>'version') IS DISTINCT FROM '2' OR jsonb_typeof(NEW.config->'themes') IS DISTINCT FROM 'array' OR jsonb_typeof(NEW.config->'weeks') IS DISTINCT FROM 'array' OR jsonb_array_length(NEW.config->'weeks') <> 4 OR jsonb_array_length(NEW.config->'themes') NOT BETWEEN 1 AND 80 OR jsonb_typeof(NEW.config->'inverted') IS DISTINCT FROM 'boolean' OR (NEW.config->>'startWeek')::integer NOT BETWEEN 1 AND 4 OR (NEW.config->>'anchor')::date IS NULL THEN RAISE EXCEPTION 'Configuração inválida'; END IF;
 IF EXISTS (SELECT 1 FROM jsonb_array_elements_text(NEW.config->'themes') t WHERE length(trim(t)) NOT BETWEEN 3 AND 180) THEN RAISE EXCEPTION 'Tema inválido'; END IF;
 FOR w IN SELECT value FROM jsonb_array_elements(NEW.config->'weeks') LOOP
  IF length(trim(w->>'label')) NOT BETWEEN 3 AND 80 OR jsonb_typeof(w->'services') IS DISTINCT FROM 'array' OR jsonb_array_length(w->'services') NOT BETWEEN 1 AND 8 THEN RAISE EXCEPTION 'Semana inválida'; END IF;
  FOR s IN SELECT value FROM jsonb_array_elements(w->'services') LOOP
   IF length(s->>'id') NOT BETWEEN 1 AND 80 OR length(trim(s->>'name')) NOT BETWEEN 3 AND 180 OR NOT (NEW.config->'themes' ? (s->>'theme')) OR (s->>'weekday')::integer NOT BETWEEN 0 AND 6 OR (s->>'time') !~ '^([01][0-9]|2[0-3]):[0-5][0-9]$' THEN RAISE EXCEPTION 'Culto inválido'; END IF;
  END LOOP;
 END LOOP;
 IF jsonb_typeof(NEW.config->'overrides') IS DISTINCT FROM 'array' OR jsonb_array_length(NEW.config->'overrides') > 300 THEN RAISE EXCEPTION 'Ajustes inválidos'; END IF;
 FOR o IN SELECT value FROM jsonb_array_elements(NEW.config->'overrides') LOOP
  IF (o->>'originalAt')::timestamptz IS NULL OR (o->>'at')::timestamptz IS NULL OR length(trim(o->>'name')) NOT BETWEEN 3 AND 180 OR length(trim(o->>'theme')) NOT BETWEEN 3 AND 180 THEN RAISE EXCEPTION 'Ajuste inválido'; END IF;
 END LOOP;
 IF auth.role() <> 'service_role' THEN NEW.effective_at := now(); END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_rotation_revision BEFORE INSERT OR UPDATE OR DELETE ON public.service_rotation_revisions FOR EACH ROW EXECUTE FUNCTION public.validate_rotation_revision();
CREATE FUNCTION public.save_rotation_revision(p_config jsonb, p_expected uuid) RETURNS uuid LANGUAGE plpgsql SET search_path=public AS $$
DECLARE latest uuid; result uuid;
BEGIN
 IF NOT public.is_pastor() THEN RAISE EXCEPTION 'Acesso pastoral com autenticador necessário'; END IF;
 LOCK TABLE public.service_rotation_revisions IN SHARE ROW EXCLUSIVE MODE;
 SELECT id INTO latest FROM public.service_rotation_revisions ORDER BY effective_at DESC,created_at DESC LIMIT 1;
 IF latest IS DISTINCT FROM p_expected THEN RAISE EXCEPTION 'A programação mudou. Atualize antes de salvar'; END IF;
 IF EXISTS (SELECT 1 FROM jsonb_array_elements(p_config->'overrides') o WHERE (o->>'originalAt')::timestamptz <= now() OR (o->>'at')::timestamptz <= now()) THEN RAISE EXCEPTION 'Ajustes individuais devem ser futuros'; END IF;
 INSERT INTO public.service_rotation_revisions(config) VALUES(p_config) RETURNING id INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.save_rotation_revision(jsonb,uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.save_rotation_revision(jsonb,uuid) TO authenticated;
COMMENT ON FUNCTION public.validate_service_rotation_setting() IS 'Legacy setting validation; permanent rotation uses service_rotation_revisions instead.';