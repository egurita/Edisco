import Link from "next/link";
import { CardType } from "@prisma/client";
import { notFound } from "next/navigation";

import { createCardAction, deleteCardAction, updateCardAction } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
        <div className="flex gap-2">
          <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
            Back
          </Link>
          <Link href={`/review/${deck.id}`} className={buttonVariants()}>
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
          <form action={createCardAction} className="space-y-3">
            <input type="hidden" name="deckId" value={deck.id} />
            <CardTypeSelect name="type" defaultValue={CardType.BASIC} />
            <div className="space-y-1">
              <Label htmlFor="front">Front</Label>
              <Textarea id="front" name="front" required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="back">Back</Label>
              <Textarea id="back" name="back" required />
            </div>
            <div className="space-y-1">
              <Label htmlFor="notes">Notes</Label>
              <Textarea id="notes" name="notes" />
            </div>
            <Button type="submit">Create card</Button>
          </form>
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
                <form action={updateCardAction} className="space-y-2">
                  <input type="hidden" name="cardId" value={card.id} />
                  <CardTypeSelect name="type" defaultValue={card.type} />
                  <Textarea name="front" defaultValue={card.front} required />
                  <Textarea name="back" defaultValue={card.back} required />
                  <Textarea name="notes" defaultValue={card.notes ?? ""} />
                  <Button type="submit" variant="outline">
                    Save changes
                  </Button>
                </form>
                <form action={deleteCardAction}>
                  <input type="hidden" name="cardId" value={card.id} />
                  <Button type="submit" variant="destructive">
                    Delete card
                  </Button>
                </form>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}

function CardTypeSelect({
  name,
  defaultValue,
}: {
  name: string;
  defaultValue: CardType;
}) {
  return (
    <div className="space-y-1">
      <Label>Type</Label>
      <select
        name={name}
        defaultValue={defaultValue}
        className="h-9 w-full rounded-md border bg-background px-3 text-sm"
      >
        <option value={CardType.BASIC}>BASIC</option>
        <option value={CardType.CLOZE}>CLOZE</option>
      </select>
    </div>
  );
}
