/**
 * Templates for the free Google Business Profile description generator at
 * /free-google-business-description-generator. The generator runs entirely
 * in the browser: the visitor picks a business category and a tone, fills in
 * their details, and gets one finished description back.
 *
 * The twelve templates are adapted from the six business description
 * templates in the Google Business Profile Template Kit (the paid product):
 * same structure, same promises, same wording wherever the kit's fill-in
 * brackets map onto this tool's inputs. The kit's call-to-action line with
 * a phone number and website is dropped, because the kit's own rules say
 * contact details stay out of the description: the profile shows both one
 * tap away. Each category gets a professional variant that stays close to
 * the kit text and a friendlier rewording of the same content.
 *
 * House style: the benefit lands in the first line, no emojis, no em
 * dashes, no "not just X" constructions. Google allows 750 characters for
 * a profile description, and generateGbpDescription never returns more:
 * optional sentences are dropped first, then the text is trimmed at a word
 * boundary as a last resort.
 */

export type GbpCategory =
  | "trades"
  | "food"
  | "beauty"
  | "retail"
  | "property-events"
  | "pet-care";

export type GbpTone = "friendly" | "professional";

export type GbpTemplate = {
  category: GbpCategory;
  tone: GbpTone;
  template: string;
};

export type GbpDescriptionInputs = {
  businessName: string;
  town: string;
  yearsInBusiness?: string;
  services: string[];
  standoutFact?: string;
};

export const GBP_DESCRIPTION_LIMIT = 750;

export const GBP_CATEGORIES: readonly {
  id: GbpCategory;
  label: string;
  servicesPlaceholder: string;
}[] = [
  {
    id: "trades",
    label: "Trades and Home Services",
    servicesPlaceholder: "e.g. hot water repairs",
  },
  {
    id: "food",
    label: "Food and Hospitality",
    servicesPlaceholder: "e.g. all-day brunch",
  },
  {
    id: "beauty",
    label: "Beauty Wellness and Fitness",
    servicesPlaceholder: "e.g. balayage and colour",
  },
  {
    id: "retail",
    label: "Retail",
    servicesPlaceholder: "e.g. work boots and safety gear",
  },
  {
    id: "property-events",
    label: "Property and Events",
    servicesPlaceholder: "e.g. rental property management",
  },
  {
    id: "pet-care",
    label: "Pet and Care Services",
    servicesPlaceholder: "e.g. dog grooming",
  },
];

export const GBP_TONES: readonly { id: GbpTone; label: string }[] = [
  { id: "friendly", label: "Friendly" },
  { id: "professional", label: "Professional" },
];

const YEARS_SENTENCES: Record<GbpTone, string> = {
  professional: "We have been in business for {years} years.",
  friendly:
    "We have been doing this for {years} years, and most of our work comes from locals who recommend us.",
};

export const GBP_TEMPLATES: readonly GbpTemplate[] = [
  // Trades and home services, adapted from kit Template 1
  {
    category: "trades",
    tone: "professional",
    template:
      "{name} is a local team based in {town}. We handle {services} for homes and small businesses across the area. Every job is quoted before we start, done by qualified staff, and backed by a written guarantee. Tidy work, honest timelines, and a real person on the phone when you call.{yearsSentence}{standoutSentence}",
  },
  {
    category: "trades",
    tone: "friendly",
    template:
      "Welcome to {name}, your local team in {town}. We look after {services} for homes and small businesses around the area, and we treat every job like it is at our own place. Quotes before we start, tidy work, honest timelines, and a written guarantee on the job.{yearsSentence}{standoutSentence}",
  },
  // Food and hospitality, adapted from kit Template 2
  {
    category: "food",
    tone: "professional",
    template:
      "{name} is a cafe and eatery in {town}, known for food made fresh and cooked to order. Our menu covers {services}, with vegetarian and gluten-free options and takeaway available. Find us in the heart of {town}. Bookings and orders are welcome, and walk-ins are always looked after.{yearsSentence}{standoutSentence}",
  },
  {
    category: "food",
    tone: "friendly",
    template:
      "Welcome to {name} in {town}, where everything is made fresh and cooked to order. Come in for {services}, with vegetarian and gluten-free options and takeaway when you are in a hurry. Good food, friendly faces, and a table waiting for you.{yearsSentence}{standoutSentence}",
  },
  // Beauty, wellness and fitness, adapted from kit Template 3
  {
    category: "beauty",
    tone: "professional",
    template:
      "{name} is a salon and studio in {town}, offering {services}. Our qualified team works by appointment, with evening and weekend hours for people who work weekdays. New clients are welcome, and your first visit starts with a free consultation.{yearsSentence}{standoutSentence}",
  },
  {
    category: "beauty",
    tone: "friendly",
    template:
      "Welcome to {name} in {town}, your spot for {services}. Our friendly, qualified team works by appointment, with evening and weekend times that fit around your work week. New faces are always welcome, and your first visit starts with a free consultation on us.{yearsSentence}{standoutSentence}",
  },
  // Retail, adapted from kit Template 4
  {
    category: "retail",
    tone: "professional",
    template:
      "{name} is an independent shop in {town}. We stock {services}, with new stock arriving regularly. You get advice from people who use what we sell, plus local delivery and click and collect. Visit us in {town} and see the range in person.{yearsSentence}{standoutSentence}",
  },
  {
    category: "retail",
    tone: "friendly",
    template:
      "Welcome to {name}, an independent shop in {town}. On our shelves you will find {services}, with fresh stock landing regularly. Ask us anything: we use what we sell, and we are happy to help you pick the right thing. Local delivery and click and collect available.{yearsSentence}{standoutSentence}",
  },
  // Property and events, adapted from kit Template 5
  {
    category: "property-events",
    tone: "professional",
    template:
      "{name} provides property and events services across {town} and the surrounding area. Our services cover {services}, with one point of contact from start to finish. Reliable communication, clear pricing agreed up front, and every detail handled by our own team.{yearsSentence}{standoutSentence}",
  },
  {
    category: "property-events",
    tone: "friendly",
    template:
      "Welcome to {name}, helping people across {town} and nearby with {services}. You deal with one friendly point of contact from the first call to the final tidy-up, with clear pricing agreed before we start. Tell us what you are planning and we will look after the rest.{yearsSentence}{standoutSentence}",
  },
  // Pet and care services, adapted from kit Template 6
  {
    category: "pet-care",
    tone: "professional",
    template:
      "{name} offers pet and care services in {town} and across the surrounding area, including {services}. You get photo updates and a daily report, so you always know how things are going. We are fully insured and our team is police checked.{yearsSentence}{standoutSentence}",
  },
  {
    category: "pet-care",
    tone: "friendly",
    template:
      "Welcome to {name} in {town}, where your pets and loved ones are looked after like our own. We offer {services}, and you get photo updates and a daily report so you can relax while you are away. Fully insured, police checked, and genuinely fond of the work.{yearsSentence}{standoutSentence}",
  },
];

/** Tidy one visitor input so it sits cleanly inside a template. */
export function normalizeGbpInput(value: string): string {
  return value.trim().replace(/\s+/g, " ").replace(/\.+$/, "");
}

function joinServices(services: string[]): string {
  if (services.length === 0) return "";
  if (services.length === 1) return services[0];
  if (services.length === 2) return `${services[0]} and ${services[1]}`;
  return `${services[0]}, ${services[1]} and ${services[2]}`;
}

function sentenceCase(value: string): string {
  if (!value) return "";
  return value.charAt(0).toUpperCase() + value.slice(1);
}

function fillTemplate(
  template: string,
  values: {
    name: string;
    town: string;
    services: string;
    yearsSentence: string;
    standoutSentence: string;
  }
): string {
  return template
    .replaceAll("{name}", values.name)
    .replaceAll("{town}", values.town)
    .replaceAll("{services}", values.services)
    .replaceAll("{yearsSentence}", values.yearsSentence)
    .replaceAll("{standoutSentence}", values.standoutSentence)
    .replace(/\s+/g, " ")
    .trim();
}

function trimToLimit(text: string): string {
  if (text.length <= GBP_DESCRIPTION_LIMIT) return text;
  const sliced = text.slice(0, GBP_DESCRIPTION_LIMIT - 1);
  const lastSpace = sliced.lastIndexOf(" ");
  const cut = lastSpace > 0 ? sliced.slice(0, lastSpace) : sliced;
  return `${cut.trimEnd()}.`;
}

/**
 * Build one finished Google Business Profile description from the kit
 * template for the chosen category and tone. Returns an empty string when
 * the business name or town is blank, so the page can prompt for them
 * instead of showing a description with a hole in it. The result never
 * exceeds Google's 750 character limit: the standout sentence is dropped
 * first, then the years sentence, then the text is trimmed at a word
 * boundary.
 */
export function generateGbpDescription(
  category: GbpCategory,
  tone: GbpTone,
  inputs: GbpDescriptionInputs
): string {
  const name = normalizeGbpInput(inputs.businessName);
  const town = normalizeGbpInput(inputs.town);
  if (!name || !town) return "";

  const entry = GBP_TEMPLATES.find(
    template => template.category === category && template.tone === tone
  );
  if (!entry) return "";

  const services = inputs.services
    .map(normalizeGbpInput)
    .filter(service => service.length > 0)
    .slice(0, 3);
  const servicesText =
    joinServices(services) || "the services listed on this profile";

  const years = normalizeGbpInput(inputs.yearsInBusiness ?? "");
  const yearsSentence = years
    ? ` ${YEARS_SENTENCES[tone].replace("{years}", years)}`
    : "";

  const standout = normalizeGbpInput(inputs.standoutFact ?? "");
  const standoutSentence = standout ? ` ${sentenceCase(standout)}.` : "";

  const full = fillTemplate(entry.template, {
    name,
    town,
    services: servicesText,
    yearsSentence,
    standoutSentence,
  });
  if (full.length <= GBP_DESCRIPTION_LIMIT) return full;

  const withoutStandout = fillTemplate(entry.template, {
    name,
    town,
    services: servicesText,
    yearsSentence,
    standoutSentence: "",
  });
  if (withoutStandout.length <= GBP_DESCRIPTION_LIMIT) return withoutStandout;

  const bare = fillTemplate(entry.template, {
    name,
    town,
    services: servicesText,
    yearsSentence: "",
    standoutSentence: "",
  });
  return trimToLimit(bare);
}
