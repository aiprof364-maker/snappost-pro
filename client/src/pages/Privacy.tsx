import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { hasMetaPixelConsent, setMetaPixelConsent } from "@/lib/metaPixel";
import { useLocation } from "wouter";
import { useState } from "react";

export default function Privacy() {
  const [, navigate] = useLocation();
  const [advertisingChoice, setAdvertisingChoice] = useState<
    "granted" | "denied"
  >(hasMetaPixelConsent() ? "granted" : "denied");

  const setAdvertisingPreference = (choice: "granted" | "denied") => {
    setMetaPixelConsent(choice);
    setAdvertisingChoice(choice);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="container flex items-center gap-4 py-6">
          <button
            onClick={() => navigate("/")}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="container max-w-3xl py-12">
        <h1 className="mb-2 text-4xl font-bold">Privacy Policy</h1>
        <p className="mb-8 text-muted-foreground">
          Last updated: 13 December 2026
        </p>

        <div className="prose prose-invert max-w-none space-y-8">
          <section>
            <h2 className="text-2xl font-semibold mb-4">1. Introduction</h2>
            <p className="text-foreground/90 leading-relaxed">
              SnapPost Pro ("we," "us," "our," or "Company") is committed to
              protecting your privacy. This Privacy Policy explains how we
              collect, use, disclose, and safeguard your information when you
              use our website and services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              Cookies, Google Analytics and Meta advertising measurement
            </h2>
            <p className="text-foreground/90 leading-relaxed">
              Google Analytics measures aggregate visitor totals, page views and
              on-site actions for every visit, including the first page load, so
              we can understand how people use SnapPost Pro. This measurement
              does not wait for a cookie-banner choice. We do not send your
              email address, uploaded photo, logo or secure access-link values
              to Google Analytics.
            </p>
            <p className="mt-4 text-foreground/90 leading-relaxed">
              Separately, with your permission, Meta Pixel, cookies and similar
              technologies collect or receive information about visits to this
              website and completed free-account registrations. Meta may use
              that information to provide measurement services and to help us
              target and deliver advertising. You can decline optional
              advertising cookies and still use SnapPost Pro. You can change
              that choice below at any time.
            </p>
            <p className="mt-4 text-foreground/90 leading-relaxed">
              For additional ad-targeting choices, visit{" "}
              <a
                className="text-primary underline underline-offset-4"
                href="https://www.aboutads.info/choices"
                target="_blank"
                rel="noreferrer"
              >
                aboutads.info/choices
              </a>{" "}
              or{" "}
              <a
                className="text-primary underline underline-offset-4"
                href="https://www.youronlinechoices.eu/"
                target="_blank"
                rel="noreferrer"
              >
                youronlinechoices.eu
              </a>
              .
            </p>
            <div className="mt-5 grid gap-4">
              <div className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4">
                <p className="mr-auto text-sm text-muted-foreground">
                  Optional advertising cookies:{" "}
                  {advertisingChoice === "granted" ? "allowed" : "declined"}
                </p>
                <Button
                  variant="outline"
                  onClick={() => setAdvertisingPreference("denied")}
                >
                  Decline
                </Button>
                <Button onClick={() => setAdvertisingPreference("granted")}>
                  Allow
                </Button>
              </div>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              2. Information We Collect
            </h2>
            <p className="text-foreground/90 leading-relaxed mb-4">
              We may collect information about you in a variety of ways. The
              information we may collect on the Site includes:
            </p>
            <ul className="list-disc list-inside space-y-2 text-foreground/90">
              <li>
                <strong>Personal Data:</strong> Personally identifiable
                information, such as your name, shipping address, email address,
                and telephone number, and demographic information, such as your
                age, gender, hometown, and interests, that you voluntarily give
                to us when you register with the Site or when you choose to
                participate in various activities related to the Site.
              </li>
              <li>
                <strong>Photos and logos:</strong> If you create a free branded
                preview, we process the photo and logo you upload to create that
                preview. An unclaimed preview is stored for up to 24 hours, then
                deleted. If you open the secure access link, the preview is
                saved to your account as a draft.
              </li>
              <li>
                <strong>Financial Data:</strong> Financial information, such as
                data related to your payment method (e.g., valid credit card
                number, card brand, expiration date) that we may collect when
                you purchase, order, return, exchange, or request information
                about our services from the Site.
              </li>
              <li>
                <strong>Data From Social Networks:</strong> User information
                from social networks, including your name, your social network
                username, location, gender, birth date, email address, profile
                picture, and public data for contacts, if you connect your
                account to such social networks.
              </li>
              <li>
                <strong>Mobile Device Data:</strong> Device information, such as
                your mobile device ID, model, and manufacturer, and information
                about the location of your device, if you access the Site from a
                mobile device.
              </li>
              <li>
                <strong>Third-Party Data:</strong> Information from third
                parties, such as personal information or network friends, if you
                connect your account to the third party and grant the Site
                permission to access this information.
              </li>
              <li>
                <strong>Data From Contests, Giveaways, and Surveys:</strong>{" "}
                Personal and preference information you may provide when
                entering contests or giveaways and/or responding to surveys.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              3. Use of Your Information
            </h2>
            <p className="text-foreground/90 leading-relaxed mb-4">
              Having accurate information about you permits us to provide you
              with a smooth, efficient, and customized experience. Specifically,
              we may use information collected about you via the Site to:
            </p>
            <ul className="list-disc list-inside space-y-2 text-foreground/90">
              <li>Create and manage your account.</li>
              <li>
                Measure aggregate onboarding stages, such as requested and
                opened secure access links, to improve the sign-up experience.
              </li>
              <li>
                Email you regarding your account or order, including order
                confirmations and updates.
              </li>
              <li>
                Fulfill and send out your orders, and send you related
                information.
              </li>
              <li>Generate a personal profile about you.</li>
              <li>Increase the efficiency and operation of the Site.</li>
              <li>
                Monitor and analyze usage and trends to improve your experience
                with the Site.
              </li>
              <li>
                Notify you of updates to the Site or promotional information
                relating to our services.
              </li>
              <li>
                Offer new products, services, and/or recommendations to you.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              4. Disclosure of Your Information
            </h2>
            <p className="text-foreground/90 leading-relaxed mb-4">
              We may share information we have collected about you in certain
              situations:
            </p>
            <ul className="list-disc list-inside space-y-2 text-foreground/90">
              <li>
                <strong>By Law or to Protect Rights:</strong> If we believe the
                release of information about you is necessary to comply with the
                law, enforce our Site policies, or protect ours or others'
                rights, property, or safety.
              </li>
              <li>
                <strong>Third-Party Service Providers:</strong> We may share
                your information with third parties that perform services for
                us, including payment processing, data analysis, email delivery,
                hosting services, customer service, and marketing assistance.
              </li>
              <li>
                <strong>Business Transfers:</strong> If we are involved in a
                merger, acquisition, or asset sale, your information may be
                transferred as part of that transaction.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              5. Security of Your Information
            </h2>
            <p className="text-foreground/90 leading-relaxed">
              We use administrative, technical, and physical security measures
              to protect your personal information. However, no method of
              transmission over the Internet or method of electronic storage is
              100% secure. While we strive to use commercially acceptable means
              to protect your personal information, we cannot guarantee its
              absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              Facebook and Instagram data
            </h2>
            <p className="text-foreground/90 leading-relaxed">
              SnapPost Pro is a done-for-you posting service. If you connect
              a Facebook Page or Instagram professional account, we access
              only the Page name and ID, the Instagram username and ID linked
              to that Page, and the posts we publish for you. We use this data
              only to identify the correct Page and Instagram account, show
              you which account a post will go to, and publish branded posts
              you supplied and approved. Nothing is published without your
              approval. We do not read your messages, comments, followers, or
              private media, and we do not sell Facebook or Instagram data.
            </p>
            <p className="mt-4 text-foreground/90 leading-relaxed">
              Access tokens are stored so we can publish on your schedule.
              Disconnecting your Page or Instagram account, removing SnapPost
              Pro in Facebook Settings, or cancelling stops publishing and
              revokes access. To request deletion of stored tokens, photos,
              drafts, and account data, follow our{" "}
              <a href="/data-deletion" className="text-primary underline underline-offset-4">
                data deletion instructions
              </a>
              . Deletion is completed within 30 days of a verified request,
              subject to minimal billing or legal records we must keep.
            </p>
            <p className="mt-4 text-foreground/90 leading-relaxed">
              Free sample submissions through our free first post form include
              your photo, business name, town, trade, and email or mobile. We
              use them only to make your free post and contact you about it,
              and delete them on request.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              6. Contact Us About Privacy
            </h2>
            <p className="text-foreground/90 leading-relaxed">
              If you have questions or comments about this Privacy Policy,
              please contact us at:
            </p>
            <div className="mt-4 rounded-lg bg-card border border-border p-4">
              <p className="font-semibold">SnapPost Pro</p>
              <p className="text-sm text-muted-foreground mt-2">
                Email: admin@snappostpro.com
              </p>
            </div>
          </section>

          <section>
            <h2 className="text-2xl font-semibold mb-4">
              7. Changes to This Privacy Policy
            </h2>
            <p className="text-foreground/90 leading-relaxed">
              We reserve the right to modify this Privacy Policy at any time. If
              we make material changes to this policy, we will notify you by
              updating the "Last updated" date of this Privacy Policy, and any
              such changes will become effective upon posting to the Site.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
