"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";

export type FriendFormState = { error?: string; message?: string };

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("Not signed in");
  return { supabase, user };
}

function refresh() {
  revalidatePath("/friends");
  revalidatePath("/dashboard");
  revalidatePath("/u/[username]", "page");
}

export async function sendFriendRequest(
  _prev: FriendFormState,
  formData: FormData,
): Promise<FriendFormState> {
  const { supabase, user } = await requireUser();
  const username = String(formData.get("username") ?? "").trim().replace(/^@/, "").toLowerCase();
  if (!username) return { error: "Enter a username." };

  const { data: target } = await supabase
    .from("profiles")
    .select("id, username")
    .eq("username", username)
    .maybeSingle();
  if (!target) return { error: `No one is called @${username}. Check the spelling.` };
  if (target.id === user.id) return { error: "That's you. Add a friend's username instead." };

  // If they already asked you, accept instead of creating a second request.
  const { data: existing } = await supabase
    .from("friendships")
    .select("id, status, requester")
    .or(
      `and(requester.eq.${user.id},addressee.eq.${target.id}),and(requester.eq.${target.id},addressee.eq.${user.id})`,
    )
    .maybeSingle();

  if (existing?.status === "accepted") return { message: `You and @${username} are already friends.` };
  if (existing && existing.requester === user.id) return { message: `Request to @${username} is already sent.` };
  if (existing) {
    await supabase.from("friendships").update({ status: "accepted" }).eq("id", existing.id);
    refresh();
    return { message: `You and @${username} are now friends.` };
  }

  const { error } = await supabase
    .from("friendships")
    .insert({ requester: user.id, addressee: target.id });
  if (error) return { error: error.message };

  refresh();
  return { message: `Request sent to @${username}.` };
}

export async function acceptFriendRequest(formData: FormData) {
  const { supabase } = await requireUser();
  await supabase.from("friendships").update({ status: "accepted" }).eq("id", String(formData.get("id")));
  refresh();
}

export async function removeFriendship(formData: FormData) {
  const { supabase } = await requireUser();
  await supabase.from("friendships").delete().eq("id", String(formData.get("id")));
  refresh();
}

/** Used by the profile page's "Add friend" button. */
export async function addFriendById(formData: FormData) {
  const { supabase, user } = await requireUser();
  const id = String(formData.get("id"));
  if (id === user.id) return;
  await supabase.from("friendships").insert({ requester: user.id, addressee: id });
  refresh();
}
