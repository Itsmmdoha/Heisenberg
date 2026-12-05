import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Heisenberg — Autonomous Web & VPS Security Auditor | Team NoobDal",
  description:
    "Interactive Round 1 frontend prototype for Heisenberg by Team NoobDal (Aethermind 2026). Autonomous OWASP Top 10+ web auditing and single-command Linux VPS misconfiguration analysis in plain English.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FAFAFB] text-[#111113] antialiased selection:bg-blue-100 selection:text-blue-900">
        {children}
      </body>
    </html>
  );
}
