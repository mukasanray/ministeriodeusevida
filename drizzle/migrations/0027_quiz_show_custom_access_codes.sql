CREATE FUNCTION public.quiz_show_access_code_hash(code text) RETURNS bytea LANGUAGE sql IMMUTABLE STRICT SET search_path = pg_catalog AS $$ SELECT sha256(convert_to(code, 'UTF8')) $$;
REVOKE ALL ON FUNCTION public.quiz_show_access_code_hash(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.quiz_show_access_code_hash(text) TO service_role;
ALTER TABLE public.quiz_show_matches ADD COLUMN access_code text;
UPDATE public.quiz_show_matches SET access_code = pin WHERE mode = 'multiplayer';
ALTER TABLE public.quiz_show_matches ADD CONSTRAINT quiz_show_access_code_required CHECK (mode <> 'multiplayer' OR (access_code IS NOT NULL AND char_length(access_code) > 0));
CREATE UNIQUE INDEX quiz_show_active_access_code_unique ON public.quiz_show_matches (public.quiz_show_access_code_hash(access_code)) WHERE mode = 'multiplayer' AND status <> 'finished';
COMMENT ON COLUMN public.quiz_show_matches.pin IS 'DEPRECATED: public room identification replaced by access_code; retained as an internal compatibility value for legacy constraints.';