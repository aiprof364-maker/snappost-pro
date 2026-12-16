import type { TradeFaq } from "./tradeLandingPages";

export type GuideListItem = {
  lead?: string;
  text: string;
};

export type GuideSection = {
  heading?: string;
  paragraphs?: string[];
  items?: GuideListItem[];
  ordered?: boolean;
};

export type GuidePage = {
  title: string;
  description: string;
  path: string;
  h1: string;
  intro: string[];
  heroCtaLabel: string;
  sections: GuideSection[];
  ctaHeading: string;
  ctaBody: string;
  ctaLabel: string;
  ctaHref: string;
  extraCta?: { label: string; href: string };
  faqs: readonly TradeFaq[];
};

export const whatToPostGuide: GuidePage = {
  title: "What to Post on Facebook After Every Job | SnapPost Pro",
  description:
    "Finished a job? Post this. The 5 posts that turn one finished job into enquiries, plus a free sample Reel made from your own job photo.",
  path: "/guides/what-to-post-on-facebook-after-every-job",
  h1: "What to post on Facebook after every job",
  intro: [
    "You did the work. A photo of it, posted the same day with the right words, is the cheapest advertising a local business can get. Most owners take the photo and never post it, or post it with no caption and no way for a reader to act. This guide is the five posts that fix that.",
  ],
  heroCtaLabel: "Get your free sample Reel",
  sections: [
    {
      heading: "Post 1 — The finished job, same day",
      paragraphs: [
        "One clear photo of the finished work, taken straight on, in daylight if you can. Caption formula: what it was, where it was, one detail that shows care.",
        "Example: \"New cedar deck finished in Medina. Homeowner wanted the steps wide enough for two chairs, so we built them at five feet and matched the railing to the house trim. Booking into next month now.\"",
      ],
    },
    {
      heading: "Post 2 — Before and after, same angle",
      paragraphs: [
        "Take the before photo when you arrive, from the spot you will stand in for the after photo. Same angle is what makes the change land. Caption names the problem first, then the fix.",
      ],
    },
    {
      heading: "Post 3 — The detail nobody sees",
      paragraphs: [
        "A close-up of the part of the job that shows your standard: the cut line, the flashing, the colour match, the tidy edges. One sentence on why you do it that way. This is the post other trades respect and homeowners remember.",
      ],
    },
    {
      heading: "Post 4 — The customer, in their words",
      paragraphs: [
        "A review screenshot or one sentence from the customer, with their permission. Post it the week it arrives, not months later.",
      ],
    },
    {
      heading: "Post 5 — The opening",
      paragraphs: [
        "One honest line about your diary: two spots next week, booking into a named month, last call before a season change. Specific beats vague. Never invent scarcity you do not have.",
      ],
    },
    {
      heading: "The pace that holds up",
      paragraphs: [
        "Two to four posts a week from real jobs beats a daily burst that stops. Batch it: take five to ten photos on every job, write the caption while the job is fresh, post the finished one the same day.",
      ],
    },
  ],
  ctaHeading: "Do not want to write these?",
  ctaBody:
    "That is the whole job SnapPost Pro does. Send us one photo of a finished job and we will make your first branded post and a short Reel from it, free, for you to approve before anything goes live.",
  ctaLabel: "Get your free sample",
  ctaHref:
    "https://snappostpro.com/free-post?utm_source=seo&utm_medium=organic&utm_campaign=what-to-post-after-every-job",
  faqs: [
    {
      question: "How soon after a job should I post?",
      answer:
        "The same day. The photo is on your phone, the details are fresh, and a Page with a post from today reads as a business that is busy now.",
    },
    {
      question: "Do I need a logo on the photo?",
      answer:
        "A small, consistent brand mark helps people connect the post to your truck and your quote. Keep it in a corner and keep it small.",
    },
    {
      question: "What if I hate writing captions?",
      answer:
        "Use the formula above, or send the photo to us and approve what we write. Either way, the photo without words is the part that costs you.",
    },
    {
      question: "How long should the caption be?",
      answer:
        "Two to four sentences. What it was, where it was, one detail, one next step.",
    },
  ],
};

export const paintersPostsGuide: GuidePage = {
  title: "Facebook Post Ideas for Painters | SnapPost Pro",
  description:
    "12 Facebook posts a painting company can make from jobs it already did, with example captions written out. Plus a free sample Reel from your own job photo.",
  path: "/guides/facebook-post-ideas-for-painters",
  h1: "Facebook post ideas for painters",
  intro: [
    "Painting is the most visual trade there is, and most painting Pages post a finished wall with no words and wonder why nothing happens. These twelve posts come straight off jobs you have already done. Each one has the caption written out so you can copy the pattern.",
  ],
  heroCtaLabel: "Get your free sample Reel",
  sections: [
    {
      ordered: true,
      items: [
        {
          lead: "The colour reveal.",
          text: "Finished room, daylight. \"Living room in two coats of warm white. The old colour was a yellow that made the room feel smaller. This one opened it right up.\"",
        },
        {
          lead: "Before and after, same corner.",
          text: "\"Same corner, four days apart. Walls repaired, ceiling repainted, trim in satin. The room the family actually lives in now.\"",
        },
        {
          lead: "The prep nobody photographs.",
          text: "Masking, filling, sanding. \"The finish is decided before the paint comes out. Two hours of prep in this hallway is why the topcoat sits flat.\"",
        },
        {
          lead: "Cabinet close-up.",
          text: "\"Kitchen cabinets sprayed in place. Doors off, hardware labelled, three coats. Cheaper than replacing the kitchen, and it looks like a new one.\"",
        },
        {
          lead: "Exterior, whole house.",
          text: "Name the suburb and the colour. Homeowners search by looking at houses like theirs.",
        },
        {
          lead: "The detail line.",
          text: "A cut line along a ceiling or a door edge, close up. One sentence on how you get it straight.",
        },
        {
          lead: "Colour help.",
          text: "Two swatches on a wall in real light. \"Choosing between these two for a north-facing room. The one on the left wins in morning light.\"",
        },
        {
          lead: "Meet the painter.",
          text: "One person, one fact, one photo on a job.",
        },
        {
          lead: "The review.",
          text: "A customer's words, with permission, posted the week they said it.",
        },
        {
          lead: "Season opening.",
          text: "\"Exteriors book out first in spring. We have two houses left in April, then we are into May.\"",
        },
        {
          lead: "Old work holding up.",
          text: "A job from three years ago, photographed again. \"Painted this weatherboard in 2023. Still sound, no peeling. Prep is why.\"",
        },
        {
          lead: "The problem fix.",
          text: "Peeling, stains, water damage, with the cause named. \"This stain kept coming back because the leak above it was never fixed. Fixed the leak, sealed it, then painted.\"",
        },
      ],
    },
    {
      heading: "The pattern underneath all twelve",
      paragraphs: [
        "Photo from a real job, caption that says what it was and where, one detail that proves care, one next step. Two to four a week is enough if every one of them comes from real work.",
      ],
    },
  ],
  ctaHeading: "Skip the writing entirely",
  ctaBody:
    "Send SnapPost Pro one photo from a finished painting job and we will turn it into a branded post and a short Reel, free, for your approval. It is the same system behind our done-for-you posting plans for painters.",
  ctaLabel: "Get your free sample",
  ctaHref:
    "https://snappostpro.com/free-post?utm_source=seo&utm_medium=organic&utm_campaign=facebook-post-ideas-for-painters",
  extraCta: { label: "See the painters page", href: "/painters" },
  faqs: [
    {
      question: "How often should a painting company post?",
      answer:
        "Two to four times a week from real jobs. Consistency for a year beats a month of daily posts.",
    },
    {
      question: "Should I post prices?",
      answer:
        "Ranges help readers qualify themselves. Exact quotes belong in an estimate, not a caption.",
    },
    {
      question: "Do before and after posts actually bring work?",
      answer:
        "They are the posts homeowners save and show a partner. Same angle, same light, problem named first.",
    },
  ],
};

export const petPortraitGuide: GuidePage = {
  title: "AI Pet Portrait From Your Photo — Free Preview | Pawtrait Studio",
  description:
    "Turn one photo of your dog or cat into a painted-style portrait. Free watermarked preview by email within 24 hours. Unlock the full portrait for US$29, canvas from US$49.",
  path: "/guides/ai-pet-portrait-from-photo",
  h1: "AI pet portrait from a photo",
  intro: [
    "Send one clear photo of your pet and we paint it in a classic portrait style, the kind that used to need a sitting and a very patient dog. You see a free watermarked preview first. You only pay if you love it.",
  ],
  heroCtaLabel: "Start your free preview",
  sections: [
    {
      heading: "How it works",
      ordered: true,
      items: [
        { text: "Upload one photo and your email at the Pawtrait page." },
        {
          text: "Pick a style. Royal, Renaissance, and more, each shown as a real example before you choose.",
        },
        {
          text: "Your preview arrives by email within 24 hours, watermarked.",
        },
        {
          text: "Unlock the full portrait for US$29, or order it on canvas from US$49.",
        },
      ],
    },
    {
      heading: "What makes a good photo",
      items: [
        { text: "Face clear and in focus, eyes visible." },
        { text: "Daylight or a bright room. Avoid heavy shadow across the face." },
        { text: "One pet per portrait works best." },
        {
          text: "The photo does not need to be perfect. If we cannot paint from it, we will tell you and ask for another, free.",
        },
      ],
    },
    {
      heading: "Styles people choose most",
      paragraphs: [
        "Royal (crown and regalia, the most popular), Renaissance (old-master painting), and classic studio looks. Every style is shown on a real example pet on the Pawtrait page before you pick, so what you choose is what you get.",
      ],
    },
    {
      heading: "What it costs",
      paragraphs: [
        "Preview: free. Full digital portrait: US$29. Canvas, ready to hang: from US$49. No subscription, no account, nothing charged until you have seen your preview and chosen to unlock it.",
      ],
    },
  ],
  ctaHeading: "See your pet painted, free",
  ctaBody:
    "Upload one photo and get a real watermarked preview by email within 24 hours. You only pay if you love it.",
  ctaLabel: "Start here",
  ctaHref:
    "https://snappostpro.com/pawtrait?utm_source=seo&utm_medium=organic&utm_campaign=ai-pet-portrait-from-photo",
  faqs: [
    {
      question: "How long does the preview take?",
      answer:
        "Within 24 hours, usually faster. It is a real portrait made from your photo, not an instant filter, which is why it is emailed rather than generated in the browser.",
    },
    {
      question: "Can you do cats as well as dogs?",
      answer: "Yes. Any pet with a clear photo.",
    },
    {
      question: "What if I do not like the preview?",
      answer: "Then you pay nothing. The preview is free either way.",
    },
    {
      question: "Can I give one as a gift?",
      answer:
        "Yes, portraits and canvas are the most common gifts ordered. Upload the photo, unlock, and send or print.",
    },
  ],
};

export const GUIDE_PAGES: readonly GuidePage[] = [
  whatToPostGuide,
  paintersPostsGuide,
  petPortraitGuide,
];
