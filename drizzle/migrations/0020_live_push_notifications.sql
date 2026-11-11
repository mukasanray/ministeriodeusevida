CREATE TABLE public.push_subscriptions (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, endpoint text NOT NULL UNIQUE, p256dh text NOT NULL, auth text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT,INSERT,UPDATE,DELETE ON public.push_subscriptions TO authenticated;
GRANT ALL ON public.push_subscriptions TO service_role;
ALTER TABLE public.push_subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY push_owner ON public.push_subscriptions FOR ALL TO authenticated USING(user_id=auth.uid()) WITH CHECK(user_id=auth.uid());
CREATE TABLE public.push_credentials (id text PRIMARY KEY, public_key text NOT NULL, encrypted_private_key text NOT NULL);
GRANT ALL ON public.push_credentials TO service_role;
ALTER TABLE public.push_credentials ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.push_deliveries (subscription_id uuid NOT NULL REFERENCES public.push_subscriptions(id) ON DELETE CASCADE, video_id text NOT NULL, state text NOT NULL DEFAULT 'pending', claimed_at timestamptz NOT NULL DEFAULT now(), PRIMARY KEY(subscription_id,video_id));
GRANT ALL ON public.push_deliveries TO service_role;
ALTER TABLE public.push_deliveries ENABLE ROW LEVEL SECURITY;
CREATE FUNCTION public.claim_push_delivery(p_subscription uuid,p_video text) RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE taken uuid;
BEGIN
 INSERT INTO public.push_deliveries(subscription_id,video_id) VALUES(p_subscription,p_video) ON CONFLICT(subscription_id,video_id) DO UPDATE SET state='pending',claimed_at=now() WHERE push_deliveries.state='failed' OR (push_deliveries.state='pending' AND push_deliveries.claimed_at<now()-interval '5 minutes') RETURNING subscription_id INTO taken;
 RETURN taken IS NOT NULL;
END $$;
REVOKE ALL ON FUNCTION public.claim_push_delivery(uuid,text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.claim_push_delivery(uuid,text) TO service_role;