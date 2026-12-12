import { useAuth } from "@/_core/hooks/useAuth";
import FacebookConnect from "@/components/FacebookConnect";
import PostExportButtons from "@/components/PostExportButtons";
import FreePostsUpgradePanel from "@/components/FreePostsUpgradePanel";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import UploadCard from "@/components/UploadCard";
import { SuccessDashboard } from "@/components/SuccessDashboard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { getLoginUrl } from "@/const";
import { PENDING_POST_STORAGE_KEY } from "@shared/previewHandoff";
import { trpc } from "@/lib/trpc";
import { isDashboardDataLoading } from "@/lib/dashboardDataState";
import { captionWhenPostOpens } from "@/lib/openedPostCaption";
import { trackMetaEvent } from "@/lib/metaPixel";
import { trackGoogleAnalyticsEvent } from "@/lib/googleAnalytics";
import { getSubscriptionTrackingEvents } from "@/lib/subscriptionTracking";
import { PLANS } from "@shared/const";
import { getUploadLimitNotice } from "@shared/uploadLimit";
import { capturePromotionCode } from "@/lib/promotionCode";
import ReferralPanel from "@/components/ReferralPanel";
import { BrandContactSettings } from "@/components/BrandContactSettings";
import { BrandSetupGate } from "@/components/BrandSetupStep";
import { PostBorderSettings } from "@/components/PostBorderSettings";
import {
  CheckCircle2,
  ExternalLink,
  ImageIcon,
  Loader2,
  Share2,
  Stamp,
  XCircle,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function Dashboard() {
  const { isAuthenticated, loading, user } = useAuth({
    redirectOnUnauthenticated: true,
  });
  const utils = trpc.useUtils();
  const overview = trpc.account.overview.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const posts = trpc.posts.list.useQuery(undefined, {
    enabled: isAuthenticated,
  });
  const logoRef = useRef<HTMLInputElement>(null);
  const [contactDraft, setContactDraft] = useState<{
    phone: string;
    website: string;
  } | null>(null);
  const [selectedPostId, setSelectedPostId] = useState<number | null>(null);
  const [selectedCaption, setSelectedCaption] = useState("");
  const [removeMarkOpen, setRemoveMarkOpen] = useState(false);
  const [reviewNote, setReviewNote] = useState("");
  const captionLoadedFor = useRef<number | null>(null);
  const uploadLogo = trpc.account.uploadLogo.useMutation({
    onSuccess: () => {
      toast.success("Logo saved. New posts will be branded with it.");
      utils.account.overview.invalidate();
    },
    onError: e => toast.error(e.message),
  });

  const portal = trpc.billing.portal.useMutation({
    onSuccess: d => d.url && (window.location.href = d.url),
    onError: e => toast.error(e.message),
  });
  const saveReview = trpc.founding.submitReview.useMutation({
    onSuccess: result => {
      if (!result.saved) {
        toast.error("Add a short note if you want to send one.");
        return;
      }
      toast.success("Thanks. That note is saved, and you can keep posting.");
      setReviewNote("");
      void utils.account.overview.invalidate();
    },
    onError: error => toast.error(error.message),
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const foundingStatus = params.get("founding");
    if (foundingStatus === "claimed") {
      toast.success(
        "Your founding spot is saved. Pro is free for 3 months, and no card was charged."
      );
    } else if (foundingStatus === "full") {
      toast.message(
        "Founding 100 is full. Your free plan is ready: 5 posts a month, no card."
      );
    }
  }, []);

  const resendVerificationEmail = trpc.auth.resendVerificationEmail.useMutation(
    {
      onSuccess: () => {
        toast.success("Verification email sent. Check your inbox.");
      },
      onError: e => {
        toast.error(e.message);
      },
    }
  );

  const updateSavedCaption = trpc.posts.updateCaption.useMutation({
    onSuccess: () => {
      toast.success("Caption saved.");
      utils.posts.list.invalidate();
    },
    onError: e => toast.error(e.message),
  });

  const completeFirstPostPublished =
    trpc.onboarding.completeFirstPostPublished.useMutation();
  const publishSavedDraft = trpc.posts.publish.useMutation({
    onSuccess: result => {
      toast.success(`Posted successfully to ${result.pageName}!`);
      completeFirstPostPublished.mutate();
      utils.posts.list.invalidate();
      setSelectedPostId(null);
    },
    onError: e => toast.error(e.message),
  });

  // Handle facebook callback query params
  useEffect(() => {
    if (loading || isAuthenticated) return;
    const next = `${window.location.pathname}${window.location.search}`;
    window.location.replace(getLoginUrl(next));
  }, [isAuthenticated, loading]);

  useEffect(() => {
    capturePromotionCode();
    const params = new URLSearchParams(window.location.search);
    const fb = params.get("facebook");
    const checkout = params.get("checkout");
    const checkoutSessionId = params.get("session_id");
    const accountCreated = params.get("account_created");
    const landing = params.get("landing");
    const requestedPost = Number(params.get("post"));
    let storedRaw: string | null = null;
    try {
      storedRaw = window.sessionStorage.getItem(PENDING_POST_STORAGE_KEY);
    } catch {
      storedRaw = null;
    }
    const storedPost = Number(storedRaw);
    const postToOpen =
      Number.isSafeInteger(requestedPost) && requestedPost > 0
        ? requestedPost
        : Number.isSafeInteger(storedPost) && storedPost > 0
          ? storedPost
          : null;
    if (postToOpen) {
      setSelectedPostId(postToOpen);
      try {
        window.sessionStorage.setItem(
          PENDING_POST_STORAGE_KEY,
          String(postToOpen)
        );
      } catch {
        // The open draft still follows the post query when storage is blocked.
      }
    }
    if (fb === "connected") {
      toast.success(
        "Facebook access granted. Now choose your business and Page."
      );
      const pendingDraftId = Number(
        window.sessionStorage.getItem("snappost-pending-facebook-post")
      );
      if (Number.isSafeInteger(pendingDraftId) && pendingDraftId > 0) {
        setSelectedPostId(pendingDraftId);
      }
    } else if (fb === "denied") {
      window.sessionStorage.removeItem("snappost-pending-facebook-post");
      toast.error("Facebook connection was cancelled.");
    } else if (fb === "error") {
      window.sessionStorage.removeItem("snappost-pending-facebook-post");
      toast.error("Facebook connection failed.");
    } else if (fb === "session")
      toast.error("Please log in again to connect Facebook.");
    if (checkout === "success") {
      const trackedCheckoutKey = checkoutSessionId
        ? `snappost-tracked-checkout:${checkoutSessionId}`
        : null;
      const wasAlreadyTracked =
        trackedCheckoutKey !== null &&
        window.sessionStorage.getItem(trackedCheckoutKey) === "1";

      if (checkoutSessionId && !wasAlreadyTracked) {
        const checkoutTrackingKey = `snappost-tracked-checkout:${checkoutSessionId}`;
        void utils.billing.checkoutOutcome
          .fetch({ sessionId: checkoutSessionId })
          .then(({ outcome }) => {
            if (!outcome) return;
            const tracking = getSubscriptionTrackingEvents(outcome);
            trackMetaEvent(tracking.metaEvent, {
              plan: tracking.parameters.plan,
              subscription_status: tracking.parameters.subscription_status,
            });
            trackGoogleAnalyticsEvent(tracking.googleEvent, {
              ...tracking.parameters,
              transaction_id: checkoutSessionId,
            });
            if (tracking.purchaseEvent) {
              trackGoogleAnalyticsEvent(tracking.purchaseEvent, {
                ...tracking.parameters,
                transaction_id: checkoutSessionId,
              });
            }
            window.sessionStorage.setItem(checkoutTrackingKey, "1");
            toast.success(
              outcome.conversion === "trial_started"
                ? "Your 7-day trial is active. Connect your Facebook Page when you are ready to publish."
                : "Your subscription is active. Welcome aboard!"
            );
            setTimeout(() => window.location.reload(), 1500);
          });
      } else if (wasAlreadyTracked) {
        toast.success("Your subscription is active. Welcome aboard!");
        setTimeout(() => window.location.reload(), 1500);
      }
    }
    if (accountCreated === "1") {
      trackMetaEvent(
        "CompleteRegistration",
        landing ? { landing_page: landing } : undefined
      );
      trackGoogleAnalyticsEvent("sign_up", {
        method: "magic_link",
        ...(landing ? { landing_page: landing } : {}),
      });
      toast.success("Your free account is ready.");
    }
    if (fb || checkout || accountCreated) {
      window.history.replaceState({}, "", window.location.pathname);
      utils.account.overview.invalidate();
    }
  }, [utils]);

  useEffect(() => {
    if (!selectedPostId) {
      captionLoadedFor.current = null;
      return;
    }
    const post = posts.data?.find(item => item.id === selectedPostId);
    const next = captionWhenPostOpens(post, captionLoadedFor.current);
    if (!next) return;
    captionLoadedFor.current = next.loadedPostId;
    setSelectedCaption(next.caption);
  }, [posts.data, selectedPostId]);

  if (!loading && !isAuthenticated) {
    const loginHref = getLoginUrl(
      `${window.location.pathname}${window.location.search}`
    );
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <h1 className="font-display text-2xl font-bold">
          Sign in to open your dashboard
        </h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          Your preview stays on the preview page until you start a free trial.
          An empty dashboard is only for a signed-in account.
        </p>
        <a href={loginHref}>
          <Button>Sign in</Button>
        </a>
      </div>
    );
  }

  if (
    isDashboardDataLoading({
      authLoading: loading,
      isAuthenticated,
      overviewLoading: overview.isLoading,
    })
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" />
      </div>
    );
  }

  const plan = overview.data?.plan ?? "free";
  const planLabel =
    plan === "free" ? "Free" : (PLANS[plan as "starter" | "pro"]?.name ?? plan);
  const facebookConnected = overview.data?.facebook?.connected === true;
  const hasLogo = Boolean(overview.data?.hasLogo);
  const selectedPost = posts.data?.find(post => post.id === selectedPostId);
  const firstDraft = posts.data?.find(post => post.status === "draft");
  const usage = overview.data?.usage;
  const subStatus = overview.data?.subscriptionStatus ?? "none";
  const emailVerified = user?.emailVerified ?? false;
  const founding = overview.data?.founding;
  const onFounding = founding?.active === true;
  const usageLabel =
    usage == null
      ? null
      : usage.limit === null
        ? `${usage.used} posts this month · Unlimited`
        : plan === "free"
          ? `${usage.used} / ${usage.limit} free posts this month`
          : `${usage.used} / ${usage.limit} posts this month`;
  const atLimit =
    usage != null && usage.limit !== null && usage.used >= usage.limit;
  const showFreeUpgrade = plan === "free" && atLimit;
  const showFacebookConnect = !facebookConnected;
  const uploadLimitNotice = getUploadLimitNotice(plan, usage);

  const handleLogo = async (file?: File) => {
    if (!file) return;
    const dataUrl = await fileToDataUrl(file);
    uploadLogo.mutate({ image: dataUrl });
  };

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1 bg-muted/20">
        <div className="container py-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl font-bold">
                Welcome{user?.name ? `, ${user.name.split(" ")[0]}` : ""}
              </h1>
              <p className="mt-1 text-muted-foreground">
                Create branded posts and manage your account.
              </p>
              <a
                href="/analytics"
                className="mt-2 inline-flex text-sm text-primary hover:underline"
              >
                View analytics →
              </a>
            </div>
            <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
              <div className="flex items-center gap-2">
                <Badge variant={plan === "free" ? "secondary" : "default"}>
                  {onFounding ? "Pro" : planLabel} plan
                </Badge>
                {onFounding && <Badge variant="secondary">Founding</Badge>}
                {plan !== "free" &&
                  subStatus !== "none" &&
                  subStatus !== "founding" && (
                  <Badge
                    variant={
                      subStatus === "active" || subStatus === "trialing"
                        ? "default"
                        : "destructive"
                    }
                    className="capitalize"
                  >
                    {subStatus.replace("_", " ")}
                  </Badge>
                )}
              </div>
              {!emailVerified && (
                <div className="rounded-xl border border-yellow-200 bg-yellow-50 p-4">
                  <div className="flex items-start gap-3">
                    <div className="flex-1">
                      <p className="font-medium text-yellow-900">
                        Verify your email
                      </p>
                      <p className="mt-1 text-sm text-yellow-800">
                        Check your inbox for a verification link. You need to
                        verify before posting to Facebook.
                      </p>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => resendVerificationEmail.mutate()}
                      disabled={resendVerificationEmail.isPending}
                      className="ml-2 shrink-0"
                    >
                      {resendVerificationEmail.isPending
                        ? "Sending..."
                        : "Resend"}
                    </Button>
                  </div>
                </div>
              )}
              {onFounding ? (
                <p className="max-w-xs text-sm text-muted-foreground">
                  Pro through{" "}
                  {founding?.expiresAt
                    ? new Date(founding.expiresAt).toLocaleDateString("en-US", {
                        month: "long",
                        day: "numeric",
                        year: "numeric",
                        timeZone: "UTC",
                      })
                    : "the end of your 3 months"}
                  . No card on file. After that, this account returns to the
                  free plan unless you subscribe.
                </p>
              ) : plan === "free" ? (
                <a href="/pricing">
                  <Button size="sm">Upgrade</Button>
                </a>
              ) : (
                <div className="flex flex-col items-end gap-3">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      portal.mutate({ origin: window.location.origin })
                    }
                    disabled={portal.isPending}
                  >
                    {portal.isPending ? "Opening..." : "Manage subscription"}
                  </Button>
                  <p className="text-xs text-muted-foreground">
                    Cancel, refund, or update payment
                  </p>
                </div>
              )}
            </div>
          </div>

          <ReferralPanel />

          <BrandSetupGate showNudge />

          {usageLabel && (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3 text-sm">
              <div>
                <span className="font-medium">{usageLabel}</span>
                {plan === "free" ? (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Resets on the 1st. Free images include a small Made with
                    SnapPost mark in the corner. Paid plans do not.
                    {usage && usage.limit != null && usage.limit > 5
                      ? " This month includes referral posts on top of the 5."
                      : ""}
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Resets on the 1st of each month. No SnapPost mark.
                  </p>
                )}
              </div>
              {plan === "free" && !atLimit && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setRemoveMarkOpen(true)}
                >
                  Remove the mark
                </Button>
              )}
              {atLimit && !showFreeUpgrade && (
                <a href="/pricing">
                  <Button size="sm" variant="outline">
                    Upgrade for more
                  </Button>
                </a>
              )}
            </div>
          )}

          {showFacebookConnect && (
            <section
              id="facebook-section"
              className="mt-5 rounded-2xl border border-primary/30 bg-card p-5 shadow-sm sm:p-6"
            >
              <h2 className="font-display text-xl font-bold">
                Connect your Facebook Page
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Connect the Page you want to publish to. Connecting does not use
                a post. You can create posts before you connect.
              </p>
              <div className="mt-4">
                <FacebookConnect compact />
              </div>
            </section>
          )}

          {founding?.active === false && (
            <section className="mt-5 rounded-2xl border border-border bg-card p-5 text-sm leading-6">
              <h2 className="font-display text-xl font-bold">
                Your founding months have ended
              </h2>
              <p className="mt-2 text-muted-foreground">
                This account is on the free plan. You have not been charged.
                Subscribe when you want the mark removed and a higher monthly
                limit.
              </p>
              <a href="/pricing" className="mt-4 inline-flex">
                <Button>See paid plans</Button>
              </a>
            </section>
          )}

          {onFounding && founding?.askForReview && (
            <section className="mt-5 rounded-2xl border border-primary/30 bg-card p-5">
              <h2 className="font-display text-xl font-bold">
                A short review helps, and it is optional
              </h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">
                Your free Pro months are almost over. If you want, send a short
                review or a before-and-after we can share. You can keep posting
                either way.
              </p>
              <Textarea
                className="mt-4"
                value={reviewNote}
                onChange={event => setReviewNote(event.target.value)}
                maxLength={2000}
                placeholder="What changed after you started posting the work?"
              />
              <Button
                className="mt-3"
                variant="outline"
                disabled={saveReview.isPending || reviewNote.trim().length === 0}
                onClick={() => saveReview.mutate({ note: reviewNote })}
              >
                {saveReview.isPending ? "Sending..." : "Send this note"}
              </Button>
            </section>
          )}

          <div className="mt-5">
            {showFreeUpgrade ? (
              <FreePostsUpgradePanel
                trialEligible={overview.data?.trialEligible === true}
                freePostLimit={usage?.limit}
                latestPost={posts.data?.[0]}
                reason="limit"
              />
            ) : (
              <>
                {removeMarkOpen && plan === "free" && (
                  <div className="mb-5">
                    <FreePostsUpgradePanel
                      trialEligible={overview.data?.trialEligible === true}
                      freePostLimit={usage?.limit}
                      latestPost={posts.data?.[0]}
                      reason="watermark"
                    />
                  </div>
                )}
              <UploadCard
                hasLogo={hasLogo}
                businessName={overview.data?.businessName}
                atLimit={atLimit}
                limitNotice={uploadLimitNotice}
                onCreated={post => {
                  setSelectedPostId(post.id);
                  setSelectedCaption(post.caption ?? "");
                  window.setTimeout(() => {
                    document
                      .getElementById("post-ready-section")
                      ?.scrollIntoView({ behavior: "smooth", block: "start" });
                  }, 100);
                }}
              />
              </>
            )}
          </div>

          {firstDraft && (
            <section
              id="post-ready-section"
              className="mt-5 scroll-mt-6 rounded-2xl border border-primary/30 bg-primary/[0.035] p-5 shadow-sm sm:p-6"
            >
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                  <CheckCircle2 className="h-6 w-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                    Your post is ready
                  </p>
                  <h2 className="mt-1 font-display text-2xl font-bold">
                    {facebookConnected
                      ? `Ready to publish to ${overview.data?.facebook?.pageName ?? "your Facebook Page"}`
                      : "Connect your Facebook Page to publish it"}
                  </h2>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Your draft is saved. You can return to it at any time.
                  </p>
                </div>
              </div>

              {!facebookConnected ? (
                <div className="mt-5">
                  <FacebookConnect
                    compact
                    postReady
                    pendingPostId={firstDraft.id}
                    onPageConnected={() => {
                      window.sessionStorage.removeItem(
                        "snappost-pending-facebook-post"
                      );
                      setSelectedPostId(firstDraft.id);
                    }}
                  />
                </div>
              ) : (
                <Button
                  className="mt-5 gap-2"
                  onClick={() => {
                    setSelectedPostId(firstDraft.id);
                    setSelectedCaption(firstDraft.caption ?? "");
                  }}
                >
                  <Share2 className="h-4 w-4" /> Review and publish post
                </Button>
              )}
            </section>
          )}

          <section
            id="logo-section"
            className={`mt-5 scroll-mt-6 rounded-2xl border bg-card p-5 shadow-sm sm:p-6 ${
              hasLogo ? "border-emerald-200" : "border-border"
            }`}
          >
            <div className="flex items-start gap-4">
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${hasLogo ? "bg-emerald-100 text-emerald-700" : "bg-primary/10 text-primary"}`}
              >
                <Stamp className="h-6 w-6" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-display text-xl font-bold">
                      {hasLogo ? "Your logo is ready" : "No logo? No problem."}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {hasLogo
                        ? "New drafts include your saved logo as a watermark."
                        : overview.data?.businessName
                          ? `New drafts include ${overview.data.businessName} on the photo. A logo replaces that name badge.`
                          : "This draft can publish without a logo. Add your business name or a logo so customers know who did the work."}
                    </p>
                  </div>
                  {hasLogo && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-sm font-semibold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4" /> Ready
                    </span>
                  )}
                </div>
                {hasLogo && overview.data?.logoUrl && (
                  <div className="mt-4 inline-flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/60 p-2 pr-3">
                    <img
                      src={overview.data.logoUrl}
                      alt="Saved business logo"
                      className="h-11 w-11 rounded-lg bg-white p-1 object-contain ring-1 ring-emerald-100"
                    />
                    <span className="text-sm font-semibold text-emerald-800">
                      Logo saved
                    </span>
                  </div>
                )}
              </div>
            </div>
            <input
              ref={logoRef}
              type="file"
              accept="image/png,image/jpeg"
              className="hidden"
              onChange={e => handleLogo(e.target.files?.[0])}
            />
            <Button
              variant={hasLogo ? "outline" : "secondary"}
              className="mt-5"
              onClick={() => logoRef.current?.click()}
              disabled={uploadLogo.isPending}
            >
              {uploadLogo.isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Uploading logo…
                </>
              ) : hasLogo ? (
                "Replace logo"
              ) : (
                "Add logo for future posts"
              )}
            </Button>
            <BrandContactSettings
              businessName={overview.data?.businessName}
              suburb={overview.data?.suburb}
              phone={overview.data?.businessPhone}
              website={overview.data?.businessWebsite}
              onDraftChange={setContactDraft}
            />
          </section>

          <PostBorderSettings
            borderStyle={overview.data?.borderStyle}
            borderColor={overview.data?.borderColor}
            businessName={overview.data?.businessName}
            suburb={overview.data?.suburb}
            phone={contactDraft?.phone ?? overview.data?.businessPhone}
            website={contactDraft?.website ?? overview.data?.businessWebsite}
          />

          {/* Post history */}
          <div className="mt-10">
            <h2 className="font-display text-xl font-bold">Post history</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Select a draft to review, edit its caption, or publish it.
            </p>
            {posts.isLoading ? (
              <Loader2 className="mt-4 h-5 w-5 animate-spin text-muted-foreground" />
            ) : (posts.data ?? []).length === 0 ? (
              <div className="mt-4 flex flex-col items-center justify-center rounded-xl border border-dashed border-border bg-card py-12 text-center text-muted-foreground">
                <ImageIcon className="h-8 w-8" />
                <p className="mt-2 text-sm">
                  No posts yet. Upload your first job photo above.
                </p>
              </div>
            ) : (
              <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {(posts.data ?? []).map(p => (
                  <div
                    key={p.id}
                    className="overflow-hidden rounded-xl border border-border bg-card"
                  >
                  <div
                    role={p.status === "draft" ? "button" : undefined}
                    tabIndex={p.status === "draft" ? 0 : undefined}
                    onClick={() => {
                      if (p.status === "draft") {
                        setSelectedPostId(p.id);
                        setSelectedCaption(p.caption ?? "");
                      }
                    }}
                    onKeyDown={event => {
                      if (
                        p.status === "draft" &&
                        (event.key === "Enter" || event.key === " ")
                      ) {
                        event.preventDefault();
                        setSelectedPostId(p.id);
                        setSelectedCaption(p.caption ?? "");
                      }
                    }}
                    className={
                      p.status === "draft"
                        ? "cursor-pointer transition-shadow hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary focus-visible:outline-none"
                        : undefined
                    }
                  >
                    {p.brandedImageUrl || p.originalImageUrl ? (
                      <img
                        src={p.brandedImageUrl ?? p.originalImageUrl ?? ""}
                        alt="Post"
                        className="aspect-[4/3] w-full object-cover"
                      />
                    ) : (
                      <div className="flex aspect-[4/3] w-full items-center justify-center bg-muted">
                        <ImageIcon className="h-8 w-8 text-muted-foreground" />
                      </div>
                    )}
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <StatusBadge status={p.status} />
                        <span className="text-xs text-muted-foreground">
                          {new Date(p.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">
                        {p.caption || "No caption"}
                      </p>
                      {p.status === "draft" && (
                        <p className="mt-3 text-xs font-medium text-primary">
                          Review draft →
                        </p>
                      )}
                      {p.status === "published" && p.facebookPostId && (
                        <a
                          href={`https://www.facebook.com/${p.facebookPostId}`}
                          target="_blank"
                          rel="noreferrer"
                          className="mt-2 inline-flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          View on Facebook <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                  </div>
                    <div className="border-t border-border p-4">
                      <PostExportButtons postId={p.id} />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {user?.plan !== "free" && (
            <section className="mt-12 border-t border-border pt-10">
              <h2 className="font-display text-xl font-bold">
                Account overview
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Your plan and posting activity.
              </p>
              <div className="mt-5">
                <SuccessDashboard />
              </div>
            </section>
          )}

          <Dialog
            open={Boolean(selectedPost)}
            onOpenChange={open => {
              if (!open) setSelectedPostId(null);
            }}
          >
            <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
              {selectedPost && (
                <>
                  <DialogHeader>
                    <DialogTitle>
                      {facebookConnected
                        ? `Ready to publish to ${overview.data?.facebook?.pageName ?? "your Facebook Page"}`
                        : "Your post is ready"}
                    </DialogTitle>
                    <DialogDescription>
                      {facebookConnected
                        ? "Review or edit your caption, then manually publish this saved draft."
                        : "Connect your Facebook Page to publish this saved draft. It will stay here while you set that up."}
                    </DialogDescription>
                  </DialogHeader>
                  <img
                    src={
                      selectedPost.brandedImageUrl ??
                      selectedPost.originalImageUrl ??
                      ""
                    }
                    alt="Saved draft post"
                    className="max-h-80 w-full rounded-lg object-contain ring-1 ring-border"
                  />
                  <div>
                    <label
                      htmlFor="saved-draft-caption"
                      className="text-sm font-medium"
                    >
                      Caption
                    </label>
                    <Textarea
                      id="saved-draft-caption"
                      value={selectedCaption}
                      onChange={event => setSelectedCaption(event.target.value)}
                      rows={6}
                      className="mt-2"
                    />
                  </div>
                  {!facebookConnected && (
                    <div className="rounded-xl border border-primary/20 bg-primary/[0.04] p-4">
                      <p className="font-semibold">
                        Connect your Facebook Page to publish it
                      </p>
                      <FacebookConnect
                        compact
                        postReady
                        pendingPostId={selectedPost.id}
                        offerDownload={false}
                        onPageConnected={() => {
                          window.sessionStorage.removeItem(
                            "snappost-pending-facebook-post"
                          );
                          utils.account.overview.invalidate();
                        }}
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <PostExportButtons postId={selectedPost.id} />
                    <p className="text-xs leading-5 text-muted-foreground">
                      Google Business Profile files are 1200 by 900 pixels, with
                      the text kept to 1,500 characters and the hashtags removed.
                    </p>
                  </div>
                  <DialogFooter>
                    <Button
                      variant="outline"
                      onClick={() =>
                        updateSavedCaption.mutate({
                          id: selectedPost.id,
                          caption: selectedCaption,
                        })
                      }
                      disabled={updateSavedCaption.isPending}
                    >
                      {updateSavedCaption.isPending
                        ? "Saving..."
                        : "Save caption"}
                    </Button>
                    <Button
                      className="gap-1.5"
                      disabled={
                        !facebookConnected || publishSavedDraft.isPending
                      }
                      onClick={() =>
                        publishSavedDraft.mutate({ id: selectedPost.id })
                      }
                    >
                      {publishSavedDraft.isPending ? (
                        "Posting..."
                      ) : (
                        <>
                          <Share2 className="h-4 w-4" /> Publish post
                        </>
                      )}
                    </Button>
                  </DialogFooter>
                </>
              )}
            </DialogContent>
          </Dialog>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === "published")
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-600">
        <CheckCircle2 className="h-3.5 w-3.5" /> Published
      </span>
    );
  if (status === "failed")
    return (
      <span className="inline-flex items-center gap-1 text-xs font-medium text-destructive">
        <XCircle className="h-3.5 w-3.5" /> Failed
      </span>
    );
  return (
    <Badge variant="secondary" className="text-xs">
      Draft
    </Badge>
  );
}
