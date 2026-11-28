ALTER TABLE public.parts ADD COLUMN phase integer NOT NULL DEFAULT 2;
UPDATE public.parts SET phase = 3 WHERE category IN ('Actuators','Mechanical');
UPDATE public.parts SET phase = 4 WHERE category IN ('Electronics','Power');
UPDATE public.parts SET phase = 5 WHERE item ILIKE 'IMU%';