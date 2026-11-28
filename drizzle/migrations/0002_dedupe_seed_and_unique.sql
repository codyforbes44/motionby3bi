DELETE FROM public.plan_steps a USING public.plan_steps b WHERE a.user_id = b.user_id AND a.phase = b.phase AND a.title = b.title AND (a.created_at, a.id) > (b.created_at, b.id);
DELETE FROM public.parts a USING public.parts b WHERE a.user_id = b.user_id AND a.item = b.item AND (a.created_at, a.id) > (b.created_at, b.id);
DELETE FROM public.joints a USING public.joints b WHERE a.user_id = b.user_id AND a.name = b.name AND (a.created_at, a.id) > (b.created_at, b.id);
CREATE UNIQUE INDEX plan_steps_user_phase_title_key ON public.plan_steps (user_id, phase, title);
CREATE UNIQUE INDEX parts_user_item_key ON public.parts (user_id, item);
CREATE UNIQUE INDEX joints_user_name_key ON public.joints (user_id, name);