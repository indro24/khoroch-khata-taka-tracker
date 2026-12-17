import { queryOptions } from "@tanstack/react-query";

import { getExpensesFn } from "./expenses.functions";
import {
  EXPENSE_CATEGORIES,
  type Expense,
  type ExpenseCategory,
} from "./expense-schema";

export { EXPENSE_CATEGORIES, expenseInputSchema } from "./expense-schema";
export type { Expense, ExpenseCategory, ExpenseInput } from "./expense-schema";

export const expensesQueryOptions = queryOptions({
  queryKey: ["expenses"],
  queryFn: () => getExpensesFn(),
});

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
