# Edisco

**A flashcard web app that helps you remember what you study, built and deployed end to end by me as a solo portfolio project.**

🔗 **Live app:** [edisco.vercel.app](https://edisco.vercel.app)
▶️ **[Try the demo in one click](https://edisco.vercel.app/demo)**: no sign-up. You get your own demo account with sample decks and six weeks of study history.

![Stats page with a 30-day review chart, streak, and retention rate](docs/screenshots/stats.png)

<table>
  <tr>
    <td width="68%"><img src="docs/screenshots/dashboard.png" alt="Dashboard with due cards, streak, retention, and decks"></td>
    <td width="32%"><img src="docs/screenshots/review-mobile.png" alt="Reviewing a flashcard on a phone"></td>
  </tr>
  <tr>
    <td align="center"><em>Dashboard</em></td>
    <td align="center"><em>Reviewing on a phone</em></td>
  </tr>
</table>

---

## What it is, in plain words

Edisco is a study tool, similar in idea to Anki or Quizlet. You write flashcards (for example *"Hola" → "Hello"*), and the app decides **when** to show each card again.

- Cards you find **easy** come back after longer and longer gaps (days, then weeks).
- Cards you **forget** come back the next day.

This method is called *spaced repetition*. It is backed by memory research and is widely used by language learners and medical students. The result: you spend your study time on the things you are about to forget, not on the things you already know.

## What you can do in the app

| Feature | What it means for the user |
| --- | --- |
| **Accounts** | Sign up with email and password. Your data is private to you. |
| **One-click demo** | Visitors can try the app without signing up. Each gets a private, pre-filled demo account that is deleted after 24 hours. |
| **Decks and cards** | Group cards into decks (e.g. "Spanish", "Biology"). Supports classic question/answer cards and fill-in-the-blank (cloze) cards. |
| **Daily review** | See a card, reveal the answer, and rate how well you knew it: *Again, Hard, Good, Easy*. The app schedules the next review from that rating. |
| **Daily limit** | At most 20 new cards per deck per day, so you are never overwhelmed. |
| **Progress stats** | A dashboard and charts show how many cards you reviewed and how much you remember (your retention rate over the last 30 days). |
| **Mobile friendly** | Works on phones, with light and dark themes. |
| **Privacy** | You can delete your account and all of your data at any time. The app includes a privacy policy and terms page. |

## What this project shows about me

I designed, built, and shipped this app alone, from an empty folder to a live website. Along the way I worked on:

- **Full-stack web development:** the screens users see (frontend) and the logic and data behind them (backend), in one TypeScript codebase.
- **Database design:** a relational database for users, decks, cards, and review history, with changes tracked through versioned migrations.
- **Algorithms:** an implementation of the SM-2 scheduling algorithm (the same family used by Anki) that turns each rating into the next review date.
- **Security:** password hashing, protected pages that require login, input validation on every form, and browser security headers.
- **Product thinking:** confirmations before deleting things, clear error messages, loading states, and a layout that works on mobile.
- **Deployment:** the app runs in production on Vercel with a managed Postgres database, both hosted in Frankfurt (EU).

## Built with

| Area | Technology |
| --- | --- |
| Language | TypeScript |
| Framework | Next.js 16 (App Router, Server Actions), React 19 |
| Styling and UI | Tailwind CSS, shadcn/ui components, Recharts for charts |
| Database | PostgreSQL (Neon), accessed through the Prisma ORM |
| Login | NextAuth with email and password, passwords hashed with bcrypt |
| Validation | Zod |
| Hosting | Vercel |

---

## For developers

<details>
<summary><strong>Technical details</strong></summary>

- **Scheduling** lives in [`lib/srs.ts`](lib/srs.ts). It is a pure function that takes a card's current state and a rating and returns the new interval, ease factor, and due date. *Again* resets the card and lowers its ease; *Hard* and *Easy* scale the interval down or up.
- **New-card limit** lives in [`lib/review-queue.ts`](lib/review-queue.ts). Cards get an `introducedAt` timestamp the first time they are shown, so refreshing the page does not pull in extra new cards. The limit is set by `NEW_CARDS_DAILY_LIMIT`.
- **Retention** is the share of reviews in the last 30 days rated *Good* or *Easy*. The dashboard and stats page use the same calculation ([`lib/stats.ts`](lib/stats.ts)).
- **Data model** is in [`prisma/schema.prisma`](prisma/schema.prisma). Deleting a user cascades to their decks, cards, and review logs.
- **Mutations** go through Server Actions in [`app/actions.ts`](app/actions.ts), and each one checks that the signed-in user owns the deck or card.
- **Demo accounts** live in [`lib/demo.ts`](lib/demo.ts). A second NextAuth credentials provider (`demo`) creates a user flagged `isDemo`, fills it with three decks and 45 days of review history in one transaction, and signs the visitor in. Each new demo sign-in first deletes demo users older than 24 hours, so no cron job is needed. The number of live demo accounts is capped at 500.
- **Security headers** (HSTS, X-Frame-Options, and others) are set in [`next.config.ts`](next.config.ts).

</details>

<details>
<summary><strong>Run it locally</strong></summary>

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

</details>

<details>
<summary><strong>Deploy</strong></summary>

On Vercel, set the build command to `npm run vercel-build`. It generates the Prisma client, applies migrations, and builds the app. Set the same environment variables as in `.env.example`, with a new `NEXTAUTH_SECRET` and `NEXTAUTH_URL` set to the production URL. `vercel.json` pins the functions to the Frankfurt region.

</details>
