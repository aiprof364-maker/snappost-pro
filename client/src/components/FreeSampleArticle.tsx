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
import type { GuideSection } from "@shared/guidePages";
import {
  FREE_SAMPLES_HUB_PATH,
  type FreeSamplePage,
} from "@shared/freeSamplePages";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Link } from "wouter";

function SampleSection({ section, index }: { section: GuideSection; index: number }) {
  return (
    <div key={section.heading ?? `section-${index}`}>
      {section.heading ? (
        <h3 className="font-display text-xl font-bold sm:text-2xl">
          {section.heading}
        </h3>
      ) : null}
      {section.paragraphs?.map(paragraph => (
        <p key={paragraph.slice(0, 40)} className="mt-4 leading-7 text-foreground/90">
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
              {section.table.rows.map((row, rowIndex) => (
                <tr key={rowIndex}>
                  {row.map((cell, cellIndex) => (
                    <td
                      key={cellIndex}
                      className="border border-border px-3 py-2 align-top text-foreground/90"
                    >
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

export default function FreeSampleArticle({ page }: { page: FreeSamplePage }) {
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
              <Link href={FREE_SAMPLES_HUB_PATH} className="inline-flex items-center gap-1 underline">
                <ArrowLeft className="h-4 w-4" /> All free samples
              </Link>
            </p>
            <h1 className="mt-4 font-display text-4xl font-bold sm:text-5xl">
              {page.h1}
            </h1>
            {page.problem.map(paragraph => (
              <p
                key={paragraph.slice(0, 40)}
                className="mt-6 text-lg leading-8 text-muted-foreground"
              >
                {paragraph}
              </p>
            ))}
            <p className="mt-6 text-lg font-semibold leading-8">
              The sample below is free, complete, and yours to use. No email,
              no signup, no card.
            </p>
          </div>
        </section>

        <section className="pb-4">
          <div className="container max-w-3xl">
            <div className="rounded-3xl border border-border bg-muted/20 px-6 py-8 sm:px-10">
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                {page.sampleHeading}
              </h2>
              {page.sampleIntro.map(paragraph => (
                <p key={paragraph.slice(0, 40)} className="mt-4 leading-7 text-foreground/90">
                  {paragraph}
                </p>
              ))}
              <div className="mt-8 space-y-10">
                {page.sample.map((section, index) => (
                  <SampleSection key={index} section={section} index={index} />
                ))}
              </div>
              {page.sampleNote ? (
                <p className="mt-8 leading-7 text-muted-foreground">{page.sampleNote}</p>
              ) : null}
            </div>
          </div>
        </section>

        <section className="py-12">
          <div className="container max-w-3xl">
            <h2 className="font-display text-2xl font-bold sm:text-3xl">
              What the full kit adds: {page.kitName}
            </h2>
            <ul className="mt-4 list-disc space-y-3 pl-6 leading-7 text-foreground/90">
              {page.kitInside.map(item => (
                <li key={item.slice(0, 40)}>{item}</li>
              ))}
            </ul>
          </div>
        </section>

        <section className="pb-14">
          <div className="container">
            <div className="mx-auto max-w-3xl rounded-3xl bg-primary px-7 py-12 text-center text-primary-foreground shadow-xl sm:px-12">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                Get the full kit
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-base leading-7 opacity-90">
                {page.priceLine} Instant download, ready straight after
                purchase.
              </p>
              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                {page.offerLinks.map((link, index) =>
                  index === 0 ? (
                    <a key={link.href} href={link.href} className="inline-flex">
                      <Button
                        size="lg"
                        variant="secondary"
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
            </div>
            {page.closing ? (
              <p className="mx-auto mt-8 max-w-3xl leading-7 text-muted-foreground">
                {page.closing}
              </p>
            ) : null}
            <p className="mx-auto mt-8 max-w-3xl text-sm">
              <Link href={FREE_SAMPLES_HUB_PATH} className="inline-flex items-center gap-1 underline">
                <ArrowLeft className="h-4 w-4" /> See the other free samples
              </Link>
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
      <SiteFooter />
    </div>
  );
}
