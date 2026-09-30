# Edisco

Edisco is a spaced-repetition flashcard app. You create decks and cards, review them on a schedule, and see how well you are remembering.

**Live:** [https://edisco.vercel.app](https://edisco.vercel.app)

You sign up with email and password. Decks hold basic cards and cloze cards. A review asks you to reveal the answer, then rate it Again, Hard, Good, or Easy. Those ratings schedule the next review with an SM-2 style algorithm. Each deck introduces at most 20 new cards per day (set by `NEW_CARDS_DAILY_LIMIT`), so refreshing the page does not pull in more. The dashboard and stats page share one retention number: the share of reviews in the last 30 days marked Good or Easy.

From the Account page you can delete your account, which removes all of your decks, cards, and review history. The app has a privacy page and terms page.

Deletes ask for confirmation, and forms show errors. On a phone, the navigation sits behind a menu.

## Stack

Next.js (App Router, Server Actions), React, TypeScript, Tailwind CSS, Prisma, and Postgres. Login uses NextAuth with email and password. The live site runs on Vercel with a Neon Postgres database, both in Frankfurt.

## Run locally

You need Node.js and a Postgres database.

Copy `.env.example` to `.env`. Set `DATABASE_URL` and `DATABASE_URL_UNPOOLED` to your database. With a plain local Postgres, both are the same URL. With Neon, use the pooled URL for `DATABASE_URL` and the direct URL for `DATABASE_URL_UNPOOLED`. Set `NEXTAUTH_SECRET` to a long random string (`openssl rand -base64 32`). Leave `NEXTAUTH_URL` as `http://localhost:3000`.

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

## Deploy

On Vercel, set the build command to `npm run vercel-build`. It generates the Prisma client, applies migrations, and builds the app. Set the same environment variables as in `.env.example`, with a new `NEXTAUTH_SECRET` and `NEXTAUTH_URL` set to the production URL. `vercel.json` pins the functions to the Frankfurt region.
