import { useAuth } from "@/_core/hooks/useAuth";
import { BrandSetupGate } from "@/components/BrandSetupStep";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import {
  PREVIEW_BUSINESS_NAME_MAX,
  PREVIEW_SUBURB_MAX,
} from "@shared/previewCaption";
import { PREVIEW_TRADE_GROUPS, PREVIEW_TRADES } from "@shared/previewTrades";
import { snapPostCaptionFooter } from "@shared/referrals";
import { trackMetaCustomEvent, trackMetaEvent } from "@/lib/metaPixel";
import { withCampaignParams } from "@/lib/campaignParams";
import { trackGoogleAnalyticsEvent } from "@/lib/googleAnalytics";
import { ACCESS_LINK_LIFETIME_LABEL } from "@shared/accessLink";
import { watermarkedPreviewDownloadPath } from "@shared/previewDownload";
import {
  PENDING_POST_STORAGE_KEY,
  previewReturnPath,
} from "@shared/previewHandoff";
import { captureReferralCode } from "@/lib/referralCode";
import { readPreviewImage } from "@/lib/readPreviewImage";
import {
  acceptPickedPhoto,
  consumeSharedPhoto,
  stripShareParamsFromLocation,
} from "@/pwa/sharedPhoto";
import { isShareLanding, signedInShareDestination } from "@shared/shareTarget";
import {
  ArrowRight,
  CheckCircle2,
  Download,
  ImagePlus,
  Loader2,
  Mail,
  Sparkles,
} from "lucide-react";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";

const MAX_PHOTO_BYTES = 8 * 1024 * 1024;
const MAX_LOGO_BYTES = 2 * 1024 * 1024;
const PREVIEW_MARK = snapPostCaptionFooter();

type Landing = "contractors" | "hairdressers" | undefined;

type PreviewResult = {
  token: string;
  landing: string | null;
  brandedImageUrl: string;
  hasWatermark: boolean;
  hasLogo: boolean;
  businessName: string | null;
  suburb: string | null;
  caption: string;
  expiresAt: Date;
};

function previewImageAlt(preview: PreviewResult) {
  if (preview.hasLogo) return "Your photo with your business logo watermark";
  const details = [preview.businessName, preview.suburb].filter(Boolean);
  if (details.length === 0) return "Your photo ready for Facebook";
  return `Your photo branded with ${details.join(", ")} and a call to action`;
}

function previewImageCaption(preview: PreviewResult) {
  if (preview.hasLogo) return "Your photo with your logo watermark";
  if (preview.businessName || preview.suburb) {
    return "Your photo branded with your business details and a call to action";
  }
  return "Your photo, ready to post";
}

const PREVIEW_SAVE_PROMPT =
  "Enter your email to save these posts and get 5 free posts a month, no card needed.";
const PREVIEW_PAGE_TITLE =
  "Turn a Job Photo into a Facebook Post | SnapPost Pro";
const PREVIEW_PAGE_DESCRIPTION =
  "No account needed. Upload one job photo, add your business name and logo if you have them, pick a trade, and review a branded Facebook post with an AI caption. Sign up to keep it: 5 free posts a month, no card.";

function updateMetaContent(
  attribute: "name" | "property",
  value: string,
  content: string
) {
  const selector = `meta[${attribute}="${value}"]`;
  let element = document.head.querySelector<HTMLMetaElement>(selector);
  const created = !element;
  const previousContent = element?.content;

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, value);
    document.head.appendChild(element);
  }

  element.content = content;

  return () => {
    if (created) {
      element?.remove();
    } else if (element && previousContent !== undefined) {
      element.content = previousContent;
    }
  };
}

type ReadyImage = { name: string; dataUrl: string };

function parseLanding(value: string | null): Landing {
  return value === "contractors" || value === "hairdressers"
    ? value
    : undefined;
}

function previewPath(token?: string, landing?: Landing) {
  const search = new URLSearchParams();
  if (token) search.set("token", token);
  if (landing) search.set("landing", landing);
  const query = search.toString();
  return query ? `/preview?${query}` : "/preview";
}

function FilePicker({
  id,
  label,
  helper,
  valueName,
  error,
  reading,
  maxBytes,
  onPick,
}: {
  id: string;
  label: string;
  helper: string;
  valueName: string | null;
  error: string;
  reading: boolean;
  maxBytes: number;
  onPick: (file: File | null) => void | Promise<void>;
}) {
  const isPhoto = id === "preview-photo";

  return (
    <div
      className={
        isPhoto
          ? "rounded-3xl bg-[#1877f2] p-5 text-white shadow-lg shadow-[#1877f2]/20 sm:p-6"
          : "rounded-3xl bg-gradient-to-br from-[#1877f2] via-[#387fe8] to-[#7b5ce1] p-5 text-white shadow-lg shadow-[#1877f2]/20 sm:p-6"
      }
    >
      <div className="flex items-start gap-3">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-xl font-extrabold text-white ring-1 ring-white/30">
          {isPhoto ? "1" : "2"}
        </span>
        <div>
          <Label htmlFor={id} className="text-base font-extrabold text-white">
            {label}
          </Label>
          <p className="mt-1 text-sm leading-6 text-white/90">{helper}</p>
        </div>
      </div>
      <Input
        id={id}
        className="mt-5 h-14 cursor-pointer border-0 bg-white/95 text-sm font-semibold text-foreground shadow-sm file:mr-4 file:h-10 file:rounded-lg file:border-0 file:bg-[#1877f2] file:px-4 file:font-bold file:text-white hover:file:bg-[#166fe5]"
        type="file"
        accept="image/*"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={event => {
          const input = event.currentTarget;
          const picked = input.files?.[0] ?? null;
          void Promise.resolve(onPick(picked)).finally(() => {
            input.value = "";
          });
        }}
      />
      {reading ? (
        <p className="mt-3 text-sm font-bold text-white">Reading image…</p>
      ) : valueName ? (
        <p className="mt-3 text-sm font-bold text-white">
          <CheckCircle2 className="mr-1 inline h-4 w-4" /> {valueName}
        </p>
      ) : (
        <p className="mt-3 text-xs text-white/80">
          From your gallery · {Math.round(maxBytes / (1024 * 1024))} MB maximum
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="mt-3 rounded-xl bg-white px-3 py-2 text-sm font-semibold text-red-700"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default function FreePreview() {
  const { isAuthenticated, loading } = useAuth();
  const [, navigate] = useLocation();
  const initialSearch = new URLSearchParams(window.location.search);
  const [landing, setLanding] = useState<Landing>(() =>
    parseLanding(initialSearch.get("landing"))
  );
  const [token, setToken] = useState<string | null>(() =>
    initialSearch.get("token")
  );
  const [photo, setPhoto] = useState<ReadyImage | null>(null);
  const [logo, setLogo] = useState<ReadyImage | null>(null);
  const [photoError, setPhotoError] = useState("");
  const [logoError, setLogoError] = useState("");
  const [photoReading, setPhotoReading] = useState(false);
  const [logoReading, setLogoReading] = useState(false);
  const photoRead = useRef(0);
  const logoRead = useRef(0);
  const [businessName, setBusinessName] = useState("");
  const [suburb, setSuburb] = useState("");
  const [trade, setTrade] = useState(() =>
    landing === "hairdressers"
      ? "hair-salon"
      : landing === "contractors"
        ? "general-contractor"
        : ""
  );
  const [tone, setTone] = useState("");
  const [photoPermission, setPhotoPermission] = useState(false);
  const [formError, setFormError] = useState("");
  const [preview, setPreview] = useState<PreviewResult | null>(null);
  const [caption, setCaption] = useState("");
  const [email, setEmail] = useState("");
  const [sent, setSent] = useState(false);
  const [sentTo, setSentTo] = useState("");
  const [captionExpanded, setCaptionExpanded] = useState(false);
  const resultRef = useRef<HTMLElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);
  const [emailError, setEmailError] = useState("");
  const claimStarted = useRef(false);
  const registrationTracked = useRef(false);
  const [accountCreated] = useState(
    () => initialSearch.get("account_created") === "1"
  );

  useEffect(() => {
    const previousTitle = document.title;
    document.title = PREVIEW_PAGE_TITLE;
    const restoreDescription = updateMetaContent(
      "name",
      "description",
      PREVIEW_PAGE_DESCRIPTION
    );
    const restoreOgTitle = updateMetaContent(
      "property",
      "og:title",
      PREVIEW_PAGE_TITLE
    );
    const restoreOgDescription = updateMetaContent(
      "property",
      "og:description",
      PREVIEW_PAGE_DESCRIPTION
    );
    const restoreOgUrl = updateMetaContent(
      "property",
      "og:url",
      "https://snappostpro.com/preview"
    );

    return () => {
      document.title = previousTitle;
      restoreDescription();
      restoreOgTitle();
      restoreOgDescription();
      restoreOgUrl();
    };
  }, []);

  const storedPreview = trpc.preview.get.useQuery(
    { token: token ?? "invalid" },
    {
      enabled: Boolean(token) && !isAuthenticated && !preview,
      retry: false,
    }
  );

  useLayoutEffect(() => {
    if (!preview?.token) return;
    setCaptionExpanded(false);
    resultRef.current?.scrollIntoView({ block: "start" });
    resultHeadingRef.current?.focus({ preventScroll: true });
  }, [preview?.token]);

  useEffect(() => {
    if (storedPreview.data && token && !preview) {
      setPreview({ token, ...storedPreview.data });
      setCaption(storedPreview.data.caption);
    }
  }, [preview, storedPreview.data, token]);

  const createPreview = trpc.preview.create.useMutation({
    onSuccess: data => {
      const nextPreview = data as PreviewResult;
      setPreview(nextPreview);
      setCaption(nextPreview.caption);
      setToken(nextPreview.token);
      window.history.replaceState(
        {},
        "",
        previewPath(nextPreview.token, landing)
      );
      trackMetaCustomEvent("FreePreviewCreated", {
        ...(landing ? { landing_page: landing } : {}),
      });
      trackGoogleAnalyticsEvent("free_preview_created", {
        ...(landing ? { landing_page: landing } : {}),
      });
    },
    onError: error => {
      setFormError(error.message);
      if (error.message.toLowerCase().includes("logo")) {
        setLogoError(error.message);
      } else if (
        error.message.includes("photo") ||
        error.message.includes("isn't supported")
      ) {
        setPhotoError(error.message);
      }
    },
  });

  const updateCaption = trpc.preview.updateCaption.useMutation({
    onError: error => setEmailError(error.message),
  });

  const requestLink = trpc.auth.requestSignInLink.useMutation({
    onSuccess: () => {
      trackMetaEvent("Lead", {
        lead_type: "preview_saved",
        ...(landing ? { landing_page: landing } : {}),
      });
      trackGoogleAnalyticsEvent("generate_lead", {
        lead_type: "preview_saved",
        ...(landing ? { landing_page: landing } : {}),
      });
      trackGoogleAnalyticsEvent("sign_up_start", {
        method: "magic_link",
        lead_type: "preview_saved",
        ...(landing ? { landing_page: landing } : {}),
      });
      setSent(true);
    },
    onError: error => setEmailError(error.message),
  });

  const utils = trpc.useUtils();
  const claim = trpc.preview.claim.useMutation({
    onSuccess: () => {
      void utils.account.overview.invalidate();
    },
  });

  useEffect(() => {
    const search = window.location.search;
    if (!isShareLanding(search)) return;
    if (loading) return;
    if (isAuthenticated) {
      const destination = signedInShareDestination(search);
      if (destination) window.location.replace(destination);
      return;
    }
    let cancelled = false;
    void (async () => {
      const file = await consumeSharedPhoto(search);
      if (cancelled) return;
      stripShareParamsFromLocation();
      if (!file) return;
      acceptPickedPhoto(file, MAX_PHOTO_BYTES);
      const ticket = ++photoRead.current;
      setPhotoReading(true);
      const ready = await readPreviewImage(file, {
        kind: "photo",
        maxBytes: MAX_PHOTO_BYTES,
      });
      if (cancelled || photoRead.current !== ticket) return;
      setPhotoReading(false);
      if (!ready.ok) {
        setPhoto(null);
        setPhotoError(ready.message);
        return;
      }
      setPhotoError("");
      setPhoto(ready);
    })();
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, loading]);

  useEffect(() => {
    if (!token) {
      claimStarted.current = false;
      return;
    }
    if (
      !loading &&
      isAuthenticated &&
      !claimStarted.current &&
      !claim.isPending
    ) {
      claimStarted.current = true;
      claim.mutate({ token });
    }
  }, [claim, isAuthenticated, loading, token]);

  useEffect(() => {
    const postId = claim.data?.postId;
    if (!isAuthenticated || preview || !postId) return;
    try {
      window.sessionStorage.setItem(PENDING_POST_STORAGE_KEY, String(postId));
    } catch {
      // The post id is still in the dashboard URL when storage is blocked.
    }
    navigate(`/dashboard?post=${postId}`);
  }, [claim.data, isAuthenticated, navigate, preview]);

  useEffect(() => {
    if (accountCreated && !registrationTracked.current) {
      registrationTracked.current = true;
      trackMetaEvent(
        "CompleteRegistration",
        landing ? { landing_page: landing } : undefined
      );
      trackGoogleAnalyticsEvent("sign_up", {
        method: "magic_link",
        ...(landing ? { landing_page: landing } : {}),
      });
      const params = new URLSearchParams(window.location.search);
      params.delete("account_created");
      const query = params.toString();
      window.history.replaceState(
        {},
        "",
        query ? `/preview?${query}` : "/preview"
      );
    }
  }, [accountCreated, landing]);

  const makePreview = async (event: React.FormEvent) => {
    event.preventDefault();
    setFormError("");
    if (photoReading || logoReading) {
      setFormError("Still reading your photo. Try again in a moment.");
      return;
    }
    if (!photo) {
      setFormError(
        photoError || "Add a photo to create your Facebook-post preview."
      );
      return;
    }
    if (!photoPermission) {
      setFormError(
        "Confirm you have permission to use this photo before continuing."
      );
      return;
    }
    createPreview.mutate({
      image: photo.dataUrl,
      logo: logo?.dataUrl,
      trade: trade.trim() || undefined,
      tone: tone.trim() || undefined,
      businessName: businessName.trim() || undefined,
      suburb: suburb.trim() || undefined,
      landing,
    });
  };

  const storePickedImage = async (
    file: File | null,
    maxBytes: number,
    tooBig: string,
    setImage: (image: ReadyImage | null) => void,
    setError: (message: string) => void,
    setReading: (reading: boolean) => void,
    ticket: { current: number },
    kind: "photo" | "logo"
  ) => {
    setError("");
    if (!file) {
      setImage(null);
      return;
    }
    const current = ++ticket.current;
    setReading(true);
    const ready = await readPreviewImage(file, { kind, maxBytes });
    if (ticket.current !== current) return;
    setReading(false);
    if (!ready.ok) {
      setImage(null);
      setError(ready.message || tooBig);
      return;
    }
    setImage(ready);
  };

  const savePreview = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!preview || !token) return;
    setEmailError("");
    const address = email.trim();
    setSentTo(address);
    try {
      if (caption.trim() !== preview.caption.trim()) {
        await updateCaption.mutateAsync({ token, caption: caption.trim() });
      }
      await requestLink.mutateAsync({
        email: address,
        origin: window.location.origin,
        next: withCampaignParams(previewReturnPath(token, landing)),
        previewToken: token,
        referralCode: captureReferralCode(),
      });
    } catch {
      // Each mutation supplies the visitor-safe error message above.
    }
  };

  const startAgain = () => {
    setToken(null);
    setPreview(null);
    setCaption("");
    setPhoto(null);
    setLogo(null);
    setPhotoError("");
    setLogoError("");
    setPhotoReading(false);
    setLogoReading(false);
    setBusinessName("");
    setSuburb("");
    setPhotoPermission(false);
    setFormError("");
    setSent(false);
    setSentTo("");
    setEmailError("");
    claimStarted.current = false;
    window.history.replaceState({}, "", previewPath(undefined, landing));
  };

  if (!loading && isAuthenticated && token && !preview) {
    return (
      <div className="flex min-h-screen flex-col bg-muted/20">
        <SiteHeader />
        {claim.isError && <BrandSetupGate />}
        <main className="container flex flex-1 items-center justify-center py-12">
          <section className="w-full max-w-xl rounded-3xl border border-border bg-card p-7 text-center shadow-sm sm:p-10">
            {claim.isError ? (
              <>
                <h1 className="font-display text-3xl font-bold">
                  This preview is not available
                </h1>
                <p className="mt-3 text-muted-foreground">
                  {claim.error.message}
                </p>
                <Button
                  size="lg"
                  className="mt-7 gap-2 px-8 py-6 text-base font-bold"
                  onClick={startAgain}
                >
                  Create a new preview
                </Button>
              </>
            ) : (
              <>
                <Loader2 className="mx-auto h-9 w-9 animate-spin text-primary" />
                <h1 className="mt-5 font-display text-3xl font-bold">
                  Saving your preview
                </h1>
                <p className="mt-3 text-muted-foreground">
                  We are adding your branded image and caption to your
                  dashboard.
                </p>
              </>
            )}
          </section>
        </main>
        <SiteFooter />
      </div>
    );
  }

  const loadingPreview = Boolean(token) && storedPreview.isLoading && !preview;

  return (
    <div className="flex min-h-screen flex-col bg-muted/20 text-foreground">
      <SiteHeader />
      <BrandSetupGate
        suggestion={
          preview
            ? {
                businessName: preview.businessName,
                suburb: preview.suburb,
              }
            : null
        }
      />
      <main className="flex-1">
        {accountCreated && !preview && (
          <section className="border-b border-emerald-200 bg-emerald-50">
            <div className="container max-w-3xl py-4 text-center text-emerald-950">
              <p className="font-bold">Your 5 free posts a month are ready.</p>
              <p className="mt-1 text-sm text-emerald-900">
                Add a photo of your work now to create your first branded
                Facebook post.
              </p>
            </div>
          </section>
        )}
        <section
          className={
            preview
              ? "hidden border-b border-border/60 bg-background md:block"
              : "border-b border-border/60 bg-background"
          }
        >
          <div className="container max-w-3xl pb-5 pt-10 sm:pb-7 sm:pt-14">
            <div className="mx-auto max-w-2xl text-center">
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-3 py-1 text-xs font-semibold text-primary">
                <Sparkles className="h-3.5 w-3.5" /> Free branded Facebook-post
                preview
              </span>
              <h1 className="font-display mt-4 text-3xl font-extrabold sm:text-5xl">
                Turn a job photo into a branded Facebook post.
              </h1>
              <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
                No account needed to try it. Upload one photo, add your business
                name and logo if you have them, and pick your trade. Then sign
                up to keep the post: 5 free posts a month, no card.
              </p>
            </div>
          </div>
        </section>

        <section
          className={`container max-w-3xl ${preview ? "py-3 md:py-12" : "py-8 sm:py-12"}`}
        >
          {loadingPreview ? (
            <div className="flex min-h-64 items-center justify-center rounded-3xl border bg-card">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
            </div>
          ) : storedPreview.isError && token && !preview ? (
            <div className="rounded-3xl border border-amber-200 bg-amber-50 p-7 text-center text-amber-950">
              <h2 className="font-display text-2xl font-bold">
                This preview has expired
              </h2>
              <p className="mt-2 text-sm text-amber-900">
                Free previews are saved for 24 hours. Create a new one to
                continue.
              </p>
              <Button className="mt-5" onClick={startAgain}>
                Create a new preview
              </Button>
            </div>
          ) : preview ? (
            <article
              ref={resultRef}
              id="preview-result"
              className="scroll-mt-[calc(var(--cookie-offset,0px)+4.5rem)]"
            >
              <h2
                ref={resultHeadingRef}
                tabIndex={-1}
                className="font-display text-lg font-bold outline-none"
              >
                Your post
              </h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Nothing is posted to Facebook.
              </p>
              <img
                src={preview.brandedImageUrl}
                alt={
                  preview.hasWatermark
                    ? `${previewImageAlt(preview)}. Marked ${PREVIEW_MARK}`
                    : previewImageAlt(preview)
                }
                className="-mx-4 mt-3 aspect-square w-[calc(100%+2rem)] max-w-none bg-white object-cover md:mx-0 md:w-full md:rounded-xl"
              />
              <p className="mt-2 hidden text-xs font-semibold text-muted-foreground md:block">
                {preview.hasWatermark
                  ? `Marked “${PREVIEW_MARK}”. Free posts keep this mark until you upgrade.`
                  : previewImageCaption(preview)}
              </p>

              <div className="mt-3">
                {isAuthenticated ? (
                  claim.isError ? (
                    <p className="text-sm text-destructive">
                      {claim.error.message}
                    </p>
                  ) : claim.data?.postId ? (
                    <Link
                      href={`/dashboard?post=${claim.data.postId}`}
                      className="block w-full"
                    >
                      <Button
                        size="lg"
                        className="w-full gap-2 py-6 text-base font-bold"
                        onClick={() => {
                          try {
                            window.sessionStorage.setItem(
                              PENDING_POST_STORAGE_KEY,
                              String(claim.data?.postId)
                            );
                          } catch {
                            // The post id is in the link.
                          }
                        }}
                      >
                        Review and post this <ArrowRight className="h-5 w-5" />
                      </Button>
                    </Link>
                  ) : (
                    <p className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Loader2 className="h-4 w-4 animate-spin" /> Saving this
                      post to your account…
                    </p>
                  )
                ) : (
                  <section
                    className={`rounded-3xl border-2 p-4 shadow-sm sm:p-6 ${
                      sent
                        ? "border-emerald-300 bg-emerald-50"
                        : "border-primary/40 bg-primary/5"
                    }`}
                    aria-labelledby="preview-save-heading"
                  >
                    {sent ? (
                      <div role="status">
                        <div className="flex items-start gap-3">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                            <Mail className="h-5 w-5" aria-hidden="true" />
                          </span>
                          <div>
                            <h3
                              id="preview-save-heading"
                              className="font-display text-xl font-extrabold leading-snug text-emerald-950 sm:text-2xl"
                            >
                              Check your email
                            </h3>
                            <p className="mt-2 text-sm leading-6 text-emerald-950">
                              We sent a secure access link to{" "}
                              <span className="font-bold break-words">
                                {sentTo}
                              </span>
                              . Open it to save these posts on your Free
                              account. The link stays active for{" "}
                              {ACCESS_LINK_LIFETIME_LABEL}, and you can open it
                              more than once.
                            </p>
                            <p className="mt-2 text-sm leading-6 text-emerald-900">
                              Your 5 free posts a month are waiting. No card needed.
                              Nothing is posted to Facebook until you choose to
                              publish.
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          className="mt-4 text-sm font-semibold text-emerald-950 underline underline-offset-4"
                          onClick={() => {
                            setSent(false);
                            setEmailError("");
                          }}
                        >
                          Use a different email
                        </button>
                      </div>
                    ) : (
                      <form id="preview-save" onSubmit={savePreview}>
                        <h3
                          id="preview-save-heading"
                          className="font-display text-xl font-extrabold leading-snug sm:text-2xl"
                        >
                          {PREVIEW_SAVE_PROMPT}
                        </h3>
                        <p className="mt-2 text-sm leading-6 text-muted-foreground">
                          We'll email a secure access link. Open it to create
                          your Free account, or sign in, and save this preview.
                          No password and no card.
                        </p>
                        <Label
                          htmlFor="preview-email"
                          className="mt-4 block text-sm font-bold"
                        >
                          Email
                        </Label>
                        <Input
                          id="preview-email"
                          type="email"
                          name="email"
                          autoComplete="email"
                          autoCapitalize="none"
                          autoCorrect="off"
                          spellCheck={false}
                          inputMode="email"
                          enterKeyHint="send"
                          required
                          value={email}
                          onChange={event => setEmail(event.target.value)}
                          placeholder="you@yourbusiness.com"
                          className="mt-2 h-12 bg-background text-base md:text-base"
                        />
                        {emailError && (
                          <p className="mt-2 text-sm text-destructive">
                            {emailError}
                          </p>
                        )}
                        <Button
                          type="submit"
                          size="lg"
                          className="mt-3 h-12 w-full gap-2 text-base font-bold"
                          disabled={
                            requestLink.isPending || updateCaption.isPending
                          }
                        >
                          {requestLink.isPending || updateCaption.isPending ? (
                            <>
                              <Loader2 className="h-5 w-5 animate-spin" />{" "}
                              Sending your access link…
                            </>
                          ) : (
                            <>
                              Email my free access link{" "}
                              <ArrowRight className="h-5 w-5" />
                            </>
                          )}
                        </Button>
                      </form>
                    )}
                    {token && preview.hasWatermark && (
                      <a
                        href={watermarkedPreviewDownloadPath(token)}
                        download="snappost-preview.jpg"
                        className="mt-3 flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 text-center text-sm font-bold text-foreground"
                      >
                        <Download
                          className="h-4 w-4 shrink-0"
                          aria-hidden="true"
                        />
                        Download preview with the SnapPost mark
                      </a>
                    )}
                  </section>
                )}
                <button
                  type="button"
                  className="mt-3 block text-sm font-semibold text-muted-foreground underline underline-offset-4 hover:text-foreground"
                  onClick={startAgain}
                >
                  Create a different preview
                </button>
              </div>

              <div className="mt-3">
                <p
                  className={`whitespace-pre-wrap text-sm leading-5 md:hidden ${captionExpanded ? "" : "line-clamp-3"}`}
                >
                  {caption}
                </p>
                <button
                  type="button"
                  className="mt-1 text-sm font-semibold text-primary md:hidden"
                  aria-expanded={captionExpanded}
                  onClick={() => setCaptionExpanded(open => !open)}
                >
                  {captionExpanded ? "Show less" : "Show more"}
                </button>
                <div className={captionExpanded ? "mt-3" : "hidden md:block"}>
                  <Label
                    htmlFor="preview-caption"
                    className="text-sm font-bold"
                  >
                    Caption
                  </Label>
                  <Textarea
                    id="preview-caption"
                    value={caption}
                    onChange={event => setCaption(event.target.value)}
                    rows={6}
                    className="mt-2 resize-y"
                  />
                  <p className="mt-2 hidden text-xs leading-5 text-muted-foreground md:block">
                    You can edit this now or later. You choose whether to
                    publish.
                  </p>
                </div>
              </div>
            </article>
          ) : (
            <section className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                  <ImagePlus className="h-6 w-6" />
                </span>
                <div>
                  <h2 className="font-display text-2xl font-bold">
                    Try it with one job photo
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    See the branded post and caption before you sign up. 5 free
                    posts a month when you do, no card required.
                  </p>
                </div>
              </div>
              <form onSubmit={makePreview} className="mt-7 space-y-6">
                <FilePicker
                  id="preview-photo"
                  label="Upload a photo of your work"
                  helper="Your completed job, product, salon or result. You will see it branded before email."
                  valueName={photo?.name ?? null}
                  error={photoError}
                  reading={photoReading}
                  maxBytes={MAX_PHOTO_BYTES}
                  onPick={file =>
                    void storePickedImage(
                      file,
                      MAX_PHOTO_BYTES,
                      "Use a photo under 8 MB.",
                      setPhoto,
                      setPhotoError,
                      setPhotoReading,
                      photoRead,
                      "photo"
                    )
                  }
                />
                <FilePicker
                  id="preview-logo"
                  label="Add your logo (optional)"
                  helper="Have a logo? We add it in the lower-right. No logo? Add your business name and city below."
                  valueName={logo?.name ?? null}
                  error={logoError}
                  reading={logoReading}
                  maxBytes={MAX_LOGO_BYTES}
                  onPick={file =>
                    void storePickedImage(
                      file,
                      MAX_LOGO_BYTES,
                      "Use a logo under 2 MB.",
                      setLogo,
                      setLogoError,
                      setLogoReading,
                      logoRead,
                      "logo"
                    )
                  }
                />
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="preview-business-name">
                      Business name{" "}
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </Label>
                    <Input
                      id="preview-business-name"
                      value={businessName}
                      onChange={event => setBusinessName(event.target.value)}
                      maxLength={PREVIEW_BUSINESS_NAME_MAX}
                      placeholder="e.g. Northside Decks"
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="preview-suburb">
                      City or suburb{" "}
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </Label>
                    <Input
                      id="preview-suburb"
                      value={suburb}
                      onChange={event => setSuburb(event.target.value)}
                      maxLength={PREVIEW_SUBURB_MAX}
                      placeholder="e.g. Austin"
                      className="mt-2"
                    />
                  </div>
                </div>
                <p className="-mt-2 text-sm leading-6 text-muted-foreground">
                  If you skip the logo, your business name and city appear on
                  the preview with "Call us for a free quote". Blank fields stay
                  blank. Your caption uses the same details.
                </p>
                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="preview-trade">
                      Trade{" "}
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </Label>
                    <select
                      id="preview-trade"
                      value={trade}
                      onChange={event => setTrade(event.target.value)}
                      className="mt-2 h-12 w-full rounded-md border border-input bg-transparent px-3 text-base shadow-xs outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50"
                    >
                      <option value="">Choose a trade</option>
                      {PREVIEW_TRADE_GROUPS.map(group => (
                        <optgroup key={group} label={group}>
                          {PREVIEW_TRADES.filter(
                            item => item.group === group
                          ).map(item => (
                            <option key={item.id} value={item.id}>
                              {item.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>
                  <div>
                    <Label htmlFor="preview-tone">
                      Caption tone{" "}
                      <span className="font-normal text-muted-foreground">
                        (optional)
                      </span>
                    </Label>
                    <Input
                      id="preview-tone"
                      value={tone}
                      onChange={event => setTone(event.target.value)}
                      placeholder="e.g. Friendly and professional"
                      className="mt-2"
                    />
                  </div>
                </div>
                <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-muted/20 p-4 text-sm leading-6">
                  <Checkbox
                    checked={photoPermission}
                    onCheckedChange={checked =>
                      setPhotoPermission(checked === true)
                    }
                    aria-label="Confirm photo permission"
                  />
                  <span>
                    I own this photo or have permission to use and publish it. I
                    will not upload customer, patient or client-identifying
                    information without appropriate consent.
                  </span>
                </label>
                {formError && (
                  <p className="text-sm text-destructive">{formError}</p>
                )}
                <Button
                  type="submit"
                  size="lg"
                  className="w-full gap-2 bg-[#1877f2] py-7 text-base font-extrabold text-white shadow-lg shadow-[#1877f2]/25 hover:bg-[#166fe5] sm:w-auto sm:px-8"
                  disabled={createPreview.isPending}
                >
                  {createPreview.isPending ? (
                    <>
                      <Loader2 className="h-5 w-5 animate-spin" /> Creating your
                      preview…
                    </>
                  ) : (
                    <>
                      Create my free branded post preview{" "}
                      <Sparkles className="h-5 w-5" />
                    </>
                  )}
                </Button>
                <p className="text-center text-xs leading-5 text-muted-foreground sm:text-left">
                  See the result before email. The preview uses the free-plan{" "}
                  {PREVIEW_MARK} mark. Nothing is posted to Facebook.
                </p>
              </form>
            </section>
          )}
        </section>
      </main>
      <div className={preview ? "hidden md:block" : undefined}>
        <SiteFooter />
      </div>
    </div>
  );
}
