import AvatarAdVideo from "@/components/AvatarAdVideo";
import { EmailCaptureForm } from "@/components/EmailCapture";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { useTradePageMetadata } from "@/lib/pageSeo";
import {
  FREE_SAMPLE_PAGES,
  FREE_SAMPLES_HUB_PATH,
  MARKETING_KIT_BUNDLE,
} from "@shared/freeSamplePages";
import type { TradeFaq } from "@shared/tradeLandingPages";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

const HUB_FAQS: readonly TradeFaq[] = [
  {
    question: "Are the samples really free?",
    answer:
      "Yes. Each sample is one complete piece of its kit, printed in full on its page. There is no email gate, no signup and no card. Read it, copy it, use it.",
  },
  {
    question: "Why give part of each kit away?",
    answer:
      "Because a price page on its own gives you no reason to trust what is inside. One real piece, in your hands, is a better answer than any sales line we could write.",
  },
  {
    question: "What do the full kits cost?",
    answer:
      "Between NZ$19 and NZ$29 on Etsy, with a 30% launch sale running until 23 January 2027. The Cleaning Business Template Kit and the Google Business Profile Template Kit are also on Gumroad at US$17. Each sample page links to its kit, and every kit comes with a 30-day money-back guarantee.",
  },
];

export default function FreeSamplesHub() {
  useTradePageMetadata({
    title: "Free Samples From Our Kits | SnapPost Pro",
    description:
      "One complete piece of each of our small business kits, free on the page: a tradie quote log, an Airbnb house rules page, an ADHD daily page, a chicken egg log, a cleaning before and after post, and a Google business description template. No email, no signup.",
    path: FREE_SAMPLES_HUB_PATH,
    faqs: HUB_FAQS,
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="py-14 md:py-20">
          <div className="container max-w-3xl">
            <h1 className="font-display text-4xl font-bold sm:text-5xl">
              Take one piece of each kit, free
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Every kit we sell starts with a problem an owner already has.
              Rather than send you straight to a price, each page below gives
              you the problem in plain words, then one complete piece of the
              kit that answers it, free on the page. If the piece earns its
              keep, the full kit is there when you want it.
            </p>
            <p className="mt-6 text-lg font-semibold leading-8">
              No email, no signup, no card. The samples are the sales pitch.
            </p>
          </div>
        </section>

        <section className="pb-16 md:pb-20">
          <div className="container max-w-3xl">
            <div className="rounded-3xl border border-border bg-muted/20 px-6 py-7 sm:px-8">
              <h2 className="font-display text-2xl font-bold">
                See it work first
              </h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                One photo of your finished job becomes a Facebook post. Watch
                it happen:
              </p>
              <div className="mx-auto mt-6 w-full max-w-[260px]">
                <AvatarAdVideo
                  videoId="W-Yqaj6U4Rc"
                  videoTitle="Word-of-Mouth Dave, Ep.1: The Camera Roll Funeral"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="pb-16 md:pb-20">
          <div className="container max-w-3xl">
            <div className="rounded-3xl border border-border bg-muted/20 px-6 py-7 sm:px-8">
              <h2 className="font-display text-2xl font-bold">
                Dave's weekly tips for owners
              </h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                I am Dave. Forty years building decks, and for most of that
                time my finished jobs sat in my camera roll where nobody
                could see them. Once a week I send one short email with the
                marketing lesson I wish someone had sent me, plus first word
                when a new free template lands. The samples on this page stay
                free either way. This is just the email.
              </p>
              <div className="mt-5">
                <EmailCaptureForm
                  buttonLabel="Send me the tips"
                  inputId="hub-tips-email"
                />
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                Free. No spam. Every email carries a one-click unsubscribe.
              </p>
            </div>
          </div>
        </section>

        <section className="pb-16 md:pb-20">
          <div className="container max-w-3xl space-y-6">
            {FREE_SAMPLE_PAGES.map(page => (
              <div
                key={page.path}
                className="rounded-3xl border border-border bg-muted/20 px-6 py-7 sm:px-8"
              >
                <h2 className="font-display text-2xl font-bold">{page.h1}</h2>
                <p className="mt-3 leading-7 text-muted-foreground">{page.hook}</p>
                <p className="mt-4">
                  <Link
                    href={page.path}
                    className="inline-flex items-center gap-1 font-semibold underline"
                  >
                    Read the free sample <ArrowRight className="h-4 w-4" />
                  </Link>
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="pb-16 md:pb-20">
          <div className="container max-w-3xl">
            <div className="rounded-3xl border border-border bg-muted/20 px-6 py-7 sm:px-8">
              <h2 className="font-display text-2xl font-bold">
                The complete set: {MARKETING_KIT_BUNDLE.name}
              </h2>
              <p className="mt-3 leading-7 text-muted-foreground">
                Five of our kits work as one set for a small business that
                needs to be found, reviewed and posted about:
              </p>
              <ul className="mt-4 list-disc space-y-2 pl-6 leading-7 text-muted-foreground">
                {MARKETING_KIT_BUNDLE.kits.map(kit => (
                  <li key={kit}>{kit}</li>
                ))}
              </ul>
              <p className="mt-4 leading-7 text-muted-foreground">
                {MARKETING_KIT_BUNDLE.priceLine}
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-4">
                {MARKETING_KIT_BUNDLE.offerLinks.map((link, index) =>
                  index === 0 ? (
                    <a key={link.href} href={link.href} className="inline-flex">
                      <Button
                        size="lg"
                        className="gap-2 px-8 py-6 text-base font-bold"
                      >
                        {link.label} <ArrowRight className="h-5 w-5" />
                      </Button>
                    </a>
                  ) : (
                    <a
                      key={link.href}
                      href={link.href}
                      className="text-base font-semibold underline"
                    >
                      {link.label}
                    </a>
                  )
                )}
              </div>
              <p className="mt-4 text-sm font-medium">
                Instant download · 30-day money-back guarantee
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}

