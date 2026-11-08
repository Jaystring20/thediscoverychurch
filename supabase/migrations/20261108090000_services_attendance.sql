-- V1 attendance foundation: services, visitors, and attendance.
-- Only admins and branch admins can read or write these tables.
-- Attendance is never public: unlike camp_checkins, it has no public SELECT policy.

CREATE TABLE public.services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  service_type text NOT NULL CHECK (service_type IN ('sunday', 'midweek', 'camp', 'event')),
  branch_id uuid REFERENCES public.branches(id) ON DELETE SET NULL,
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at)
);

CREATE TABLE public.visitors (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  phone text,
  email text,
  branch_id uuid REFERENCES public.branches(id) ON DELETE SET NULL,
  consent_messages boolean NOT NULL DEFAULT false,
  consent_at timestamptz,
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.attendance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  service_id uuid NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  profile_id uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  visitor_id uuid REFERENCES public.visitors(id) ON DELETE SET NULL,
  method text NOT NULL CHECK (method IN ('qr', 'virtual', 'manual')),
  is_late boolean NOT NULL DEFAULT false,
  recorded_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  checked_in_at timestamptz NOT NULL DEFAULT now(),
  -- Exactly one of a member or a visitor per attendance row.
  CHECK ((profile_id IS NULL) <> (visitor_id IS NULL)),
  UNIQUE (service_id, profile_id),
  UNIQUE (service_id, visitor_id)
);

CREATE INDEX attendance_service_id_idx ON public.attendance (service_id);
CREATE INDEX attendance_profile_id_idx ON public.attendance (profile_id);
CREATE INDEX visitors_phone_idx ON public.visitors (phone);

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.attendance ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admins manage services"
  ON public.services FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'branch_admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'branch_admin'::app_role));

CREATE POLICY "Admins manage visitors"
  ON public.visitors FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'branch_admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'branch_admin'::app_role));

CREATE POLICY "Admins manage attendance"
  ON public.attendance FOR ALL TO authenticated
  USING (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'branch_admin'::app_role))
  WITH CHECK (has_role(auth.uid(), 'admin'::app_role) OR has_role(auth.uid(), 'branch_admin'::app_role));
