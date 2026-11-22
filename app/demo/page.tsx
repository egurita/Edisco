import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { DemoButton } from "@/components/demo-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { auth } from "@/lib/auth";
import { DEMO_TTL_HOURS } from "@/lib/site";

export const metadata: Metadata = {
  title: "Try the demo · Edisco",
};

export default async function DemoPage() {
  const session = await auth();
  if (session?.user?.id) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-6">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Edisco demo</CardTitle>
          <CardDescription>
            We are creating a private demo account with sample decks and review history. It is
            deleted after {DEMO_TTL_HOURS} hours.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <DemoButton autoStart variant="default" />
        </CardContent>
      </Card>
    </main>
  );
}
