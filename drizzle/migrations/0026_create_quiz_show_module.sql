CREATE TABLE public.quiz_show_questions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('facil','medio','dificil')),
  prompt text NOT NULL CHECK (char_length(prompt) BETWEEN 5 AND 500),
  options text[] NOT NULL CHECK (array_length(options,1)=4),
  correct_index integer NOT NULL CHECK (correct_index BETWEEN 0 AND 3),
  explanation text NOT NULL CHECK (char_length(explanation) BETWEEN 3 AND 1000),
  reference text NOT NULL CHECK (char_length(reference) BETWEEN 2 AND 160),
  image_url text,
  time_limit integer NOT NULL DEFAULT 20 CHECK (time_limit BETWEEN 5 AND 120),
  active boolean NOT NULL DEFAULT true,
  created_by uuid,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.quiz_show_questions TO service_role;
ALTER TABLE public.quiz_show_questions ENABLE ROW LEVEL SECURITY;
CREATE POLICY quiz_show_questions_server_only ON public.quiz_show_questions FOR ALL TO anon,authenticated USING (false) WITH CHECK (false);

CREATE TABLE public.quiz_show_matches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mode text NOT NULL CHECK (mode IN ('individual','multiplayer')),
  pin text CHECK (pin IS NULL OR pin ~ '^[0-9]{6}$'),
  host_id uuid,
  category text NOT NULL,
  difficulty text NOT NULL CHECK (difficulty IN ('todas','facil','medio','dificil')),
  question_ids uuid[] NOT NULL CHECK (array_length(question_ids,1) BETWEEN 1 AND 20),
  status text NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting','active','finished')),
  current_question_index integer NOT NULL DEFAULT 0 CHECK (current_question_index >= 0),
  question_started_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  CHECK ((mode='multiplayer' AND pin IS NOT NULL AND host_id IS NOT NULL) OR (mode='individual' AND pin IS NULL))
);
GRANT ALL ON public.quiz_show_matches TO service_role;
ALTER TABLE public.quiz_show_matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY quiz_show_matches_server_only ON public.quiz_show_matches FOR ALL TO anon,authenticated USING (false) WITH CHECK (false);
CREATE UNIQUE INDEX quiz_show_active_pin_unique ON public.quiz_show_matches(pin) WHERE mode='multiplayer' AND status <> 'finished';

CREATE TABLE public.quiz_show_participants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES public.quiz_show_matches(id) ON DELETE CASCADE,
  nickname text NOT NULL CHECK (char_length(nickname) BETWEEN 2 AND 24),
  nickname_key text NOT NULL,
  token_hash text NOT NULL CHECK (char_length(token_hash)=64),
  score integer NOT NULL DEFAULT 0 CHECK (score >= 0),
  correct_answers integer NOT NULL DEFAULT 0 CHECK (correct_answers >= 0),
  streak integer NOT NULL DEFAULT 0 CHECK (streak >= 0),
  best_streak integer NOT NULL DEFAULT 0 CHECK (best_streak >= 0),
  joined_at timestamptz NOT NULL DEFAULT now(),
  finished_at timestamptz,
  UNIQUE(match_id,nickname_key)
);
GRANT ALL ON public.quiz_show_participants TO service_role;
ALTER TABLE public.quiz_show_participants ENABLE ROW LEVEL SECURITY;
CREATE POLICY quiz_show_participants_server_only ON public.quiz_show_participants FOR ALL TO anon,authenticated USING (false) WITH CHECK (false);

CREATE TABLE public.quiz_show_answers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  match_id uuid NOT NULL REFERENCES public.quiz_show_matches(id) ON DELETE CASCADE,
  participant_id uuid NOT NULL REFERENCES public.quiz_show_participants(id) ON DELETE CASCADE,
  question_id uuid NOT NULL REFERENCES public.quiz_show_questions(id) ON DELETE RESTRICT,
  selected_index integer NOT NULL CHECK (selected_index BETWEEN 0 AND 3),
  is_correct boolean NOT NULL,
  points integer NOT NULL CHECK (points >= 0),
  response_ms integer NOT NULL CHECK (response_ms >= 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(participant_id,question_id)
);
GRANT ALL ON public.quiz_show_answers TO service_role;
ALTER TABLE public.quiz_show_answers ENABLE ROW LEVEL SECURITY;
CREATE POLICY quiz_show_answers_server_only ON public.quiz_show_answers FOR ALL TO anon,authenticated USING (false) WITH CHECK (false);

CREATE OR REPLACE FUNCTION public.quiz_show_submit_answer(p_participant_id uuid,p_token_hash text,p_selected_index integer)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE
  v_participant public.quiz_show_participants%ROWTYPE;
  v_match public.quiz_show_matches%ROWTYPE;
  v_question public.quiz_show_questions%ROWTYPE;
  v_answer public.quiz_show_answers%ROWTYPE;
  v_elapsed integer;
  v_points integer := 0;
  v_correct boolean;
  v_streak integer;
BEGIN
  IF p_selected_index < 0 OR p_selected_index > 3 THEN RAISE EXCEPTION 'Alternativa inválida.'; END IF;
  SELECT * INTO v_participant FROM public.quiz_show_participants WHERE id=p_participant_id AND token_hash=p_token_hash FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Participação não encontrada. Entre novamente na partida.'; END IF;
  SELECT * INTO v_match FROM public.quiz_show_matches WHERE id=v_participant.match_id FOR UPDATE;
  IF v_match.status <> 'active' OR v_match.question_started_at IS NULL THEN RAISE EXCEPTION 'A pergunta não está aberta agora.'; END IF;
  SELECT * INTO v_question FROM public.quiz_show_questions WHERE id=v_match.question_ids[v_match.current_question_index+1];
  IF NOT FOUND THEN RAISE EXCEPTION 'Pergunta indisponível.'; END IF;
  IF now() > v_match.question_started_at + make_interval(secs => v_question.time_limit) THEN RAISE EXCEPTION 'O tempo desta pergunta terminou.'; END IF;
  IF EXISTS(SELECT 1 FROM public.quiz_show_answers WHERE participant_id=p_participant_id AND question_id=v_question.id) THEN RAISE EXCEPTION 'Sua resposta já foi registrada.'; END IF;
  v_elapsed := GREATEST(0,round(EXTRACT(EPOCH FROM (now()-v_match.question_started_at))*1000)::integer);
  v_correct := p_selected_index=v_question.correct_index;
  IF v_correct THEN
    v_streak := v_participant.streak+1;
    v_points := 600+round(400*GREATEST(0,1-(v_elapsed/1000.0)/v_question.time_limit))::integer+LEAST(250,v_participant.streak*50);
  ELSE v_streak := 0; END IF;
  INSERT INTO public.quiz_show_answers(match_id,participant_id,question_id,selected_index,is_correct,points,response_ms)
  VALUES(v_match.id,p_participant_id,v_question.id,p_selected_index,v_correct,v_points,v_elapsed) RETURNING * INTO v_answer;
  UPDATE public.quiz_show_participants SET score=score+v_points,correct_answers=correct_answers+CASE WHEN v_correct THEN 1 ELSE 0 END,streak=v_streak,best_streak=GREATEST(best_streak,v_streak) WHERE id=p_participant_id;
  RETURN jsonb_build_object('selected_index',p_selected_index,'correct_index',v_question.correct_index,'is_correct',v_correct,'points',v_points,'score',v_participant.score+v_points,'streak',v_streak,'explanation',v_question.explanation,'reference',v_question.reference,'response_ms',v_elapsed);
END;
$$;
REVOKE ALL ON FUNCTION public.quiz_show_submit_answer(uuid,text,integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.quiz_show_submit_answer(uuid,text,integer) TO service_role;

CREATE OR REPLACE FUNCTION public.quiz_show_advance_match(p_match_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_match public.quiz_show_matches%ROWTYPE; v_question_id uuid;
BEGIN
  SELECT * INTO v_match FROM public.quiz_show_matches WHERE id=p_match_id FOR UPDATE;
  IF NOT FOUND OR v_match.status <> 'active' THEN RAISE EXCEPTION 'A partida não está em andamento.'; END IF;
  v_question_id := v_match.question_ids[v_match.current_question_index+1];
  UPDATE public.quiz_show_participants p SET streak=0 WHERE p.match_id=p_match_id AND p.streak<>0 AND NOT EXISTS(SELECT 1 FROM public.quiz_show_answers a WHERE a.participant_id=p.id AND a.question_id=v_question_id);
  IF v_match.current_question_index+1 >= array_length(v_match.question_ids,1) THEN
    UPDATE public.quiz_show_matches SET status='finished',finished_at=now(),updated_at=now() WHERE id=p_match_id;
    UPDATE public.quiz_show_participants SET finished_at=now() WHERE match_id=p_match_id AND finished_at IS NULL;
    RETURN jsonb_build_object('status','finished','current_question_index',v_match.current_question_index);
  END IF;
  UPDATE public.quiz_show_matches SET current_question_index=current_question_index+1,question_started_at=now(),updated_at=now() WHERE id=p_match_id;
  RETURN jsonb_build_object('status','active','current_question_index',v_match.current_question_index+1);
END;
$$;
REVOKE ALL ON FUNCTION public.quiz_show_advance_match(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.quiz_show_advance_match(uuid) TO service_role;

CREATE OR REPLACE FUNCTION public.quiz_show_realtime_doorbell() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path='' AS $$
DECLARE v_match_id uuid;
BEGIN
  IF TG_TABLE_NAME='quiz_show_matches' THEN v_match_id:=NEW.id; ELSE v_match_id:=NEW.match_id; END IF;
  PERFORM realtime.send(jsonb_build_object('type','refresh'),'refresh','quiz-show:'||v_match_id::text,false);
  RETURN NEW;
END;
$$;
CREATE TRIGGER quiz_show_match_refresh AFTER UPDATE OF status,current_question_index,question_started_at,finished_at ON public.quiz_show_matches FOR EACH ROW EXECUTE FUNCTION public.quiz_show_realtime_doorbell();
CREATE TRIGGER quiz_show_participant_refresh AFTER INSERT OR UPDATE OF score,correct_answers,streak,best_streak,finished_at ON public.quiz_show_participants FOR EACH ROW EXECUTE FUNCTION public.quiz_show_realtime_doorbell();

INSERT INTO public.quiz_show_questions(category,difficulty,prompt,options,correct_index,explanation,reference,time_limit)
SELECT x.category,x.difficulty,x.prompt,x.options,x.correct_index,x.explanation,x.reference,x.time_limit
FROM jsonb_to_recordset($seed$[
{"category":"Antigo Testamento","difficulty":"facil","prompt":"Quem construiu uma arca para escapar do dilúvio?","options":["Moisés","Noé","Abraão","Davi"],"correct_index":1,"explanation":"Noé obedeceu a Deus e construiu a arca, preservando sua família e os animais.","reference":"Gênesis 6:13–22","time_limit":25},
{"category":"Antigo Testamento","difficulty":"facil","prompt":"Em quantos dias Deus criou o mundo, segundo Gênesis?","options":["Três dias","Sete dias","Seis dias","Quarenta dias"],"correct_index":2,"explanation":"Deus criou tudo em seis dias e descansou no sétimo.","reference":"Gênesis 1:1–2:3","time_limit":25},
{"category":"Antigo Testamento","difficulty":"medio","prompt":"Quem foi engolido por um grande peixe ao fugir da missão recebida?","options":["Jonas","Pedro","Paulo","Elias"],"correct_index":0,"explanation":"Jonas passou três dias e três noites no ventre do grande peixe e depois seguiu para Nínive.","reference":"Jonas 1:17; 3:1–3","time_limit":20},
{"category":"Antigo Testamento","difficulty":"medio","prompt":"Quem sucedeu Moisés na condução do povo à terra prometida?","options":["Calebe","Josué","Gideão","Samuel"],"correct_index":1,"explanation":"Josué foi confirmado por Deus para conduzir Israel depois da morte de Moisés.","reference":"Josué 1:1–9","time_limit":20},
{"category":"Antigo Testamento","difficulty":"dificil","prompt":"Qual profeta viu a visão do vale de ossos secos?","options":["Isaías","Jeremias","Ezequiel","Amós"],"correct_index":2,"explanation":"Ezequiel viu os ossos secos receberem vida, numa mensagem de esperança para Israel.","reference":"Ezequiel 37:1–14","time_limit":15},
{"category":"Novo Testamento","difficulty":"facil","prompt":"Qual é o nome da mãe de Jesus?","options":["Marta","Maria","Isabel","Ana"],"correct_index":1,"explanation":"Maria foi escolhida por Deus para ser a mãe de Jesus.","reference":"Lucas 1:26–38","time_limit":25},
{"category":"Novo Testamento","difficulty":"facil","prompt":"Em qual cidade Jesus nasceu?","options":["Nazaré","Jerusalém","Belém","Cafarnaum"],"correct_index":2,"explanation":"Jesus nasceu em Belém, conforme o relato do Evangelho de Mateus.","reference":"Mateus 2:1","time_limit":25},
{"category":"Novo Testamento","difficulty":"medio","prompt":"Quem batizou Jesus no rio Jordão?","options":["Pedro","João Batista","André","Filipe"],"correct_index":1,"explanation":"João Batista batizou Jesus, e os céus se abriram.","reference":"Mateus 3:13–17","time_limit":20},
{"category":"Novo Testamento","difficulty":"medio","prompt":"Quem perguntou a Jesus: “Que é a verdade?”","options":["Herodes","Caifás","Pilatos","Gamaliel"],"correct_index":2,"explanation":"Pilatos fez essa pergunta durante o julgamento de Jesus.","reference":"João 18:37–38","time_limit":20},
{"category":"Novo Testamento","difficulty":"dificil","prompt":"Em qual ilha João recebeu a revelação do Apocalipse?","options":["Chipre","Creta","Patmos","Malta"],"correct_index":2,"explanation":"João declara que estava na ilha de Patmos quando recebeu a revelação.","reference":"Apocalipse 1:9","time_limit":15},
{"category":"Personagens bíblicos","difficulty":"facil","prompt":"Quem derrotou o gigante Golias com uma funda e uma pedra?","options":["Sansão","Saul","Davi","Josué"],"correct_index":2,"explanation":"Davi confiou no nome do Senhor e venceu Golias.","reference":"1 Samuel 17:45–50","time_limit":25},
{"category":"Personagens bíblicos","difficulty":"facil","prompt":"Quem foi vendido como escravo pelos próprios irmãos?","options":["Benjamim","José","Esaú","Isaque"],"correct_index":1,"explanation":"José foi vendido pelos irmãos e levado ao Egito.","reference":"Gênesis 37:23–28","time_limit":25},
{"category":"Personagens bíblicos","difficulty":"medio","prompt":"Quem foi lançado na cova dos leões por continuar orando a Deus?","options":["Daniel","Isaías","Jeremias","Ezequiel"],"correct_index":0,"explanation":"Daniel permaneceu fiel, e Deus o livrou dos leões.","reference":"Daniel 6:10–23","time_limit":20},
{"category":"Personagens bíblicos","difficulty":"medio","prompt":"Qual juiz de Israel ficou conhecido pela sua força extraordinária?","options":["Gideão","Sansão","Jefté","Otniel"],"correct_index":1,"explanation":"Sansão era juiz de Israel, e sua força estava ligada ao seu voto de nazireu.","reference":"Juízes 13–16","time_limit":20},
{"category":"Personagens bíblicos","difficulty":"dificil","prompt":"Quem foi Mefibosete?","options":["Filho de Saul criado por Davi","Filho de Jônatas acolhido por Davi","Irmão de Golias","Sacerdote de Siló"],"correct_index":1,"explanation":"Davi acolheu Mefibosete, filho de Jônatas, e lhe deu lugar à mesa do rei.","reference":"2 Samuel 9:1–13","time_limit":15},
{"category":"Parábolas de Jesus","difficulty":"facil","prompt":"Na parábola do semeador, onde a semente encontrou solo fértil?","options":["Na estrada","Entre pedras","Entre espinhos","Na boa terra"],"correct_index":3,"explanation":"A semente que caiu em boa terra cresceu e produziu fruto.","reference":"Marcos 4:3–20","time_limit":25},
{"category":"Parábolas de Jesus","difficulty":"facil","prompt":"Quem foi recebido com alegria pelo pai ao voltar para casa?","options":["O filho pródigo","O bom samaritano","O rico insensato","O publicano"],"correct_index":0,"explanation":"O pai recebeu o filho arrependido com compaixão e celebração.","reference":"Lucas 15:11–24","time_limit":25},
{"category":"Parábolas de Jesus","difficulty":"medio","prompt":"Quem cuidou do homem ferido na estrada de Jericó?","options":["Um sacerdote","Um levita","Um samaritano","Um mercador"],"correct_index":2,"explanation":"O samaritano teve compaixão, cuidou dos ferimentos e providenciou hospedagem.","reference":"Lucas 10:30–37","time_limit":20},
{"category":"Parábolas de Jesus","difficulty":"medio","prompt":"Quantas virgens prudentes levaram azeite de reserva na parábola?","options":["Três","Cinco","Sete","Dez"],"correct_index":1,"explanation":"Cinco foram prudentes e levaram azeite; as outras cinco foram descuidadas.","reference":"Mateus 25:1–13","time_limit":20},
{"category":"Parábolas de Jesus","difficulty":"dificil","prompt":"O que o homem vendeu ao encontrar o tesouro escondido no campo?","options":["Somente sua casa","Metade dos bens","Tudo o que tinha","Apenas as terras"],"correct_index":2,"explanation":"Cheio de alegria, ele vendeu tudo o que tinha e comprou o campo.","reference":"Mateus 13:44","time_limit":15},
{"category":"Milagres de Jesus","difficulty":"facil","prompt":"O que Jesus multiplicou para alimentar a multidão?","options":["Uvas e figos","Pães e peixes","Mel e leite","Trigo e azeite"],"correct_index":1,"explanation":"Jesus multiplicou cinco pães e dois peixes, e todos comeram.","reference":"João 6:1–14","time_limit":25},
{"category":"Milagres de Jesus","difficulty":"facil","prompt":"Qual foi o primeiro milagre de Jesus registrado no Evangelho de João?","options":["Andar sobre as águas","Multiplicar pães","Transformar água em vinho","Curar um cego"],"correct_index":2,"explanation":"Nas bodas de Caná, Jesus transformou água em vinho.","reference":"João 2:1–11","time_limit":25},
{"category":"Milagres de Jesus","difficulty":"medio","prompt":"Quem andou sobre as águas em direção a Jesus?","options":["João","Pedro","André","Tomé"],"correct_index":1,"explanation":"Pedro caminhou sobre as águas e foi amparado por Jesus quando começou a afundar.","reference":"Mateus 14:28–31","time_limit":20},
{"category":"Milagres de Jesus","difficulty":"medio","prompt":"Quem Jesus chamou para fora do túmulo depois de quatro dias?","options":["Lázaro","Estêvão","Dorcas","Jairo"],"correct_index":0,"explanation":"Jesus chamou Lázaro, e ele saiu do túmulo.","reference":"João 11:38–44","time_limit":20},
{"category":"Milagres de Jesus","difficulty":"dificil","prompt":"Qual cego chamou Jesus de “Filho de Davi” junto ao caminho de Jericó?","options":["Nicodemos","Bartimeu","Zaqueu","Malco"],"correct_index":1,"explanation":"Bartimeu clamou por misericórdia e recebeu de Jesus a cura.","reference":"Marcos 10:46–52","time_limit":15},
{"category":"Mulheres da Bíblia","difficulty":"facil","prompt":"Qual era o nome da esposa de Abraão?","options":["Rebeca","Raquel","Sara","Lia"],"correct_index":2,"explanation":"Sara foi a esposa de Abraão e mãe de Isaque.","reference":"Gênesis 17:15–19; 21:1–3","time_limit":25},
{"category":"Mulheres da Bíblia","difficulty":"facil","prompt":"Qual era o nome da sogra de Rute?","options":["Orfa","Noemi","Ana","Ester"],"correct_index":1,"explanation":"Rute decidiu acompanhar Noemi de volta a Belém.","reference":"Rute 1:14–22","time_limit":25},
{"category":"Mulheres da Bíblia","difficulty":"medio","prompt":"Quem foi a mulher que atuou como juíza de Israel?","options":["Rute","Débora","Ester","Miriã"],"correct_index":1,"explanation":"Débora era profetisa e julgava Israel na época descrita em Juízes.","reference":"Juízes 4:4–10","time_limit":20},
{"category":"Mulheres da Bíblia","difficulty":"medio","prompt":"Qual rainha se arriscou para interceder por seu povo?","options":["Ester","Bate-Seba","Jezabel","Atalia"],"correct_index":0,"explanation":"Ester apresentou-se ao rei para pedir pela vida do povo judeu.","reference":"Ester 4:12–5:8","time_limit":20},
{"category":"Mulheres da Bíblia","difficulty":"dificil","prompt":"Quem era Priscila?","options":["Esposa de Áquila e colaboradora na fé","Irmã de Lázaro","Serva de Pilatos","Mãe de Timóteo"],"correct_index":0,"explanation":"Priscila e Áquila receberam Paulo e participaram do ensino cristão.","reference":"Atos 18:1–3,24–26","time_limit":15},
{"category":"Reis e profetas","difficulty":"facil","prompt":"Quem foi o primeiro rei de Israel?","options":["Davi","Salomão","Saul","Samuel"],"correct_index":2,"explanation":"Saul foi ungido por Samuel como o primeiro rei de Israel.","reference":"1 Samuel 10:1,17–24","time_limit":25},
{"category":"Reis e profetas","difficulty":"facil","prompt":"Qual profeta enfrentou os profetas de Baal no monte Carmelo?","options":["Eliseu","Elias","Isaías","Jonas"],"correct_index":1,"explanation":"Elias desafiou os profetas de Baal, e Deus respondeu com fogo.","reference":"1 Reis 18:20–39","time_limit":25},
{"category":"Reis e profetas","difficulty":"medio","prompt":"Quem respondeu a Deus: “Eis-me aqui, envia-me a mim”?","options":["Jeremias","Isaías","Ezequiel","Daniel"],"correct_index":1,"explanation":"Isaías respondeu ao chamado de Deus colocando-se à disposição.","reference":"Isaías 6:8","time_limit":20},
{"category":"Reis e profetas","difficulty":"medio","prompt":"Qual rei viu uma mão escrevendo na parede durante um banquete?","options":["Nabucodonosor","Belsazar","Dario","Ciro"],"correct_index":1,"explanation":"Belsazar viu a escrita na parede, e Daniel foi chamado para interpretá-la.","reference":"Daniel 5:5–28","time_limit":20},
{"category":"Reis e profetas","difficulty":"dificil","prompt":"Qual profeta anunciou que o Messias nasceria em Belém?","options":["Isaías","Miquéias","Zacarias","Oséias"],"correct_index":1,"explanation":"Miquéias anunciou Belém como o lugar de origem do governante prometido.","reference":"Miquéias 5:2","time_limit":15},
{"category":"Conhecimentos gerais da Bíblia","difficulty":"facil","prompt":"Qual é o primeiro livro da Bíblia?","options":["Êxodo","Salmos","Mateus","Gênesis"],"correct_index":3,"explanation":"Gênesis abre a Bíblia com o relato da criação e das primeiras famílias.","reference":"Gênesis 1:1","time_limit":25},
{"category":"Conhecimentos gerais da Bíblia","difficulty":"facil","prompt":"Quantos livros tem o Novo Testamento?","options":["27 livros","39 livros","66 livros","12 livros"],"correct_index":0,"explanation":"O Novo Testamento reúne 27 livros; a Bíblia inteira, 66.","reference":"Cânon bíblico protestante","time_limit":25},
{"category":"Conhecimentos gerais da Bíblia","difficulty":"medio","prompt":"Quantas tribos formavam o povo de Israel?","options":["Sete","Dez","Doze","Quarenta"],"correct_index":2,"explanation":"As doze tribos são apresentadas em relação aos doze filhos de Jacó.","reference":"Gênesis 49:28","time_limit":20},
{"category":"Conhecimentos gerais da Bíblia","difficulty":"medio","prompt":"Quantos capítulos tem o livro de Salmos?","options":["100","119","150","66"],"correct_index":2,"explanation":"O livro de Salmos contém 150 salmos ou capítulos.","reference":"Livro de Salmos","time_limit":20},
{"category":"Conhecimentos gerais da Bíblia","difficulty":"dificil","prompt":"Qual é o último livro do Antigo Testamento?","options":["Zacarias","Ageu","Malaquias","Sofonias"],"correct_index":2,"explanation":"Malaquias encerra o Antigo Testamento no cânon protestante.","reference":"Malaquias 4:5–6","time_limit":15},
{"category":"Versículos bíblicos","difficulty":"facil","prompt":"Complete: “O Senhor é o meu pastor; ...”","options":["nada me faltará","sempre serei rei","nunca andarei","tudo comprarei"],"correct_index":0,"explanation":"O Salmo 23 começa expressando confiança no cuidado de Deus.","reference":"Salmos 23:1","time_limit":25},
{"category":"Versículos bíblicos","difficulty":"facil","prompt":"Em qual carta encontramos “o amor é paciente, o amor é bondoso”?","options":["Romanos","1 Coríntios","Gálatas","Efésios"],"correct_index":1,"explanation":"A descrição do amor aparece no capítulo 13 da primeira carta aos Coríntios.","reference":"1 Coríntios 13:4","time_limit":25},
{"category":"Versículos bíblicos","difficulty":"medio","prompt":"Onde lemos: “Confie no Senhor de todo o coração”?","options":["Provérbios 3:5","Salmos 91:1","Isaías 40:31","João 14:1"],"correct_index":0,"explanation":"A orientação para confiar em Deus e não depender do próprio entendimento está em Provérbios.","reference":"Provérbios 3:5–6","time_limit":20},
{"category":"Versículos bíblicos","difficulty":"medio","prompt":"Qual referência fala da possibilidade de fazer todas as coisas por meio de quem fortalece?","options":["Filipenses 4:13","Romanos 8:28","Hebreus 11:1","Tiago 1:5"],"correct_index":0,"explanation":"Paulo escreve sobre a força recebida de Cristo em Filipenses 4:13.","reference":"Filipenses 4:13","time_limit":20},
{"category":"Versículos bíblicos","difficulty":"dificil","prompt":"Qual versículo declara que Deus amou o mundo e deu o seu Filho único?","options":["João 3:16","João 14:6","1 João 4:8","Romanos 5:8"],"correct_index":0,"explanation":"João 3:16 apresenta o amor de Deus e a entrega do seu Filho único.","reference":"João 3:16","time_limit":15}
]$seed$::jsonb) AS x(category text,difficulty text,prompt text,options text[],correct_index integer,explanation text,reference text,time_limit integer);
