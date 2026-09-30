import Link from "next/link";

import { cn } from "@/lib/utils";

type LegalLinksProps = {
  className?: string;
  onNavigate?: () => void;
};

export function LegalLinks({ className, onNavigate }: LegalLinksProps) {
  return (
    <p className={cn("text-sm text-muted-foreground", className)}>
      <Link href="/privacy" className="underline" onClick={onNavigate}>
        Privacy
      </Link>
      <span aria-hidden="true"> · </span>
      <Link href="/terms" className="underline" onClick={onNavigate}>
        Terms
      </Link>
    </p>
  );
}
