"use client";

import { useActionState, useEffect, useRef } from "react";

import { createDeckAction, deleteDeckAction, renameDeckAction } from "@/app/actions";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const fieldClass = "min-h-11 md:min-h-8";

export function CreateDeckForm() {
  const [state, formAction, pending] = useActionState(createDeckAction, initialActionState);
  const formRef = useRef<HTMLFormElement>(null);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && !state.error) {
      formRef.current?.reset();
    }
    wasPending.current = pending;
  }, [pending, state.error]);

  return (
    <form ref={formRef} action={formAction} className="grid gap-3 md:grid-cols-[1fr_2fr_auto] md:items-end">
      <div className="space-y-1">
        <Label htmlFor="deck-name">Name</Label>
        <Input id="deck-name" name="name" required maxLength={120} className={fieldClass} />
      </div>
      <div className="space-y-1">
        <Label htmlFor="deck-description">Description</Label>
        <Input id="deck-description" name="description" maxLength={500} className={fieldClass} />
      </div>
      <Button className="min-h-11 w-full md:mt-0 md:w-auto" type="submit" disabled={pending}>
        Add deck
      </Button>
      {state.error ? (
        <Alert variant="destructive" className="md:col-span-3">
          {state.error}
        </Alert>
      ) : null}
    </form>
  );
}

export function RenameDeckForm({
  deckId,
  name,
  description,
}: {
  deckId: string;
  name: string;
  description: string;
}) {
  const [state, formAction, pending] = useActionState(renameDeckAction, initialActionState);

  return (
    <form action={formAction} className="grid gap-2 md:grid-cols-[1fr_2fr_auto] md:items-end">
      <input type="hidden" name="deckId" value={deckId} />
      <Input name="name" defaultValue={name} required maxLength={120} aria-label="Deck name" className={fieldClass} />
      <Input
        name="description"
        defaultValue={description}
        maxLength={500}
        aria-label="Deck description"
        className={fieldClass}
      />
      <Button type="submit" variant="outline" className="min-h-11 w-full md:w-auto" disabled={pending}>
        Save
      </Button>
      {state.error ? (
        <Alert variant="destructive" className="md:col-span-3">
          {state.error}
        </Alert>
      ) : null}
    </form>
  );
}

export function DeleteDeckButton({ deckId, deckName }: { deckId: string; deckName: string }) {
  const [state, formAction, pending] = useActionState(deleteDeckAction, initialActionState);

  return (
    <Dialog>
      <DialogTrigger render={<Button variant="destructive" className="min-h-11 w-full sm:w-auto" />}>
        Delete deck
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete {deckName}?</DialogTitle>
          <DialogDescription>This deletes the deck and every card in it.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3">
          <input type="hidden" name="deckId" value={deckId} />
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
