import Link from "next/link";

import { LegalLinks } from "@/components/legal-links";

type LegalPageProps = {
  title: string;
  updated: string;
  children: React.ReactNode;
};

export function LegalPage({ title, updated, children }: LegalPageProps) {
  return (
    <main className="mx-auto flex min-h-screen w-full max-w-2xl flex-col gap-8 p-6">
      <div className="space-y-2">
        <Link href="/" className="text-sm text-muted-foreground underline">
          Edisco
        </Link>
        <h1 className="text-3xl font-semibold">{title}</h1>
        <p className="text-sm text-muted-foreground">Last updated {updated}</p>
      </div>
      <div className="space-y-6 text-sm leading-6">{children}</div>
      <LegalLinks />
    </main>
  );
}
