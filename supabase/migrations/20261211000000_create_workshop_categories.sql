-- Dynamic Workshop / Event Categories table
CREATE TABLE IF NOT EXISTS public.workshop_categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

ALTER TABLE public.workshop_categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public can view workshop categories" ON public.workshop_categories;
CREATE POLICY "Public can view workshop categories"
ON public.workshop_categories FOR SELECT
TO anon, authenticated
USING (true);

DROP POLICY IF EXISTS "Admins full access on workshop categories" ON public.workshop_categories;
CREATE POLICY "Admins full access on workshop categories"
ON public.workshop_categories FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);
