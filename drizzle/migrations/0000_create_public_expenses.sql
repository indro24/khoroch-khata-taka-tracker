CREATE TABLE public.expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  amount numeric(12,2) NOT NULL,
  category text NOT NULL,
  expense_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT expenses_title_length CHECK (char_length(btrim(title)) BETWEEN 1 AND 80),
  CONSTRAINT expenses_amount_positive CHECK (amount > 0),
  CONSTRAINT expenses_category_valid CHECK (category IN ('Food', 'Transport', 'Education', 'Housing', 'Entertainment', 'Other'))
);

GRANT SELECT, INSERT, DELETE ON public.expenses TO anon, authenticated;
GRANT ALL ON public.expenses TO service_role;

ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view demo expenses"
ON public.expenses FOR SELECT TO anon, authenticated
USING (true);

CREATE POLICY "Anyone can add demo expenses"
ON public.expenses FOR INSERT TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Anyone can delete demo expenses"
ON public.expenses FOR DELETE TO anon, authenticated
USING (true);

CREATE INDEX expenses_date_id_idx ON public.expenses (expense_date DESC, id DESC);

INSERT INTO public.expenses (title, amount, category, expense_date) VALUES
  ('Campus lunch', 120.00, 'Food', '2026-12-16'),
  ('Bus to campus', 40.00, 'Transport', '2026-12-15'),
  ('Photocopied notes', 60.00, 'Education', '2026-12-14'),
  ('Mobile data pack', 149.00, 'Other', '2026-12-12'),
  ('Groceries', 680.00, 'Food', '2026-12-10'),
  ('Movie with friends', 250.00, 'Entertainment', '2026-12-08'),
  ('Rickshaw home', 80.00, 'Transport', '2026-12-06'),
  ('Room rent contribution', 4500.00, 'Housing', '2026-12-01');