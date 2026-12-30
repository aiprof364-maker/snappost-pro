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
  buildReviewAskMessage,
  buildReviewLink,
  validatePlaceId,
} from "@shared/reviewLink";
import type { TradeFaq } from "@shared/tradeLandingPages";
import { ArrowRight, Check, Copy, Link2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const PAGE_TITLE = "Free Google Review Link Generator | SnapPost Pro";
const PAGE_DESCRIPTION =
  "Paste your Google Place ID and get your Google review link in Google's standard format, plus a ready-to-send message that asks for the review. Free to use: an email reveals your finished link and message.";
const PAGE_PATH = "/free-google-review-link-generator";

const PLACE_ID_FINDER_URL =
  "https://developers.google.com/maps/documentation/places/web-service/place-id#find-id";
const PACK_GUMROAD_URL = "https://creativeassetslab.gumroad.com/l/fugtcy";
const PACK_ETSY_URL =
  "https://www.etsy.com/nz/listing/4645180602/google-review-request-pack-ask-scripts";

const FAQS: readonly TradeFaq[] = [
  {
    question: "Is this review link generator really free?",
    answer:
      "Yes. It runs in your browser and builds your link in Google's standard format, so there is no account and no card involved. We ask for your email to reveal the finished link and message, and we send one practical tip a week to that address. Every email carries a one-click unsubscribe. The link and the ask message are yours to keep. The paid Review Request Pack holds the full set of scripts and templates around them.",
  },
  {
    question: "What is a Place ID?",
    answer:
      "It is the unique code Google gives every place on its map, including your business listing. Your review link is that code sitting at the end of a standard Google address. The code stays with your listing, so the link you build today keeps working.",
  },
  {
    question: "What happens when a customer taps the link?",
    answer:
      "Your Google review form opens with your business name on it, ready for a star rating and a few words. The customer needs to be signed in to a Google account, which most phones already are. The whole thing takes about a minute, which is why the ask message says so.",
  },
  {
    question: "Can I turn the link into a QR code?",
    answer:
      "Yes. Paste the link into any free QR code generator and print the code for your counter, your van or your invoices. The Review Request Pack includes a print-ready card with the wording worked out: what to say above the code and the thank you below it.",
  },
  {
    question: "When is the best moment to send the ask?",
    answer:
      "When the job is done and the customer is happy, on the day, while the good result is in front of them. The pack's rule is text within the hour, email the same day, and one follow-up two days later if they meant to and got busy. After the follow-up, let it go and ask the next happy customer.",
  },
  {
    question: "What else is in the Google Review Request Pack?",
    answer:
      "The ask scripts for in person, by text, by email and the one follow-up, a print-ready QR review card, reply templates for every review from five stars down to one, the never-do list that keeps you inside Google's rules, and a one-page setup checklist for the whole profile.",
  },
];

type ReviewResult = {
  link: string;
  message: string;
};

export default function FreeReviewLinkGenerator() {
  useTradePageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: PAGE_PATH,
    faqs: FAQS,
  });

  const [placeId, setPlaceId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedMessage, setCopiedMessage] = useState(false);
  const { unlocked, unlock } = useEmailUnlock();

  const buildResult = (nextPlaceId: string, nextName: string) => {
    setResult({
      link: buildReviewLink(nextPlaceId),
      message: buildReviewAskMessage(nextPlaceId, nextName),
    });
    setCopiedLink(false);
    setCopiedMessage(false);
  };

  const refreshIfGenerated = (nextPlaceId: string, nextName: string) => {
    if (!result) return;
    const problem = validatePlaceId(nextPlaceId);
    if (problem) {
      setResult(null);
      setError(problem);
      return;
    }
    setError(null);
    buildResult(nextPlaceId, nextName);
  };

  const generate = () => {
    const problem = validatePlaceId(placeId);
    if (problem) {
      setResult(null);
      setError(problem);
      return;
    }
    setError(null);
    buildResult(placeId, customerName);
  };

  const copyText = async (
    text: string,
    markCopied: (value: boolean) => void,
    doneMessage: string
  ) => {
    try {
      await navigator.clipboard.writeText(text);
      markCopied(true);
      toast.success(doneMessage);
      window.setTimeout(() => markCopied(false), 2000);
    } catch {
      toast.error("Could not copy it. Select it and copy it manually.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="py-14 md:py-20">
          <div className="container max-w-3xl">
            <h1 className="font-display text-4xl font-bold sm:text-5xl">
              Free Google Review Link Generator
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              Reviews are the proof a customer reads before they call, and the
              review link is the thing you send to earn them. Most owners
              never find theirs, so the ask never happens. Paste your Google
              Place ID below and get your link, plus a ready-to-send message
              that asks for the review with the link already in it.
            </p>
            <p className="mt-4 text-lg leading-8 text-muted-foreground">
              No account, no card. The generator runs in your
              browser. Enter your email to reveal your link and message, and
              they are yours to keep.
            </p>

            <div className="mt-10 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <div className="space-y-2">
                <Label htmlFor="review-place-id">Your Google Place ID</Label>
                <Input
                  id="review-place-id"
                  value={placeId}
                  onChange={event => {
                    setPlaceId(event.target.value);
                    refreshIfGenerated(event.target.value, customerName);
                  }}
                  placeholder="e.g. ChIJN1t_tDeuEmsRUsoyG83frY4"
                  maxLength={200}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? "review-place-id-error" : undefined}
                />
                {error ? (
                  <p
                    id="review-place-id-error"
                    role="alert"
                    className="text-sm text-destructive"
                  >
                    {error}
                  </p>
                ) : null}
                <p className="text-sm text-muted-foreground">
                  No ID yet? The steps under the tool show two ways to find
                  it. It takes about a minute.
                </p>
              </div>

              <div className="mt-5 space-y-2">
                <Label htmlFor="review-customer-name">
                  Customer's first name{" "}
                  <span className="text-muted-foreground">(optional)</span>
                </Label>
                <Input
                  id="review-customer-name"
                  value={customerName}
                  onChange={event => {
                    setCustomerName(event.target.value);
                    refreshIfGenerated(placeId, event.target.value);
                  }}
                  placeholder="e.g. Sarah"
                  maxLength={40}
                />
                <p className="text-sm text-muted-foreground">
                  Fills the name slot in the ask message. Leave it blank and
                  the message keeps a [name] marker to swap in before you
                  send it.
                </p>
              </div>

              <Button
                type="button"
                size="lg"
                className="mt-6 w-full gap-2 sm:w-auto"
                onClick={generate}
              >
                <Link2 className="h-5 w-5" /> Build my review link
              </Button>

              {result && !unlocked ? (
                <EmailResultGate
                  readyHeading="Your review link and message are ready"
                  revealLabel="Reveal my link and message"
                  onUnlock={unlock}
                />
              ) : null}

              {result && unlocked ? (
                <div className="mt-8 space-y-6">
                  <div>
                    <p className="text-sm font-medium">Your review link</p>
                    <div className="mt-2 rounded-2xl border border-border bg-muted/30 p-5">
                      <p className="leading-7 break-all text-foreground/90">
                        {result.link}
                      </p>
                      <div className="mt-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="gap-2"
                          onClick={() =>
                            copyText(result.link, setCopiedLink, "Link copied.")
                          }
                        >
                          {copiedLink ? (
                            <>
                              <Check className="h-4 w-4" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" /> Copy link
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                  </div>
                  <div>
                    <p className="text-sm font-medium">
                      Your ask message, ready to text
                    </p>
                    <div className="mt-2 rounded-2xl border border-border bg-muted/30 p-5">
                      <p className="leading-7 text-foreground/90">
                        {result.message}
                      </p>
                      <div className="mt-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="gap-2"
                          onClick={() =>
                            copyText(
                              result.message,
                              setCopiedMessage,
                              "Message copied."
                            )
                          }
                        >
                          {copiedMessage ? (
                            <>
                              <Check className="h-4 w-4" /> Copied
                            </>
                          ) : (
                            <>
                              <Copy className="h-4 w-4" /> Copy message
                            </>
                          )}
                        </Button>
                      </div>
                    </div>
                    {result.message.includes("[name]") ? (
                      <p className="mt-3 text-sm text-muted-foreground">
                        Swap [name] for the customer's name before you send
                        it, or type their first name in the box above and the
                        message fills it in.
                      </p>
                    ) : null}
                  </div>
                </div>
              ) : null}
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              More free tools: turn a photo of finished work into a Facebook
              caption with the{" "}
              <a href="/free-caption-generator" className="underline">
                free caption generator
              </a>
              , and write the description for the Google listing customers
              find first with the{" "}
              <a
                href="/free-google-business-description-generator"
                className="underline"
              >
                free Google Business Profile description generator
              </a>
              .
            </p>
          </div>
        </section>

        <section className="pb-4">
          <div className="container max-w-3xl space-y-12">
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                How to find your Place ID
              </h2>
              <p className="mt-4 leading-7 text-foreground/90">
                Google's free Place ID Finder is the quickest route:
              </p>
              <ol className="mt-4 list-decimal space-y-3 pl-6 leading-7 text-foreground/90">
                <li>
                  Open the{" "}
                  <a
                    href={PLACE_ID_FINDER_URL}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    Place ID Finder
                  </a>{" "}
                  on Google's developer site.
                </li>
                <li>
                  Type your business name into the search box on the map and
                  pick your business from the list that appears.
                </li>
                <li>
                  Your Place ID shows in the marker popup on the map. Copy it
                  and paste it into the box above.
                </li>
              </ol>
              <p className="mt-4 leading-7 text-foreground/90">
                The other route starts from the profile you already manage.
                Open your Google Business Profile dashboard and look for{" "}
                <strong>Ask for reviews</strong>: on Google Search it sits on
                your business panel when you search your own name while signed
                in, and in the Google Maps app it is the{" "}
                <strong>Share review form</strong> option on your profile.
                Google shows your review link there with a copy button. That
                link and the one this tool builds take customers to the same
                review form.
              </p>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Put the link where you will use it
              </h2>
              <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-foreground/90">
                <li>
                  <strong>Save it in your phone notes.</strong> The ask happens
                  at the end of a job, standing in a driveway. A link you have
                  to go home and find is a link you never send.
                </li>
                <li>
                  <strong>Save it in your invoicing app.</strong> Paste it into
                  the message that goes out with the invoice, so asking
                  becomes part of finishing the job.
                </li>
                <li>
                  <strong>Print it as a QR code.</strong> Any free QR
                  generator turns the link into a code. Keep the printed card
                  at the counter, in the van and in the invoice folder.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="py-14">
          <div className="container">
            <div className="mx-auto max-w-3xl rounded-3xl bg-primary px-7 py-12 text-center text-primary-foreground shadow-xl sm:px-12">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                A link on its own asks nobody. The pack has the words.
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-7 opacity-90">
                The Google Review Request Pack holds the full set of ask
                scripts for in person, by text, by email and the one
                follow-up, the print-ready QR review card for the counter,
                the van and the invoice folder, reply templates for every
                review from five stars down to one, the never-do list that
                keeps you inside Google's rules, and a one-page setup
                checklist for the whole profile. US$17.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <a href={PACK_GUMROAD_URL} className="inline-flex">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="gap-2 px-8 py-6 text-base font-bold"
                  >
                    Get the pack on Gumroad{" "}
                    <ArrowRight className="h-5 w-5" />
                  </Button>
                </a>
                <a href={PACK_ETSY_URL} className="inline-flex">
                  <Button
                    size="lg"
                    variant="secondary"
                    className="gap-2 px-8 py-6 text-base font-bold"
                  >
                    Get the pack on Etsy <ArrowRight className="h-5 w-5" />
                  </Button>
                </a>
              </div>
              <p className="mt-5 text-sm opacity-90">
                Ask at the happy moment, reply to every review, and the
                profile starts bringing in customers on its own.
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
