import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { expenseInputSchema, type ExpenseInput } from "./expense-schema";

export const getExpensesFn = createServerFn({ method: "GET" }).handler(async () => {
  const { listExpenses } = await import("./expenses.server");
  return listExpenses();
});

export const addExpenseFn = createServerFn({ method: "POST" })
  .inputValidator((input: ExpenseInput) => expenseInputSchema.parse(input))
  .handler(async ({ data }) => {
    const { createExpense } = await import("./expenses.server");
    return createExpense(data);
  });

export const deleteExpenseFn = createServerFn({ method: "POST" })
  .inputValidator((id: string) => z.uuid().parse(id))
  .handler(async ({ data }) => {
    const { removeExpense } = await import("./expenses.server");
    return removeExpense(data);
  });
