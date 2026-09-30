"use client";

import { signOut } from "next-auth/react";
import { useActionState, useEffect, useRef } from "react";

import { deleteAccountAction } from "@/app/actions";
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

export function DeleteAccountForm() {
  const [state, formAction, pending] = useActionState(deleteAccountAction, initialActionState);
  const wasPending = useRef(false);

  useEffect(() => {
    if (wasPending.current && !pending && !state.error) {
      void signOut({ callbackUrl: "/" });
    }
    wasPending.current = pending;
  }, [pending, state.error]);

  return (
    <Dialog>
      <DialogTrigger render={<Button variant="destructive" className="min-h-11 w-full sm:w-auto" />}>
        Delete account
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete your account?</DialogTitle>
          <DialogDescription>
            This permanently removes your account, decks, cards, notes, and review history.
          </DialogDescription>
        </DialogHeader>
        <form action={formAction} className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor="delete-account-password">Password</Label>
            <Input
              id="delete-account-password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              maxLength={128}
              className="min-h-11 md:min-h-8"
            />
          </div>
          {state.error ? <Alert variant="destructive">{state.error}</Alert> : null}
          <DialogFooter>
            <DialogClose render={<Button variant="outline" className="min-h-11 sm:min-h-8" />}>
              Cancel
            </DialogClose>
            <Button type="submit" variant="destructive" className="min-h-11 sm:min-h-8" disabled={pending}>
              {pending ? "Deleting..." : "Delete account"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
