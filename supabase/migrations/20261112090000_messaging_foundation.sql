-- Phase 1 messaging foundation: consent preferences, a log of every message,
-- and one-time tokens for the confirm and unsubscribe links.
-- Only admins can read or write these tables. Edge functions use the service role.

CREATE TABLE public.message_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  visitor_id uuid REFERENCES public.visitors(id) ON DELETE CASCADE,
  channel text NOT NULL DEFAULT 'email' CHECK (channel IN ('email', 'whatsapp')),
  opted_in boolean NOT NULL DEFAULT false,
  consent_at timestamptz,
  consent_source text,
  consent_wording_version text,
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((profile_id IS NULL) <> (visitor_id IS NULL)),
  UNIQUE (profile_id, channel),
  UNIQUE (visitor_id, channel)
);

CREATE TABLE public.message_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key text NOT NULL UNIQUE,
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  visitor_id uuid REFERENCES public.visitors(id) ON DELETE SET NULL,
  channel text NOT NULL DEFAULT 'email',
  template_key text NOT NULL,
  to_address text,
  status text NOT NULL CHECK (status IN ('queued', 'sent', 'failed', 'skipped')),
  reason text,
  provider_id text,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz
);

CREATE INDEX message_log_person_idx ON public.message_log (profile_id, visitor_id);
CREATE INDEX message_log_created_idx ON public.message_log (created_at);

CREATE TABLE public.consent_tokens (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash text NOT NULL UNIQUE,
  purpose text NOT NULL CHECK (purpose IN ('confirm', 'unsubscribe')),
  profile_id uuid REFERENCES public.profiles(id) ON DELETE CASCADE,
  visitor_id uuid REFERENCES public.visitors(id) ON DELETE CASCADE,
  expires_at timestamptz,
  used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((profile_id IS NULL) <> (visitor_id IS NULL))
);

ALTER TABLE public.message_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.message_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.consent_tokens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage message preferences"
  ON public.message_preferences FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins read message log"
  ON public.message_log FOR SELECT TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'branch_admin'::app_role));

CREATE POLICY "Admins manage consent tokens"
  ON public.consent_tokens FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role));
