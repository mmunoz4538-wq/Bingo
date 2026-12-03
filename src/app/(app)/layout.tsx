import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/login/actions";
import { Wordmark } from "@/components/Logo";
import NavLinks from "./NavLinks";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("username")
    .eq("id", user.id)
    .single();

  return (
    <div className="graph-paper flex flex-1 flex-col">
      <header className="sticky top-0 z-20 border-b border-rule-strong bg-sheet/90 backdrop-blur">
        <nav className="mx-auto flex max-w-6xl items-center gap-2 px-4 py-2.5 sm:gap-6 sm:px-6">
          <Link href="/dashboard" aria-label="Bingo home">
            <Wordmark />
          </Link>
          <NavLinks />
          <span className="ml-auto hidden text-sm text-pencil sm:inline">@{profile?.username}</span>
          <form action={signOut} className="ml-auto sm:ml-0">
            <button className="btn-quiet">Log out</button>
          </form>
        </nav>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
    </div>
  );
}
