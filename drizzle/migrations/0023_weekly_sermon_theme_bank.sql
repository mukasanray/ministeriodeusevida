CREATE TABLE public.sermon_themes (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 theme text NOT NULL,
 active boolean NOT NULL DEFAULT true,
 last_used_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 CONSTRAINT sermon_theme_length CHECK (length(trim(theme)) BETWEEN 3 AND 180)
);
CREATE UNIQUE INDEX sermon_themes_unique_text ON public.sermon_themes (lower(trim(theme)));
GRANT SELECT,INSERT,UPDATE,DELETE ON public.sermon_themes TO authenticated;
GRANT ALL ON public.sermon_themes TO service_role;
ALTER TABLE public.sermon_themes ENABLE ROW LEVEL SECURITY;
CREATE POLICY sermon_themes_pastor ON public.sermon_themes FOR ALL TO authenticated USING (public.is_pastor()) WITH CHECK (public.is_pastor());

ALTER TABLE public.sermon_polls ADD COLUMN week_start date;
CREATE UNIQUE INDEX sermon_polls_week_unique ON public.sermon_polls (week_start) WHERE week_start IS NOT NULL;

CREATE OR REPLACE FUNCTION public.validate_sermon_poll() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF NEW.status NOT IN ('draft','open','closed') OR NEW.results_mode NOT IN ('always','after_vote','after_close') OR NEW.closes_at<=NEW.opens_at OR length(trim(NEW.title)) NOT BETWEEN 3 AND 180 THEN RAISE EXCEPTION 'Dados da votação inválidos'; END IF;
 IF jsonb_typeof(NEW.options)<>'array' OR jsonb_array_length(NEW.options)<>3 THEN RAISE EXCEPTION 'Informe três temas'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(NEW.options) x WHERE jsonb_typeof(x)<>'string' OR length(trim(x#>>'{}')) NOT BETWEEN 3 AND 180) OR (SELECT count(DISTINCT lower(trim(x#>>'{}'))) FROM jsonb_array_elements(NEW.options) x)<>3 THEN RAISE EXCEPTION 'Informe três temas distintos'; END IF;
 IF TG_OP='UPDATE' THEN
  IF OLD.status='closed' AND NEW.status<>'closed' THEN RAISE EXCEPTION 'Votação encerrada não pode reabrir'; END IF;
  IF NEW.options IS DISTINCT FROM OLD.options AND coalesce(current_setting('app.poll_replace',true),'')<>'on' AND EXISTS(SELECT 1 FROM public.sermon_votes WHERE poll_id=OLD.id) THEN RAISE EXCEPTION 'Temas não podem mudar após receber votos'; END IF;
 END IF;
 RETURN NEW;
END $$;

CREATE OR REPLACE FUNCTION public.ensure_weekly_sermon_poll() RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE wk date := date_trunc('week', now() AT TIME ZONE 'America/Sao_Paulo')::date; pid uuid; picked text[]; ids uuid[];
BEGIN
 SELECT id INTO pid FROM public.sermon_polls WHERE week_start=wk;
 IF FOUND THEN RETURN pid; END IF;
 PERFORM pg_advisory_xact_lock(hashtext('weekly_sermon_poll'));
 SELECT id INTO pid FROM public.sermon_polls WHERE week_start=wk;
 IF FOUND THEN RETURN pid; END IF;
 SELECT array_agg(theme), array_agg(id) INTO picked, ids FROM (
  SELECT id, trim(theme) AS theme FROM public.sermon_themes WHERE active
  ORDER BY last_used_at NULLS FIRST, random() LIMIT 3) s;
 IF coalesce(array_length(picked,1),0) < 3 THEN RETURN NULL; END IF;
 INSERT INTO public.sermon_polls(title, options, opens_at, closes_at, status, results_mode, week_start)
 VALUES ('Qual tema você gostaria de ouvir na próxima pregação?', to_jsonb(picked),
  (wk::timestamp) AT TIME ZONE 'America/Sao_Paulo', ((wk+5)::timestamp + time '20:00') AT TIME ZONE 'America/Sao_Paulo', 'open', 'always', wk)
 RETURNING id INTO pid;
 UPDATE public.sermon_themes SET last_used_at=now() WHERE id = ANY(ids);
 RETURN pid;
END $$;
REVOKE ALL ON FUNCTION public.ensure_weekly_sermon_poll() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ensure_weekly_sermon_poll() TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION public.replace_sermon_poll_option(p_poll uuid, p_index integer, p_theme text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.sermon_polls;
BEGIN
 IF NOT public.is_pastor() THEN RAISE EXCEPTION 'Acesso pastoral necessário'; END IF;
 IF p_index NOT BETWEEN 0 AND 2 OR length(trim(coalesce(p_theme,''))) NOT BETWEEN 3 AND 180 THEN RAISE EXCEPTION 'Tema inválido'; END IF;
 SELECT * INTO p FROM public.sermon_polls WHERE id=p_poll FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Votação não encontrada'; END IF;
 IF p.status='closed' OR now()>=p.closes_at THEN RAISE EXCEPTION 'Votação encerrada não pode ser alterada'; END IF;
 PERFORM set_config('app.poll_replace','on',true);
 DELETE FROM public.sermon_votes WHERE poll_id=p_poll AND option_index=p_index;
 UPDATE public.sermon_polls SET options=jsonb_set(options, ARRAY[p_index::text], to_jsonb(trim(p_theme))) WHERE id=p_poll;
 PERFORM set_config('app.poll_replace','off',true);
 UPDATE public.sermon_themes SET last_used_at=now() WHERE lower(trim(theme))=lower(trim(p_theme));
END $$;
REVOKE ALL ON FUNCTION public.replace_sermon_poll_option(uuid,integer,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.replace_sermon_poll_option(uuid,integer,text) TO authenticated, service_role;