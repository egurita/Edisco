import { CardState, CardType, PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("demo-password", 10);

  const user = await prisma.user.upsert({
    where: { email: "demo@example.com" },
    update: {},
    create: {
      email: "demo@example.com",
      name: "Demo User",
      passwordHash,
    },
  });

  const existingDeck = await prisma.deck.findFirst({
    where: { userId: user.id, name: "Spanish Basics" },
    select: { id: true },
  });

  if (existingDeck) {
    return;
  }

  const cards = [
    ["Hola", "Hello"],
    ["Gracias", "Thank you"],
    ["Por favor", "Please"],
    ["Buenos dias", "Good morning"],
    ["Buenas noches", "Good night"],
    ["Como estas?", "How are you?"],
    ["Agua", "Water"],
    ["Comida", "Food"],
    ["Donde esta el bano?", "Where is the bathroom?"],
    ["Me llamo Ana", "My name is Ana"],
  ];

  await prisma.deck.create({
    data: {
      userId: user.id,
      name: "Spanish Basics",
      description: "Demo deck with beginner phrases.",
      cards: {
        create: cards.map(([front, back], index) => ({
          type: index % 3 === 0 ? CardType.CLOZE : CardType.BASIC,
          front:
            index % 3 === 0
              ? `Translate: {{c1::${front}}}`
              : `Translate to English: ${front}`,
          back,
          state: CardState.NEW,
          dueAt: new Date(),
        })),
      },
    },
  });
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
