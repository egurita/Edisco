"use server";

import { CardState, CardType, ReviewRating } from "@prisma/client";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { z } from "zod";

import type { ActionState } from "@/lib/action-state";
import { prisma } from "@/lib/prisma";
import { schedule } from "@/lib/srs";
import { requireUser } from "@/lib/server-utils";
import { cardSchema, deckSchema, firstIssue } from "@/lib/validation";

const reviewPayloadSchema = z.object({
  cardId: z.string().min(1),
  rating: z.nativeEnum(ReviewRating),
});

const deleteAccountSchema = z.object({
  password: z.string().min(1, "Enter your password.").max(128),
});

const authCookieNames = [
  "next-auth.session-token",
  "__Secure-next-auth.session-token",
  "next-auth.csrf-token",
  "__Secure-next-auth.csrf-token",
  "__Host-next-auth.csrf-token",
  "next-auth.callback-url",
  "__Secure-next-auth.callback-url",
];

export async function createDeckAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = deckSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }

  await prisma.deck.create({
    data: {
      userId: user.id,
      name: parsed.data.name,
      description: parsed.data.description || null,
    },
  });

  revalidatePath("/dashboard");
  return { error: null };
}

export async function renameDeckAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const deckId = z.string().min(1).safeParse(formData.get("deckId"));
  const parsed = deckSchema.safeParse({
    name: formData.get("name"),
    description: formData.get("description"),
  });

  if (!deckId.success || !parsed.success) {
    return { error: parsed.success ? "Deck not found." : firstIssue(parsed.error) };
  }

  const result = await prisma.deck.updateMany({
    where: { id: deckId.data, userId: user.id },
    data: {
      name: parsed.data.name,
      description: parsed.data.description || null,
    },
  });

  if (result.count === 0) {
    return { error: "Deck not found." };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/decks/${deckId.data}`);
  return { error: null };
}

export async function deleteDeckAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const deckId = z.string().min(1).safeParse(formData.get("deckId"));

  if (!deckId.success) {
    return { error: "Deck not found." };
  }

  const result = await prisma.deck.deleteMany({
    where: { id: deckId.data, userId: user.id },
  });

  if (result.count === 0) {
    return { error: "Deck not found." };
  }

  revalidatePath("/dashboard");
  return { error: null };
}

export async function createCardAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const deckId = z.string().min(1).safeParse(formData.get("deckId"));
  const parsed = cardSchema.safeParse({
    type: formData.get("type") ?? CardType.BASIC,
    front: formData.get("front"),
    back: formData.get("back"),
    notes: formData.get("notes"),
  });

  if (!deckId.success) {
    return { error: "Deck not found." };
  }

  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }

  const deck = await prisma.deck.findFirst({
    where: { id: deckId.data, userId: user.id },
    select: { id: true },
  });

  if (!deck) {
    return { error: "Deck not found." };
  }

  await prisma.card.create({
    data: {
      deckId: deckId.data,
      type: parsed.data.type,
      front: parsed.data.front,
      back: parsed.data.back,
      notes: parsed.data.notes || null,
      state: CardState.NEW,
      dueAt: new Date(),
    },
  });

  revalidatePath(`/decks/${deckId.data}`);
  revalidatePath("/dashboard");
  return { error: null };
}

export async function updateCardAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const cardId = z.string().min(1).safeParse(formData.get("cardId"));
  const parsed = cardSchema.safeParse({
    type: formData.get("type"),
    front: formData.get("front"),
    back: formData.get("back"),
    notes: formData.get("notes"),
  });

  if (!cardId.success) {
    return { error: "Card not found." };
  }

  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }

  const card = await prisma.card.findFirst({
    where: { id: cardId.data, deck: { userId: user.id } },
    select: { deckId: true },
  });

  if (!card) {
    return { error: "Card not found." };
  }

  await prisma.card.update({
    where: { id: cardId.data },
    data: {
      type: parsed.data.type,
      front: parsed.data.front,
      back: parsed.data.back,
      notes: parsed.data.notes || null,
    },
  });

  revalidatePath(`/decks/${card.deckId}`);
  return { error: null };
}

export async function deleteCardAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const cardId = z.string().min(1).safeParse(formData.get("cardId"));

  if (!cardId.success) {
    return { error: "Card not found." };
  }

  const card = await prisma.card.findFirst({
    where: { id: cardId.data, deck: { userId: user.id } },
    select: { deckId: true },
  });

  if (!card) {
    return { error: "Card not found." };
  }

  await prisma.card.delete({
    where: { id: cardId.data },
  });

  revalidatePath(`/decks/${card.deckId}`);
  revalidatePath("/dashboard");
  return { error: null };
}

export async function reviewCardAction(payload: unknown): Promise<ActionState> {
  const user = await requireUser();
  const parsed = reviewPayloadSchema.safeParse(payload);

  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }

  const card = await prisma.card.findFirst({
    where: {
      id: parsed.data.cardId,
      deck: { userId: user.id },
    },
    select: {
      id: true,
      deckId: true,
      state: true,
      dueAt: true,
      intervalDays: true,
      easeFactor: true,
      repetitions: true,
      lapses: true,
      lastReviewedAt: true,
    },
  });

  if (!card) {
    return { error: "Card not found." };
  }

  const next = schedule(
    {
      state: card.state,
      dueAt: card.dueAt,
      intervalDays: card.intervalDays,
      easeFactor: card.easeFactor,
      repetitions: card.repetitions,
      lapses: card.lapses,
      lastReviewedAt: card.lastReviewedAt,
    },
    parsed.data.rating,
  );

  await prisma.$transaction([
    prisma.card.update({
      where: { id: card.id },
      data: {
        state: next.state,
        dueAt: next.dueAt,
        intervalDays: next.intervalDays,
        easeFactor: next.easeFactor,
        repetitions: next.repetitions,
        lapses: next.lapses,
        lastReviewedAt: next.lastReviewedAt,
      },
    }),
    prisma.reviewLog.create({
      data: {
        cardId: card.id,
        rating: parsed.data.rating,
        prevIntervalDays: card.intervalDays,
        newIntervalDays: next.intervalDays,
      },
    }),
  ]);

  revalidatePath("/dashboard");
  revalidatePath("/stats");
  return { error: null };
}

export async function deleteAccountAction(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  const user = await requireUser();
  const parsed = deleteAccountSchema.safeParse({
    password: formData.get("password"),
  });

  if (!parsed.success) {
    return { error: firstIssue(parsed.error) };
  }

  const existing = await prisma.user.findUnique({
    where: { id: user.id },
    select: { passwordHash: true },
  });

  if (!existing?.passwordHash) {
    return { error: "Password is wrong." };
  }

  const validPassword = await bcrypt.compare(parsed.data.password, existing.passwordHash);
  if (!validPassword) {
    return { error: "Password is wrong." };
  }

  try {
    await prisma.user.delete({ where: { id: user.id } });
  } catch {
    return { error: "Could not delete the account. Try again." };
  }

  const cookieStore = await cookies();
  for (const name of authCookieNames) {
    cookieStore.delete(name);
  }

  return { error: null };
}
