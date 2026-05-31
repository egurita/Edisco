"use client";

import { useMemo, useState, useTransition } from "react";

import { saveGeneratedCardsAction } from "@/app/actions";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type DeckOption = {
  id: string;
  name: string;
};

type GeneratedCard = {
  front: string;
  back: string;
  type: "BASIC" | "CLOZE";
};

type AiGeneratorProps = {
  decks: DeckOption[];
};

export function AiGenerator({ decks }: AiGeneratorProps) {
  const [selectedDeckId, setSelectedDeckId] = useState(decks[0]?.id ?? "");
  const [input, setInput] = useState("");
  const [cardCount, setCardCount] = useState(10);
  const [difficulty, setDifficulty] = useState<"easy" | "medium" | "hard">("medium");
  const [cards, setCards] = useState<GeneratedCard[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, startSaving] = useTransition();

  const canGenerate = useMemo(
    () => input.trim().length >= 20 && cardCount >= 1 && cardCount <= 40,
    [cardCount, input],
  );

  async function handleGenerate() {
    setIsGenerating(true);
    setError(null);
    const response = await fetch("/api/ai/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        input,
        cardCount,
        difficulty,
      }),
    });

    setIsGenerating(false);
    const data = (await response.json()) as { cards?: GeneratedCard[]; error?: string };
    if (!response.ok || !data.cards) {
      setError(data.error ?? "Failed to generate cards.");
      return;
    }

    setCards(data.cards);
  }

  async function handleCardAction(index: number, action: "rephrase" | "explain") {
    const current = cards[index];
    const response = await fetch("/api/ai/card-action", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        action,
        front: current.front,
        back: current.back,
      }),
    });

    const data = (await response.json()) as { front?: string; back?: string; error?: string };
    if (!response.ok || !data.front || !data.back) {
      setError(data.error ?? "Failed to transform card.");
      return;
    }

    setCards((value) =>
      value.map((card, i) => (i === index ? { ...card, front: data.front!, back: data.back! } : card)),
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Generate cards</CardTitle>
          <CardDescription>
            Paste study text, topic notes, or a learning goal. Output is validated server-side with Zod.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-3">
            <div className="space-y-1">
              <Label>Target deck</Label>
              <select
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                value={selectedDeckId}
                onChange={(event) => setSelectedDeckId(event.target.value)}
              >
                {decks.map((deck) => (
                  <option key={deck.id} value={deck.id}>
                    {deck.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label>Card count</Label>
              <Input
                type="number"
                min={1}
                max={40}
                value={cardCount}
                onChange={(event) => setCardCount(Number(event.target.value))}
              />
            </div>
            <div className="space-y-1">
              <Label>Difficulty</Label>
              <select
                className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                value={difficulty}
                onChange={(event) => setDifficulty(event.target.value as "easy" | "medium" | "hard")}
              >
                <option value="easy">easy</option>
                <option value="medium">medium</option>
                <option value="hard">hard</option>
              </select>
            </div>
          </div>
          <div className="space-y-1">
            <Label>Source text / topic / goal</Label>
            <Textarea
              rows={8}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Paste textbook notes, article content, or your learning objective..."
            />
          </div>
          <Button disabled={!canGenerate || isGenerating} onClick={handleGenerate}>
            {isGenerating ? "Generating..." : "Generate cards"}
          </Button>
          {error ? <p className="text-sm text-destructive">{error}</p> : null}
        </CardContent>
      </Card>

      {cards.length > 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Preview and edit before saving</CardTitle>
            <CardDescription>Adjust every card before persisting to the deck.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {cards.map((card, index) => (
              <div key={`${index}-${card.front.slice(0, 20)}`} className="space-y-2 rounded-lg border p-4">
                <div className="flex items-center justify-between">
                  <Badge variant="outline">{card.type}</Badge>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      type="button"
                      onClick={() => handleCardAction(index, "rephrase")}
                    >
                      Rephrase
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      type="button"
                      onClick={() => handleCardAction(index, "explain")}
                    >
                      Explain this answer
                    </Button>
                  </div>
                </div>
                <select
                  className="h-9 w-full rounded-md border bg-background px-3 text-sm"
                  value={card.type}
                  onChange={(event) =>
                    setCards((value) =>
                      value.map((candidate, i) =>
                        i === index
                          ? {
                              ...candidate,
                              type: event.target.value as "BASIC" | "CLOZE",
                            }
                          : candidate,
                      ),
                    )
                  }
                >
                  <option value="BASIC">BASIC</option>
                  <option value="CLOZE">CLOZE</option>
                </select>
                <Textarea
                  value={card.front}
                  onChange={(event) =>
                    setCards((value) =>
                      value.map((candidate, i) =>
                        i === index ? { ...candidate, front: event.target.value } : candidate,
                      ),
                    )
                  }
                />
                <Textarea
                  value={card.back}
                  onChange={(event) =>
                    setCards((value) =>
                      value.map((candidate, i) =>
                        i === index ? { ...candidate, back: event.target.value } : candidate,
                      ),
                    )
                  }
                />
              </div>
            ))}
            <Button
              disabled={!selectedDeckId || isSaving}
              onClick={() =>
                startSaving(async () => {
                  await saveGeneratedCardsAction({ deckId: selectedDeckId, cards });
                  setCards([]);
                })
              }
            >
              {isSaving ? "Saving..." : `Save ${cards.length} cards to deck`}
            </Button>
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}
