import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";

export default function DataDeletion() {
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="container max-w-3xl flex-1 py-12">
        <h1 className="mb-2 text-4xl font-bold">Data Deletion</h1>
        <p className="mb-8 text-muted-foreground">
          Last updated: 13 December 2026
        </p>
        <div className="space-y-8 leading-relaxed text-foreground/90">
          <section>
            <h2 className="mb-3 text-2xl font-semibold">
              Disconnect Facebook and Instagram
            </h2>
            <p>
              Disconnecting stops all publishing immediately. In SnapPost Pro,
              open your dashboard integrations and disconnect your Facebook
              Page and Instagram account. You can also remove SnapPost Pro in
              Facebook Settings under Business Integrations / Apps and
              Websites, which revokes our access tokens.
            </p>
          </section>
          <section>
            <h2 className="mb-3 text-2xl font-semibold">
              Request deletion of your data
            </h2>
            <p>
              Email{" "}
              <a href="mailto:admin@snappostpro.com" className="underline">
                admin@snappostpro.com
              </a>{" "}
              from the email address on your account, with the subject
              &quot;Data deletion request&quot;. Tell us your business name and
              the Facebook Page and Instagram username connected, if any. We
              verify the request, then delete your account data, uploaded
              photos and logos, draft posts, contact details, and stored
              Facebook/Instagram access tokens within 30 days, and confirm by
              email when done.
            </p>
          </section>
          <section>
            <h2 className="mb-3 text-2xl font-semibold">What may be kept</h2>
            <p>
              Posts already published to your Facebook Page or Instagram stay
              on your accounts unless you delete them there. We may keep
              minimal billing and legal records where the law requires it, and
              anonymised aggregate statistics that cannot identify you. Free
              sample submissions that do not become accounts are deleted on
              request, and unclaimed previews are deleted automatically as
              described in our{" "}
              <a href="/privacy" className="underline">
                privacy policy
              </a>
              .
            </p>
          </section>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
