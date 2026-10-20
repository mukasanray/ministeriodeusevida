CREATE OR REPLACE FUNCTION public.provision_authorized_pastor() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF lower(NEW.email)='sauloft1@gmail.com' AND NEW.email_confirmed_at IS NOT NULL THEN
    INSERT INTO public.user_roles(user_id,role) SELECT NEW.id,'admin' WHERE NOT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=NEW.id AND role='admin');
    INSERT INTO public.pastoral_identities(user_id,email) VALUES (NEW.id,lower(NEW.email)) ON CONFLICT (user_id) DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.provision_authorized_pastor() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS on_auth_user_pastor ON auth.users;
CREATE TRIGGER on_auth_user_pastor AFTER INSERT OR UPDATE OF email_confirmed_at, email ON auth.users FOR EACH ROW EXECUTE FUNCTION public.provision_authorized_pastor();

CREATE TABLE public.page_visits(day date NOT NULL, path text NOT NULL, visits integer NOT NULL DEFAULT 0, PRIMARY KEY(day,path));
GRANT SELECT ON public.page_visits TO authenticated;
GRANT ALL ON public.page_visits TO service_role;
ALTER TABLE public.page_visits ENABLE ROW LEVEL SECURITY;
CREATE POLICY pastor_visits ON public.page_visits FOR SELECT TO authenticated USING (public.is_pastor());

CREATE OR REPLACE FUNCTION public.record_page_visit(_path text) RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
BEGIN
  IF _path IS NULL OR length(_path)>120 OR _path !~ '^/[a-z0-9\-/]*$' THEN RETURN; END IF;
  INSERT INTO public.page_visits(day,path,visits) VALUES ((now() AT TIME ZONE 'America/Sao_Paulo')::date,_path,1)
  ON CONFLICT (day,path) DO UPDATE SET visits=public.page_visits.visits+1;
END $$;
GRANT EXECUTE ON FUNCTION public.record_page_visit(text) TO anon, authenticated;