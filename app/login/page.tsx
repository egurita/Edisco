import Link from "next/link";
import { redirect } from "next/navigation";

import { DemoButton } from "@/components/demo-button";
import { LegalLinks } from "@/components/legal-links";
import { LoginForm } from "@/components/login-form";
import { auth } from "@/lib/auth";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-6">
      <LoginForm />
      <div className="w-full max-w-md">
        <DemoButton />
      </div>
      <p className="text-sm text-muted-foreground">
        New here?{" "}
        <Link href="/register" className="underline">
          Create account
        </Link>
      </p>
      <LegalLinks />
    </main>
  );
}
