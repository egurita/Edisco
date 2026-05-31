"use server";

import { CardState, CardType, ReviewRating } from "@prisma/client";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { schedule } from "@/lib/srs";
import { requireUser } from "@/lib/server-utils";
import { cardSchema, deckSchema } from "@/lib/validation";

const reviewPayloadSchema = z.object({
  cardId: z.string().min(1),
  rating: z.nativeEnum(ReviewRating),
});

export async function createDeckAction(formData: FormData) {
  const user = await requireUser();
  const payload = deckSchema.parse({
    name: formData.get("name"),
    description: formData.get("description"),
  });

  await prisma.deck.create({
    data: {
      userId: user.id,
      name: payload.name,
      description: payload.description || null,
    },
  });

  revalidatePath("/dashboard");
}

export async function renameDeckAction(formData: FormData) {
  const user = await requireUser();
  const deckId = z.string().min(1).parse(formData.get("deckId"));
  const payload = deckSchema.parse({
    name: formData.get("name"),
    description: formData.get("description"),
  });

  await prisma.deck.updateMany({
    where: { id: deckId, userId: user.id },
    data: {
      name: payload.name,
      description: payload.description || null,
    },
  });

  revalidatePath("/dashboard");
  revalidatePath(`/decks/${deckId}`);
}

export async function deleteDeckAction(formData: FormData) {
  const user = await requireUser();
  const deckId = z.string().min(1).parse(formData.get("deckId"));

  await prisma.deck.deleteMany({
    where: { id: deckId, userId: user.id },
  });

  revalidatePath("/dashboard");
}

export async function createCardAction(formData: FormData) {
  const user = await requireUser();
  const deckId = z.string().min(1).parse(formData.get("deckId"));
  const payload = cardSchema.parse({
    type: formData.get("type") ?? CardType.BASIC,
    front: formData.get("front"),
    back: formData.get("back"),
    notes: formData.get("notes"),
  });

  const deck = await prisma.deck.findFirst({
    where: { id: deckId, userId: user.id },
    select: { id: true },
  });

  if (!deck) {
    throw new Error("Deck not found");
  }

  await prisma.card.create({
    data: {
      deckId,
      type: payload.type,
      front: payload.front,
      back: payload.back,
      notes: payload.notes || null,
      state: CardState.NEW,
      dueAt: new Date(),
    },
  });

  revalidatePath(`/decks/${deckId}`);
  revalidatePath("/dashboard");
}

export async function updateCardAction(formData: FormData) {
  const user = await requireUser();
  const cardId = z.string().min(1).parse(formData.get("cardId"));
  const payload = cardSchema.parse({
    type: formData.get("type"),
    front: formData.get("front"),
    back: formData.get("back"),
    notes: formData.get("notes"),
  });

  const card = await prisma.card.findFirst({
    where: { id: cardId, deck: { userId: user.id } },
    select: { deckId: true },
  });

  if (!card) {
    throw new Error("Card not found");
  }

  await prisma.card.update({
    where: { id: cardId },
    data: {
      type: payload.type,
      front: payload.front,
      back: payload.back,
      notes: payload.notes || null,
    },
  });

  revalidatePath(`/decks/${card.deckId}`);
}

export async function deleteCardAction(formData: FormData) {
  const user = await requireUser();
  const cardId = z.string().min(1).parse(formData.get("cardId"));

  const card = await prisma.card.findFirst({
    where: { id: cardId, deck: { userId: user.id } },
    select: { deckId: true },
  });

  if (!card) {
    throw new Error("Card not found");
  }

  await prisma.card.delete({
    where: { id: cardId },
  });

  revalidatePath(`/decks/${card.deckId}`);
  revalidatePath("/dashboard");
}

export async function reviewCardAction(payload: unknown) {
  const user = await requireUser();
  const parsed = reviewPayloadSchema.parse(payload);

  const card = await prisma.card.findFirst({
    where: {
      id: parsed.cardId,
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
    throw new Error("Card not found");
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
    parsed.rating,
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
        rating: parsed.rating,
        prevIntervalDays: card.intervalDays,
        newIntervalDays: next.intervalDays,
      },
    }),
  ]);

  revalidatePath(`/review/${card.deckId}`);
  revalidatePath("/dashboard");
}

const generatedCardSchema = z.object({
  front: z.string().min(1).max(5000),
  back: z.string().min(1).max(5000),
  type: z.nativeEnum(CardType),
  notes: z.string().max(5000).optional(),
});

export async function saveGeneratedCardsAction(input: {
  deckId: string;
  cards: Array<z.infer<typeof generatedCardSchema>>;
}) {
  const user = await requireUser();
  const deckId = z.string().min(1).parse(input.deckId);
  const cards = z.array(generatedCardSchema).min(1).parse(input.cards);

  const deck = await prisma.deck.findFirst({
    where: { id: deckId, userId: user.id },
    select: { id: true },
  });

  if (!deck) {
    throw new Error("Deck not found");
  }

  await prisma.card.createMany({
    data: cards.map((card) => ({
      deckId,
      type: card.type,
      front: card.front,
      back: card.back,
      notes: card.notes ?? null,
      state: CardState.NEW,
      dueAt: new Date(),
    })),
  });

  revalidatePath(`/decks/${deckId}`);
  revalidatePath("/dashboard");
}
