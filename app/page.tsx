import Link from "next/link";
import { redirect } from "next/navigation";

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
        <h1 className="text-4xl font-semibold">AI Flashcards</h1>
        <p className="text-muted-foreground">
          Build, review, and retain knowledge with spaced repetition.
        </p>
      </div>
      <div className="flex gap-3">
        <Link href="/login" className={buttonVariants()}>
          Log in
        </Link>
        <Link href="/register" className={buttonVariants({ variant: "outline" })}>
          Create account
        </Link>
      </div>
      <div className="max-w-lg rounded-lg border p-4 text-left text-sm text-muted-foreground">
        <p className="font-medium text-foreground">Demo credentials after seeding:</p>
        <p>Email: demo@example.com</p>
        <p>Password: demo-password</p>
      </div>
    </main>
  );
}
