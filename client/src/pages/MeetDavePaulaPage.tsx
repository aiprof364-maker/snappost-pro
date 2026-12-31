import davePaulaAvatar from "@/assets/dave-paula/dave-paula-avatar";
import { EmailCaptureForm } from "@/components/EmailCapture";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { useTradePageMetadata } from "@/lib/pageSeo";
import { ArrowRight } from "lucide-react";

const STORY =
  "Dave builds decks. Paula does hair. Both are brilliant at the work and hopeless at showing it. Their finished jobs live and die in their camera rolls: his decks seen by one neighbour over a fence, her four-hour colours seen at the supermarket, from behind, by her. Dave and Paula are AI characters created by SnapPost Pro to say out loud what real owners say in private. Behind the jokes is a real service: send one photo of your finished job and get a branded post written and published for you. First post free, no card. Made with AI.";

const CLIPS = [
  {
    label: "Dave vs Paula, Episode 1: Camera Rolls",
    href: "https://www.youtube.com/shorts/t9WqUiFggRU",
  },
  {
    label: "Dave, Episode 1: The Camera Roll Funeral",
    href: "https://youtube.com/shorts/W-Yqaj6U4Rc",
  },
  {
    label: "Paula's intro",
    href: "https://facebook.com/reel/1049337888221275/",
  },
];

const OFFERS = [
  "Posting: US$59/mo. We write, brand and publish 8 Facebook posts a month from your photos. You approve each one with one tap.",
  "Posting FB+IG: US$89/mo. 12 posts a month across Facebook and Instagram.",
  "Posting + Video: US$249/mo. 4 Reels and 4 posts a month.",
  "DIY instead: start free, 5 posts a month, no card. Paid DIY plans from NZ$35/mo (Starter, 30 posts) and NZ$54/mo (Pro, 300 posts) for NZ visitors, US$19/mo and US$29/mo for US visitors. First 100 businesses get Pro free for 3 months, no card.",
];

/**
 * The end of the digging path for Dave and Paula: one page with their
 * canonical story (story-master wording, verbatim), their best clips,
 * the free samples, the offers and the newsletter signup. Every Dave
 * and Paula profile points here.
 */
export default function MeetDavePaulaPage() {
  useTradePageMetadata({
    title: "Meet Dave & Paula | SnapPost Pro",
    description:
      "Dave builds decks. Paula does hair. Both are brilliant at the work and hopeless at showing it. AI characters by SnapPost Pro. First post free, no card.",
    path: "/meet-dave-and-paula",
    faqs: [],
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="py-14 md:py-20">
          <div className="container max-w-3xl">
            <div className="flex flex-col items-start gap-6 sm:flex-row sm:items-center">
              <img
                src={davePaulaAvatar}
                alt="Dave and Paula, AI characters created by SnapPost Pro"
                className="h-28 w-28 shrink-0 rounded-full object-cover"
              />
              <div>
                <h1 className="font-display text-4xl font-bold sm:text-5xl">
                  Meet Dave &amp; Paula
                </h1>
                <p className="mt-4 text-lg leading-8 text-muted-foreground">
                  Dave builds decks. Paula does hair. Both are brilliant at
                  the work and hopeless at showing it.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="pb-14">
          <div className="container max-w-3xl">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Their story
            </h2>
            <p className="mt-4 text-lg leading-8 text-muted-foreground">
              {STORY}
            </p>
          </div>
        </section>

        <section className="pb-14">
          <div className="container max-w-3xl">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Watch them argue
            </h2>
            <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-foreground/90">
              {CLIPS.map(clip => (
                <li key={clip.href}>
                  <a
                    href={clip.href}
                    className="underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    {clip.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="pb-14">
          <div className="container max-w-3xl">
            <div className="rounded-3xl border border-border bg-muted/20 px-6 py-8 sm:px-10">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Try it free
              </h2>
              <p className="mt-4 leading-7 text-foreground/90">
                Send one photo of a job you finished. Your first post is
                free, no card.
              </p>
              <a
                href="https://snappostpro.com/free-samples"
                className="mt-5 inline-flex"
              >
                <Button size="lg" className="gap-2 px-8 py-6 text-base font-bold">
                  See the free samples <ArrowRight className="h-5 w-5" />
                </Button>
              </a>
            </div>
          </div>
        </section>

        <section className="pb-14">
          <div className="container max-w-3xl">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              The offers
            </h2>
            <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-foreground/90">
              {OFFERS.map(offer => (
                <li key={offer.slice(0, 32)}>{offer}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="pb-14">
          <div className="container max-w-3xl">
            <div className="rounded-3xl border border-border bg-muted/20 px-6 py-8 sm:px-10">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                Dave and Paula, in your inbox
              </h2>
              <p className="mt-4 leading-7 text-foreground/90">
                One short email a week: their newest argument, and one
                thing that got a real business seen. No spam, unsubscribe
                any time.
              </p>
              <div className="mt-5">
                <EmailCaptureForm
                  buttonLabel="Put me on the list"
                  inputId="meet-dave-paula-email"
                />
              </div>
            </div>
          </div>
        </section>

        <section className="pb-16 md:pb-20">
          <div className="container max-w-3xl">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              Follow them
            </h2>
            <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-foreground/90">
              <li>
                Dave:{" "}
                <a
                  href="https://www.facebook.com/profile.php?id=61593942793861"
                  className="underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  SnapPost Pro on Facebook
                </a>
                , @snappostpro on YouTube, Instagram, TikTok and Threads.
              </li>
              <li>
                Paula:{" "}
                <a
                  href="https://www.facebook.com/profile.php?id=61597994532760"
                  className="underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  Paula Does Hair on Facebook
                </a>
                ,{" "}
                <a
                  href="https://www.instagram.com/pauladoeshai/"
                  className="underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  @pauladoeshai on Instagram
                </a>
                .
              </li>
              <li>
                Together:{" "}
                <a
                  href="https://www.youtube.com/@DaveVsPaula"
                  className="underline"
                  target="_blank"
                  rel="noreferrer"
                >
                  Dave vs Paula on YouTube
                </a>
                .
              </li>
            </ul>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
