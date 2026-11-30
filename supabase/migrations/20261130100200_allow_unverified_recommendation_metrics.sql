ALTER TABLE public.fertilizer_recommendations
  ALTER COLUMN expected_yield_increase DROP NOT NULL,
  ALTER COLUMN cost_estimate DROP NOT NULL;

ALTER TABLE public.crop_analysis
  ALTER COLUMN confidence DROP NOT NULL;
