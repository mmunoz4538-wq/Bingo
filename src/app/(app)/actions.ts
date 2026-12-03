"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { SKILL_COLORS, type Session, type Skill } from "@/lib/types";
import { freezeBalance } from "@/lib/stats";
import { addDays, fromKey, toKey } from "@/lib/dates";

export type FormState = { error?: string; ok?: boolean; loggedOn?: string; at?: number };

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");
  return { supabase, user };
}

export async function addSkill(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const goal = Number(formData.get("weekly_goal_days") ?? 4);
  const color = String(formData.get("color") ?? "green");

  if (!name || name.length > 40) return { error: "Give the skill a name (max 40 characters)." };
  if (!(goal >= 1 && goal <= 7)) return { error: "Weekly goal must be 1–7 days." };

  const { count } = await supabase
    .from("skills")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("archived", false);
  if ((count ?? 0) >= 5) return { error: "Focus! You can track up to 5 skills at once." };

  const { error } = await supabase.from("skills").insert({
    user_id: user.id,
    name,
    weekly_goal_days: goal,
    color: (SKILL_COLORS as readonly string[]).includes(color) ? color : "green",
  });
  if (error) return { error: error.message };

  revalidatePath("/skills");
  revalidatePath("/dashboard");
  return { ok: true };
}

export async function archiveSkill(formData: FormData) {
  const { supabase } = await requireUser();
  await supabase
    .from("skills")
    .update({ archived: true })
    .eq("id", String(formData.get("id")));
  revalidatePath("/skills");
  revalidatePath("/dashboard");
}

export async function updateSkillGoal(formData: FormData) {
  const { supabase } = await requireUser();
  const goal = Number(formData.get("weekly_goal_days"));
  if (!(goal >= 1 && goal <= 7)) return;
  await supabase
    .from("skills")
    .update({ weekly_goal_days: goal })
    .eq("id", String(formData.get("id")));
  revalidatePath("/skills");
  revalidatePath("/dashboard");
}

export async function logSession(_prev: FormState, formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();

  const skillId = String(formData.get("skill_id") ?? "");
  const minutes = Number(formData.get("minutes"));
  const note = String(formData.get("note") ?? "").trim() || null;
  const loggedOn = String(formData.get("logged_on") ?? "");

  if (!skillId) return { error: "Pick a skill." };
  if (!(minutes >= 1 && minutes <= 1440)) return { error: "Minutes must be between 1 and 1440." };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(loggedOn)) return { error: "Invalid date." };
  if (note && note.length > 500) return { error: "Keep the note under 500 characters." };

  const { error } = await supabase.from("sessions").insert({
    user_id: user.id,
    skill_id: skillId,
    minutes,
    note,
    logged_on: loggedOn,
  });
  if (error) return { error: error.message };

  revalidatePath("/dashboard");
  return { ok: true, loggedOn, at: Date.now() };
}

export async function deleteSession(formData: FormData) {
  const { supabase } = await requireUser();
  await supabase.from("sessions").delete().eq("id", String(formData.get("id")));
  revalidatePath("/dashboard");
}

/* ───────── reactions ───────── */

export async function toggleReaction(sessionId: string, kind: "fire" | "clap") {
  const { supabase, user } = await requireUser();
  if (kind !== "fire" && kind !== "clap") return;
  const { data: existing } = await supabase
    .from("reactions")
    .select("id")
    .eq("session_id", sessionId)
    .eq("user_id", user.id)
    .eq("kind", kind)
    .maybeSingle();
  if (existing) await supabase.from("reactions").delete().eq("id", existing.id);
  else await supabase.from("reactions").insert({ session_id: sessionId, user_id: user.id, kind });
  revalidatePath("/friends");
  revalidatePath("/dashboard");
}

/* ───────── streak freezes ───────── */

export async function applyFreeze(formData: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const day = String(formData.get("day") ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return { error: "Invalid day." };

  // Only a recent day can be repaired (allowing for time zones).
  const ageDays = (Date.now() - new Date(`${day}T12:00:00Z`).getTime()) / 86_400_000;
  if (ageDays < -1 || ageDays > 3) return { error: "Only yesterday can be repaired." };

  const [{ data: skillRows }, { data: sessionRows }, { data: freezeRows }] = await Promise.all([
    supabase.from("skills").select("id, name, weekly_goal_days, color, archived").eq("user_id", user.id),
    supabase.from("sessions").select("id, skill_id, minutes, note, logged_on").eq("user_id", user.id),
    supabase.from("freezes").select("day").eq("user_id", user.id),
  ]);
  const todayKey = toKey(addDays(fromKey(day), 1));
  const held = freezeBalance(
    (skillRows ?? []) as Skill[],
    (sessionRows ?? []) as Session[],
    (freezeRows ?? []).map((f) => f.day as string),
    todayKey,
  );
  if (held < 1) return { error: "No freezes left. Call Bingo this week to earn one." };

  const { error } = await supabase.from("freezes").insert({ user_id: user.id, day });
  if (error) return { error: error.message };
  revalidatePath("/dashboard");
  return { ok: true };
}
