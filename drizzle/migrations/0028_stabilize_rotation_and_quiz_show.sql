DO $$
DECLARE legacy jsonb; cfg jsonb; pairs jsonb := '[[0,1],[2,3],[1,0],[3,2]]'; weeks jsonb := '[]'; i integer; pair jsonb;
BEGIN
 LOCK TABLE public.service_rotation_revisions IN SHARE ROW EXCLUSIVE MODE;
 IF NOT EXISTS(SELECT 1 FROM public.service_rotation_revisions) THEN
  SELECT value INTO legacy FROM public.site_settings WHERE key='service_rotation';
  IF legacy->>'version'='2' THEN cfg:=legacy;
  ELSIF jsonb_typeof(legacy->'themes')='array' AND jsonb_array_length(legacy->'themes')=4 AND legacy->>'anchor' IS NOT NULL THEN
   FOR i IN 0..3 LOOP
    pair:=pairs->i;
    weeks:=weeks||jsonb_build_array(jsonb_build_object('label','SEMANA '||(i+1),'services',jsonb_build_array(
     jsonb_build_object('id','quinta','name','Culto','theme',legacy->'themes'->((pair->>0)::integer),'weekday',4,'time','19:30'),
     jsonb_build_object('id','domingo','name','Culto','theme',legacy->'themes'->((pair->>1)::integer),'weekday',0,'time','09:00'))));
   END LOOP;
   cfg:=jsonb_build_object('version',2,'anchor',legacy->>'anchor','startWeek',1,'inverted',true,'themes',legacy->'themes','weeks',weeks,'overrides','[]'::jsonb);
  END IF;
  IF cfg IS NOT NULL THEN INSERT INTO public.service_rotation_revisions(config,effective_at) VALUES(cfg,(cfg->>'anchor')::date::timestamptz); END IF;
 END IF;
END $$;

ALTER TABLE public.quiz_show_matches ADD COLUMN response_seconds integer CHECK(response_seconds BETWEEN 5 AND 120), ADD COLUMN paused_at timestamptz, ADD COLUMN allow_late_join boolean NOT NULL DEFAULT false, ADD COLUMN question_snapshots jsonb;
ALTER TABLE public.quiz_show_matches DROP CONSTRAINT quiz_show_matches_status_check;
ALTER TABLE public.quiz_show_matches ADD CONSTRAINT quiz_show_matches_status_check CHECK(status IN ('draft','waiting','active','paused','finished'));
ALTER TABLE public.quiz_show_participants ADD COLUMN user_id uuid, ADD COLUMN guest_key text, ADD COLUMN removed_at timestamptz, ADD COLUMN left_at timestamptz, ADD COLUMN last_seen_at timestamptz NOT NULL DEFAULT now();
CREATE UNIQUE INDEX quiz_show_account_participant ON public.quiz_show_participants(match_id,user_id) WHERE user_id IS NOT NULL;
CREATE UNIQUE INDEX quiz_show_guest_participant ON public.quiz_show_participants(match_id,guest_key) WHERE guest_key IS NOT NULL;
UPDATE public.quiz_show_matches m SET question_snapshots=(SELECT jsonb_agg(to_jsonb(q) ORDER BY ids.ord) FROM unnest(m.question_ids) WITH ORDINALITY ids(id,ord) JOIN public.quiz_show_questions q ON q.id=ids.id);

CREATE FUNCTION public.quiz_show_save_round(p_id uuid,p_config jsonb) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE m public.quiz_show_matches%ROWTYPE; ids uuid[]; snapshots jsonb; result uuid; code text; seconds integer;
BEGIN
 IF NOT public.is_pastor() THEN RAISE EXCEPTION 'Acesso pastoral com autenticador necessário.'; END IF;
 code:=p_config->>'pin'; seconds:=(p_config->>'responseSeconds')::integer;
 IF code IS NULL OR length(code) NOT BETWEEN 1 AND 256 OR seconds NOT BETWEEN 5 AND 120 THEN RAISE EXCEPTION 'PIN ou tempo da partida inválido.'; END IF;
 SELECT array_agg(value::uuid ORDER BY ord) INTO ids FROM jsonb_array_elements_text(p_config->'questionIds') WITH ORDINALITY a(value,ord);
 IF cardinality(ids) NOT BETWEEN 1 AND 20 OR cardinality(ids)<>(SELECT count(DISTINCT id) FROM unnest(ids) id) THEN RAISE EXCEPTION 'Selecione de 1 a 20 perguntas distintas.'; END IF;
 SELECT jsonb_agg(to_jsonb(q) ORDER BY a.ord) INTO snapshots FROM unnest(ids) WITH ORDINALITY a(id,ord) JOIN public.quiz_show_questions q ON q.id=a.id AND q.active;
 IF jsonb_array_length(snapshots) IS DISTINCT FROM cardinality(ids) THEN RAISE EXCEPTION 'Pergunta inativa ou indisponível.'; END IF;
 IF p_id IS NOT NULL THEN
  SELECT * INTO m FROM public.quiz_show_matches WHERE id=p_id FOR UPDATE;
  IF NOT FOUND OR m.host_id IS DISTINCT FROM auth.uid() OR m.status<>'draft' THEN RAISE EXCEPTION 'Somente rascunhos da sua partida podem ser alterados.'; END IF;
  UPDATE public.quiz_show_matches SET access_code=code,question_ids=ids,question_snapshots=snapshots,response_seconds=seconds,allow_late_join=COALESCE((p_config->>'allowLateJoin')::boolean,false),category=p_config->>'category',difficulty=p_config->>'difficulty',updated_at=now() WHERE id=p_id;
  result:=p_id;
 ELSE
  INSERT INTO public.quiz_show_matches(mode,pin,access_code,host_id,category,difficulty,question_ids,question_snapshots,response_seconds,allow_late_join,status)
  VALUES('multiplayer',lpad(floor(random()*1000000)::text,6,'0'),code,auth.uid(),p_config->>'category',p_config->>'difficulty',ids,snapshots,seconds,COALESCE((p_config->>'allowLateJoin')::boolean,false),'draft') RETURNING id INTO result;
 END IF;
 INSERT INTO public.audit_logs(actor_id,action,table_name,record_id) VALUES(auth.uid(),CASE WHEN p_id IS NULL THEN 'INSERT' ELSE 'UPDATE' END,'quiz_show_matches',result);
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.quiz_show_save_round(uuid,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.quiz_show_save_round(uuid,jsonb) TO authenticated;

CREATE FUNCTION public.quiz_show_control(p_match_id uuid,p_action text,p_participant_id uuid DEFAULT NULL) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE m public.quiz_show_matches%ROWTYPE;
BEGIN
 IF NOT public.is_pastor() THEN RAISE EXCEPTION 'Acesso pastoral com autenticador necessário.'; END IF;
 SELECT * INTO m FROM public.quiz_show_matches WHERE id=p_match_id FOR UPDATE;
 IF NOT FOUND OR m.host_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Partida não encontrada para esta liderança.'; END IF;
 IF p_action='open' AND m.status='draft' THEN UPDATE public.quiz_show_matches SET status='waiting',updated_at=now() WHERE id=m.id;
 ELSIF p_action='start' AND m.status='waiting' THEN UPDATE public.quiz_show_matches SET status='active',question_started_at=now(),updated_at=now() WHERE id=m.id;
 ELSIF p_action='pause' AND m.status='active' THEN UPDATE public.quiz_show_matches SET status='paused',paused_at=now(),updated_at=now() WHERE id=m.id;
 ELSIF p_action='resume' AND m.status='paused' THEN UPDATE public.quiz_show_matches SET status='active',question_started_at=question_started_at+(now()-paused_at),paused_at=NULL,updated_at=now() WHERE id=m.id;
 ELSIF p_action='advance' AND m.status='active' THEN PERFORM public.quiz_show_advance_match(m.id);
 ELSIF p_action='finish' AND m.status<>'finished' THEN
  UPDATE public.quiz_show_matches SET status='finished',finished_at=now(),updated_at=now() WHERE id=m.id;
  UPDATE public.quiz_show_participants SET finished_at=now() WHERE match_id=m.id AND removed_at IS NULL AND left_at IS NULL AND finished_at IS NULL;
 ELSIF p_action='remove' AND m.status<>'finished' THEN
  UPDATE public.quiz_show_participants SET removed_at=now() WHERE id=p_participant_id AND match_id=m.id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Participação não encontrada nesta partida.'; END IF;
 ELSE RAISE EXCEPTION 'Comando incompatível com o estado atual da partida.';
 END IF;
 INSERT INTO public.audit_logs(actor_id,action,table_name,record_id) VALUES(auth.uid(),'UPDATE','quiz_show_matches',m.id);
END $$;
REVOKE ALL ON FUNCTION public.quiz_show_control(uuid,text,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.quiz_show_control(uuid,text,uuid) TO authenticated;

CREATE FUNCTION public.quiz_show_join(p_match_id uuid,p_nickname text,p_nickname_key text,p_token_hash text,p_guest_key text,p_user_id uuid) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE m public.quiz_show_matches%ROWTYPE; p public.quiz_show_participants%ROWTYPE; result uuid;
BEGIN
 SELECT * INTO m FROM public.quiz_show_matches WHERE id=p_match_id FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'PIN não localizado.'; END IF;
 SELECT * INTO p FROM public.quiz_show_participants WHERE match_id=m.id AND ((p_user_id IS NOT NULL AND user_id=p_user_id) OR (p_user_id IS NULL AND guest_key=p_guest_key)) FOR UPDATE;
 IF FOUND AND p.removed_at IS NOT NULL THEN RAISE EXCEPTION 'Participação removida pela liderança nesta partida.'; END IF;
 IF p.id IS NOT NULL AND p.left_at IS NULL THEN
  UPDATE public.quiz_show_participants SET token_hash=p_token_hash,last_seen_at=now() WHERE id=p.id; RETURN p.id;
 END IF;
 IF m.status='draft' THEN RAISE EXCEPTION 'Sala ainda não aberta pela liderança.';
 ELSIF m.status='paused' THEN RAISE EXCEPTION 'Sala pausada. Aguarde a liderança retomar a partida.';
 ELSIF m.status='finished' THEN RAISE EXCEPTION 'Partida finalizada. Novas entradas não são permitidas.';
 ELSIF m.status='active' AND NOT m.allow_late_join THEN RAISE EXCEPTION 'Partida em andamento sem novas entradas permitidas.'; END IF;
 IF p.id IS NOT NULL THEN UPDATE public.quiz_show_participants SET left_at=NULL,last_seen_at=now(),token_hash=p_token_hash WHERE id=p.id; RETURN p.id; END IF;
 INSERT INTO public.quiz_show_participants(match_id,nickname,nickname_key,token_hash,guest_key,user_id) VALUES(m.id,p_nickname,p_nickname_key,p_token_hash,p_guest_key,p_user_id) RETURNING id INTO result;
 RETURN result;
END $$;
REVOKE ALL ON FUNCTION public.quiz_show_join(uuid,text,text,text,text,uuid) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quiz_show_join(uuid,text,text,text,text,uuid) TO service_role;

CREATE FUNCTION public.quiz_show_leave(p_participant_id uuid,p_token_hash text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE mid uuid;
BEGIN
 SELECT match_id INTO mid FROM public.quiz_show_participants WHERE id=p_participant_id AND token_hash=p_token_hash;
 IF mid IS NULL THEN RAISE EXCEPTION 'Participação não encontrada.'; END IF;
 PERFORM 1 FROM public.quiz_show_matches WHERE id=mid FOR UPDATE;
 UPDATE public.quiz_show_participants SET left_at=now() WHERE id=p_participant_id AND token_hash=p_token_hash;
END $$;
REVOKE ALL ON FUNCTION public.quiz_show_leave(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.quiz_show_leave(uuid,text) TO service_role;

CREATE OR REPLACE FUNCTION public.quiz_show_submit_answer(p_participant_id uuid,p_token_hash text,p_selected_index integer) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE p public.quiz_show_participants%ROWTYPE; m public.quiz_show_matches%ROWTYPE; q public.quiz_show_questions%ROWTYPE; a public.quiz_show_answers%ROWTYPE; mid uuid; elapsed integer; points integer:=0; correct boolean; streak integer; seconds integer;
BEGIN
 IF p_selected_index NOT BETWEEN 0 AND 3 THEN RAISE EXCEPTION 'Alternativa inválida.'; END IF;
 SELECT match_id INTO mid FROM public.quiz_show_participants WHERE id=p_participant_id AND token_hash=p_token_hash;
 IF mid IS NULL THEN RAISE EXCEPTION 'Participação não encontrada.'; END IF;
 SELECT * INTO m FROM public.quiz_show_matches WHERE id=mid FOR UPDATE;
 SELECT * INTO p FROM public.quiz_show_participants WHERE id=p_participant_id AND token_hash=p_token_hash FOR UPDATE;
 IF NOT FOUND OR p.removed_at IS NOT NULL OR p.left_at IS NOT NULL THEN RAISE EXCEPTION 'Participação encerrada ou removida nesta partida.'; END IF;
 IF m.status<>'active' OR m.question_started_at IS NULL THEN RAISE EXCEPTION 'A pergunta não está aberta agora.'; END IF;
 IF m.question_snapshots IS NOT NULL THEN q:=jsonb_populate_record(NULL::public.quiz_show_questions,m.question_snapshots->m.current_question_index);
 ELSE SELECT * INTO q FROM public.quiz_show_questions WHERE id=m.question_ids[m.current_question_index+1]; END IF;
 IF q.id IS NULL THEN RAISE EXCEPTION 'Pergunta indisponível.'; END IF;
 seconds:=COALESCE(m.response_seconds,q.time_limit);
 SELECT * INTO a FROM public.quiz_show_answers WHERE participant_id=p.id AND question_id=q.id;
 IF FOUND THEN RETURN jsonb_build_object('selected_index',a.selected_index,'correct_index',q.correct_index,'is_correct',a.is_correct,'points',a.points,'score',p.score,'streak',p.streak,'explanation',q.explanation,'reference',q.reference,'response_ms',a.response_ms); END IF;
 IF now()>m.question_started_at+make_interval(secs=>seconds) THEN RAISE EXCEPTION 'O tempo desta pergunta terminou.'; END IF;
 elapsed:=GREATEST(0,round(EXTRACT(EPOCH FROM (now()-m.question_started_at))*1000)::integer); correct:=p_selected_index=q.correct_index;
 IF correct THEN streak:=p.streak+1; points:=600+round(400*GREATEST(0,1-(elapsed/1000.0)/seconds))::integer+LEAST(250,p.streak*50); ELSE streak:=0; END IF;
 INSERT INTO public.quiz_show_answers(match_id,participant_id,question_id,selected_index,is_correct,points,response_ms) VALUES(m.id,p.id,q.id,p_selected_index,correct,points,elapsed);
 UPDATE public.quiz_show_participants SET score=score+points,correct_answers=correct_answers+CASE WHEN correct THEN 1 ELSE 0 END,streak=quiz_show_submit_answer.streak,best_streak=GREATEST(best_streak,quiz_show_submit_answer.streak),last_seen_at=now() WHERE id=p.id;
 RETURN jsonb_build_object('selected_index',p_selected_index,'correct_index',q.correct_index,'is_correct',correct,'points',points,'score',p.score+points,'streak',streak,'explanation',q.explanation,'reference',q.reference,'response_ms',elapsed);
END $$;

CREATE TRIGGER quiz_show_participant_presence_refresh AFTER UPDATE OF removed_at,left_at ON public.quiz_show_participants FOR EACH ROW EXECUTE FUNCTION public.quiz_show_realtime_doorbell();
COMMENT ON COLUMN public.quiz_show_matches.question_snapshots IS 'Frozen question content for each round; subsequent editorial changes never alter answers or timing in existing matches.';