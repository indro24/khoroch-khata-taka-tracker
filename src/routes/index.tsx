import { useMutation, useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import {
  createFileRoute,
  Link,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import {
  BookOpen,
  BusFront,
  Clapperboard,
  House,
  Loader2,
  MoreHorizontal,
  NotebookTabs,
  Plus,
  ReceiptText,
  ShieldAlert,
  Trash2,
  Utensils,
  WalletCards,
  type LucideIcon,
} from "lucide-react";
import { useServerFn } from "@tanstack/react-start";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";

import { addExpenseFn, deleteExpenseFn } from "@/lib/expenses.functions";
import {
  EXPENSE_CATEGORIES,
  expenseInputSchema,
  expensesQueryOptions,
  formatExpenseDate,
  formatTaka,
  getExpenseTotals,
  getTodayInDhaka,
  type ExpenseCategory,
} from "@/lib/expenses";

export const Route = createFileRoute("/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(expensesQueryOptions),
  head: () => ({
    meta: [
      { title: "Khoroch Khata — Student Expense Tracker" },
      {
        name: "description",
        content:
          "A simple public expense tracker for students in Bangladesh. Add expenses in taka and see totals by category.",
      },
      { property: "og:title", content: "Khoroch Khata — Student Expense Tracker" },
      {
        property: "og:description",
        content: "Track student spending in taka with shared samples and private browser-saved entries.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: KhorochKhata,
  errorComponent: ExpensesError,
  notFoundComponent: ExpensesNotFound,
});

const categoryIcons: Record<ExpenseCategory, LucideIcon> = {
  Food: Utensils,
  Transport: BusFront,
  Education: BookOpen,
  Housing: House,
  Entertainment: Clapperboard,
  Other: MoreHorizontal,
};

const fieldClassName =
  "h-11 w-full rounded-xl border border-input bg-background px-3 text-sm text-foreground outline-hidden transition placeholder:text-muted-foreground focus:border-ring focus:ring-3 focus:ring-ring/20 disabled:cursor-not-allowed disabled:opacity-60";

function KhorochKhata() {
  const { data: expenses } = useSuspenseQuery(expensesQueryOptions);
  const queryClient = useQueryClient();
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState<ExpenseCategory>("Food");
  const [expenseDate, setExpenseDate] = useState(getTodayInDhaka);
  const [formError, setFormError] = useState("");
  const addExpense = useServerFn(addExpenseFn);
  const deleteExpense = useServerFn(deleteExpenseFn);

  const addMutation = useMutation({
    mutationFn: addExpense,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: expensesQueryOptions.queryKey });
      toast.success("Expense added");
    },
    onError: () => toast.error("Could not add the expense. Please try again."),
  });

  const deleteMutation = useMutation({
    mutationFn: deleteExpense,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: expensesQueryOptions.queryKey });
      toast.success("Expense deleted");
    },
    onError: () => toast.error("Could not delete the expense. Please try again."),
  });

  const totals = getExpenseTotals(expenses);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const parsed = expenseInputSchema.safeParse({
      title,
      amount: Number(amount),
      category,
      expenseDate,
    });

    if (!parsed.success) {
      setFormError(parsed.error.issues[0]?.message ?? "Please check the expense details");
      return;
    }

    addMutation.mutate({ data: parsed.data }, {
      onSuccess: () => {
        setTitle("");
        setAmount("");
        setCategory("Food");
        setExpenseDate(getTodayInDhaka());
      },
    });
  }

  return (
    <div className="min-h-screen bg-background font-sans text-foreground">
      <header className="border-b border-border/80 bg-card">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <div className="grid size-11 shrink-0 place-items-center rounded-2xl bg-primary text-primary-foreground shadow-sm">
              <NotebookTabs className="size-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-2xl font-semibold tracking-tight">
                Khoroch Khata
              </p>
              <p className="text-xs text-muted-foreground sm:text-sm">Student expense tracker</p>
            </div>
          </div>
          <div className="hidden items-center gap-2 rounded-full border border-border bg-secondary px-3 py-1.5 text-xs font-medium text-secondary-foreground sm:flex">
            <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
            Bangladesh · ৳
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
        <div
          role="note"
          className="mb-6 flex items-start gap-3 rounded-2xl border border-accent bg-accent px-4 py-3 text-sm text-accent-foreground"
        >
          <ShieldAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <p>
            <strong>Public demo.</strong> Do not enter private information.
          </p>
        </div>

        <section
          aria-labelledby="spending-summary"
          className="grid overflow-hidden rounded-3xl border border-border bg-card shadow-sm lg:grid-cols-[0.8fr_1.2fr]"
        >
          <div className="relative overflow-hidden bg-primary p-6 text-primary-foreground sm:p-8">
            <div
              className="absolute -right-10 -top-12 size-40 rounded-full border border-primary-foreground/15"
              aria-hidden="true"
            />
            <div
              className="absolute -right-2 -top-4 size-24 rounded-full border border-primary-foreground/15"
              aria-hidden="true"
            />
            <div className="relative">
              <div className="flex items-center gap-2 text-sm text-primary-foreground/80">
                <WalletCards className="size-4" aria-hidden="true" />
                <h1 id="spending-summary">Total spent</h1>
              </div>
              <p className="mt-5 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
                {formatTaka(totals.total)}
              </p>
              <p className="mt-3 text-sm text-primary-foreground/75">
                Across {expenses.length} saved {expenses.length === 1 ? "expense" : "expenses"}
              </p>
            </div>
          </div>

          <div className="p-6 sm:p-8">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="font-display text-xl font-semibold">By category</h2>
              <span className="text-xs text-muted-foreground">All time</span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
              {EXPENSE_CATEGORIES.map((item) => {
                const Icon = categoryIcons[item];
                return (
                  <div key={item} className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <Icon className="size-3.5 shrink-0" aria-hidden="true" />
                      <span className="truncate">{item}</span>
                    </div>
                    <p className="mt-1.5 truncate text-base font-semibold tabular-nums">
                      {formatTaka(totals.byCategory[item])}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
          <section className="rounded-3xl border border-border bg-card p-5 shadow-sm sm:p-6">
            <div className="mb-5">
              <h2 className="font-display text-xl font-semibold">Add an expense</h2>
              <p className="mt-1 text-sm text-muted-foreground">Note down where your taka went.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="expense-title" className="mb-1.5 block text-sm font-medium">
                  Title
                </label>
                <input
                  id="expense-title"
                  name="title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Campus lunch"
                  maxLength={80}
                  autoComplete="off"
                  className={fieldClassName}
                  disabled={addMutation.isPending}
                  required
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                <div>
                  <label htmlFor="expense-amount" className="mb-1.5 block text-sm font-medium">
                    Amount
                  </label>
                  <div className="relative">
                    <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                      ৳
                    </span>
                    <input
                      id="expense-amount"
                      name="amount"
                      type="number"
                      inputMode="decimal"
                      min="0.01"
                      max="9999999999.99"
                      step="0.01"
                      value={amount}
                      onChange={(event) => setAmount(event.target.value)}
                      placeholder="0.00"
                      className={`${fieldClassName} pl-8 tabular-nums`}
                      disabled={addMutation.isPending}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="expense-date" className="mb-1.5 block text-sm font-medium">
                    Date
                  </label>
                  <input
                    id="expense-date"
                    name="date"
                    type="date"
                    value={expenseDate}
                    onChange={(event) => setExpenseDate(event.target.value)}
                    className={fieldClassName}
                    disabled={addMutation.isPending}
                    required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="expense-category" className="mb-1.5 block text-sm font-medium">
                  Category
                </label>
                <select
                  id="expense-category"
                  name="category"
                  value={category}
                  onChange={(event) => setCategory(event.target.value as ExpenseCategory)}
                  className={fieldClassName}
                  disabled={addMutation.isPending}
                  required
                >
                  {EXPENSE_CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </div>

              {formError ? (
                <p role="alert" className="text-sm text-destructive">
                  {formError}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={addMutation.isPending}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-60"
              >
                {addMutation.isPending ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Plus className="size-4" aria-hidden="true" />
                )}
                {addMutation.isPending ? "Adding…" : "Add expense"}
              </button>
            </form>
          </section>

          <section className="min-w-0 overflow-hidden rounded-3xl border border-border bg-card shadow-sm">
            <div className="flex items-center justify-between gap-4 border-b border-border px-5 py-5 sm:px-6">
              <div className="min-w-0">
                <h2 className="font-display text-xl font-semibold">Expense history</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Newest first · Samples are read-only
                </p>
              </div>
              <span className="shrink-0 rounded-full bg-secondary px-3 py-1 text-xs font-medium text-secondary-foreground">
                {expenses.length} {expenses.length === 1 ? "item" : "items"}
              </span>
            </div>

            {expenses.length === 0 ? (
              <div className="px-6 py-16 text-center">
                <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-secondary text-secondary-foreground">
                  <ReceiptText className="size-5" aria-hidden="true" />
                </div>
                <h3 className="mt-4 font-display text-lg font-semibold">No expenses yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Add your first expense using the form.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {expenses.map((expense) => {
                  const Icon = categoryIcons[expense.category];
                  const isDeleting =
                    deleteMutation.isPending && deleteMutation.variables?.data === expense.id;

                  return (
                    <li
                      key={expense.id}
                      className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 px-4 py-4 sm:px-6"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="grid size-10 shrink-0 place-items-center rounded-xl bg-secondary text-secondary-foreground">
                          <Icon className="size-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold sm:text-base">{expense.title}</p>
                          <p className="mt-0.5 truncate text-xs text-muted-foreground">
                            {expense.category} · {formatExpenseDate(expense.expenseDate)}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-1 sm:gap-3">
                        <p className="text-sm font-semibold tabular-nums sm:text-base">
                          {formatTaka(expense.amount)}
                        </p>
                        {expense.canDelete ? (
                          <button
                            type="button"
                            aria-label={`Delete ${expense.title}`}
                            title={`Delete ${expense.title}`}
                            disabled={deleteMutation.isPending}
                            onClick={() => deleteMutation.mutate({ data: expense.id })}
                            className="grid size-9 place-items-center rounded-lg text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-hidden disabled:cursor-not-allowed disabled:opacity-50"
                          >
                            {isDeleting ? (
                              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                            ) : (
                              <Trash2 className="size-4" aria-hidden="true" />
                            )}
                          </button>
                        ) : (
                          <span className="rounded-full bg-muted px-2 py-1 text-[10px] font-medium text-muted-foreground">
                            Sample
                          </span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>
        </div>
      </main>

      <footer className="mx-auto max-w-6xl px-4 pb-8 pt-2 text-center text-xs text-muted-foreground sm:px-6 lg:px-8">
        A little khata for smarter student spending.
      </footer>
    </div>
  );
}

function ExpensesError({ reset }: ErrorComponentProps) {
  const router = useRouter();

  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 font-sans">
      <div className="w-full max-w-md rounded-3xl border border-border bg-card p-8 text-center shadow-sm">
        <ReceiptText className="mx-auto size-8 text-muted-foreground" aria-hidden="true" />
        <h1 className="mt-4 font-display text-2xl font-semibold">The khata could not load</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Check your connection and try loading your expenses again.
        </p>
        <button
          type="button"
          onClick={() => {
            router.invalidate();
            reset();
          }}
          className="mt-6 inline-flex h-11 items-center justify-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90 focus-visible:ring-3 focus-visible:ring-ring/30 focus-visible:outline-hidden"
        >
          Try again
        </button>
      </div>
    </main>
  );
}

function ExpensesNotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-4 font-sans">
      <div className="text-center">
        <h1 className="font-display text-2xl font-semibold">This page is not in the khata</h1>
        <Link
          to="/"
          className="mt-5 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground hover:bg-primary/90"
        >
          Back to expenses
        </Link>
      </div>
    </main>
  );
}
