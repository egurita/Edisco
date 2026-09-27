import Link from "next/link";
import { notFound } from "next/navigation";

import { CreateCardForm, DeleteCardButton, EditCardForm } from "@/components/card-forms";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/server-utils";

type DeckPageProps = {
  params: Promise<{ deckId: string }>;
};

export default async function DeckPage({ params }: DeckPageProps) {
  const user = await requireUser();
  const { deckId } = await params;

  const deck = await prisma.deck.findFirst({
    where: { id: deckId, userId: user.id },
    include: {
      cards: {
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!deck) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-semibold">{deck.name}</h1>
          <p className="text-muted-foreground">{deck.description ?? "No description."}</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Link href="/dashboard" className={buttonVariants({ variant: "outline", className: "min-h-11" })}>
            Back
          </Link>
          <Link href={`/review/${deck.id}`} className={buttonVariants({ className: "min-h-11" })}>
            Start review
          </Link>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Add card</CardTitle>
          <CardDescription>Create cards manually inside this deck.</CardDescription>
        </CardHeader>
        <CardContent>
          <CreateCardForm deckId={deck.id} />
        </CardContent>
      </Card>

      <div className="space-y-3">
        <h2 className="text-xl font-semibold">Cards ({deck.cards.length})</h2>
        {deck.cards.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-sm text-muted-foreground">
              No cards yet. Add your first card above.
            </CardContent>
          </Card>
        ) : (
          deck.cards.map((card) => (
            <Card key={card.id}>
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">{card.front.slice(0, 80)}</CardTitle>
                  <Badge variant="outline">{card.type}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-2">
                <EditCardForm
                  cardId={card.id}
                  type={card.type}
                  front={card.front}
                  back={card.back}
                  notes={card.notes ?? ""}
                />
                <DeleteCardButton cardId={card.id} />
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
