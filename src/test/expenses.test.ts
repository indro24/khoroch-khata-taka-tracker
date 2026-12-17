import { describe, expect, it } from "vitest";

import { getExpenseTotals, type Expense } from "@/lib/expenses";

const expenses: Expense[] = [
  {
    id: "00000000-0000-0000-0000-000000000001",
    title: "Campus lunch",
    amount: 120,
    category: "Food",
    canDelete: true,
    expenseDate: "2026-12-16",
  },
  {
    id: "00000000-0000-0000-0000-000000000002",
    title: "Bus to campus",
    amount: 40,
    category: "Transport",
    canDelete: true,
    expenseDate: "2026-12-15",
  },
  {
    id: "00000000-0000-0000-0000-000000000003",
    title: "Snacks",
    amount: 30,
    category: "Food",
    canDelete: true,
    expenseDate: "2026-12-15",
  },
];

describe("expense totals", () => {
  it("adds every expense to the overall total", () => {
    expect(getExpenseTotals(expenses).total).toBe(190);
  });

  it("adds expenses to their categories and leaves unused categories at zero", () => {
    const { byCategory } = getExpenseTotals(expenses);

    expect(byCategory.Food).toBe(150);
    expect(byCategory.Transport).toBe(40);
    expect(byCategory.Housing).toBe(0);
  });
});
