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
import type { GuidePage } from "@shared/guidePages";
import { ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function GuideArticle({ guide }: { guide: GuidePage }) {
  useTradePageMetadata({
    title: guide.title,
    description: guide.description,
    path: guide.path,
    faqs: guide.faqs,
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main>
        <section className="py-14 md:py-20">
          <div className="container max-w-3xl">
            <h1 className="font-display text-4xl font-bold sm:text-5xl">
              {guide.h1}
            </h1>
            {guide.intro.map(paragraph => (
              <p
                key={paragraph.slice(0, 40)}
                className="mt-6 text-lg leading-8 text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
            <div className="mt-8 rounded-3xl bg-primary px-7 py-8 text-primary-foreground shadow-xl">
              <p className="text-lg font-semibold leading-7">
                Free first step: send one photo and approve what we make before
                anything goes live. No card.
              </p>
              <a href={guide.ctaHref} className="mt-5 inline-flex">
                <Button
                  size="lg"
                  variant="secondary"
                  className="gap-2 px-7 py-6 text-base font-bold"
                >
                  {guide.heroCtaLabel} <ArrowRight className="h-5 w-5" />
                </Button>
              </a>
            </div>
          </div>
        </section>

        <section className="pb-4">
          <div className="container max-w-3xl space-y-12">
            {guide.sections.map((section, index) => (
              <div key={section.heading ?? `section-${index}`}>
                {section.heading ? (
                  <h2 className="font-display text-2xl font-bold sm:text-3xl">
                    {section.heading}
                  </h2>
                ) : null}
                {section.paragraphs?.map(paragraph => (
                  <p
                    key={paragraph.slice(0, 40)}
                    className="mt-4 leading-7 text-foreground/90"
                  >
                    {paragraph}
                  </p>
                ))}
                {section.items ? (
                  section.ordered ? (
                    <ol className="mt-4 list-decimal space-y-3 pl-6 leading-7 text-foreground/90">
                      {section.items.map(item => (
                        <li key={item.text.slice(0, 40)}>
                          {item.lead ? <strong>{item.lead} </strong> : null}
                          {item.text}
                        </li>
                      ))}
                    </ol>
                  ) : (
                    <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-foreground/90">
                      {section.items.map(item => (
                        <li key={item.text.slice(0, 40)}>
                          {item.lead ? <strong>{item.lead} </strong> : null}
                          {item.text}
                        </li>
                      ))}
                    </ul>
                  )
                ) : null}
                {section.table ? (
                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full border-collapse text-left text-sm leading-6">
                      <thead>
                        <tr>
                          {section.table.columns.map((column, columnIndex) => (
                            <th
                              key={columnIndex}
                              scope="col"
                              className="border border-border bg-muted/40 px-3 py-2 align-top font-semibold"
                            >
                              {column}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map(row => (
                          <tr key={row[0]}>
                            {row.map((cell, cellIndex) =>
                              cellIndex === 0 ? (
                                <th
                                  key={cellIndex}
                                  scope="row"
                                  className="border border-border bg-muted/20 px-3 py-2 align-top font-semibold"
                                >
                                  {cell}
                                </th>
                              ) : (
                                <td
                                  key={cellIndex}
                                  className="border border-border px-3 py-2 align-top text-foreground/90"
                                >
                                  {cell}
                                </td>
                              )
                            )}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
              </div>
            ))}
          </div>
        </section>

        <section className="py-14">
          <div className="container">
            <div className="mx-auto max-w-3xl rounded-3xl bg-primary px-7 py-12 text-center text-primary-foreground shadow-xl sm:px-12">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                {guide.ctaHeading}
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-7 opacity-90">
                {guide.ctaBody}
              </p>
              <a href={guide.ctaHref} className="mt-8 inline-flex">
                <Button
                  size="lg"
                  variant="secondary"
                  className="gap-2 px-8 py-6 text-base font-bold"
                >
                  {guide.ctaLabel} <ArrowRight className="h-5 w-5" />
                </Button>
              </a>
              {guide.extraCta ? (
                <p className="mt-5 text-sm opacity-90">
                  <Link href={guide.extraCta.href} className="underline">
                    {guide.extraCta.label}
                  </Link>
                </p>
              ) : null}
            </div>
          </div>
        </section>

        <section id="faq" className="pb-16 md:pb-20">
          <div className="container max-w-3xl">
            <h2 className="font-display text-center text-3xl font-bold sm:text-4xl">
              Common questions
            </h2>
            <Accordion type="single" collapsible className="mt-10">
              {guide.faqs.map(faq => (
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
