# Edisco

Edisco is a spaced-repetition flashcard app. You create decks and cards, review them on a schedule, and see how well you are remembering.

You sign up with email and password. Decks hold basic cards and cloze cards. A review asks you to reveal the answer, then rate it Again, Hard, Good, or Easy. Those ratings schedule the next review. Each deck introduces at most 20 new cards per day, so refreshing the page does not pull in more. The dashboard and stats page share one retention number: the share of reviews in the last 30 days marked Good or Easy.

Deletes ask for confirmation, and forms show errors. On a phone, the navigation sits behind a menu.

The app is Next.js, React, Prisma, and Postgres. Login is email and password only.

## Run locally

You need Node.js and a Postgres database.

Copy `.env.example` to `.env`. Set `DATABASE_URL` to your database, and set `NEXTAUTH_SECRET` to a long random string (`openssl rand -base64 32`). Leave `NEXTAUTH_URL` as `http://localhost:3000`.

```bash
npm install
npx prisma migrate deploy
npm run prisma:seed
npm run dev
```

Open `http://localhost:3000`.

Seeding creates three accounts. Change the placeholder passwords in `prisma/seed.ts` before you use them:

| Email | Password | Contents |
| --- | --- | --- |
| alex.study@example.com | replace-me-1 | Spanish deck with review history |
| sam.study@example.com | replace-me-2 | 25 new cards |
| jordan.study@example.com | replace-me-3 | No decks |

You can also create your own account from the register page. The seed command refuses to run when `NODE_ENV` is `production`.
