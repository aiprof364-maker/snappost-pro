import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Check, Lock, Mail } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const UNLOCK_KEY = "spp-email-result-unlocked";

/**
 * The free tools ask for an email at the moment of value: the finished
 * result is revealed once the address is on the newsletter list. The
 * subscription itself is the existing trpc.contact.subscribe mutation,
 * which persists to newsletterSubscribers and queues the welcome email
 * through the newsletter automation (Resend, signed unsubscribe links).
 * Once a visitor has subscribed on any page, the unlock is remembered in
 * localStorage so the tools never gate the same person twice.
 */
export function useEmailUnlock() {
  const [unlocked, setUnlocked] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(UNLOCK_KEY) === "1";
    } catch {
      return false;
    }
  });

  const unlock = () => {
    try {
      window.localStorage.setItem(UNLOCK_KEY, "1");
    } catch {
      // Storage can be unavailable (private mode); the reveal still works
      // for this visit because the state below flips either way.
    }
    setUnlocked(true);
  };

  return { unlocked, unlock };
}

type EmailCaptureFormProps = {
  buttonLabel: string;
  onSuccess?: () => void;
  inputId?: string;
};

/** Email field plus submit button wired to the newsletter subscribe mutation. */
export function EmailCaptureForm({
  buttonLabel,
  onSuccess,
  inputId = "email-capture-address",
}: EmailCaptureFormProps) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  const subscribe = trpc.contact.subscribe.useMutation({
    onSuccess: () => {
      setDone(true);
      onSuccess?.();
    },
    onError: () => {
      toast.error("We could not save your email. Please try again.");
    },
  });

  const submit = () => {
    const value = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      toast.error("Enter a valid email address first.");
      return;
    }
    subscribe.mutate({ email: value });
  };

  if (done) {
    return (
      <p className="flex items-center gap-2 font-medium text-foreground">
        <Check className="h-5 w-5 shrink-0" /> Done. You are on the list, and
        the first tip is on its way to your inbox.
      </p>
    );
  }

  return (
    <div>
      <Label htmlFor={inputId}>Email address</Label>
      <div className="mt-2 flex flex-col gap-3 sm:flex-row">
        <Input
          id={inputId}
          type="email"
          autoComplete="email"
          value={email}
          onChange={event => setEmail(event.target.value)}
          placeholder="you@yourbusiness.co.nz"
          maxLength={254}
          onKeyDown={event => {
            if (event.key === "Enter") submit();
          }}
        />
        <Button
          type="button"
          size="lg"
          className="gap-2 sm:shrink-0"
          onClick={submit}
          disabled={subscribe.isPending}
        >
          <Mail className="h-5 w-5" />
          {subscribe.isPending ? "Saving..." : buttonLabel}
        </Button>
      </div>
    </div>
  );
}

type EmailResultGateProps = {
  /** Full heading line, e.g. "Your captions are ready". */
  readyHeading: string;
  revealLabel: string;
  onUnlock: () => void;
};

/**
 * Shown in place of a free tool's finished result until the visitor has
 * given an email. The tool itself stays open: inputs and generation are
 * never blocked, only the reveal of the result.
 */
export function EmailResultGate({
  readyHeading,
  revealLabel,
  onUnlock,
}: EmailResultGateProps) {
  return (
    <div className="mt-8 rounded-2xl border border-border bg-muted/30 p-5">
      <p className="flex items-center gap-2 text-lg font-semibold">
        <Lock className="h-5 w-5 shrink-0" /> {readyHeading}
      </p>
      <p className="mt-3 leading-7 text-foreground/90">
        Enter your email to reveal them now. We will also send you one
        practical tip a week for getting more work from the jobs you have
        already done. No spam, and every email carries a one-click
        unsubscribe.
      </p>
      <div className="mt-5">
        <EmailCaptureForm
          buttonLabel={revealLabel}
          onSuccess={onUnlock}
          inputId="gate-email-address"
        />
      </div>
    </div>
  );
}
