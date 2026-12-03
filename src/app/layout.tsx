import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Squares — show up for what you're learning",
  description:
    "Log what you learn, fill your grid, and stay consistent with friends.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
