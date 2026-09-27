import { CardType } from "@prisma/client";
import { z } from "zod";

export const deckSchema = z.object({
  name: z.string().trim().min(1, "Enter a name.").max(120, "Name is too long."),
  description: z.string().trim().max(500, "Description is too long.").optional().or(z.literal("")),
});

export const cardSchema = z.object({
  type: z.nativeEnum(CardType),
  front: z.string().trim().min(1, "Enter the front of the card.").max(5000),
  back: z.string().trim().min(1, "Enter the back of the card.").max(5000),
  notes: z.string().trim().max(5000).optional().or(z.literal("")),
});

export function firstIssue(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Check the form and try again.";
}
