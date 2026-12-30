import {
  EmailResultGate,
  useEmailUnlock,
} from "@/components/EmailCapture";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTradePageMetadata } from "@/lib/pageSeo";
import {
  CAPTION_BUSINESS_TYPES,
  CAPTION_TONES,
  generateCaptions,
  type CaptionBusinessType,
  type CaptionTone,
} from "@shared/captionTemplates";
import type { TradeFaq } from "@shared/tradeLandingPages";
import { ArrowRight, Check, Copy, PenLine } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const PAGE_TITLE =
  "Free Facebook Caption Generator for Local Businesses | SnapPost Pro";
const PAGE_DESCRIPTION =
  "Pick your business type, type one line about the job, pick a tone and get 3 ready-to-use Facebook captions. Free to use: an email reveals your finished captions. Then turn the photo itself into a branded post with SnapPost Pro.";
const PAGE_PATH = "/free-caption-generator";

const FAQS: readonly TradeFaq[] = [
  {
    question: "Is this caption generator really free?",
    answer:
      "Yes. It runs in your browser from a set of caption templates, so there is no account and no card involved. We ask for your email to reveal the finished captions, and we send one practical tip a week to that address. Every email carries a one-click unsubscribe. Use the tool as often as you like.",
  },
  {
    question: "How is this different from SnapPost Pro?",
    answer:
      "This tool gives you the words only, built from templates and the one line you type. SnapPost Pro starts from your actual job photo: it writes a caption for that photo, adds your logo and branding, and posts the finished piece to your Facebook Page. The free plan covers 5 posts a month with no card.",
  },
  {
    question: "Can I use these captions anywhere?",
    answer:
      "Yes, they are yours to use. They are written for Facebook, and the same words work on Instagram, a Google Business Profile post, or anywhere else you post the photo.",
  },
  {
    question: "What should I type in the job line?",
    answer:
      "One short line naming the work and, if it helps, the place: 'new cedar deck in Medina', 'slow-cooked lamb shoulder with rosemary potatoes', 'balayage and a cut for a first-time client'. A specific line makes a specific caption.",
  },
];

const selectClassName =
  "border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs outline-none md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]";

export default function FreeCaptionGenerator() {
  useTradePageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: PAGE_PATH,
    faqs: FAQS,
  });

  const [businessType, setBusinessType] =
    useState<CaptionBusinessType>("trades");
  const [tone, setTone] = useState<CaptionTone>("friendly");
  const [detail, setDetail] = useState("");
  const [captions, setCaptions] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const { unlocked, unlock } = useEmailUnlock();

  const activeType = CAPTION_BUSINESS_TYPES.find(
    entry => entry.id === businessType
  );

  const generate = () => {
    const generated = generateCaptions(businessType, tone, detail);
    if (generated.length === 0) {
      toast.error("Type one line about the job or photo first.");
      return;
    }
    setCaptions(generated);
    setCopiedIndex(null);
  };

  const copyCaption = async (caption: string, index: number) => {
    try {
      await navigator.clipboard.writeText(caption);
      setCopiedIndex(index);
      toast.success("Caption copied.");
      window.setTimeout(() => setCopiedIndex(null), 2000);
    } catch {
      toast.error(
        "Could not copy the caption. Select it and copy it manually."
      );
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="py-14 md:py-20">
          <div className="container max-w-3xl">
            <h1 className="font-display text-4xl font-bold sm:text-5xl">
              Free Facebook Caption Generator for Local Businesses
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              You have the photo. The blank caption box is the part that eats
              the time. Pick your business type, type one line about the job or
              the photo, choose a tone, and get three captions you can post
              today.
            </p>
            <p className="mt-4 text-lg leading-8 text-muted-foreground">
              No account, no card. The generator runs in your browser.
              Enter your email to reveal the finished captions, and they are
              yours to keep.
            </p>

            <div className="mt-10 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="caption-business-type">Business type</Label>
                  <select
                    id="caption-business-type"
                    className={selectClassName}
                    value={businessType}
                    onChange={event =>
                      setBusinessType(event.target.value as CaptionBusinessType)
                    }
                  >
                    {CAPTION_BUSINESS_TYPES.map(entry => (
                      <option key={entry.id} value={entry.id}>
                        {entry.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label id="caption-tone-label">Tone</Label>
                  <div
                    role="group"
                    aria-labelledby="caption-tone-label"
                    className="flex gap-2"
                  >
                    {CAPTION_TONES.map(entry => (
                      <Button
                        key={entry.id}
                        type="button"
                        variant={tone === entry.id ? "default" : "outline"}
                        className="h-9 flex-1"
                        onClick={() => setTone(entry.id)}
                        aria-pressed={tone === entry.id}
                      >
                        {entry.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-2">
                <Label htmlFor="caption-detail">
                  What does the job or photo show?
                </Label>
                <Input
                  id="caption-detail"
                  value={detail}
                  onChange={event => setDetail(event.target.value)}
                  placeholder={activeType?.detailPlaceholder}
                  maxLength={120}
                  onKeyDown={event => {
                    if (event.key === "Enter") generate();
                  }}
                />
              </div>

              <Button
                type="button"
                size="lg"
                className="mt-6 w-full gap-2 sm:w-auto"
                onClick={generate}
              >
                <PenLine className="h-5 w-5" /> Generate 3 captions
              </Button>

              {captions.length > 0 && !unlocked ? (
                <EmailResultGate
                  readyHeading="Your 3 captions are ready"
                  revealLabel="Reveal my captions"
                  onUnlock={unlock}
                />
              ) : null}

              {captions.length > 0 && unlocked ? (
                <div className="mt-8 space-y-4">
                  {captions.map((caption, index) => (
                    <div
                      key={index}
                      className="rounded-2xl border border-border bg-muted/30 p-5"
                    >
                      <p className="leading-7 text-foreground/90">{caption}</p>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="mt-4 gap-2"
                        onClick={() => copyCaption(caption, index)}
                      >
                        {copiedIndex === index ? (
                          <>
                            <Check className="h-4 w-4" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" /> Copy caption
                          </>
                        )}
                      </Button>
                    </div>
                  ))}
                  <p className="text-sm text-muted-foreground">
                    Want a different angle? Change the tone or sharpen the line,
                    then generate again.
                  </p>
                </div>
              ) : null}
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              More free tools: write the description for the Google listing
              customers find first with the{" "}
              <a
                href="/free-google-business-description-generator"
                className="underline"
              >
                free Google Business Profile description generator
              </a>
              , and get the link that turns happy customers into reviews with
              the{" "}
              <a
                href="/free-google-review-link-generator"
                className="underline"
              >
                free Google review link generator
              </a>
              .
            </p>
          </div>
        </section>

        <section className="pb-4">
          <div className="container max-w-3xl space-y-12">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                How it works
              </h2>
              <ol className="mt-4 list-decimal space-y-3 pl-6 leading-7 text-foreground/90">
                <li>
                  <strong>Pick your business type.</strong> The templates are
                  written for the way your customers actually buy: a finished
                  job, a fresh dish, a new look, a product on the shelf.
                </li>
                <li>
                  <strong>Type one line.</strong> Name the work and the detail
                  that makes it yours. Specific beats general every time.
                </li>
                <li>
                  <strong>Copy and post.</strong> Each caption leads with the
                  result and ends with a clear next step for the reader, so the
                  post can turn into an enquiry.
                </li>
              </ol>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Three habits that make any caption work harder
              </h2>
              <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-foreground/90">
                <li>
                  <strong>Post the day the job finishes.</strong> A photo posted
                  the same day reads as proof. The same photo posted next month
                  reads as filler.
                </li>
                <li>
                  <strong>Name the place, with permission.</strong> A suburb or
                  town in the caption is how nearby customers recognise the work
                  as local. Never name a customer or an address without asking
                  first.
                </li>
                <li>
                  <strong>End with one next step.</strong> Message us, book, pop
                  in, order ahead. One clear action outperforms a paragraph of
                  options.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="py-14">
          <div className="container">
            <div className="mx-auto max-w-3xl rounded-3xl bg-primary px-7 py-12 text-center text-primary-foreground shadow-xl sm:px-12">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                Captions are only the words
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-7 opacity-90">
                SnapPost Pro starts from the photo itself. Upload one photo of
                finished work and it writes the caption for that photo, adds
                your logo and branding, and posts the finished piece to your
                Facebook Page. The free plan covers 5 posts a month, no card.
              </p>
              <a href="/preview" className="mt-8 inline-flex">
                <Button
                  size="lg"
                  variant="secondary"
                  className="gap-2 px-8 py-6 text-base font-bold"
                >
                  Try SnapPost Pro free <ArrowRight className="h-5 w-5" />
                </Button>
              </a>
              <p className="mt-5 text-sm opacity-90">
                Prefer a person to do the posting for you?{" "}
                <a href="/free-post" className="underline">
                  Get a free sample made from your job photo
                </a>
              </p>
            </div>
          </div>
        </section>

        <section id="faq" className="pb-16 md:pb-20">
          <div className="container max-w-3xl">
            <h2 className="font-display text-center text-3xl font-bold sm:text-4xl">
              Common questions
            </h2>
            <Accordion type="single" collapsible className="mt-10">
              {FAQS.map(faq => (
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
      <SiteFooter />
    </div>
  );
}
