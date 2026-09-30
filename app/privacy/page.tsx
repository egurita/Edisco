import type { Metadata } from "next";

import { LegalPage } from "@/components/legal-page";
import { legalUpdated, siteOperator } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy · Edisco",
  description: "What Edisco stores and how to delete it.",
};

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy" updated={legalUpdated}>
      <p>
        Edisco is a personal, non-commercial project. {siteOperator.name} is the data controller and
        decides how the data below is used. You can reach the controller at{" "}
        <a className="underline" href={`mailto:${siteOperator.email}`}>
          {siteOperator.email}
        </a>.
      </p>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">What this app stores</h2>
        <p>
          When you create an account, Edisco stores your email address, an optional name, and a hash of
          your password. The password itself is not stored.
        </p>
        <p>
          When you use the app, it stores the decks, cards, and notes you write, plus each review rating
          and the time of that review.
        </p>
        <p>
          When your browser loads a page, the hosting provider records technical request data, such as
          your IP address, browser type, the page requested, and the time. Edisco does not store this data
          in its own database.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Why, and on what legal basis</h2>
        <p>
          Your account data and flashcards are processed so you can sign in and so your decks and review
          schedule keep working. That is the service you asked for when you created the account, so the
          legal basis is the performance of a contract with you (Article 6(1)(b) GDPR).
        </p>
        <p>
          Technical request data is processed to deliver pages and to keep the service secure and working.
          The legal basis is the controller&apos;s legitimate interest in running a secure service
          (Article 6(1)(f) GDPR).
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">How long</h2>
        <p>
          Edisco keeps your account data until you delete the account. Deleting the account removes your
          email, name, password hash, decks, cards, notes, and review history.
        </p>
        <p>
          Technical request logs are kept by the hosting provider for a short period set by that provider,
          and are then deleted automatically.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Who else processes it</h2>
        <p>
          Vercel Inc. hosts the application. Neon Inc. stores the database. Both process data only on the
          controller&apos;s instructions, under their data processing agreements. Edisco does not sell
          personal data and does not use an advertising or analytics service.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Where</h2>
        <p>
          The database and the application servers are in Frankfurt, Germany. Vercel and Neon are
          companies based in the United States, and Vercel&apos;s network may route requests through
          servers outside the European Union. Any transfer outside the European Union is covered by the
          European Commission&apos;s Standard Contractual Clauses in those providers&apos; data
          processing agreements.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Cookies</h2>
        <p>
          Edisco sets a sign-in cookie so you stay logged in, and a related cookie that checks login
          requests came from this site. Both are strictly necessary for the account to work, so they do
          not need consent. Your theme choice is stored in this browser&apos;s local storage, not in a
          cookie. There is no analytics or advertising cookie.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Your rights</h2>
        <p>Under the GDPR, you have the right to:</p>
        <ul className="list-disc space-y-1 pl-5">
          <li>get a copy of your personal data (access);</li>
          <li>have incorrect data corrected (rectification);</li>
          <li>have your data deleted (erasure);</li>
          <li>ask for processing to be limited (restriction);</li>
          <li>receive your data in a machine-readable format (portability);</li>
          <li>object to processing based on legitimate interest (objection).</li>
        </ul>
        <p>
          You can delete your account yourself from the Account page. For any other request, email{" "}
          {siteOperator.email}. You will get a reply within one month.
        </p>
        <p>
          You can also complain to a data protection authority. In Romania, that authority is the National
          Supervisory Authority for Personal Data Processing (ANSPDCP), at{" "}
          <a className="underline" href="https://www.dataprotection.ro">
            dataprotection.ro
          </a>
          . If you live in another European Union country, you can complain to the authority there.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Age</h2>
        <p>Edisco is not for anyone under 16.</p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Changes</h2>
        <p>
          If this page changes, the date at the top will change. If a change affects how your data is used,
          you will be told by email before it takes effect.
        </p>
      </section>
    </LegalPage>
  );
}
