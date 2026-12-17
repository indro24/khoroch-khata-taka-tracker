import { z } from "zod";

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
  canDelete: boolean;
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
