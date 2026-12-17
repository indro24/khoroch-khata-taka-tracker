import { updateSession, useSession } from "@tanstack/react-start/server";
import { z } from "zod";

import { supabaseAdmin } from "@/integrations/supabase/client.server";
import {
  EXPENSE_CATEGORIES,
  type Expense,
  type ExpenseCategory,
  type ExpenseInput,
} from "./expense-schema";

type VisitorSession = {
  visitorId?: string;
};

function getSessionConfig() {
  const password = process.env["KHOROCH_SESSION_SECRET"];
  if (!password) {
    throw new Error("Visitor sessions are not configured");
  }

  return {
    password,
    name: "khoroch-visitor",
    maxAge: 60 * 60 * 24 * 365,
    cookie: {
      sameSite: "none" as const,
      secure: true,
      httpOnly: true,
      path: "/",
    },
  };
}

function validVisitorId(value: string | undefined): string | null {
  const parsed = z.uuid().safeParse(value);
  return parsed.success ? parsed.data : null;
}

export async function listExpenses(): Promise<Expense[]> {
  const session = await useSession<VisitorSession>(getSessionConfig());
  const visitorId = validVisitorId(session.data.visitorId);
  const baseQuery = supabaseAdmin
    .from("expenses")
    .select("id, title, amount, category, expense_date, visitor_id");
  const visibleQuery = visitorId
    ? baseQuery.or(`visitor_id.is.null,visitor_id.eq.${visitorId}`)
    : baseQuery.is("visitor_id", null);
  const { data, error } = await visibleQuery
    .order("expense_date", { ascending: false })
    .order("id", { ascending: false });

  if (error) {
    throw new Error("Could not load expenses");
  }

  return data.map((row) => {
    if (!EXPENSE_CATEGORIES.includes(row.category as ExpenseCategory)) {
      throw new Error("An expense has an unsupported category");
    }

    return {
      id: row.id,
      title: row.title,
      amount: Number(row.amount),
      category: row.category as ExpenseCategory,
      expenseDate: row.expense_date,
      canDelete: row.visitor_id !== null,
    };
  });
}

export async function createExpense(input: ExpenseInput): Promise<void> {
  const session = await useSession<VisitorSession>(getSessionConfig());
  const visitorId = validVisitorId(session.data.visitorId) ?? crypto.randomUUID();

  if (visitorId !== session.data.visitorId) {
    await updateSession(getSessionConfig(), { visitorId });
  }

  const { error } = await supabaseAdmin.from("expenses").insert({
    title: input.title,
    amount: input.amount,
    category: input.category,
    expense_date: input.expenseDate,
    visitor_id: visitorId,
  });

  if (error) {
    throw new Error("Could not add expense");
  }
}

export async function removeExpense(id: string): Promise<void> {
  const session = await useSession<VisitorSession>(getSessionConfig());
  const visitorId = validVisitorId(session.data.visitorId);

  if (!visitorId) {
    throw new Error("Expense not found");
  }

  const { count, error } = await supabaseAdmin
    .from("expenses")
    .delete({ count: "exact" })
    .eq("id", id)
    .eq("visitor_id", visitorId);

  if (error || count !== 1) {
    throw new Error("Expense not found");
  }
}
