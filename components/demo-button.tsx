"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

async function signInAsDemo(): Promise<boolean> {
  const result = await signIn("demo", { redirect: false });
  return Boolean(result?.ok);
}

type DemoButtonProps = {
  /** Start the demo as soon as the component mounts (used by the /demo link). */
  autoStart?: boolean;
  variant?: "default" | "outline";
};

export function DemoButton({ autoStart = false, variant = "outline" }: DemoButtonProps) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(autoStart);
  const started = useRef(false);

  const finish = useCallback(
    (ok: boolean) => {
      if (ok) {
        router.push("/dashboard");
        router.refresh();
        return;
      }
      started.current = false;
      setIsLoading(false);
      setError("The demo is busy right now. Try again in a minute.");
    },
    [router],
  );

  const start = () => {
    if (started.current) {
      return;
    }
    started.current = true;
    setIsLoading(true);
    setError(null);
    void signInAsDemo().then(finish);
  };

  useEffect(() => {
    if (autoStart && !started.current) {
      started.current = true;
      void signInAsDemo().then(finish);
    }
  }, [autoStart, finish]);

  return (
    <div className="w-full space-y-2">
      {error ? <Alert variant="destructive">{error}</Alert> : null}
      <Button
        type="button"
        variant={variant}
        className="min-h-11 w-full"
        disabled={isLoading}
        onClick={start}
      >
        {isLoading ? "Setting up your demo..." : "Try the demo, no sign-up"}
      </Button>
    </div>
  );
}
