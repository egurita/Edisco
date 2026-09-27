"use client";

import { useActionState, useEffect, useRef } from "react";

import { createCardAction, deleteCardAction, updateCardAction } from "@/app/actions";
import { initialActionState } from "@/lib/action-state";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const touchButton = "min-h-11 w-full sm:w-auto";

type CardTypeValue = "BASIC" | "CLOZE";

function CardTypeSelect({ name, defaultValue }: { name: string; defaultValue: CardTypeValue }) {
  return (
    <div className="space-y-1">
      <Label>Type</Label>
      <select
        name={name}
        defaultValue={defaultValue}
        className="h-11 w-full rounded-md border bg-background px-3 text-sm md:h-9"
      >
        <option value="BASIC">BASIC</option>
        <option value="CLOZE">CLOZE</option>
      </select>
    </div>
  );
}

export function CreateCardForm({ deckId }: { deckId: string }) {
  const [state, formAction, pending] = useActionState(createCardAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && !state.error) {
      formRef.current?.reset();
    }
    wasPending.current = pending;
  }, [pending, state.error]);

  return (
    <form ref={formRef} action={formAction} className="space-y-3">
      <input type="hidden" name="deckId" value={deckId} />
      <CardTypeSelect name="type" defaultValue="BASIC" />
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
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      <Button type="submit" className={touchButton} disabled={pending}>
        Create card
      </Button>
    </form>
  );
}

export function EditCardForm({
  cardId,
  type,
  front,
  back,
  notes,
}: {
  cardId: string;
  type: CardTypeValue;
  front: string;
  back: string;
  notes: string;
}) {
  const [state, formAction, pending] = useActionState(updateCardAction, initialActionState);

  return (
    <form action={formAction} className="space-y-2">
      <input type="hidden" name="cardId" value={cardId} />
      <CardTypeSelect name="type" defaultValue={type} />
      <Textarea name="front" defaultValue={front} required aria-label="Front" />
      <Textarea name="back" defaultValue={back} required aria-label="Back" />
      <Textarea name="notes" defaultValue={notes} aria-label="Notes" />
      {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
      <Button type="submit" variant="outline" className={touchButton} disabled={pending}>
        Save changes
      </Button>
    </form>
  );
}

export function DeleteCardButton({ cardId }: { cardId: string }) {
  const [state, formAction, pending] = useActionState(deleteCardAction, initialActionState);

  return (
    <Dialog>
      <DialogTrigger render={<Button variant="destructive" className={touchButton} />}>
        Delete card
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this card?</DialogTitle>
          <DialogDescription>This removes the card and its review history.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="cardId" value={cardId} />
          {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="min-h-11 sm:min-h-8" />}>
              Cancel
            </DialogClose>
            <Button type="submit" variant="destructive" className="min-h-11 sm:min-h-8" disabled={pending}>
              Delete
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
