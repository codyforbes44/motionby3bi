import { queryOptions, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { SEED_JOINTS, SEED_PARTS, SEED_STEPS } from "./seed";

type T = Database["public"]["Tables"];
export type Part = T["parts"]["Row"];
export type Step = T["plan_steps"]["Row"];
export type Joint = T["joints"]["Row"];
type Table = "parts" | "plan_steps" | "joints";

async function list<R>(table: Table): Promise<R[]> {
  const { data, error } = await supabase.from(table).select("*").order("sort");
  if (error) throw error;
  return data as R[];
}

export const partsQuery = queryOptions({ queryKey: ["parts"], queryFn: () => list<Part>("parts") });
export const stepsQuery = queryOptions({ queryKey: ["plan_steps"], queryFn: () => list<Step>("plan_steps") });
export const jointsQuery = queryOptions({ queryKey: ["joints"], queryFn: () => list<Joint>("joints") });

/** Gives a brand-new account the starting parts list, plan and joints. */
export async function seedIfEmpty() {
  const { count, error } = await supabase.from("plan_steps").select("id", { count: "exact", head: true });
  if (error) throw error;
  if ((count ?? 0) > 0) return;
  await Promise.all([
    supabase.from("parts").insert(SEED_PARTS.map((p, i) => ({ ...p, sort: i }))),
    supabase.from("plan_steps").insert(SEED_STEPS.map((s, i) => ({ ...s, sort: i }))),
    supabase.from("joints").insert(SEED_JOINTS.map((j, i) => ({ ...j, sort: i }))),
  ]);
}

export function useUpdate(table: Table) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: Record<string, unknown> }) => {
      const { error } = await supabase.from(table).update(patch as never).eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [table] }),
  });
}

export function useInsert(table: Table) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (row: Record<string, unknown>) => {
      const { error } = await supabase.from(table).insert(row as never);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [table] }),
  });
}

export function useRemove(table: Table) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from(table).delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: [table] }),
  });
}
