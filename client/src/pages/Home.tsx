import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import OfferBanner from "@/components/OfferBanner";
import PricingCards from "@/components/PricingCards";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import ResultsFirstHero from "@/components/ResultsFirstHero";
import SiteFeatures from "@/components/SiteFeatures";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { AUDIENCE_LANDING_NAV } from "@shared/audienceLandingPages";
import { FREE_OFFER_LABEL } from "@shared/const";
import { TRADE_LANDING_NAV } from "@shared/tradeLandingNav";
import { Sparkles, ArrowRight, Check } from "lucide-react";
import { Link } from "wouter";

const FREE_START_FEATURES = [
  "5 Facebook posts every month",
  "No card required",
  "SnapPost Pro-written captions to review",
  "Logo optional",
  "Small Made with SnapPost mark on free images",
  "Connect or create one Facebook Page when you are ready to publish",
] as const;

const PROOF_POST_TIPS: ReadonlyArray<{
  title: string;
  body: string;
  example?: string;
}> = [
  {
    title: "Before-and-after shots",
    body: "Show the starting point and the finished result in the same post. The change is the proof.",
  },
  {
    title: "The owner in frame",
    body: "Stand with the finished work so people see the person who did the job.",
  },
  {
    title: "A specific caption",
    body: "Name the town, the job type, and the result.",
    example: "Kitchen repaint in Maplewood, finished in three days.",
  },
];

const LOCAL_BUSINESS_CATEGORIES = [
  {
    title: "Trades & Home Services",
    examples:
      "Builders, painters, landscapers, gardeners, cleaners, window cleaners and car detailers.",
  },
  {
    title: "Food & Hospitality",
    examples:
      "Cafés, coffee shops, restaurants, bistros, food trucks, bakeries, cake designers and specialty food stores.",
  },
  {
    title: "Beauty, Wellness & Fitness",
    examples:
      "Hair salons, stylists, barbers, nails, lashes, skincare, tattoo, massage, personal training, yoga, Pilates and dance.",
  },
  {
    title: "Retail & Creative Businesses",
    examples:
      "Boutiques, clothing and vintage stores, florists, artisan makers, craft businesses, photographers, interior designers and home stagers.",
  },
  {
    title: "Property, Events & Local Services",
    examples:
      "Real estate, property management, Airbnb hosting, home organising, event planning, wedding coordination and driving instruction.",
  },
  {
    title: "Pet, Care & Professional Services",
    examples:
      "Dog grooming, pet businesses, boarding, daycares, training, local clinics and independent care providers.",
  },
];

const FAQS = [
  {
    q: "Do I need design or writing skills?",
    a: "No. SnapPost Pro writes the caption. Upload a photo, add a logo only if you have one, then review your draft.",
  },
  {
    q: "What do I need to post to Facebook?",
    a: "Create your draft first. When you are ready to publish, connect one Facebook Page or follow the steps to create one.",
  },
  {
    q: "Can I edit the caption before posting?",
    a: "Yes. Every caption is editable. Tweak it, then publish or save it as a draft.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. Manage or cancel your subscription anytime from your dashboard billing portal.",
  },
  {
    q: "Which plan should I choose?",
    a: "The free plan is 5 posts every month, with a small Made with SnapPost mark and no card. Starter ($19/mo) suits solo operators posting a few times a week. Pro ($29/mo) provides 300 posts/month for higher-volume posting. Paid plans have no SnapPost mark. Founding 100 is Pro free for 3 months, then the free plan unless you subscribe.",
  },
];

export default function Home() {
  const { isAuthenticated } = useAuth();
  const primaryCta = isAuthenticated ? "/dashboard" : "/preview";
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const subscribe = trpc.contact.subscribe.useMutation({
    onSuccess: () => {
      toast.success("You're in! Weekly tips are on the way.");
      setNewsletterEmail("");
    },
    onError: () =>
      toast.error("Couldn't subscribe right now. Please try again."),
  });

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <OfferBanner />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div
          className="pointer-events-none absolute inset-0 -z-10 opacity-[0.4]"
          style={{
            backgroundImage:
              "radial-gradient(60% 50% at 20% 0%, oklch(0.49 0.18 277 / 0.18), transparent), radial-gradient(50% 50% at 90% 10%, oklch(0.74 0.15 70 / 0.14), transparent)",
          }}
        />
        <div className="container pb-3 pt-4 sm:pb-3 sm:pt-5 md:pb-3 md:pt-6">
          <p className="font-display mx-auto mb-4 max-w-3xl rounded-2xl border border-primary/20 bg-primary/5 px-4 py-3 text-center text-xl font-bold leading-tight text-foreground sm:px-6 sm:text-2xl">
            Customers can spot stock and AI images. Your real job photos win the
            job.
          </p>
          <div className="mx-auto grid max-w-[90rem] items-start gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(22rem,0.8fr)] xl:gap-6">
            <ResultsFirstHero freeStartFeatures={FREE_START_FEATURES} />

            <div className="mx-auto w-full max-w-xl text-center xl:mx-0 xl:max-w-none xl:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground xl:w-fit">
                <Sparkles className="h-3.5 w-3.5 text-primary" /> Photo-to-post
                for local businesses
              </span>
              <h1 className="font-display mt-3 space-y-0.5 text-left text-3xl font-extrabold leading-[1] sm:text-4xl md:text-5xl">
                {[
                  "Buy back your time",
                  "Post your work faster",
                  "Free forever",
                  "5 posts a month",
                  "No card required",
                ].map(line => (
                  <span key={line} className="flex items-center gap-3">
                    <Check className="h-8 w-8 shrink-0 stroke-[3] text-emerald-500 sm:h-10 sm:w-10" />
                    <span>{line}</span>
                  </span>
                ))}
              </h1>
              <p className="mx-auto mt-3 max-w-md text-base text-muted-foreground xl:mx-0">
                Upload a real photo and see your post before email. Add a logo
                if you have one. Connect a Facebook Page only when you are ready
                to publish.
              </p>
              <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm font-semibold text-foreground xl:justify-start">
                <span>Upload a photo</span>
                <span className="text-primary" aria-hidden="true">
                  →
                </span>
                <span>Add a logo if you have one</span>
                <span className="text-primary" aria-hidden="true">
                  →
                </span>
                <span>Review caption</span>
                <span className="text-primary" aria-hidden="true">
                  →
                </span>
                <span>Publish</span>
              </p>
              <div className="mt-4">
                {isAuthenticated ? (
                  <Link href="/dashboard">
                    <Button
                      size="lg"
                      className="gap-2 w-full sm:w-auto px-8 py-6 text-base font-semibold"
                    >
                      Go to dashboard <ArrowRight className="h-5 w-5" />
                    </Button>
                  </Link>
                ) : (
                  <a href={primaryCta}>
                    <Button
                      size="lg"
                      className="gap-2 w-full sm:w-auto px-8 py-6 text-base font-semibold"
                    >
                      Create my free post preview{" "}
                      <ArrowRight className="h-5 w-5 text-emerald-300" />
                    </Button>
                  </a>
                )}
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                5 posts a month · No card required · Logo optional · Connect a
                Facebook Page when you are ready to publish
              </p>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="proof-post-heading"
        className="border-t border-border/60 py-3"
      >
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">
              Proof of real work
            </p>
            <h2
              id="proof-post-heading"
              className="font-display mt-3 text-3xl font-bold sm:text-4xl"
            >
              What makes a strong proof post
            </h2>
            <p className="mt-3 text-muted-foreground">
              Customers can spot stock and AI images. Your real job photos win
              the job. These three details make that photo specific enough to
              trust.
            </p>
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {PROOF_POST_TIPS.map(tip => (
              <div
                key={tip.title}
                className="rounded-xl border border-border bg-card p-6 text-left"
              >
                <h3 className="font-semibold">{tip.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">
                  {tip.body}
                </p>
                {tip.example ? (
                  <p className="mt-3 rounded-lg border border-primary/15 bg-primary/5 px-3 py-2 text-sm font-medium leading-6 text-foreground">
                    <span className="font-semibold">Example. </span>
                    {tip.example}
                  </p>
                ) : null}
              </div>
            ))}
          </div>
          <div className="mt-8 text-center">
            {isAuthenticated ? (
              <Link href="/dashboard">
                <Button
                  size="lg"
                  className="w-full gap-2 px-8 py-6 text-base font-semibold sm:w-auto"
                >
                  Go to dashboard <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
            ) : (
              <a href={primaryCta}>
                <Button
                  size="lg"
                  className="w-full gap-2 px-8 py-6 text-base font-semibold sm:w-auto"
                >
                  Create my free post preview{" "}
                  <ArrowRight className="h-5 w-5 text-emerald-300" />
                </Button>
              </a>
            )}
            <p className="mt-3 text-sm text-muted-foreground">
              5 free posts a month. No card required.
            </p>
          </div>
        </div>
      </section>

      {/* Features */}
      <SiteFeatures />

      {/* Local businesses */}
      <section className="py-3">
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Built for local businesses
            </h2>
            <p className="mt-3 text-muted-foreground">
              If your business has real work, products, spaces or results worth
              showing, SnapPost Pro can help turn a photo into a branded
              Facebook post.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {LOCAL_BUSINESS_CATEGORIES.map(category => (
              <div
                key={category.title}
                className="rounded-xl border border-border bg-card p-6"
              >
                <h3 className="font-semibold">{category.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {category.examples}
                </p>
              </div>
            ))}
          </div>
          <nav aria-label="For your trade" className="mx-auto mt-8 max-w-3xl">
            <p className="text-center text-sm font-semibold">For your trade</p>
            <ul className="mt-3 flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm font-semibold">
              {[...TRADE_LANDING_NAV, ...AUDIENCE_LANDING_NAV].map(trade => (
                <li key={trade.path}>
                  <Link
                    href={trade.path}
                    className="text-primary hover:underline"
                  >
                    {trade.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <p className="mx-auto mt-8 max-w-3xl text-center text-sm text-muted-foreground">
            Only upload photos you own or have permission to publish. Do not
            upload customer, patient or client-identifying information without
            appropriate consent.
          </p>
        </div>
      </section>

      {/* Pricing */}
      <section
        id="pricing"
        className="border-t border-border/60 bg-muted/20 py-3"
      >
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Simple, honest pricing
            </h2>
            <p className="mt-3 text-muted-foreground">
              Start with {FREE_OFFER_LABEL}. Choose a paid plan only when you
              need more.
            </p>
          </div>
          <div className="mt-12">
            <PricingCards />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-3">
        <div className="container max-w-3xl">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Frequently asked questions
            </h2>
          </div>
          <Accordion type="single" collapsible className="mt-10">
            {FAQS.map((f, i) => (
              <AccordionItem key={i} value={`item-${i}`}>
                <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Cost transparency */}
      <section className="border-t border-border/60 bg-muted/20 py-3">
        <div className="container max-w-3xl">
          <div className="text-center">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              What's your time worth?
            </h2>
          </div>
          <div className="mx-auto mt-8 max-w-2xl space-y-6 text-center">
            <p className="text-lg text-muted-foreground">
              Preparing a Facebook post means choosing a photo, writing a
              caption and finding the right words to say.
            </p>
            <p className="text-2xl font-bold text-primary">
              SnapPost Pro gives you a post image with an optional logo and a
              SnapPost Pro-written caption to review before you publish.
            </p>
            <p className="text-lg text-muted-foreground">
              Keep your Facebook Page active while spending less time preparing
              posts.
            </p>
          </div>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-3">
        <div className="container max-w-2xl text-center">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Get weekly tips for local businesses
          </h2>
          <p className="mt-3 text-muted-foreground">
            Practical tips to grow your business and save time on social media.
            No spam — unsubscribe anytime.
          </p>
          <form
            className="mx-auto mt-8 flex max-w-md flex-col gap-3 sm:flex-row"
            onSubmit={e => {
              e.preventDefault();
              if (newsletterEmail.trim())
                subscribe.mutate({ email: newsletterEmail.trim() });
            }}
          >
            <Input
              type="email"
              required
              placeholder="your@email.com"
              value={newsletterEmail}
              onChange={e => setNewsletterEmail(e.target.value)}
              className="h-11"
            />
            <Button type="submit" size="lg" disabled={subscribe.isPending}>
              {subscribe.isPending ? "Joining…" : "Get tips"}
            </Button>
          </form>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t border-border/60 py-3">
        <div className="container">
          <div className="mx-auto max-w-3xl rounded-2xl bg-primary px-8 py-12 text-center text-primary-foreground">
            <h2 className="font-display text-3xl font-bold sm:text-4xl">
              Create your first branded post free.
            </h2>
            <p className="mx-auto mt-3 max-w-xl opacity-90">
              Upload your photo first and see your post before email. Add a logo
              only if you have one. No card required.
            </p>
            <div className="mt-8 flex justify-center">
              <a href={primaryCta}>
                <Button
                  size="lg"
                  variant="secondary"
                  className="gap-2 px-8 py-6 text-base font-semibold"
                >
                  Create my free post preview <ArrowRight className="h-5 w-5" />
                </Button>
              </a>
            </div>
          </div>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
