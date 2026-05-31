import { CardType } from "@prisma/client";
import { z } from "zod";

export const deckSchema = z.object({
  name: z.string().min(1).max(120),
  description: z.string().max(500).optional().or(z.literal("")),
});

export const cardSchema = z.object({
  type: z.nativeEnum(CardType),
  front: z.string().min(1).max(5000),
  back: z.string().min(1).max(5000),
  notes: z.string().max(5000).optional().or(z.literal("")),
});

export const aiGenerateSchema = z.object({
  input: z.string().min(20).max(12000),
  cardCount: z.number().int().min(1).max(40),
  difficulty: z.enum(["easy", "medium", "hard"]),
});

export const aiCardsResponseSchema = z.object({
  cards: z
    .array(
      z.object({
        front: z.string().min(1).max(5000),
        back: z.string().min(1).max(5000),
        type: z.nativeEnum(CardType),
      }),
    )
    .min(1)
    .max(40),
});

export const aiCardActionSchema = z.object({
  action: z.enum(["rephrase", "explain"]),
  front: z.string().min(1).max(5000),
  back: z.string().min(1).max(5000),
});
