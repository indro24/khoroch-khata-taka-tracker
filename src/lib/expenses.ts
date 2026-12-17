import { queryOptions } from "@tanstack/react-query";
import { z } from "zod";

import { supabase } from "@/integrations/supabase/client";

export const EXPENSE_CATEGORIES = [
  "Food",
  "Transport",
  "Education",
  "Housing",
  "Entertainment",
  "Other",
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];

export type Expense = {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  expenseDate: string;
};

export const expenseInputSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Enter an expense title")
    .max(80, "Keep the title under 80 characters"),
  amount: z
    .number("Enter a valid amount")
    .finite("Enter a valid amount")
    .positive("Amount must be greater than zero")
    .max(9999999999.99, "Amount is too large"),
  category: z.enum(EXPENSE_CATEGORIES, "Choose a category"),
  expenseDate: z.iso.date(),
});

export type ExpenseInput = z.infer<typeof expenseInputSchema>;

type ExpenseRow = {
  id: string;
  title: string;
  amount: number | string;
  category: string;
  expense_date: string;
};

function mapExpense(row: ExpenseRow): Expense {
  if (!EXPENSE_CATEGORIES.includes(row.category as ExpenseCategory)) {
    throw new Error("An expense has an unsupported category");
  }

  return {
    id: row.id,
    title: row.title,
    amount: Number(row.amount),
    category: row.category as ExpenseCategory,
    expenseDate: row.expense_date,
  };
}

async function fetchExpenses(): Promise<Expense[]> {
  const { data, error } = await supabase
    .from("expenses")
    .select("id, title, amount, category, expense_date")
    .order("expense_date", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    throw new Error("Could not load expenses");
  }

  return data.map(mapExpense);
}

export const expensesQueryOptions = queryOptions({
  queryKey: ["expenses"],
  queryFn: fetchExpenses,
});

export async function addExpense(input: ExpenseInput): Promise<void> {
  const expense = expenseInputSchema.parse(input);
  const { error } = await supabase.from("expenses").insert({
    title: expense.title,
    amount: expense.amount,
    category: expense.category,
    expense_date: expense.expenseDate,
  });

  if (error) {
    throw new Error("Could not add expense");
  }
}

export async function deleteExpense(id: string): Promise<void> {
  const validId = z.uuid().parse(id);
  const { error } = await supabase.from("expenses").delete().eq("id", validId);

  if (error) {
    throw new Error("Could not delete expense");
  }
}

export function getExpenseTotals(expenses: Expense[]) {
  const byCategory = Object.fromEntries(
    EXPENSE_CATEGORIES.map((category) => [category, 0]),
  ) as Record<ExpenseCategory, number>;

  let total = 0;
  for (const expense of expenses) {
    total += expense.amount;
    byCategory[expense.category] += expense.amount;
  }

  return { total, byCategory };
}

export function formatTaka(amount: number): string {
  return `৳${new Intl.NumberFormat("en-BD", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}

export function formatExpenseDate(date: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${date}T00:00:00Z`));
}

export function getTodayInDhaka(): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    timeZone: "Asia/Dhaka",
  }).formatToParts(new Date());
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));

  return `${values["year"] ?? ""}-${values["month"] ?? ""}-${values["day"] ?? ""}`;
}
