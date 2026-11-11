CREATE TABLE public.sermon_polls (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL DEFAULT 'Qual tema você gostaria de ouvir na próxima pregação?', options jsonb NOT NULL, opens_at timestamptz NOT NULL, closes_at timestamptz NOT NULL, status text NOT NULL DEFAULT 'draft', results_mode text NOT NULL DEFAULT 'after_vote', created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT,INSERT,UPDATE,DELETE ON public.sermon_polls TO authenticated;
GRANT SELECT ON public.sermon_polls TO anon;
GRANT ALL ON public.sermon_polls TO service_role;
ALTER TABLE public.sermon_polls ENABLE ROW LEVEL SECURITY;
CREATE POLICY poll_public_read ON public.sermon_polls FOR SELECT TO anon,authenticated USING (status <> 'draft' OR public.is_pastor());
CREATE POLICY poll_pastor_manage ON public.sermon_polls FOR ALL TO authenticated USING (public.is_pastor()) WITH CHECK(public.is_pastor());
CREATE TABLE public.sermon_votes (
 poll_id uuid NOT NULL REFERENCES public.sermon_polls(id) ON DELETE CASCADE, user_id uuid NOT NULL, option_index integer NOT NULL, created_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(poll_id,user_id)
);
GRANT SELECT,INSERT ON public.sermon_votes TO authenticated;
GRANT ALL ON public.sermon_votes TO service_role;
ALTER TABLE public.sermon_votes ENABLE ROW LEVEL SECURITY;
CREATE POLICY vote_owner_read ON public.sermon_votes FOR SELECT TO authenticated USING(user_id=auth.uid());
CREATE POLICY vote_owner_insert ON public.sermon_votes FOR INSERT TO authenticated WITH CHECK(user_id=auth.uid());
CREATE FUNCTION public.validate_sermon_poll() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF NEW.status NOT IN ('draft','open','closed') OR NEW.results_mode NOT IN ('always','after_vote','after_close') OR NEW.closes_at<=NEW.opens_at OR length(trim(NEW.title)) NOT BETWEEN 3 AND 180 THEN RAISE EXCEPTION 'Dados da votação inválidos'; END IF;
 IF jsonb_typeof(NEW.options)<>'array' OR jsonb_array_length(NEW.options)<>3 THEN RAISE EXCEPTION 'Informe três temas'; END IF;
 IF EXISTS(SELECT 1 FROM jsonb_array_elements(NEW.options) x WHERE jsonb_typeof(x)<>'string' OR length(trim(x#>>'{}')) NOT BETWEEN 3 AND 180) OR (SELECT count(DISTINCT lower(trim(x#>>'{}'))) FROM jsonb_array_elements(NEW.options) x)<>3 THEN RAISE EXCEPTION 'Informe três temas distintos'; END IF;
 IF TG_OP='UPDATE' THEN
  IF OLD.status='closed' AND NEW.status<>'closed' THEN RAISE EXCEPTION 'Votação encerrada não pode reabrir'; END IF;
  IF NEW.options IS DISTINCT FROM OLD.options AND EXISTS(SELECT 1 FROM public.sermon_votes WHERE poll_id=OLD.id) THEN RAISE EXCEPTION 'Temas não podem mudar após receber votos'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_sermon_poll BEFORE INSERT OR UPDATE ON public.sermon_polls FOR EACH ROW EXECUTE FUNCTION public.validate_sermon_poll();
CREATE FUNCTION public.validate_sermon_vote() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.sermon_polls;
BEGIN
 SELECT * INTO p FROM public.sermon_polls WHERE id=NEW.poll_id FOR UPDATE;
 IF NOT FOUND OR p.status<>'open' OR now()<p.opens_at OR now()>=p.closes_at THEN RAISE EXCEPTION 'Votação fora do período'; END IF;
 IF NEW.option_index NOT BETWEEN 0 AND 2 THEN RAISE EXCEPTION 'Tema inválido'; END IF;
 IF NEW.user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Conta inválida'; END IF;
 IF NOT EXISTS(SELECT 1 FROM auth.users WHERE id=auth.uid() AND email_confirmed_at IS NOT NULL) THEN RAISE EXCEPTION 'Confirme seu e-mail para votar'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_sermon_vote BEFORE INSERT ON public.sermon_votes FOR EACH ROW EXECUTE FUNCTION public.validate_sermon_vote();
CREATE FUNCTION public.sermon_poll_results(p_id uuid) RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=public AS $$
DECLARE p public.sermon_polls; visible boolean; totals jsonb;
BEGIN
 SELECT * INTO p FROM public.sermon_polls WHERE id=p_id;
 IF NOT FOUND OR (p.status='draft' AND NOT public.is_pastor()) THEN RETURN NULL; END IF;
 visible:=public.is_pastor() OR p.status='closed' OR now()>=p.closes_at OR p.results_mode='always' OR (p.results_mode='after_vote' AND EXISTS(SELECT 1 FROM public.sermon_votes WHERE poll_id=p_id AND user_id=auth.uid()));
 IF NOT visible THEN RETURN NULL; END IF;
 SELECT jsonb_agg(n ORDER BY i) INTO totals FROM (SELECT i,(SELECT count(*) FROM public.sermon_votes v WHERE v.poll_id=p_id AND v.option_index=i) n FROM generate_series(0,2) i) counts;
 RETURN totals;
END $$;
REVOKE ALL ON FUNCTION public.sermon_poll_results(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sermon_poll_results(uuid) TO anon,authenticated,service_role;
CREATE FUNCTION public.validate_service_rotation_setting() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
DECLARE a date;
BEGIN
 IF NEW.key='service_rotation' THEN
  a:=(NEW.value->>'anchor')::date;
  IF a IS NULL OR extract(isodow FROM a)<>1 OR jsonb_array_length(NEW.value->'themes')<>4 THEN RAISE EXCEPTION 'Informe segunda-feira e quatro temas'; END IF;
  IF EXISTS(SELECT 1 FROM jsonb_array_elements_text(NEW.value->'themes') t WHERE length(trim(t)) NOT BETWEEN 3 AND 180) THEN RAISE EXCEPTION 'Temas inválidos'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER validate_service_rotation_setting BEFORE INSERT OR UPDATE ON public.site_settings FOR EACH ROW EXECUTE FUNCTION public.validate_service_rotation_setting();