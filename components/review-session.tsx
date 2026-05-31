"use client";

import { useCallback, useEffect, useMemo, useState, useTransition } from "react";

import { reviewCardAction } from "@/app/actions";
import { ClozeText } from "@/components/cloze-text";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export type ReviewCard = {
  id: string;
  front: string;
  back: string;
  type: "BASIC" | "CLOZE";
};

type ReviewRating = "AGAIN" | "HARD" | "GOOD" | "EASY";

type ReviewSessionProps = {
  deckName: string;
  cards: ReviewCard[];
};

const ratingByShortcut: Record<string, ReviewRating> = {
  "1": "AGAIN",
  "2": "HARD",
  "3": "GOOD",
  "4": "EASY",
};

export function ReviewSession({ deckName, cards }: ReviewSessionProps) {
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [rated, setRated] = useState<Record<ReviewRating, number>>({
    AGAIN: 0,
    HARD: 0,
    GOOD: 0,
    EASY: 0,
  });

  const current = cards[index];
  const progress = useMemo(
    () => (cards.length === 0 ? 100 : Math.round((index / cards.length) * 100)),
    [cards.length, index],
  );

  const handleRate = useCallback(async (rating: ReviewRating) => {
    if (!current) {
      return;
    }

    startTransition(async () => {
      await reviewCardAction({
        cardId: current.id,
        rating,
      });
    });

    setRated((value) => ({
      ...value,
      [rating]: value[rating] + 1,
    }));
    setIsFlipped(false);
    setIndex((value) => value + 1);
  }, [current, startTransition]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!current) {
        return;
      }

      if (event.key === " ") {
        event.preventDefault();
        setIsFlipped((value) => !value);
      }

      const rating = ratingByShortcut[event.key];
      if (rating && isFlipped) {
        event.preventDefault();
        void handleRate(rating);
      }
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [current, handleRate, isFlipped]);

  if (!current) {
    const reviewedCount = Object.values(rated).reduce((acc, value) => acc + value, 0);
    return (
      <Card>
        <CardHeader>
          <CardTitle>Session complete</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-muted-foreground">
            You reviewed {reviewedCount} cards in <strong>{deckName}</strong>.
          </p>
          <div className="flex flex-wrap gap-2">
            <Badge>Again: {rated.AGAIN}</Badge>
            <Badge>Hard: {rated.HARD}</Badge>
            <Badge>Good: {rated.GOOD}</Badge>
            <Badge>Easy: {rated.EASY}</Badge>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <p className="text-sm text-muted-foreground">
          {index + 1} / {cards.length}
        </p>
        <Progress value={progress} />
      </div>

      <Card className="min-h-80">
        <CardHeader>
          <CardTitle>{isFlipped ? "Back" : "Front"}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="whitespace-pre-wrap text-lg">
            {current.type === "CLOZE" ? (
              <ClozeText text={isFlipped ? current.back : current.front} reveal={isFlipped} />
            ) : isFlipped ? (
              current.back
            ) : (
              current.front
            )}
          </div>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setIsFlipped((value) => !value)}
        >
          {isFlipped ? "Hide answer (space)" : "Reveal answer (space)"}
        </Button>
        <Button
          type="button"
          variant="destructive"
          disabled={!isFlipped || isPending}
          onClick={() => handleRate("AGAIN")}
        >
          1 Again
        </Button>
        <Button
          type="button"
          variant="secondary"
          disabled={!isFlipped || isPending}
          onClick={() => handleRate("HARD")}
        >
          2 Hard
        </Button>
        <Button
          type="button"
          disabled={!isFlipped || isPending}
          onClick={() => handleRate("GOOD")}
        >
          3 Good
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={!isFlipped || isPending}
          onClick={() => handleRate("EASY")}
        >
          4 Easy
        </Button>
      </div>
    </div>
  );
}
