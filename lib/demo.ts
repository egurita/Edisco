import { randomBytes } from "node:crypto";

import { CardState, CardType, ReviewRating } from "@prisma/client";
import { addDays, subDays } from "date-fns";

import { prisma } from "@/lib/prisma";
import { DEMO_TTL_HOURS } from "@/lib/site";

/** Upper bound on live demo accounts, so the demo button cannot fill the database. */
const MAX_ACTIVE_DEMO_USERS = 500;

/** How many days of made-up review history each demo account starts with. */
const HISTORY_DAYS = 45;

type SampleCard = [type: CardType, front: string, back: string];

type SampleDeck = {
  name: string;
  description: string;
  /** How many cards at the end of the list start as unseen NEW cards. */
  newCards: number;
  cards: SampleCard[];
};

const SAMPLE_DECKS: SampleDeck[] = [
  {
    name: "Spanish Vocabulary",
    description: "Everyday words and phrases for travel",
    newCards: 0,
    cards: [
      ["BASIC", "Hola", "Hello"],
      ["BASIC", "Gracias", "Thank you"],
      ["BASIC", "Por favor", "Please"],
      ["BASIC", "Buenos días", "Good morning"],
      ["BASIC", "Agua", "Water"],
      ["BASIC", "La cuenta", "The bill"],
      ["BASIC", "¿Dónde está...?", "Where is...?"],
      ["BASIC", "Mañana", "Tomorrow"],
      ["BASIC", "El tren", "The train"],
      ["BASIC", "Barato", "Cheap"],
      ["BASIC", "Caro", "Expensive"],
      ["BASIC", "Izquierda", "Left"],
      ["BASIC", "Derecha", "Right"],
      ["CLOZE", "Yo {{c1::tengo}} hambre.", "I am hungry."],
      ["CLOZE", "Nosotros {{c1::vamos}} a la playa.", "We are going to the beach."],
    ],
  },
  {
    name: "Biology 101",
    description: "Cell biology for the first exam",
    newCards: 2,
    cards: [
      ["BASIC", "What is the powerhouse of the cell?", "The mitochondrion"],
      ["BASIC", "Where does photosynthesis take place?", "In the chloroplasts"],
      ["BASIC", "What does DNA stand for?", "Deoxyribonucleic acid"],
      ["BASIC", "Which organelle makes proteins?", "The ribosome"],
      ["CLOZE", "The cell membrane is a {{c1::phospholipid bilayer}}.", "Phospholipid bilayer"],
      ["CLOZE", "{{c1::Mitosis}} produces two identical daughter cells.", "Mitosis"],
      ["BASIC", "What is osmosis?", "Diffusion of water across a semi-permeable membrane"],
      ["BASIC", "What is ATP?", "The main energy-carrying molecule of the cell"],
      ["BASIC", "How many chromosomes does a human cell have?", "46 (23 pairs)"],
      ["BASIC", "What carries amino acids to the ribosome?", "Transfer RNA (tRNA)"],
    ],
  },
  {
    name: "World Capitals",
    description: "Countries and their capitals",
    newCards: 4,
    cards: [
      ["BASIC", "Capital of Australia", "Canberra"],
      ["BASIC", "Capital of Canada", "Ottawa"],
      ["BASIC", "Capital of Romania", "Bucharest"],
      ["BASIC", "Capital of Japan", "Tokyo"],
      ["BASIC", "Capital of Brazil", "Brasília"],
      ["BASIC", "Capital of Kenya", "Nairobi"],
      ["BASIC", "Capital of Norway", "Oslo"],
      ["BASIC", "Capital of Peru", "Lima"],
    ],
  },
];

function randomRating(): ReviewRating {
  const roll = Math.random();
  if (roll < 0.1) return ReviewRating.AGAIN;
  if (roll < 0.22) return ReviewRating.HARD;
  if (roll < 0.82) return ReviewRating.GOOD;
  return ReviewRating.EASY;
}

/** Deletes demo accounts older than DEMO_TTL_HOURS. Their decks, cards, and logs cascade. */
export async function deleteExpiredDemoUsers(now = new Date()): Promise<number> {
  const cutoff = new Date(now.getTime() - DEMO_TTL_HOURS * 60 * 60 * 1000);
  const { count } = await prisma.user.deleteMany({
    where: { isDemo: true, createdAt: { lt: cutoff } },
  });
  return count;
}

/**
 * Creates a throwaway account filled with sample decks and review history.
 * Returns null when the demo is at capacity.
 */
export async function createDemoUser() {
  const now = new Date();
  await deleteExpiredDemoUsers(now);

  const active = await prisma.user.count({ where: { isDemo: true } });
  if (active >= MAX_ACTIVE_DEMO_USERS) {
    return null;
  }

  return prisma.$transaction(
    async (tx) => {
      const user = await tx.user.create({
        data: {
          email: `demo-${randomBytes(6).toString("hex")}@demo.edisco.app`,
          name: "Demo",
          isDemo: true,
        },
      });

      for (const sample of SAMPLE_DECKS) {
        const deck = await tx.deck.create({
          data: { userId: user.id, name: sample.name, description: sample.description },
        });
        const reviewedCount = sample.cards.length - sample.newCards;

        const cards = await tx.card.createManyAndReturn({
          select: { id: true, state: true },
          data: sample.cards.map(([type, front, back], index) => {
            if (index >= reviewedCount) {
              return { deckId: deck.id, type, front, back };
            }

            const intervalDays = 2 + (index % 7) * 3;
            // Roughly a third of the reviewed cards are due today.
            const dueAt = index % 3 === 0 ? subDays(now, 1) : addDays(now, 1 + (index % 6));
            return {
              deckId: deck.id,
              type,
              front,
              back,
              state: CardState.REVIEW,
              dueAt,
              intervalDays,
              easeFactor: 2.3 + (index % 4) * 0.1,
              repetitions: 3 + (index % 4),
              lapses: index % 5 === 0 ? 1 : 0,
              lastReviewedAt: subDays(dueAt, intervalDays),
              introducedAt: subDays(now, HISTORY_DAYS),
            };
          }),
        });

        const reviewed = cards.filter((card) => card.state === CardState.REVIEW);
        const logs = reviewed.flatMap((card, index) => {
          const entries = [];
          for (let daysAgo = HISTORY_DAYS; daysAgo >= 0; daysAgo -= 1) {
            // The first card is reviewed every day so the demo shows an unbroken streak.
            if (index === 0 || Math.random() < 0.28) {
              entries.push({
                cardId: card.id,
                rating: randomRating(),
                reviewedAt: subDays(now, daysAgo),
                prevIntervalDays: 2,
                newIntervalDays: 4,
              });
            }
          }
          return entries;
        });

        await tx.reviewLog.createMany({ data: logs });
      }

      return user;
    },
    { timeout: 15_000 },
  );
}
