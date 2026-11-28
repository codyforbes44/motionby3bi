import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { SEED_JOINTS, SEED_PARTS, SEED_STEPS } from "./seed";

type T = Database["public"]["Tables"];
export type Part = T["parts"]["Row"];
export type Step = T["plan_steps"]["Row"];
export type Joint = T["joints"]["Row"];
type Table = "parts" | "plan_steps" | "joints";
type Row = { id: string } & Record<string, unknown>;

async function list<R>(table: Table): Promise<R[]> {
  const { data, error } = await supabase.from(table).select("*").order("sort");
  if (error) throw error;
  return data as R[];
}

export const partsQuery = queryOptions({ queryKey: ["parts"], queryFn: () => list<Part>("parts") });
export const stepsQuery = queryOptions({ queryKey: ["plan_steps"], queryFn: () => list<Step>("plan_steps") });
export const jointsQuery = queryOptions({ queryKey: ["joints"], queryFn: () => list<Joint>("joints") });

let seeding: Promise<void> | null = null;

/** Gives a brand-new account the starting parts list, plan and joints. Safe to call twice: unique keys skip rows that exist. */
export function seedIfEmpty() {
  seeding ??= (async () => {
    const { count, error } = await supabase.from("plan_steps").select("id", { count: "exact", head: true });
    if (error) throw error;
    if ((count ?? 0) > 0) return;
    const opts = (onConflict: string) => ({ onConflict, ignoreDuplicates: true });
    await Promise.all([
      supabase.from("parts").upsert(SEED_PARTS.map((p, i) => ({ ...p, sort: i })), opts("user_id,item")),
      supabase.from("plan_steps").upsert(SEED_STEPS.map((s, i) => ({ ...s, sort: i })), opts("user_id,phase,title")),
      supabase.from("joints").upsert(SEED_JOINTS.map((j, i) => ({ ...j, sort: i })), opts("user_id,name")),
    ]);
  })().finally(() => { seeding = null; });
  return seeding;
}

/** Shared optimistic wiring: apply locally, roll back and tell the user if the save fails. */
function useOptimistic<V>(table: Table, apply: (rows: Row[], v: V) => Row[], fn: (v: V) => Promise<void>, failMsg: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: fn,
    onMutate: async (v: V) => {
      await qc.cancelQueries({ queryKey: [table] });
      const prev = qc.getQueryData<Row[]>([table]);
      if (prev) qc.setQueryData<Row[]>([table], apply(prev, v));
      return { prev };
    },
    onError: (_e, _v, ctx) => {
      if (ctx?.prev) qc.setQueryData([table], ctx.prev);
      toast.error(failMsg);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: [table] }),
  });
}

export function useUpdate(table: Table) {
  return useOptimistic<{ id: string; patch: Record<string, unknown> }>(
    table,
    (rows, { id, patch }) => rows.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    async ({ id, patch }) => {
      const { error } = await supabase.from(table).update(patch as never).eq("id", id);
      if (error) throw error;
    },
    "Couldn't save that change. Check your connection and try again.",
  );
}

export function useInsert(table: Table) {
  return useOptimistic<Record<string, unknown>>(
    table,
    (rows, row) => [...rows, { id: `tmp-${Date.now()}`, notes: "", qty: "1", est_low: 0, est_high: 0, actual: null, status: "needed", phase: 2, ...row } as Row],
    async (row) => {
      const { error } = await supabase.from(table).insert(row as never);
      if (error) throw error;
    },
    "Couldn't add that. Try again.",
  );
}

export function useRemove(table: Table) {
  return useOptimistic<string>(
    table,
    (rows, id) => rows.filter((r) => r.id !== id),
    async (id) => {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
    },
    "Couldn't remove that. Try again.",
  );
}
