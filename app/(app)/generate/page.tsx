import Link from "next/link";

import { AiGenerator } from "@/components/ai-generator";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/server-utils";

export default async function GeneratePage() {
  const user = await requireUser();
  const decks = await prisma.deck.findMany({
    where: { userId: user.id },
    orderBy: { updatedAt: "desc" },
    select: {
      id: true,
      name: true,
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">AI card generation</h1>
        <p className="text-muted-foreground">
          Server-only AI endpoint with strict JSON validation before save.
        </p>
      </div>

      {decks.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col gap-3 p-6">
            <p className="text-sm text-muted-foreground">
              Create at least one deck before generating cards.
            </p>
            <Link href="/dashboard" className={buttonVariants()}>
              Go to dashboard
            </Link>
          </CardContent>
        </Card>
      ) : (
        <AiGenerator decks={decks} />
      )}
    </div>
  );
}
