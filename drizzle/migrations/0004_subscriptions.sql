CREATE TABLE public.subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  email text NOT NULL DEFAULT '',
  plan text NOT NULL CHECK (plan IN ('monthly','yearly')),
  currency text NOT NULL CHECK (currency IN ('MVR','USD')),
  amount numeric NOT NULL,
  bank text NOT NULL CHECK (bank IN ('BML','MIB')),
  slip_path text NOT NULL,
  reference text NOT NULL DEFAULT upper(substr(md5(random()::text),1,8)),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','rejected')),
  admin_note text,
  expires_at timestamptz,
  approved_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX subscriptions_user_idx ON public.subscriptions (user_id, created_at DESC);
CREATE INDEX subscriptions_status_idx ON public.subscriptions (status, created_at DESC);
GRANT SELECT, INSERT, UPDATE ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY subs_read ON public.subscriptions FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR (select public.has_role((select auth.uid()),'admin')));
CREATE POLICY subs_insert ON public.subscriptions FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND status = 'pending' AND expires_at IS NULL AND approved_at IS NULL);
CREATE POLICY subs_update ON public.subscriptions FOR UPDATE TO authenticated
  USING ((select public.has_role((select auth.uid()),'admin')))
  WITH CHECK ((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY slips_insert ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'payment-slips' AND (storage.foldername(name))[1] = (select auth.uid())::text);
CREATE POLICY slips_read ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'payment-slips' AND ((storage.foldername(name))[1] = (select auth.uid())::text OR (select public.has_role((select auth.uid()),'admin'))));