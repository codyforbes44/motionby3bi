CREATE TABLE public.parts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  category text NOT NULL,
  item text NOT NULL,
  qty text NOT NULL DEFAULT '1',
  est_low numeric NOT NULL DEFAULT 0,
  est_high numeric NOT NULL DEFAULT 0,
  actual numeric,
  status text NOT NULL DEFAULT 'needed',
  notes text NOT NULL DEFAULT '',
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.plan_steps (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  phase int NOT NULL,
  title text NOT NULL,
  done boolean NOT NULL DEFAULT false,
  notes text NOT NULL DEFAULT '',
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.joints (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  name text NOT NULL,
  servo_model text NOT NULL DEFAULT 'STS3215',
  servo_id int,
  needed_torque numeric,
  chosen_torque numeric NOT NULL DEFAULT 30,
  min_angle int NOT NULL DEFAULT -90,
  max_angle int NOT NULL DEFAULT 90,
  sort int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.parts, public.plan_steps, public.joints TO authenticated;
GRANT ALL ON public.parts, public.plan_steps, public.joints TO service_role;
ALTER TABLE public.parts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.plan_steps ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.joints ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own parts" ON public.parts FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "own steps" ON public.plan_steps FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());
CREATE POLICY "own joints" ON public.joints FOR ALL TO authenticated USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());