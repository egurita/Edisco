import type { Metadata } from "next";
import Link from "next/link";

import { LegalPage } from "@/components/legal-page";
import { legalUpdated } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms · Edisco",
  description: "Terms for using Edisco.",
};

export default function TermsPage() {
  return (
    <LegalPage title="Terms" updated={legalUpdated}>
      <p>
        Edisco is a personal project for keeping flashcard decks and reviewing them on a schedule. It is
        provided as-is, without a warranty that it will be available, correct, or fit for a particular
        purpose.
      </p>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Your account</h2>
        <p>
          You are responsible for the password on your account and for keeping it to yourself. Do not
          create an account if you are under 16.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Your cards</h2>
        <p>
          You are responsible for the text you put in decks and cards. Do not store information you
          cannot afford to lose, and do not store content you have no right to store.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Acceptable use</h2>
        <p>
          Do not use Edisco to break the law or to attack the service. The operator may close an account
          that is used that way.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Privacy</h2>
        <p>
          The{" "}
          <Link className="underline" href="/privacy">
            privacy page
          </Link>{" "}
          describes what the app stores and how to delete
          an account.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Law</h2>
        <p>These terms are governed by the laws of Romania.</p>
      </section>
    </LegalPage>
  );
}
