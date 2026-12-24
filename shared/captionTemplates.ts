/**
 * Templates for the free Facebook caption generator at
 * /free-caption-generator. The generator runs entirely in the browser: the
 * visitor picks a business type and a tone, types one line about the job or
 * photo, and gets the matching templates back with that line filled in.
 *
 * House style for every template: the benefit lands in the first line, no
 * emojis, no em dashes, no "not just X" constructions. Each template takes a
 * single {detail} slot, written to read as a short noun phrase, for example
 * "new cedar deck in Medina" or "balayage and a cut for a new client".
 */

export type CaptionBusinessType = "trades" | "food" | "beauty" | "retail";

export type CaptionTone = "friendly" | "professional";

export type CaptionTemplate = {
  businessType: CaptionBusinessType;
  tone: CaptionTone;
  template: string;
};

export const CAPTION_BUSINESS_TYPES: readonly {
  id: CaptionBusinessType;
  label: string;
  detailPlaceholder: string;
}[] = [
  {
    id: "trades",
    label: "Trades and home services",
    detailPlaceholder: "e.g. new cedar deck in Medina, finished today",
  },
  {
    id: "food",
    label: "Food and hospitality",
    detailPlaceholder: "e.g. slow-cooked lamb shoulder with rosemary potatoes",
  },
  {
    id: "beauty",
    label: "Beauty, wellness and fitness",
    detailPlaceholder: "e.g. balayage and a cut for a first-time client",
  },
  {
    id: "retail",
    label: "Retail and creative",
    detailPlaceholder: "e.g. handmade ceramic mugs back in stock",
  },
];

export const CAPTION_TONES: readonly { id: CaptionTone; label: string }[] = [
  { id: "friendly", label: "Friendly" },
  { id: "professional", label: "Professional" },
];

export const CAPTION_TEMPLATES: readonly CaptionTemplate[] = [
  // Trades and home services — friendly
  {
    businessType: "trades",
    tone: "friendly",
    template:
      "Another happy customer, another job done right: {detail}. Thinking about something similar at your place? Send us a message and we will talk it through.",
  },
  {
    businessType: "trades",
    tone: "friendly",
    template:
      "This is the part of the week we like best, handing over a finished job: {detail}. If your place needs the same treatment, our diary is open. Message us for a quote.",
  },
  {
    businessType: "trades",
    tone: "friendly",
    template:
      "From first measure to final tidy-up, this one came together beautifully: {detail}. Want results like this at your place? Get in touch and we will book you in.",
  },
  // Trades and home services — professional
  {
    businessType: "trades",
    tone: "professional",
    template:
      "Completed today: {detail}. Every job gets the same standard: a tidy site, clear communication and work we are happy to put our name on. Contact us to discuss your project.",
  },
  {
    businessType: "trades",
    tone: "professional",
    template:
      "Finished this week: {detail}. We are now booking new work. Send us a message with what you have in mind and we will arrange a quote.",
  },
  {
    businessType: "trades",
    tone: "professional",
    template:
      "Quality you can see in the details: {detail}. If you are planning work at your property, talk to a team that treats it like their own. Message us to get started.",
  },
  // Food and hospitality — friendly
  {
    businessType: "food",
    tone: "friendly",
    template:
      "Fresh, hot and ready to go: {detail}. Pop in and grab yours today, or message us to order ahead. We would love to feed you.",
  },
  {
    businessType: "food",
    tone: "friendly",
    template:
      "This one has been flying out the door: {detail}. Come and taste what the fuss is about. We are open today and ready when you are.",
  },
  {
    businessType: "food",
    tone: "friendly",
    template:
      "Made fresh this morning and worth every bite: {detail}. Tag someone who needs this in their life, then come and get yours.",
  },
  // Food and hospitality — professional
  {
    businessType: "food",
    tone: "professional",
    template:
      "On the menu today: {detail}. Made fresh in our kitchen and available while it lasts. Visit us in store, or order ahead by message.",
  },
  {
    businessType: "food",
    tone: "professional",
    template:
      "Quality ingredients, made with care: {detail}. Available today at our counter. Message us to reserve yours before it sells out.",
  },
  {
    businessType: "food",
    tone: "professional",
    template:
      "Prepared fresh daily by our team: {detail}. Call in today, or send us a message to place an order.",
  },
  // Beauty, wellness and fitness — friendly
  {
    businessType: "beauty",
    tone: "friendly",
    template:
      "Fresh look, happy client: {detail}. Ready for yours? Bookings are open this week. Send us a message to grab your spot.",
  },
  {
    businessType: "beauty",
    tone: "friendly",
    template:
      "We loved creating this one: {detail}. You deserve to feel this good too. Book your appointment today and let us look after you.",
  },
  {
    businessType: "beauty",
    tone: "friendly",
    template:
      "That just-left-the-salon feeling: {detail}. Appointments fill fast, so message us now to secure yours.",
  },
  // Beauty, wellness and fitness — professional
  {
    businessType: "beauty",
    tone: "professional",
    template:
      "Now booking: {detail}. Appointments are available this week. Message us to book a time that suits you.",
  },
  {
    businessType: "beauty",
    tone: "professional",
    template:
      "A result our client loved: {detail}. Book your own appointment today and leave feeling the difference.",
  },
  {
    businessType: "beauty",
    tone: "professional",
    template:
      "Appointments open for: {detail}. Places are limited each week. Contact us to reserve yours.",
  },
  // Retail and creative — friendly
  {
    businessType: "retail",
    tone: "friendly",
    template:
      "New in store and already a favourite: {detail}. Pop in and see it in person, or message us and we will put one aside for you.",
  },
  {
    businessType: "retail",
    tone: "friendly",
    template:
      "Just landed on our shelves: {detail}. Come and grab yours before it goes. We are open today and happy to help.",
  },
  {
    businessType: "retail",
    tone: "friendly",
    template:
      "The one everyone asks about is back: {detail}. In store now while stock lasts. Message us to reserve yours.",
  },
  // Retail and creative — professional
  {
    businessType: "retail",
    tone: "professional",
    template:
      "Now in stock: {detail}. Available in store today. Message us to check sizes, colours or availability.",
  },
  {
    businessType: "retail",
    tone: "professional",
    template:
      "New arrival: {detail}. Quality you can see and feel in person. Visit us in store, or contact us to order.",
  },
  {
    businessType: "retail",
    tone: "professional",
    template:
      "Available now, in store and by message order: {detail}. Stock is limited, so contact us to secure yours.",
  },
];

/** Tidy the visitor's one line so it sits cleanly inside a template. */
export function normalizeCaptionDetail(detail: string): string {
  return detail.trim().replace(/\s+/g, " ").replace(/\.+$/, "");
}

/**
 * Fill the templates for one business type and tone with the visitor's line.
 * Returns an empty list when the line is blank, so the page can prompt for
 * it instead of showing captions with a hole in them.
 */
export function generateCaptions(
  businessType: CaptionBusinessType,
  tone: CaptionTone,
  detail: string
): string[] {
  const cleaned = normalizeCaptionDetail(detail);
  if (!cleaned) return [];
  return CAPTION_TEMPLATES.filter(
    template => template.businessType === businessType && template.tone === tone
  ).map(template => template.template.replace("{detail}", cleaned));
}
