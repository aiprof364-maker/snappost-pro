import { useEffect, useState } from "react";
import { Link } from "wouter";
import { Loader2, Mail, ShieldCheck } from "lucide-react";
import {
  ACCESS_LINK_LIFETIME_LABEL,
  accessLinkProblem,
  accessLinkProblemHelp,
  accessLinkSentHint,
} from "@shared/accessLink";
import { trpc } from "@/lib/trpc";
import { trackMetaEvent } from "@/lib/metaPixel";
import { trackGoogleAnalyticsEvent } from "@/lib/googleAnalytics";
import { withCampaignParams } from "@/lib/campaignParams";
import { captureReferralCode } from "@/lib/referralCode";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Login() {
  const [email, setEmail] = useState("");
  const [claimFounding, setClaimFounding] = useState(
    () => new URLSearchParams(window.location.search).get("offer") === "founding"
  );
  const [sent, setSent] = useState(false);
  const [message, setMessage] = useState("");
  const [cooldown, setCooldown] = useState(0);
  const [query] = useState(() => new URLSearchParams(window.location.search));
  const next = query.get("next") || "/dashboard";
  const nextUrl = new URL(next, window.location.origin);
  const landing = nextUrl.searchParams.get("landing");
  const isAdminAccess = nextUrl.pathname === "/admin";
  const isFreeStart =
    nextUrl.pathname === "/dashboard" || nextUrl.pathname === "/preview";
  const problem = accessLinkProblem(query.get("error"));
  const availability = trpc.founding.availability.useQuery(undefined, {
    staleTime: 15_000,
  });
  const spotsLeft = availability.data?.spotsLeft;
  const spotsTotal = availability.data?.spotsTotal ?? 100;
  const foundingOpen = spotsLeft == null || spotsLeft > 0;
  const requestLink = trpc.auth.requestSignInLink.useMutation({
    onSuccess: () => {
      trackMetaEvent("Lead", {
        lead_type: "magic_link_requested",
        ...(landing ? { landing_page: landing } : {}),
      });
      trackGoogleAnalyticsEvent("generate_lead", {
        lead_type: "magic_link_requested",
        ...(landing ? { landing_page: landing } : {}),
      });
      if (isFreeStart) {
        trackGoogleAnalyticsEvent("sign_up_start", {
          method: "magic_link",
          ...(landing ? { landing_page: landing } : {}),
        });
      }
      setSent(true);
      setCooldown(60);
    },
    onError: error => setMessage(error.message),
  });
  const requestAdminAccessLink = trpc.auth.requestAdminAccessLink.useMutation({
    onSuccess: () => {
      setSent(true);
      setCooldown(60);
    },
    onError: error => setMessage(error.message),
  });

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setInterval(
      () => setCooldown(value => Math.max(0, value - 1)),
      1000
    );
    return () => window.clearInterval(timer);
  }, [cooldown]);

  const requestSignInLink = () => {
    setMessage("");
    requestLink.mutate({
      email,
      origin: window.location.origin,
      next: withCampaignParams(next),
      referralCode: captureReferralCode(),
      claimFounding: claimFounding && foundingOpen,
    });
  };

  const requestAdminLink = () => {
    setMessage("");
    requestAdminAccessLink.mutate();
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    requestSignInLink();
  };

  const title = problem
    ? problem.title
    : isAdminAccess
      ? "Admin access"
      : isFreeStart
        ? "Start free. No card."
        : "Sign in securely";
  const intro = problem
    ? `${problem.body} ${accessLinkProblemHelp(isAdminAccess)}`
    : isAdminAccess
      ? `Send a secure access link to the SnapPost Pro admin inbox. It stays active for ${ACCESS_LINK_LIFETIME_LABEL}, and you can open it more than once.`
      : isFreeStart
        ? `No password or card required. The free plan is 5 branded posts every month. Enter your business email and we'll send a free access link. The link stays active for ${ACCESS_LINK_LIFETIME_LABEL}, and you can open it more than once.`
        : `Enter your email and we'll send a sign-in link. It stays active for ${ACCESS_LINK_LIFETIME_LABEL}, and you can open it more than once. No Manus account is needed.`;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_20%_10%,#e9e7ff_0,transparent_32%),linear-gradient(135deg,#fafbff,#f7f6ee)] px-5 py-12 text-slate-950">
      <section className="mx-auto max-w-md rounded-3xl border border-white/80 bg-white/90 p-8 shadow-xl shadow-slate-900/10 backdrop-blur">
        <Link href="/" className="text-sm font-bold text-primary">
          ← SnapPost Pro
        </Link>
        <div className="mt-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Mail className="h-6 w-6" />
        </div>
        <h1 className="mt-5 text-3xl font-black tracking-tight">{title}</h1>
        <p
          className={
            problem
              ? "mt-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
              : "mt-2 text-sm leading-6 text-slate-600"
          }
          role={problem ? "status" : undefined}
        >
          {intro}
        </p>
        {sent ? (
          <div className="mt-7 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-sm text-emerald-950">
            <div className="flex gap-3">
              <ShieldCheck className="h-5 w-5 shrink-0" />
              <div>
                <p>
                  <strong>
                    {isAdminAccess
                      ? "Your admin access link is on its way."
                      : "Your free access link is on its way."}
                  </strong>
                  <br />
                  Open the email from SnapPost Pro and tap the link.{" "}
                  {accessLinkSentHint()}
                </p>
                <p className="mt-3 text-emerald-800">
                  No email after two minutes? Check spam, then request another
                  link.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  className="mt-3 border-emerald-300 bg-white text-emerald-900 hover:bg-emerald-100"
                  disabled={
                    cooldown > 0 ||
                    requestLink.isPending ||
                    requestAdminAccessLink.isPending
                  }
                  onClick={isAdminAccess ? requestAdminLink : requestSignInLink}
                >
                  {cooldown > 0
                    ? `Resend available in ${cooldown}s`
                    : isAdminAccess
                      ? "Resend admin access link"
                      : "Resend free access link"}
                </Button>
                {message && <p className="mt-3 text-destructive">{message}</p>}
              </div>
            </div>
          </div>
        ) : isAdminAccess ? (
          <div className="mt-7 space-y-4">
            {message && <p className="text-sm text-destructive">{message}</p>}
            <Button
              type="button"
              className="h-12 w-full text-base font-bold"
              disabled={requestAdminAccessLink.isPending}
              onClick={requestAdminLink}
            >
              {requestAdminAccessLink.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : problem ? (
                problem.adminAction
              ) : (
                "Send admin access link"
              )}
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-7 space-y-4">
            {!isAdminAccess && (
              <div className="rounded-2xl border border-primary/20 bg-primary/5 p-4 text-sm leading-6">
                <p className="font-bold">
                  {typeof spotsLeft === "number"
                    ? `${spotsLeft} of ${spotsTotal} spots left`
                    : "Founding 100 spots update live"}
                </p>
                <p className="mt-1 text-slate-600">
                  Pro free for 3 months, no card. Then the free plan, unless
                  you subscribe. We do not charge you unless you start a paid
                  plan.
                </p>
                <label className="mt-3 flex items-start gap-2 font-medium">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={claimFounding && foundingOpen}
                    disabled={!foundingOpen}
                    onChange={event => setClaimFounding(event.target.checked)}
                  />
                  <span>
                    {foundingOpen
                      ? "Claim a Founding 100 spot with this account."
                      : "Founding 100 is full. The free plan is still open."}
                  </span>
                </label>
              </div>
            )}
            <label className="block text-sm font-bold">
              Business email address
              <Input
                type="email"
                autoComplete="email"
                inputMode="email"
                required
                autoFocus={Boolean(problem)}
                value={email}
                onChange={event => setEmail(event.target.value)}
                placeholder="you@yourbusiness.com"
                className="mt-2 h-12"
              />
            </label>
            {message && <p className="text-sm text-destructive">{message}</p>}
            <Button
              type="submit"
              className="h-12 w-full text-base font-bold"
              disabled={requestLink.isPending}
            >
              {requestLink.isPending ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : problem ? (
                problem.emailAction
              ) : isFreeStart ? (
                "Send my free access link"
              ) : (
                "Email me a sign-in link"
              )}
            </Button>
          </form>
        )}
      </section>
    </main>
  );
}
