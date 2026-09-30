import Link from "next/link";
import { redirect } from "next/navigation";

import { LegalLinks } from "@/components/legal-links";
import { buttonVariants } from "@/components/ui/button";
import { auth } from "@/lib/auth";

export default async function Home() {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/dashboard");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col items-center justify-center gap-8 p-6 text-center">
      <div className="space-y-3">
        <h1 className="text-4xl font-semibold">Edisco</h1>
        <p className="text-muted-foreground">
          Build, review, and retain knowledge with spaced repetition.
        </p>
      </div>
      <div className="flex w-full max-w-sm flex-col gap-3 sm:w-auto sm:flex-row">
        <Link href="/login" className={buttonVariants({ className: "min-h-11 w-full sm:w-auto" })}>
          Log in
        </Link>
        <Link
          href="/register"
          className={buttonVariants({ variant: "outline", className: "min-h-11 w-full sm:w-auto" })}
        >
          Create account
        </Link>
      </div>
      <LegalLinks />
    </main>
  );
}
