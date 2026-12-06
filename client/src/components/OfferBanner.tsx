import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

export default function OfferBanner() {
  const { isAuthenticated } = useAuth();
  const availability = trpc.founding.availability.useQuery(undefined, {
    staleTime: 15_000,
  });
  const utils = trpc.useUtils();
  const claim = trpc.founding.claim.useMutation({
    onSuccess: result => {
      if (result.status === "claimed" || result.status === "already") {
        window.location.href = "/dashboard?founding=claimed";
        return;
      }
      if (result.status === "paid") {
        toast.success("You already have a paid plan.");
        return;
      }
      toast.error("Founding 100 is full. The free plan is still open.");
      void utils.founding.availability.invalidate();
    },
    onError: error => toast.error(error.message),
  });

  const left = availability.data?.spotsLeft;
  const total = availability.data?.spotsTotal ?? 100;
  const spots =
    typeof left === "number"
      ? `${left} of ${total} spots left`
      : "Checking spots";
  const full = left === 0;
  const freeHref = isAuthenticated ? "/dashboard" : "/login?next=/dashboard";
  const claimHref = "/login?next=/dashboard&offer=founding";

  return (
    <section
      className="border-b border-primary/20 bg-primary/5"
      aria-label="Current offers"
    >
      <div className="container grid gap-4 py-4 md:grid-cols-2 md:py-5">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Free forever
          </p>
          <p className="mt-1 text-lg font-bold">
            5 branded posts a month. No card.
          </p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            Sign up and make posts from your job photos. Free images include a
            small Made with SnapPost mark. When you hit 5 in a calendar month,
            or you want that mark removed, upgrade to a paid plan.
          </p>
          <a href={freeHref} className="mt-3 inline-flex">
            <Button>Start free</Button>
          </a>
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
            Founding 100
          </p>
          <p className="mt-1 text-lg font-bold">{spots}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">
            The first 100 people get Pro, the full paid plan, free for 3
            months. No card. Then the free plan, unless you subscribe. We do
            not charge you unless you start a paid plan.
          </p>
          {isAuthenticated ? (
            <Button
              className="mt-3"
              variant="outline"
              disabled={full || claim.isPending}
              onClick={() => claim.mutate()}
            >
              {full ? "Founding 100 is full" : "Claim a founding spot"}
            </Button>
          ) : (
            <a href={full ? freeHref : claimHref} className="mt-3 inline-flex">
              <Button variant="outline" disabled={full}>
                {full ? "Founding 100 is full" : "Claim a founding spot"}
              </Button>
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
