import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import OfferBanner from "@/components/OfferBanner";
import AvatarAdVideo from "@/components/AvatarAdVideo";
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
import { Sparkles, ArrowRight, Check, Youtube } from "lucide-react";
import { Link } from "wouter";

const YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@snappostpro";

const PREMIUM_OFFERS: ReadonlyArray<{
  name: string;
  price: string;
  cadence: string;
  badge?: string;
  features: readonly string[];
  note?: string;
}> = [
  {
    name: "Posting — Facebook",
    price: "NZ$99/mo (US$59/mo)",
    cadence: "8 Facebook posts a month, done for you",
    features: [
      "We write, brand and publish your posts",
      "You approve every post before it goes out",
      "First post made free from your photo",
      "Month to month, cancel any time",
    ],
  },
  {
    name: "Posting — Facebook + Instagram",
    price: "NZ$149/mo (US$89/mo)",
    cadence: "12 posts a month across Facebook and Instagram",
    features: [
      "Everything in Posting — Facebook",
      "Posts written for both platforms",
      "You approve every post before it goes out",
      "Month to month, cancel any time",
    ],
    note: "Instagram publishing is added when Meta approves our Instagram publishing permission.",
  },
  {
    name: "Posting + Video",
    price: "US$249/mo",
    cadence: "4 Reels + 4 posts a month, done for you",
    badge: "Founding pilot",
    features: [
      "Short Reels made from your photos of finished work",
      "Captions written for you",
      "You approve everything before it posts",
      "Founding pilot pricing",
    ],
  },
];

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
    a: "If you want your marketing done for you, the done-for-you plans at the top of this page cover posting, posting across Facebook and Instagram, and posting plus video. If you prefer to do it yourself, the free plan is 5 posts every month, with a small Made with SnapPost mark and no card. Starter ($19/mo) suits solo operators posting a few times a week. Pro ($29/mo) provides 300 posts/month for higher-volume posting. Paid plans have no SnapPost mark. Founding 100 is Pro free for 3 months, then the free plan unless you subscribe.",
  },
];

export default function Home() {
  const { isAuthenticated } = useAuth();
  const primaryCta = isAuthenticated ? "/dashboard" : "/preview";
  const serviceCta = isAuthenticated ? "/dashboard" : "/free-post";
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
          <div className="mx-auto mb-5 w-full max-w-[240px]">
            <AvatarAdVideo />
          </div>
          <div className="mx-auto mb-4 w-full max-w-2xl rounded-2xl border border-primary/20 bg-primary/5 px-4 py-4 sm:px-6">
            <ul className="space-y-3">
              {[
                {
                  name: "Free",
                  detail: "5 posts a month, no card required",
                  price: "NZ$0 (US$0)",
                },
                {
                  name: "Starter",
                  detail: "30 posts a month, you post them yourself in the app",
                  price: "NZ$35/mo (US$19/mo)",
                },
                {
                  name: "Pro",
                  detail: "300 posts a month, no SnapPost mark",
                  price: "NZ$54/mo (US$29/mo)",
                },
                {
                  name: "We do it all for you",
                  detail:
                    "Done automatically. You just send the images — we write, brand and post them, you approve every post",
                  price: "From NZ$99/mo (US$59/mo)",
                },
              ].map(offer => (
                <li
                  key={offer.name}
                  className="flex items-start gap-3 text-left"
                >
                  <Check className="mt-0.5 h-6 w-6 shrink-0 stroke-[3] text-emerald-500" />
                  <span className="flex-1">
                    <span className="font-display block text-lg font-bold leading-tight text-foreground">
                      {offer.name}
                    </span>
                    <span className="block text-sm text-muted-foreground">
                      {offer.detail}
                    </span>
                  </span>
                  <span className="font-display whitespace-nowrap text-base font-bold text-foreground">
                    {offer.price}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <p className="mx-auto mb-4 max-w-3xl text-center text-lg font-semibold text-foreground">
            If you do it yourself, below is what your finished post looks
            like.
          </p>
          <div className="mx-auto grid max-w-[90rem] items-start gap-4 xl:grid-cols-[minmax(0,1.45fr)_minmax(22rem,0.8fr)] xl:gap-6">
            <ResultsFirstHero />

            <div className="mx-auto w-full max-w-xl text-center xl:mx-0 xl:max-w-none xl:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-muted/50 px-3 py-1 text-xs font-medium text-muted-foreground xl:w-fit">
                <Sparkles className="h-3.5 w-3.5 text-primary" /> Done-for-you
                marketing for small businesses
              </span>
              <h1 className="font-display mt-3 space-y-0.5 text-left text-3xl font-extrabold leading-[1] sm:text-4xl md:text-5xl">
                {[
                  "Marketing done for you",
                  "Posts and Reels, handled",
                  "You approve every post",
                  "First post free",
                  "No card required",
                ].map(line => (
                  <span key={line} className="flex items-center gap-3">
                    <Check className="h-8 w-8 shrink-0 stroke-[3] text-emerald-500 sm:h-10 sm:w-10" />
                    <span>{line}</span>
                  </span>
                ))}
              </h1>
              <p className="mx-auto mt-3 max-w-md text-base text-muted-foreground xl:mx-0">
                SnapPost Pro is a marketing service for small businesses. Send
                us photos of your work and we write, brand and publish your
                Facebook posts and Reels for you. Prefer to do it yourself? The
                free app is below.
              </p>
              <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm font-semibold text-foreground xl:justify-start">
                <span>Send a photo</span>
                <span className="text-primary" aria-hidden="true">
                  →
                </span>
                <span>We write and brand it</span>
                <span className="text-primary" aria-hidden="true">
                  →
                </span>
                <span>You approve</span>
                <span className="text-primary" aria-hidden="true">
                  →
                </span>
                <span>We publish</span>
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
                  <a href={serviceCta}>
                    <Button
                      size="lg"
                      className="gap-2 w-full sm:w-auto px-8 py-6 text-base font-semibold"
                    >
                      Get my first post made free{" "}
                      <ArrowRight className="h-5 w-5 text-emerald-300" />
                    </Button>
                  </a>
                )}
              </div>
              <p className="mt-3 text-sm text-muted-foreground">
                First post free · No card required · Nothing is published
                without your approval
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Done-for-you premium offers */}
      <section
        aria-labelledby="done-for-you-heading"
        className="border-t border-border/60 bg-muted/20 py-3"
      >
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">
              Done-for-you marketing
            </p>
            <h2
              id="done-for-you-heading"
              className="font-display mt-3 text-3xl font-bold sm:text-4xl"
            >
              We do your marketing for you
            </h2>
            <p className="mt-3 text-muted-foreground">
              Send us photos of your work. We write the captions, add your
              branding, and publish to your pages. You approve every post
              before it goes out.
            </p>
          </div>
          <div className="mx-auto mt-12 grid max-w-5xl gap-6 md:grid-cols-3">
            {PREMIUM_OFFERS.map(offer => (
              <div
                key={offer.name}
                className={`relative flex flex-col rounded-2xl border p-8 ${
                  offer.badge
                    ? "border-primary bg-card shadow-lg shadow-primary/10 ring-1 ring-primary/20"
                    : "border-border bg-card"
                }`}
              >
                {offer.badge ? (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                    {offer.badge}
                  </span>
                ) : null}
                <h3 className="font-display text-xl font-bold">{offer.name}</h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="font-display text-3xl font-extrabold">
                    {offer.price}
                  </span>
                </div>
                <p className="mt-2 text-sm text-muted-foreground">
                  {offer.cadence}
                </p>
                <ul className="mt-6 flex-1 space-y-3">
                  {offer.features.map(feature => (
                    <li
                      key={feature}
                      className="flex items-start gap-2 text-sm"
                    >
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
                {offer.note ? (
                  <p className="mt-4 text-xs leading-5 text-muted-foreground">
                    {offer.note}
                  </p>
                ) : null}
                <a href={serviceCta} className="mt-8">
                  <Button
                    className="w-full"
                    variant={offer.badge ? "default" : "outline"}
                  >
                    {isAuthenticated
                      ? "Go to dashboard"
                      : "Get my first post made free"}
                  </Button>
                </a>
              </div>
            ))}
          </div>
          <p className="mx-auto mt-8 max-w-2xl text-center text-sm text-muted-foreground">
            Prefer to do it yourself?{" "}
            <a href="#pricing" className="font-semibold text-primary hover:underline">
              DIY plans are below
            </a>{" "}
            — start free with 5 posts a month, no card required.
          </p>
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
              Built for small businesses
            </h2>
            <p className="mt-3 text-muted-foreground">
              If your business has real work, products, spaces or results worth
              showing, SnapPost Pro can turn a photo into a branded Facebook
              post — or we can do the whole thing for you.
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

      {/* Marketing tips on YouTube */}
      <section
        aria-labelledby="marketing-tips-heading"
        className="border-t border-border/60 py-3"
      >
        <div className="container">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-primary">
              Free marketing tips
            </p>
            <h2
              id="marketing-tips-heading"
              className="font-display mt-3 text-3xl font-bold sm:text-4xl"
            >
              Weekly marketing tips for small businesses
            </h2>
            <p className="mt-3 text-muted-foreground">
              Every week on the SnapPost Pro YouTube channel we share one
              practical marketing tip for small businesses: getting found on
              Google, winning reviews, what to post on Facebook, and simple
              tools that save you time.
            </p>
            <div className="mt-8 flex justify-center">
              <a
                href={YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noreferrer"
              >
                <Button size="lg" className="gap-2 px-8 py-6 text-base font-semibold">
                  <Youtube className="h-5 w-5" /> Watch on YouTube
                </Button>
              </a>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Free to watch. New video every week.
            </p>
          </div>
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
              Prefer to do it yourself?
            </h2>
            <p className="mt-3 text-muted-foreground">
              The plans above are done for you. If you would rather post
              yourself, start with {FREE_OFFER_LABEL}. Choose a paid plan only
              when you need more.
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Comparing tools first?{" "}
              <Link
                href="/guides/snap-post-pro-vs-buffer-canva-hootsuite"
                className="font-semibold text-primary hover:underline"
              >
                Compare SnapPost Pro with Buffer, Canva and Hootsuite
              </Link>{" "}
              or{" "}
              <Link
                href="/guides/snap-post-pro-vs-posthelp"
                className="font-semibold text-primary hover:underline"
              >
                with PostHelp
              </Link>{" "}
              or{" "}
              <Link
                href="/guides/snap-post-pro-vs-meta-business-suite"
                className="font-semibold text-primary hover:underline"
              >
                with Meta Business Suite
              </Link>
            </p>
            <p className="mt-3 text-sm text-muted-foreground">
              Stuck for words on your own posts?{" "}
              <Link
                href="/free-caption-generator"
                className="font-semibold text-primary hover:underline"
              >
                Try the free Facebook caption generator
              </Link>
            </p>
          </div>
          <div className="mt-12">
            <PricingCards />
          </div>
        </div>
      </section>

      {/* Free DIY start — the downsell, below the premium offers */}
      <OfferBanner />
      <section className="py-3">
        <div className="container">
          <div className="rounded-2xl border border-primary/20 bg-primary/5 p-5 text-left sm:p-6">
            <h2 className="text-lg font-bold">Your free start includes</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {FREE_START_FEATURES.map(feature => (
                <li
                  key={feature}
                  className="flex items-start gap-3 text-sm leading-6"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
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
            Get weekly tips for small businesses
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
