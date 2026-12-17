ALTER TABLE public.expenses
ADD COLUMN visitor_id uuid;

COMMENT ON COLUMN public.expenses.visitor_id IS 'Anonymous server-session owner; NULL marks a shared read-only demo sample.';

CREATE INDEX expenses_visitor_date_id_idx
ON public.expenses (visitor_id, expense_date DESC, id DESC);

DROP POLICY "Anyone can view demo expenses" ON public.expenses;
DROP POLICY "Anyone can add demo expenses" ON public.expenses;
DROP POLICY "Anyone can delete demo expenses" ON public.expenses;

REVOKE SELECT, INSERT, DELETE ON public.expenses FROM anon, authenticated;