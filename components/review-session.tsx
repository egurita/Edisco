"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { reviewCardAction } from "@/app/actions";
import { ClozeText } from "@/components/cloze-text";
import { Alert } from "@/components/ui/alert";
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
  const [queue] = useState(cards);
  const [index, setIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const pendingRef = useRef(false);
  const [rated, setRated] = useState<Record<ReviewRating, number>>({
    AGAIN: 0,
    HARD: 0,
    GOOD: 0,
    EASY: 0,
  });

  const current = queue[index];
  const progress = useMemo(
    () => (queue.length === 0 ? 100 : Math.round((index / queue.length) * 100)),
    [queue.length, index],
  );

  const handleRate = useCallback(async (rating: ReviewRating) => {
    if (!current || pendingRef.current) {
      return;
    }

    pendingRef.current = true;
    setIsPending(true);
    setError(null);

    try {
      const result = await reviewCardAction({
        cardId: current.id,
        rating,
      });

      if (result.error) {
        setError(result.error);
        return;
      }

      setRated((value) => ({
        ...value,
        [rating]: value[rating] + 1,
      }));
      setIsFlipped(false);
      setIndex((value) => value + 1);
    } finally {
      pendingRef.current = false;
      setIsPending(false);
    }
  }, [current]);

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
          {index + 1} / {queue.length}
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

      {error ? <Alert variant="destructive">{error}</Alert> : null}

      <div className="grid grid-cols-2 gap-2 sm:flex sm:flex-wrap">
        <Button
          type="button"
          variant="outline"
          className="col-span-2 min-h-11 sm:col-auto"
          onClick={() => setIsFlipped((value) => !value)}
        >
          {isFlipped ? "Hide answer" : "Reveal answer"}
        </Button>
        <Button
          type="button"
          variant="destructive"
          className="min-h-11"
          disabled={!isFlipped || isPending}
          onClick={() => handleRate("AGAIN")}
        >
          1 Again
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="min-h-11"
          disabled={!isFlipped || isPending}
          onClick={() => handleRate("HARD")}
        >
          2 Hard
        </Button>
        <Button
          type="button"
          className="min-h-11"
          disabled={!isFlipped || isPending}
          onClick={() => handleRate("GOOD")}
        >
          3 Good
        </Button>
        <Button
          type="button"
          variant="outline"
          className="min-h-11"
          disabled={!isFlipped || isPending}
          onClick={() => handleRate("EASY")}
        >
          4 Easy
        </Button>
      </div>
    </div>
  );
}
