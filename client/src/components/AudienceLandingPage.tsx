import BeforeAfterCaptionProof from "@/components/BeforeAfterCaptionProof";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useAuth } from "@/_core/hooks/useAuth";
import { withCampaignParams } from "@/lib/campaignParams";
import { trackGoogleAnalyticsEvent } from "@/lib/googleAnalytics";
import { useTradePageMetadata } from "@/lib/pageSeo";
import { FREE_OFFER_LABEL } from "@shared/const";
import type { AudienceLandingPage as AudiencePage } from "@shared/audienceLandingPages";
import { ArrowRight, Check, ImagePlus, PenLine, Stamp } from "lucide-react";
import type { ComponentType } from "react";

const STEP_ICONS = [ImagePlus, Stamp, PenLine] as const;

type AudienceProof = {
  originalImageUrl: string;
  brandedImageUrl: string;
  originalAlt: string;
  brandedAlt: string;
  showLogoOverlay?: boolean;
};

type AudienceLandingPageProps = {
  page: AudiencePage;
  proof?: AudienceProof;
};

function StepIcon({
  icon: Icon,
}: {
  icon: ComponentType<{ className?: string }>;
}) {
  return <Icon className="h-5 w-5" />;
}

export default function AudienceLandingPage({
  page,
  proof,
}: AudienceLandingPageProps) {
  const { isAuthenticated } = useAuth();
  useTradePageMetadata(page);
  const previewHref = withCampaignParams("/preview");
  const primaryHref = isAuthenticated
    ? "/dashboard"
    : page.id === "salons"
      ? "/free-post"
      : previewHref;
  const ctaLabel = isAuthenticated
    ? "Go to dashboard"
    : page.id === "salons"
      ? "Get my first post made free"
      : "Create my free post preview";

  const trackFreeStart = () => {
    if (isAuthenticated) return;
    trackGoogleAnalyticsEvent("free_start_cta_clicked", {
      landing_page: page.id,
    });
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-border/60">
          <div
            className="pointer-events-none absolute inset-0 -z-10 opacity-50"
            style={{
              backgroundImage:
                "radial-gradient(55% 55% at 14% 0%, oklch(0.49 0.18 277 / 0.16), transparent), radial-gradient(48% 52% at 92% 14%, oklch(0.74 0.15 70 / 0.16), transparent)",
            }}
          />
          <div className="container grid gap-8 py-8 md:grid-cols-2 md:items-start md:gap-10 md:py-12">
            <div className="max-w-xl">
              <p className="text-sm font-semibold text-primary">{page.eyebrow}</p>
              <h1 className="font-display mt-3 text-4xl font-extrabold leading-[1.05] sm:text-5xl">
                {page.h1}
              </h1>
              <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg sm:leading-8">
                {page.intro}
              </p>
              <div className="mt-6">
                <a href={primaryHref} onClick={trackFreeStart} className="flex">
                  <Button
                    size="lg"
                    className="h-auto w-full whitespace-normal px-4 py-4 text-left text-sm font-bold leading-snug sm:w-auto sm:px-6 sm:py-5 sm:text-base"
                  >
                    {ctaLabel} <ArrowRight className="h-5 w-5" />
                  </Button>
                </a>
              </div>
              <p className="mt-3 text-sm font-medium text-muted-foreground">
                {page.id === "salons"
                  ? "Send one client photo you have permission to use. We make your first branded post free, no card and no account. Nothing is published without your approval."
                  : `${FREE_OFFER_LABEL}. No card required. See the post first, then sign up to save it.`}
              </p>
            </div>
            {proof ? (
              <BeforeAfterCaptionProof
                originalImageUrl={proof.originalImageUrl}
                brandedImageUrl={proof.brandedImageUrl}
                originalAlt={proof.originalAlt}
                brandedAlt={proof.brandedAlt}
                caption={page.proofCaption}
                hashtags={page.proofHashtags}
                showLogoOverlay={proof.showLogoOverlay}
              />
            ) : (
              <ExamplePostCard
                title={page.examples[0]?.title ?? "Example post"}
                caption={page.proofCaption}
                hashtags={page.proofHashtags}
                note="Example caption for a photo of your own finished work. SnapPost Pro writes it for you to edit. This is not a customer post."
              />
            )}
          </div>
        </section>

        <section className="border-b border-border/60 py-16 md:py-20">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                {page.stepsHeading}
              </h2>
            </div>
            <ol className="mt-12 grid gap-5 md:grid-cols-3">
              {page.steps.map((step, index) => {
                const Icon = STEP_ICONS[index] ?? ImagePlus;
                return (
                  <li
                    key={step.title}
                    className="rounded-2xl border border-border bg-card p-6"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-display text-sm font-bold text-primary">
                        Step {index + 1}
                      </span>
                      <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <StepIcon icon={Icon} />
                      </span>
                    </div>
                    <h3 className="mt-6 text-lg font-bold">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">
                      {step.description}
                    </p>
                  </li>
                );
              })}
            </ol>
          </div>
        </section>

        <section className="border-b border-border/60 bg-muted/20 py-16 md:py-20">
          <div className="container">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                {page.exampleHeading}
              </h2>
              <p className="mt-4 text-base leading-7 text-muted-foreground">
                {page.exampleIntro}
              </p>
            </div>
            <div className="mt-12 grid gap-5 lg:grid-cols-3">
              {page.examples.map(example => (
                <article
                  key={example.title}
                  className="flex flex-col rounded-2xl border border-border bg-card p-6"
                >
                  <h3 className="text-lg font-bold">{example.title}</h3>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">
                    <span className="font-semibold text-foreground">
                      Photo to use.{" "}
                    </span>
                    {example.photo}
                  </p>
                  <div className="mt-4 flex-1 rounded-xl border border-primary/15 bg-primary/5 p-4">
                    <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
                      Example caption
                    </p>
                    <p className="mt-2 text-sm leading-6">{example.caption}</p>
                    <p className="mt-3 text-xs font-semibold text-primary">
                      {example.hashtags}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="border-b border-border/60 py-16 md:py-20">
          <div className="container max-w-3xl">
            <div className="rounded-3xl border border-primary/20 bg-primary/5 p-6 sm:p-8">
              <h2 className="font-display text-3xl font-bold">
                Done for you, or do it yourself
              </h2>
              <p className="mt-3 text-base leading-7 text-muted-foreground">
                Facebook done for you is NZ$99/mo (US$59/mo) for 8 posts a
                month. Facebook plus Instagram is NZ$149/mo (US$89/mo) for 12
                posts a month, with Instagram publishing added when Meta
                approves it. Month to month, cancel any time. Prefer to do it
                yourself? DIY starts with 5 free posts a month, no card, then
                Starter NZ$35/mo (US$19/mo) or Pro NZ$54/mo (US$29/mo).
              </p>
              <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {[
                  "First post made free, no card",
                  "NZ$99/mo Facebook, 8 posts",
                  "NZ$149/mo Facebook plus Instagram, 12 posts",
                  "You approve every post",
                ].map(item => (
                  <li key={item} className="flex items-start gap-3 text-sm">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
              <a
                href={primaryHref}
                onClick={trackFreeStart}
                className="mt-6 inline-flex"
              >
                <Button size="lg" className="gap-2 px-7 py-6 text-base font-bold">
                  {ctaLabel} <ArrowRight className="h-5 w-5" />
                </Button>
              </a>
            </div>
          </div>
        </section>

        <section id="faq" className="py-16 md:py-20">
          <div className="container max-w-3xl">
            <h2 className="font-display text-center text-3xl font-bold sm:text-4xl">
              Common questions
            </h2>
            <Accordion type="single" collapsible className="mt-10">
              {page.faqs.map(faq => (
                <AccordionItem key={faq.question} value={faq.question}>
                  <AccordionTrigger className="text-left">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="border-t border-border/60 bg-muted/20 py-16 md:py-20">
          <div className="container">
            <div className="mx-auto max-w-3xl rounded-3xl bg-primary px-7 py-12 text-center text-primary-foreground shadow-xl sm:px-12">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                {page.closingHeading}
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-7 opacity-90">
                {page.closingBody}
              </p>
              <a
                href={primaryHref}
                onClick={trackFreeStart}
                className="mt-8 inline-flex"
              >
                <Button
                  size="lg"
                  variant="secondary"
                  className="gap-2 px-8 py-6 text-base font-bold"
                >
                  {ctaLabel} <ArrowRight className="h-5 w-5" />
                </Button>
              </a>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

function ExamplePostCard({
  title,
  caption,
  hashtags,
  note,
}: {
  title: string;
  caption: string;
  hashtags: string;
  note: string;
}) {
  return (
    <figure className="overflow-hidden rounded-3xl border border-border bg-card p-6 shadow-xl shadow-primary/10 sm:p-7">
      <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
        Example post
      </p>
      <h2 className="mt-3 text-2xl font-bold">{title}</h2>
      <div className="mt-5 rounded-xl border border-primary/15 bg-background p-4">
        <p className="text-xs font-bold uppercase tracking-[0.12em] text-primary">
          Example caption
        </p>
        <p className="mt-2 text-sm leading-6">{caption}</p>
        <p className="mt-3 text-xs font-semibold text-primary">{hashtags}</p>
      </div>
      <figcaption className="pt-4 text-xs leading-5 text-muted-foreground">
        {note}
      </figcaption>
    </figure>
  );
}
