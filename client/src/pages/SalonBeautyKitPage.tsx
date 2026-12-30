import paulaAvatar from "@/assets/paula/paula-avatar";
import {
  EmailCaptureForm,
  useEmailUnlock,
} from "@/components/EmailCapture";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { useTradePageMetadata } from "@/lib/pageSeo";
import {
  FREE_SAMPLES_HUB_PATH,
  salonBeautyKitSample,
} from "@shared/freeSamplePages";
import { ArrowLeft, ArrowRight, Download, Lock } from "lucide-react";
import { Link } from "wouter";

const SAMPLE_PDF_URL = "/free-samples/salon-beauty-kit-sample.pdf";
const ETSY_LISTING_URL = "https://www.etsy.com/listing/4651824789";

/**
 * Paula's pre-sell page for the Salon and Beauty Business Kit. Unlike the
 * other free-sample pages, the sample here is a PDF cut from the kit, so
 * it is handed over through the email capture: the gate card shows until
 * the visitor subscribes, then the download appears. The unlock is the
 * shared spp-email-result-unlocked localStorage key, so anyone already on
 * the list from a free tool sees the download straight away.
 */
export default function SalonBeautyKitPage() {
  const page = salonBeautyKitSample;
  const { unlocked, unlock } = useEmailUnlock();

  useTradePageMetadata({
    title: page.title,
    description: page.description,
    path: page.path,
    faqs: page.faqs,
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="py-14 md:py-20">
          <div className="container max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-muted-foreground">
              <Link
                href={FREE_SAMPLES_HUB_PATH}
                className="inline-flex items-center gap-1 underline"
              >
                <ArrowLeft className="h-4 w-4" /> All free samples
              </Link>
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">
              {page.h1}
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Free sample below: the client record card and the booking policy
              page from the Salon and Beauty Business Kit, the two pages that
              end the most arguments in a salon.
            </p>
          </div>
        </section>

        <section className="pb-14">
          <div className="container max-w-3xl">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
              <img
                src={paulaAvatar}
                alt="Paula, salon owner at The Copper Comb"
                className="h-28 w-28 shrink-0 rounded-full object-cover"
              />
              <div>
                <h2 className="font-display text-2xl font-bold">Meet Paula</h2>
                <p className="mt-3 leading-7 text-foreground/90">
                  Paula has run The Copper Comb for nineteen years. Four
                  chairs, two wash stations, one apprentice who cannot find a
                  broom, and an empty chair called Kevin who only works
                  Tuesdays. She keeps a corkboard in the back room for her
                  best finished work that never got posted. She calls it the
                  museum. The paperwork in this kit is the paperwork Paula
                  wishes someone had handed her in year three, when her
                  client records were a shoebox and her booking policy was
                  whatever she could remember saying out loud.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-14">
          <div className="container max-w-3xl">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Why salons lose money on paperwork
            </h2>
            {page.problem.map(paragraph => (
              <p
                key={paragraph.slice(0, 40)}
                className="mt-4 text-lg leading-8 text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
          </div>
        </section>

        <section className="pb-14">
          <div className="container max-w-3xl">
            <div className="rounded-3xl border border-border bg-muted/20 px-6 py-8 sm:px-10">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Your free sample is ready
              </h2>
              <p className="mt-4 leading-7 text-foreground/90">
                Two pages from the kit, free: the client record card (service
                and formula history for every client, on one card) and the
                booking policy page (deposits, cancellations, late arrivals
                and no-shows in plain words you can send at booking time).
              </p>
              {unlocked ? (
                <div className="mt-6">
                  <p className="leading-7 text-foreground/90">
                    Here it is: the Salon Client Record Card and Booking
                    Policy, a free sample PDF from the kit.
                  </p>
                  <a href={SAMPLE_PDF_URL} className="mt-5 inline-flex" download>
                    <Button size="lg" className="gap-2 px-8 py-6 text-base font-bold">
                      <Download className="h-5 w-5" /> Download the free
                      sample (PDF)
                    </Button>
                  </a>
                </div>
              ) : (
                <div className="mt-6">
                  <p className="flex items-center gap-2 font-semibold">
                    <Lock className="h-5 w-5 shrink-0" /> Enter your email to
                    reveal the sample
                  </p>
                  <p className="mt-3 leading-7 text-foreground/90">
                    Paula will also send you the Sunday Night Reset, her
                    weekly note for salon owners: one salon pain, laughed at
                    properly, and one small piece of paperwork that makes
                    Monday easier. No noise, unsubscribe any time.
                  </p>
                  <div className="mt-5">
                    <EmailCaptureForm
                      buttonLabel="Reveal my free sample"
                      onSuccess={unlock}
                      inputId="salon-sample-email"
                    />
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        <section className="pb-14">
          <div className="container max-w-3xl">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              What the full kit does
            </h2>
            <p className="mt-4 leading-7 text-foreground/90">
              The paperwork system for a hair, nail, lash or beauty business:
              a record card per client that builds their history, consultation
              and consent forms signed once, a booking policy written in
              plain words, aftercare cards that protect your work, and a
              simple tracker that shows your week: appointments, income and
              no-shows.
            </p>
            <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-foreground/90">
              {page.kitInside.map(item => (
                <li key={item.slice(0, 40)}>{item}</li>
              ))}
            </ul>
            <h3 className="mt-8 font-display text-xl font-bold">
              Who it is for
            </h3>
            <p className="mt-3 leading-7 text-foreground/90">
              Salon owners, chair renters and home-based beauty businesses
              taking their own bookings.
            </p>
          </div>
        </section>

        <section className="pb-14">
          <div className="container max-w-3xl">
            <div className="rounded-3xl border border-border bg-muted/20 px-6 py-10 text-center sm:px-10">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Get the full kit: {page.kitName}
              </h2>
              <p className="mx-auto mt-4 max-w-2xl leading-7 text-muted-foreground">
                {page.priceLine} Instant download, print-ready PDF plus
                spreadsheet. The sample above is free. The full kit is the
                rest of the system, ready to use today.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <a href={ETSY_LISTING_URL} className="inline-flex">
                  <Button
                    size="lg"
                    className="gap-2 px-8 py-6 text-base font-bold"
                  >
                    Get the full kit on Etsy <ArrowRight className="h-5 w-5" />
                  </Button>
                </a>
              </div>
              <p className="mt-4 text-sm font-medium">
                Instant download · 30-day money-back guarantee
              </p>
            </div>
          </div>
        </section>

        <section className="pb-14">
          <div className="container max-w-3xl">
            <blockquote className="border-l-4 border-border pl-5 text-lg italic leading-8 text-foreground/90">
              Eleven Google reviews, nineteen years of clients, and for most
              of that time my records lived in a shoebox and my policies lived
              in my head, where nobody could read them, including me on a busy
              Saturday. The shoebox era is over. Start with the free pages.
              Your future self, mid-December, fully booked, sends her thanks.
            </blockquote>
            <p className="mt-3 text-sm text-muted-foreground">
              Paula, The Copper Comb
            </p>
            <p className="mt-8 text-sm leading-6 text-muted-foreground">
              General business templates, not legal or medical advice. Follow
              your product manufacturers instructions and local rules for
              patch tests and treatments.
            </p>
          </div>
        </section>

        <section id="faq" className="pb-16 md:pb-20">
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
      </main>
      <div className="sticky bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur">
        <div className="container flex max-w-3xl items-center justify-between gap-4 py-3">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{page.kitName}</p>
            <p className="truncate text-xs text-muted-foreground">
              {page.priceShort} · 30-day money-back guarantee
            </p>
          </div>
          <a href={ETSY_LISTING_URL} className="shrink-0">
            <Button className="gap-2">
              Get the full kit on Etsy <ArrowRight className="h-4 w-4" />
            </Button>
          </a>
        </div>
      </div>
      <SiteFooter />
    </div>
  );
}
