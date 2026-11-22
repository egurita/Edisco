import { DeleteAccountForm } from "@/components/delete-account-form";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { DEMO_TTL_HOURS } from "@/lib/site";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/server-utils";

export default async function AccountPage() {
  const user = await requireUser();
  const account = await prisma.user.findUnique({
    where: { id: user.id },
    select: { isDemo: true },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Account</h1>
        <p className="text-muted-foreground">{user.email}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Delete account</CardTitle>
          <CardDescription>
            Deleting your account removes your email, decks, cards, notes, and review history.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {account?.isDemo ? (
            <p className="text-sm text-muted-foreground">
              This is a demo account. It is deleted automatically {DEMO_TTL_HOURS} hours after it was
              created.
            </p>
          ) : (
            <DeleteAccountForm />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
