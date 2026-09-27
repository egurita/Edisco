import { CardState, CardType, PrismaClient, ReviewRating } from "@prisma/client";
import bcrypt from "bcryptjs";
import { addDays, subDays } from "date-fns";

const prisma = new PrismaClient();

const accounts = [
  {
    email: "alex.study@example.com",
    name: "Alex",
    password: "replace-me-1",
    note: "deck with review history",
  },
  {
    email: "sam.study@example.com",
    name: "Sam",
    password: "replace-me-2",
    note: "25 new cards",
  },
  {
    email: "jordan.study@example.com",
    name: "Jordan",
    password: "replace-me-3",
    note: "no decks",
  },
] as const;

async function upsertUser(email: string, name: string, password: string) {
  const passwordHash = await bcrypt.hash(password, 10);
  return prisma.user.upsert({
    where: { email },
    update: { name, passwordHash },
    create: { email, name, passwordHash },
  });
}

async function seedAlex(userId: string) {
  const existing = await prisma.deck.findFirst({
    where: { userId, name: "Spanish Basics" },
    select: { id: true },
  });

  if (existing) {
    return;
  }

  const now = new Date();
  const reviewed: Array<[string, string, ReviewRating]> = [
    ["Hola", "Hello", ReviewRating.GOOD],
    ["Gracias", "Thank you", ReviewRating.GOOD],
    ["Por favor", "Please", ReviewRating.EASY],
    ["Buenos dias", "Good morning", ReviewRating.HARD],
    ["Buenas noches", "Good night", ReviewRating.GOOD],
    ["Agua", "Water", ReviewRating.AGAIN],
    ["Comida", "Food", ReviewRating.EASY],
  ];

  await prisma.deck.create({
    data: {
      userId,
      name: "Spanish Basics",
      description: "Local test deck with review history.",
      cards: {
        create: [
          ...reviewed.map(([front, back, rating], index) => {
            const reviewedAt = subDays(now, index);
            const lapsed = rating === ReviewRating.AGAIN;
            return {
              type: CardType.BASIC,
              front: `Translate to English: ${front}`,
              back,
              state: lapsed ? CardState.RELEARNING : CardState.REVIEW,
              dueAt: index < 2 ? now : addDays(now, 4),
              intervalDays: lapsed ? 1 : 4,
              easeFactor: lapsed ? 2.3 : 2.5,
              repetitions: lapsed ? 0 : 2,
              lapses: lapsed ? 1 : 0,
              lastReviewedAt: reviewedAt,
              introducedAt: reviewedAt,
              reviewLogs: {
                create: {
                  rating,
                  reviewedAt,
                  prevIntervalDays: 1,
                  newIntervalDays: lapsed ? 1 : 4,
                },
              },
            };
          }),
          {
            type: CardType.BASIC,
            front: "Translate to English: Casa",
            back: "House",
            state: CardState.NEW,
            dueAt: now,
          },
          {
            type: CardType.CLOZE,
            front: "Translate: {{c1::Perro}}",
            back: "Dog",
            state: CardState.NEW,
            dueAt: now,
          },
        ],
      },
    },
  });
}

async function seedSam(userId: string) {
  const existing = await prisma.deck.findFirst({
    where: { userId, name: "Fresh Vocabulary" },
    select: { id: true },
  });

  if (existing) {
    return;
  }

  const now = new Date();
  await prisma.deck.create({
    data: {
      userId,
      name: "Fresh Vocabulary",
      description: "Local test deck of new cards. The daily cap should introduce 20.",
      cards: {
        create: Array.from({ length: 25 }, (_, index) => ({
          type: CardType.BASIC,
          front: `New card ${String(index + 1).padStart(2, "0")}`,
          back: `Answer ${String(index + 1).padStart(2, "0")}`,
          state: CardState.NEW,
          dueAt: now,
        })),
      },
    },
  });
}

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Refusing to seed while NODE_ENV is production.");
  }

  const alex = await upsertUser(accounts[0].email, accounts[0].name, accounts[0].password);
  const sam = await upsertUser(accounts[1].email, accounts[1].name, accounts[1].password);
  await upsertUser(accounts[2].email, accounts[2].name, accounts[2].password);

  await seedAlex(alex.id);
  await seedSam(sam.id);

  console.log("Seeded local test accounts. Set a real password in prisma/seed.ts before using them.");
  for (const account of accounts) {
    console.log(`  ${account.email}  ${account.note}`);
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
