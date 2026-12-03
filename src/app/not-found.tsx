import Link from "next/link";
import { LogoMark } from "@/components/Logo";

export default function NotFound() {
  return (
    <div className="graph-paper flex flex-1 flex-col items-center justify-center gap-5 px-6 text-center">
      <LogoMark size={48} />
      <h1 className="font-display text-4xl font-bold">This square is empty</h1>
      <p className="text-pencil">The page you were looking for doesn&apos;t exist.</p>
      <Link href="/" className="btn">Go to the home page</Link>
    </div>
  );
}
