CREATE TABLE public.quiz_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  nickname TEXT NOT NULL CHECK (char_length(trim(nickname)) BETWEEN 2 AND 40),
  age_group TEXT NOT NULL CHECK (age_group IN ('crianca','adolescente','adulto')),
  score NUMERIC(5,1) NOT NULL CHECK (score >= 0 AND score <= 137.5),
  correct_count INTEGER NOT NULL CHECK (correct_count BETWEEN 0 AND 100),
  duration_seconds INTEGER NOT NULL CHECK (duration_seconds BETWEEN 0 AND 86400),
  is_public BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX quiz_results_ranking_idx ON public.quiz_results (score DESC, correct_count DESC, duration_seconds ASC) WHERE is_public;
GRANT SELECT, INSERT ON public.quiz_results TO anon;
GRANT SELECT, INSERT ON public.quiz_results TO authenticated;
GRANT ALL ON public.quiz_results TO service_role;
ALTER TABLE public.quiz_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Resultados públicos são visíveis a todos" ON public.quiz_results FOR SELECT TO anon, authenticated USING (is_public);
CREATE POLICY "Participantes registram o próprio resultado" ON public.quiz_results FOR INSERT TO anon, authenticated WITH CHECK (true);