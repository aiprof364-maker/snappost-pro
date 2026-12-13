import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

const sections: [string, string][] = [
  [
    "The service",
    "SnapPost Pro is a done-for-you posting service for local businesses, plus optional do-it-yourself tools. You send photos of your finished work, we prepare a branded image and caption, you approve the finished post, and we publish it to the Facebook Page (and, when available and connected, Instagram account) you authorised. Nothing is published without your approval.",
  ],
  [
    "Plans and pricing",
    "Done-for-you plans are NZ$99/month (US$59) for 8 Facebook posts, and NZ$149/month (US$89) for 12 Facebook and Instagram posts. Instagram publishing is added when Meta approves our Instagram publishing permission; until then the higher plan publishes to Facebook and Instagram is added at no extra charge when approved. Prices are shown in NZD or USD depending on your location and currency choice. Do-it-yourself plans are shown on the pricing page.",
  ],
  [
    "Your photos",
    "You own your photos. You grant SnapPost Pro a licence to use photos you supply only to prepare, publish, and promote-with-your-permission the posts you approve. Only send photos of your own work, or photos you have permission to use, including client permission where people are identifiable.",
  ],
  [
    "Approval and cancellation",
    "You approve each post before publishing, or opt in to a standing approval arrangement you can withdraw. Plans are month to month with no lock-in contract. You can cancel at any time before the next month starts; posts already delivered that month are yours to keep using. Disconnecting your Facebook Page or Instagram account stops all publishing immediately.",
  ],
  [
    "No guaranteed results",
    "We keep your pages active and credible with proof of real work. We do not promise enquiries, reach, sales, or search rankings, and we never invent testimonials or customer claims. Captions only state what your photo and details support.",
  ],
  [
    "Fair use",
    "Do not send unlawful, misleading, or infringing content. We may decline or remove content that breaks these terms or platform rules. Unused done-for-you posts do not roll over unless agreed in writing.",
  ],
  [
    "Contact",
    "Questions about these terms: admin@snappostpro.com. See also our privacy policy and data deletion instructions.",
  ],
];

export default function Terms() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="container max-w-3xl flex-1 py-12">
        <h1 className="mb-2 text-4xl font-bold">Terms of Service</h1>
        <p className="mb-8 text-muted-foreground">
          Last updated: 13 December 2026
        </p>
        <div className="space-y-8">
          {sections.map(([title, body]) => (
            <section key={title}>
              <h2 className="mb-3 text-2xl font-semibold">{title}</h2>
              <p className="leading-relaxed text-foreground/90">{body}</p>
            </section>
          ))}
          <p className="text-sm text-muted-foreground">
            <a href="/privacy" className="underline">
              Privacy policy
            </a>{" "}
            ·{" "}
            <a href="/data-deletion" className="underline">
              Data deletion
            </a>
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
