CREATE TABLE public.member_questionnaires (
 user_id uuid PRIMARY KEY,
 conversion_months integer CHECK (conversion_months BETWEEN 0 AND 600),
 conversion_other text NOT NULL DEFAULT '' CHECK (length(conversion_other)<=120),
 baptized boolean,
 serves_now boolean,
 wants_to_serve boolean,
 served_before boolean,
 current_departments text[] NOT NULL DEFAULT '{}',
 previous_departments text[] NOT NULL DEFAULT '{}',
 functions text[] NOT NULL DEFAULT '{}',
 other_function text NOT NULL DEFAULT '' CHECK (length(other_function)<=120),
 consent boolean NOT NULL DEFAULT true CHECK (consent),
 updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE ON public.member_questionnaires TO authenticated;
GRANT ALL ON public.member_questionnaires TO service_role;
ALTER TABLE public.member_questionnaires ENABLE ROW LEVEL SECURITY;
CREATE POLICY questionnaire_read ON public.member_questionnaires FOR SELECT TO authenticated USING (user_id=auth.uid() OR public.is_pastor());
CREATE POLICY questionnaire_insert ON public.member_questionnaires FOR INSERT TO authenticated WITH CHECK (user_id=auth.uid());
CREATE POLICY questionnaire_update ON public.member_questionnaires FOR UPDATE TO authenticated USING (user_id=auth.uid()) WITH CHECK (user_id=auth.uid());
CREATE OR REPLACE FUNCTION public.audit_member_questionnaire() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$ BEGIN NEW.updated_at=now(); INSERT INTO public.audit_logs(actor_id,action,table_name,record_id) VALUES(auth.uid(),TG_OP,TG_TABLE_NAME,NEW.user_id::text); RETURN NEW; END $$;
CREATE TRIGGER audit_questionnaire BEFORE INSERT OR UPDATE ON public.member_questionnaires FOR EACH ROW EXECUTE FUNCTION public.audit_member_questionnaire();
COMMENT ON TABLE public.member_questionnaires IS 'Self-declared complementary member information; never grants roles, confirmed baptism or membership authority.';