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
  GBP_CATEGORIES,
  GBP_DESCRIPTION_LIMIT,
  GBP_TONES,
  generateGbpDescription,
  type GbpCategory,
  type GbpTone,
} from "@shared/gbpDescriptionTemplates";
import type { TradeFaq } from "@shared/tradeLandingPages";
import { ArrowRight, Check, Copy, PenLine } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

const PAGE_TITLE =
  "Free Google Business Profile Description Generator | SnapPost Pro";
const PAGE_DESCRIPTION =
  "Pick your business type, fill in your details and get one finished Google Business Profile description inside Google's 750 character limit. Free to use: an email reveals your finished description.";
const PAGE_PATH = "/free-google-business-description-generator";

const KIT_PRODUCT_URL = "https://creativeassetslab.gumroad.com/l/mpvycn";
const REVIEW_PACK_URL = "https://creativeassetslab.gumroad.com/l/fugtcy";

const FAQS: readonly TradeFaq[] = [
  {
    question: "Is this description generator really free?",
    answer:
      "Yes. It runs in your browser from the same templates used in the Google Business Profile Template Kit, so there is no account and no card involved. We ask for your email to reveal the finished description, and we send one practical tip a week to that address. Every email carries a one-click unsubscribe. The free tool writes one description. The kit holds all six trade templates and the rest of the profile system.",
  },
  {
    question: "Why does the character count matter?",
    answer:
      "Google gives every business profile a description field with a 750 character limit. A description that runs over gets cut or rejected when you paste it in. This generator counts as it builds and never hands you a description over the limit.",
  },
  {
    question: "What makes a good Google Business Profile description?",
    answer:
      "The service and the place go in the first sentence, because those are the words customers type into Google. After that, plain words beat adjectives: what you do, who it is for, and the proof that you do it well. Write only what is true today, and leave prices out. Prices belong on the services list, where they are easy to update.",
  },
  {
    question: "Where do I paste the description?",
    answer:
      "Open your Google Business Profile, choose Edit profile, and the description sits under the business information section. Paste it in, read it once out loud, and save. Update it when the business changes: a new service, a new area, a new hours pattern.",
  },
  {
    question: "What else does the full Template Kit cover?",
    answer:
      "The description is one field on the profile. The kit covers the whole setup in order: all six trade description templates, a services list worded the way customers search with worked examples, Google post templates, the photo checklist, question and answer seeds, and the categories and attributes checklist.",
  },
];

const selectClassName =
  "border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs outline-none md:text-sm focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px]";

export default function FreeGbpDescriptionGenerator() {
  useTradePageMetadata({
    title: PAGE_TITLE,
    description: PAGE_DESCRIPTION,
    path: PAGE_PATH,
    faqs: FAQS,
  });

  const [category, setCategory] = useState<GbpCategory>("trades");
  const [tone, setTone] = useState<GbpTone>("friendly");
  const [businessName, setBusinessName] = useState("");
  const [town, setTown] = useState("");
  const [years, setYears] = useState("");
  const [services, setServices] = useState<string[]>(["", "", ""]);
  const [standout, setStandout] = useState("");
  const [description, setDescription] = useState("");
  const [copied, setCopied] = useState(false);
  const { unlocked, unlock } = useEmailUnlock();

  const activeCategory = GBP_CATEGORIES.find(entry => entry.id === category);

  const buildDescription = (
    nextCategory: GbpCategory,
    nextTone: GbpTone,
    nextName: string,
    nextTown: string,
    nextYears: string,
    nextServices: string[],
    nextStandout: string
  ) =>
    generateGbpDescription(nextCategory, nextTone, {
      businessName: nextName,
      town: nextTown,
      yearsInBusiness: nextYears,
      services: nextServices,
      standoutFact: nextStandout,
    });

  const refreshIfGenerated = (
    nextCategory: GbpCategory,
    nextTone: GbpTone,
    nextName: string,
    nextTown: string,
    nextYears: string,
    nextServices: string[],
    nextStandout: string
  ) => {
    if (!description) return;
    setDescription(
      buildDescription(
        nextCategory,
        nextTone,
        nextName,
        nextTown,
        nextYears,
        nextServices,
        nextStandout
      )
    );
    setCopied(false);
  };

  const generate = () => {
    const generated = buildDescription(
      category,
      tone,
      businessName,
      town,
      years,
      services,
      standout
    );
    if (!generated) {
      toast.error("Add your business name and your town or suburb first.");
      return;
    }
    setDescription(generated);
    setCopied(false);
  };

  const copyDescription = async () => {
    try {
      await navigator.clipboard.writeText(description);
      setCopied(true);
      toast.success("Description copied.");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error(
        "Could not copy the description. Select it and copy it manually."
      );
    }
  };

  const updateService = (index: number, value: string) => {
    const nextServices = services.map((service, i) =>
      i === index ? value : service
    );
    setServices(nextServices);
    refreshIfGenerated(
      category,
      tone,
      businessName,
      town,
      years,
      nextServices,
      standout
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="py-14 md:py-20">
          <div className="container max-w-3xl">
            <h1 className="font-display text-4xl font-bold sm:text-5xl">
              Free Google Business Profile Description Generator
            </h1>
            <p className="mt-6 text-lg leading-8 text-muted-foreground">
              When a customer searches for what you do, your Google Business
              Profile is the listing they find first. The description field is
              where you tell them why to call you, and most profiles leave it
              blank. Pick your business type, fill in your details, and get
              one finished description that fits Google's 750 character limit.
            </p>
            <p className="mt-4 text-lg leading-8 text-muted-foreground">
              No account, no card. The generator runs in your browser.
              Enter your email to reveal the finished description, and it is
              yours to keep.
            </p>

            <div className="mt-10 rounded-3xl border border-border bg-card p-6 shadow-sm sm:p-8">
              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="gbp-category">Business category</Label>
                  <select
                    id="gbp-category"
                    className={selectClassName}
                    value={category}
                    onChange={event => {
                      const next = event.target.value as GbpCategory;
                      setCategory(next);
                      refreshIfGenerated(
                        next,
                        tone,
                        businessName,
                        town,
                        years,
                        services,
                        standout
                      );
                    }}
                  >
                    {GBP_CATEGORIES.map(entry => (
                      <option key={entry.id} value={entry.id}>
                        {entry.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label id="gbp-tone-label">Tone</Label>
                  <div
                    role="group"
                    aria-labelledby="gbp-tone-label"
                    className="flex gap-2"
                  >
                    {GBP_TONES.map(entry => (
                      <Button
                        key={entry.id}
                        type="button"
                        variant={tone === entry.id ? "default" : "outline"}
                        className="h-9 flex-1"
                        onClick={() => {
                          setTone(entry.id);
                          refreshIfGenerated(
                            category,
                            entry.id,
                            businessName,
                            town,
                            years,
                            services,
                            standout
                          );
                        }}
                        aria-pressed={tone === entry.id}
                      >
                        {entry.label}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="gbp-business-name">Business name</Label>
                  <Input
                    id="gbp-business-name"
                    value={businessName}
                    onChange={event => {
                      setBusinessName(event.target.value);
                      refreshIfGenerated(
                        category,
                        tone,
                        event.target.value,
                        town,
                        years,
                        services,
                        standout
                      );
                    }}
                    placeholder="e.g. Smith and Sons Plumbing"
                    maxLength={80}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gbp-town">Town or suburb</Label>
                  <Input
                    id="gbp-town"
                    value={town}
                    onChange={event => {
                      setTown(event.target.value);
                      refreshIfGenerated(
                        category,
                        tone,
                        businessName,
                        event.target.value,
                        years,
                        services,
                        standout
                      );
                    }}
                    placeholder="e.g. Greymouth"
                    maxLength={60}
                  />
                </div>
              </div>

              <div className="mt-5 space-y-2">
                <Label>Your three main services</Label>
                <div className="grid gap-3 sm:grid-cols-3">
                  {services.map((service, index) => (
                    <Input
                      key={index}
                      aria-label={`Service ${index + 1}`}
                      value={service}
                      onChange={event => updateService(index, event.target.value)}
                      placeholder={index === 0 ? activeCategory?.servicesPlaceholder : ""}
                      maxLength={60}
                    />
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="gbp-years">
                    Years in business <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="gbp-years"
                    value={years}
                    onChange={event => {
                      setYears(event.target.value);
                      refreshIfGenerated(
                        category,
                        tone,
                        businessName,
                        town,
                        event.target.value,
                        services,
                        standout
                      );
                    }}
                    placeholder="e.g. 12"
                    inputMode="numeric"
                    maxLength={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gbp-standout">
                    One standout fact <span className="text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="gbp-standout"
                    value={standout}
                    onChange={event => {
                      setStandout(event.target.value);
                      refreshIfGenerated(
                        category,
                        tone,
                        businessName,
                        town,
                        years,
                        services,
                        event.target.value
                      );
                    }}
                    placeholder="e.g. same-day callouts"
                    maxLength={100}
                  />
                </div>
              </div>

              <Button
                type="button"
                size="lg"
                className="mt-6 w-full gap-2 sm:w-auto"
                onClick={generate}
              >
                <PenLine className="h-5 w-5" /> Generate my description
              </Button>

              {description && !unlocked ? (
                <EmailResultGate
                  readyHeading="Your description is ready"
                  revealLabel="Reveal my description"
                  onUnlock={unlock}
                />
              ) : null}

              {description && unlocked ? (
                <div className="mt-8">
                  <div className="rounded-2xl border border-border bg-muted/30 p-5">
                    <p className="leading-7 text-foreground/90">{description}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-4">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="gap-2"
                        onClick={copyDescription}
                      >
                        {copied ? (
                          <>
                            <Check className="h-4 w-4" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" /> Copy description
                          </>
                        )}
                      </Button>
                      <p className="text-sm text-muted-foreground">
                        {description.length} of {GBP_DESCRIPTION_LIMIT}{" "}
                        characters, inside Google's limit.
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-sm text-muted-foreground">
                    Paste it into your profile under Edit profile, then read it
                    once out loud. If it sounds like a person wrote it, it is
                    ready.
                  </p>
                </div>
              ) : null}
            </div>

            <p className="mt-6 text-sm text-muted-foreground">
              More free tools: turn a photo of finished work into a Facebook
              caption with the{" "}
              <a href="/free-caption-generator" className="underline">
                free caption generator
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
                  <strong>Pick your category.</strong> Each template comes from
                  the Google Business Profile Template Kit and is written for
                  the way your customers search: the service and the place
                  first, then the proof.
                </li>
                <li>
                  <strong>Fill in your details.</strong> Your name, your town,
                  your three main services. The years and the standout fact are
                  optional and only appear if you add them.
                </li>
                <li>
                  <strong>Copy and paste.</strong> The count is checked against
                  Google's 750 character limit as the description is built, so
                  what you copy fits the field.
                </li>
              </ol>
            </div>
            <div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Description rules that keep you out of trouble
              </h2>
              <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-foreground/90">
                <li>
                  <strong>Write only what is true today.</strong> Google can
                  edit or remove descriptions that mislead, and a customer who
                  finds different facts at your door will not stay quiet about
                  it.
                </li>
                <li>
                  <strong>Leave prices out.</strong> Prices belong on the
                  services list, where they are easy to update. A stale price
                  in a description runs for years.
                </li>
                <li>
                  <strong>Keep contact details out.</strong> Your phone number
                  and website already sit on the profile, one tap away. The
                  description's job is to earn the tap.
                </li>
              </ul>
            </div>
          </div>
        </section>

        <section className="py-14">
          <div className="container">
            <div className="mx-auto max-w-3xl rounded-3xl bg-primary px-7 py-12 text-center text-primary-foreground shadow-xl sm:px-12">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                The description is one field. The kit finishes the profile.
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-7 opacity-90">
                The Google Business Profile Template Kit holds all six trade
                description templates, a services list worded the way customers
                search with worked examples, Google post templates for What's
                New, Offer and Event, the photo checklist in upload order,
                question and answer seeds with model answers, the categories
                and attributes checklist, and the 15-step setup order that
                sequences the whole profile in one sitting. US$17.
              </p>
              <a href={KIT_PRODUCT_URL} className="mt-8 inline-flex">
                <Button
                  size="lg"
                  variant="secondary"
                  className="gap-2 px-8 py-6 text-base font-bold"
                >
                  Get the full Template Kit <ArrowRight className="h-5 w-5" />
                </Button>
              </a>
              <p className="mt-5 text-sm opacity-90">
                Want to read one template in full first? The trades
                description template from the kit is{" "}
                <a
                  href="/free-samples/google-business-profile-kit"
                  className="underline"
                >
                  free on the sample page
                </a>
                .
              </p>
              <p className="mt-3 text-sm opacity-90">
                Reviews are the other half of the profile. The companion{" "}
                <a href={REVIEW_PACK_URL} className="underline">
                  Google Review Request Pack
                </a>{" "}
                gives you the words to ask for them.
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
