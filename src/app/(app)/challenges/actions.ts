"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { addDays, fromKey, toKey } from "@/lib/dates";

export type ChallengeFormState = { error?: string; ok?: boolean };

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");
  return { supabase, user };
}

function refresh() {
  revalidatePath("/challenges");
  revalidatePath("/dashboard");
}

const LENGTHS = [7, 14, 30];

export async function createChallenge(
  _prev: ChallengeFormState,
  formData: FormData,
): Promise<ChallengeFormState> {
  const { supabase, user } = await requireUser();

  const name = String(formData.get("name") ?? "").trim();
  const length = Number(formData.get("length"));
  const target = Number(formData.get("target"));
  const startsOn = String(formData.get("starts_on") ?? "");
  const invitees = formData.getAll("invite").map(String);

  if (!name || name.length > 60) return { error: "Give the challenge a name (max 60 characters)." };
  if (!LENGTHS.includes(length)) return { error: "Pick a length." };
  if (!(target >= 1 && target <= length)) return { error: `The goal must be between 1 and ${length} days.` };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startsOn)) return { error: "Invalid start date." };
  if (invitees.length === 0) return { error: "Invite at least one friend. Challenges are better together." };

  const endsOn = toKey(addDays(fromKey(startsOn), length - 1));

  const { data: created, error } = await supabase
    .from("challenges")
    .insert({ owner: user.id, name, target_days: target, starts_on: startsOn, ends_on: endsOn })
    .select("id")
    .single();
  if (error || !created) return { error: error?.message ?? "Couldn't create the challenge." };

  const { error: memberError } = await supabase.from("challenge_members").insert([
    { challenge_id: created.id, user_id: user.id, status: "joined" },
    ...invitees.map((id) => ({ challenge_id: created.id, user_id: id, status: "invited" })),
  ]);
  if (memberError) {
    await supabase.from("challenges").delete().eq("id", created.id);
    return { error: "Couldn't invite those people. You can only invite friends." };
  }

  refresh();
  return { ok: true };
}

export async function acceptChallenge(formData: FormData) {
  const { supabase, user } = await requireUser();
  await supabase
    .from("challenge_members")
    .update({ status: "joined" })
    .eq("challenge_id", String(formData.get("id")))
    .eq("user_id", user.id);
  refresh();
}

export async function leaveChallenge(formData: FormData) {
  const { supabase, user } = await requireUser();
  await supabase
    .from("challenge_members")
    .delete()
    .eq("challenge_id", String(formData.get("id")))
    .eq("user_id", user.id);
  refresh();
}

export async function deleteChallenge(formData: FormData) {
  const { supabase } = await requireUser();
  await supabase.from("challenges").delete().eq("id", String(formData.get("id")));
  refresh();
}
