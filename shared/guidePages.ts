import type { TradeFaq } from "./tradeLandingPages";

export type GuideListItem = {
  lead?: string;
  text: string;
};

export type GuideTable = {
  columns: string[];
  rows: string[][];
};

export type GuideSection = {
  heading?: string;
  paragraphs?: string[];
  items?: GuideListItem[];
  ordered?: boolean;
  table?: GuideTable;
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
  extraCta: {
    label: "Compare SnapPost Pro with Buffer, Canva and Hootsuite",
    href: "/guides/snap-post-pro-vs-buffer-canva-hootsuite",
  },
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

export const comparisonGuide: GuidePage = {
  title: "SnapPost Pro vs Buffer, Canva and Hootsuite | SnapPost Pro",
  description:
    "An honest comparison for local businesses. SnapPost Pro starts from a photo of finished work; Buffer, Canva and Hootsuite start from a blank post, design or dashboard. Prices, scheduling, and when each tool is the better choice.",
  path: "/guides/snap-post-pro-vs-buffer-canva-hootsuite",
  h1: "SnapPost Pro vs Buffer, Canva and Hootsuite: Which is right for a local business?",
  intro: [
    "Buffer, Canva and Hootsuite are good tools. They were built for people whose job is social media. SnapPost Pro was built for people whose job is the work in the photo.",
    "If you finish a job, take a photo of it, and then stare at a blank caption box at night, that blank box is the problem SnapPost solves. Upload the photo, it writes the caption, adds your branding, and you review it and publish to your Facebook Page. No calendar to plan, no template to design from, no dashboard to learn first.",
    "If you already plan content weeks ahead, run several accounts, or need reports and team approvals, one of the tools below is probably the better fit — and this page says which, honestly.",
  ],
  heroCtaLabel: "Try the free preview",
  sections: [
    {
      heading: "At a glance",
      paragraphs: [
        "Competitor prices checked on each vendor's own pricing page on 22 December 2026.",
      ],
      table: {
        columns: ["", "SnapPost Pro", "Buffer", "Canva Pro", "Hootsuite"],
        rows: [
          [
            "Built for",
            "Local businesses posting their own finished work",
            "Solo creators and small teams scheduling ahead",
            "Designing graphics, with scheduling added on paid plans",
            "Teams managing social as a department",
          ],
          [
            "Starts from",
            "A photo of finished work",
            "A blank post / queue",
            "A blank design / template",
            "A blank post in a dashboard",
          ],
          [
            "Caption written for you",
            "Yes — AI caption from your photo, you review/edit it",
            "AI Assistant helps draft; you start the post",
            "AI tools inside a design workflow",
            "AI included; you start the post",
          ],
          [
            "Your branding on the post",
            "Yes — optional logo overlay",
            "Not its core job",
            "Yes — Brand Kits (5 on Pro)",
            "Templates via Canva integration",
          ],
          [
            "Publishes to",
            "1 Facebook Page (DIY)",
            "12 networks incl. Facebook, Instagram, LinkedIn, TikTok",
            "Facebook Pages, Instagram Business and others, one destination per design at a time",
            "Multiple networks",
          ],
          [
            "Scheduling",
            "No — posts go out when you hit publish",
            "Yes — core feature",
            "Yes — Content Planner, paid plans only",
            "Yes — core feature",
          ],
          [
            "Analytics / team approvals",
            "No",
            "Analytics on paid plans; approvals on Team",
            "Limited; no inbox or deep analytics",
            "Yes — reports, inbox, approvals on higher plans",
          ],
          [
            "Free plan",
            "$0, 5 posts/mo, no card",
            "$0, up to 3 channels, 10 queued posts per channel",
            "$0, no scheduling",
            "No free plan, 14-day trial",
          ],
          [
            "Paid from",
            "Starter US$19/mo (30 posts), Pro US$29/mo (300 posts), 7-day trial",
            "Essentials US$6 per channel/mo",
            "US$18/mo, or US$12/mo billed yearly",
            "Essentials US$69/mo billed yearly (1 user, 5 accounts)",
          ],
          [
            "Done-for-you option",
            "Yes — we write, brand and publish for you, you approve first (from US$59/mo)",
            "No",
            "No",
            "No",
          ],
        ],
      },
    },
    {
      heading: "When Buffer is the better choice",
      paragraphs: [
        "You post to several networks, you like planning a queue ahead of time, and $6 per channel is cheap for that. Buffer is the simplest scheduler here. It does not start from your job photo or write the finished post for you — you still bring the words and the picture.",
      ],
    },
    {
      heading: "When Canva is the better choice",
      paragraphs: [
        "You enjoy designing, or you need flyers, menus and graphics as well as posts. Canva Pro (US$18/mo, US$12/mo yearly) is a design tool first; scheduling is included on paid plans, one destination per design at a time, and Instagram scheduling needs a desktop browser. If designing is the part you dread, Canva gives you a bigger version of that job, not a smaller one.",
      ],
    },
    {
      heading: "When Hootsuite is the better choice",
      paragraphs: [
        "You have a team, several locations, or you need a shared inbox, listening and reports. Hootsuite Essentials starts at US$69/mo billed yearly for one user and 5 accounts, and it goes up per user from there. For a one-person local business that only needs its work seen on Facebook, that is a lot of tool and a lot of money for features you will not open.",
      ],
    },
    {
      heading: "When SnapPost Pro is the better choice",
      items: [
        {
          text: "Your best marketing material is photos of work you have already done",
        },
        { text: "You post to Facebook, and mainly Facebook" },
        {
          text: "Writing the caption is the part that stops you posting at all",
        },
        {
          text: "You want to start free: 5 posts a month, no card, at snappostpro.com/preview — no email before you see the preview",
        },
        {
          text: "Or you do not want to do it at all: the done-for-you service writes, brands and publishes for you, and you approve every post first",
        },
      ],
    },
    {
      heading: "What SnapPost Pro does NOT do",
      paragraphs: [
        "No scheduling, no Instagram publishing in the DIY app, no multi-page posting, no analytics suite, no team seats. If you need any of those today, use one of the tools above. We would rather lose you honestly than sell you a feature that is not there.",
      ],
    },
  ],
  ctaHeading: "Try it with your own job photo",
  ctaBody:
    "Try the free preview at snappostpro.com/preview. Free plan: 5 posts a month, no card required. Founding 100: first 100 get Pro free for 3 months, no card.",
  ctaLabel: "Try the free preview",
  ctaHref: "https://snappostpro.com/preview",
  extraCta: {
    label: "Compare SnapPost Pro with PostHelp",
    href: "/guides/snap-post-pro-vs-posthelp",
  },
  faqs: [
    {
      question: "What is the best tool to turn a job photo into a Facebook post?",
      answer:
        "SnapPost Pro is built for exactly that: upload a photo of finished work, it writes the caption with hashtags, adds your logo if you want it, and publishes to your Facebook Page after you review it. Buffer and Hootsuite are schedulers — you write the post yourself first. Canva is a design tool — you build the graphic yourself first.",
    },
    {
      question: "Is there a cheaper alternative to Hootsuite for a small business?",
      answer:
        "Yes, depending on the job. Buffer Essentials is US$6 per channel a month. SnapPost Pro Starter is US$19 a month for 30 posts and Pro is US$29 a month for 300 posts, with a free plan of 5 posts a month. Hootsuite Essentials is US$69 a month billed yearly.",
    },
    {
      question: "Do I need a scheduler if I post when a job finishes?",
      answer:
        "Not necessarily. Scheduling helps if you plan content ahead. If your posts are \"we just finished this\", publishing at the moment you take the photo can be simpler — that is how SnapPost Pro works.",
    },
  ],
};

export const posthelpGuide: GuidePage = {
  title: "SnapPost Pro vs PostHelp | SnapPost Pro",
  description:
    "An honest comparison for local businesses. PostHelp splits caption writing and publishing across two products, Captions and Calendar; SnapPost Pro does photo, caption, branding and Facebook publishing in one. Prices, scheduling, and when each is the better choice.",
  path: "/guides/snap-post-pro-vs-posthelp",
  h1: "SnapPost Pro vs PostHelp: Which is right for a local business?",
  intro: [
    "PostHelp and SnapPost Pro start from the same place: a photo of work you have just finished. They split on what happens next, and on how many products you need to buy to get a post actually published.",
    "PostHelp sells two separate products. Captions writes posts for five platforms for you to copy and post yourself. Calendar is a second, separately paid product that schedules and publishes approved posts. SnapPost Pro is one product: upload the photo, it writes the caption, adds your branding, and you review it and publish it to your Facebook Page — no second product, no copy-paste step.",
    "If you post to Instagram, LinkedIn, X and Google Business Profile as well as Facebook, PostHelp covers more ground today, and this page says so plainly. If Facebook is where your customers are and you want the photo-to-published path in one place, that is the job SnapPost was built for.",
  ],
  heroCtaLabel: "Try the free preview",
  sections: [
    {
      heading: "At a glance",
      paragraphs: [
        "PostHelp prices checked on PostHelp's own Captions and Calendar pages on 22 December 2026.",
      ],
      table: {
        columns: ["", "SnapPost Pro", "PostHelp Captions", "PostHelp Calendar"],
        rows: [
          [
            "Built for",
            "Local businesses posting finished work to Facebook",
            "Owners who want captions written for several platforms, to post themselves",
            "Owners who want approved posts scheduled and published",
          ],
          [
            "Starts from",
            "A photo of finished work",
            "A photo or a link",
            "An idea, a web page, or your own photos",
          ],
          [
            "Caption written for you",
            "Yes — from your photo, you review/edit it",
            "Yes — tuned per platform, in your saved voice",
            "Yes — drafts in your saved voice",
          ],
          [
            "Your branding on the post",
            "Yes — optional logo overlay on the photo",
            "Not its core job — captions are text",
            "Makes an image, or uses your photo",
          ],
          [
            "Publishes to",
            "1 Facebook Page, in the same product",
            "Nothing — you copy and post it yourself",
            "Facebook, Instagram, LinkedIn, Google Business Profile, YouTube, X (opt-in, pay-per-use)",
          ],
          [
            "Scheduling",
            "No — posts go out when you hit publish",
            "No",
            "Yes — core feature, on paid plans",
          ],
          [
            "Products you need to go photo → published",
            "1",
            "2 (Captions + Calendar)",
            "Calendar alone drafts and publishes",
          ],
          [
            "Free option",
            "$0, 5 posts/mo, ongoing, no card. Free preview with no email before you see it",
            "$0, 20 generations in total, no card",
            "$0, reminder mode only (1 brand, 1 platform) — you post it yourself",
          ],
          [
            "Paid from",
            "Starter US$19/mo (30 posts), Pro US$29/mo (300 posts), 7-day trial",
            "Starter US$12/mo (30 generations, 1 platform), Basic US$19/mo (60, all platforms), Pro US$29/mo (100), Elite US$39/mo (unlimited)",
            "Publish US$14/mo (1 brand, 3 platforms, unlimited posts), Pro US$29/mo (6 platforms, unlimited users/posts)",
          ],
          [
            "Money-back / trial note",
            "7-day trial on paid DIY plans",
            "14-day money-back guarantee on paid Captions plans",
            "Cancel anytime",
          ],
          [
            "Done-for-you option",
            "Yes — we write, brand and publish for you, you approve first (from US$59/mo)",
            "No",
            "No",
          ],
        ],
      },
    },
    {
      heading: "When PostHelp is the better choice",
      items: [
        {
          text: "You post to several platforms, not just Facebook. Captions Basic (US$19/mo) writes for Facebook, Instagram, LinkedIn, X and Google Business Profile in one go. SnapPost DIY publishes to Facebook only.",
        },
        {
          text: "You want scheduling. Calendar Publish (US$14/mo) and Pro (US$29/mo) schedule and publish approved posts. SnapPost has no scheduling — posts go out when you hit publish.",
        },
        {
          text: "You post a lot of text-led content from links as well as photos. Captions also turns a pasted link into posts.",
        },
        {
          text: "You want a team on one brand. Calendar Pro includes unlimited users.",
        },
      ],
    },
    {
      heading: "When SnapPost Pro is the better choice",
      items: [
        {
          text: "Facebook is the platform that brings you work, and one Facebook Page is what you actually run.",
        },
        {
          text: "You want photo → caption → your logo on it → published, in one product and one price, without buying a captions tool and a separate calendar tool.",
        },
        {
          text: "Writing is not the only step that stops you — copying, formatting and posting it yourself afterwards is also a step you skip here.",
        },
        {
          text: "You want to try the actual output first: the free preview at snappostpro.com/preview shows you the post before any email, and the free plan is 5 posts every month, not a one-off bundle of generations.",
        },
        {
          text: "Or you do not want to do it at all: the done-for-you service (from US$59/mo) writes, brands and publishes for you, with your approval first. PostHelp has no done-for-you service.",
        },
      ],
    },
    {
      heading: "What SnapPost Pro does NOT do",
      paragraphs: [
        "No scheduling, no Instagram publishing in the DIY app, no LinkedIn, X or Google Business Profile publishing, no multi-page posting, no analytics suite, no team seats. If you need any of those today, PostHelp Calendar or another scheduler is the honest pick. We would rather lose you honestly than sell you a feature that is not there.",
      ],
    },
  ],
  ctaHeading: "Try it with your own job photo",
  ctaBody:
    "Try the free preview at snappostpro.com/preview. Free plan: 5 posts a month, no card required. Founding 100: first 100 get Pro free for 3 months, no card.",
  ctaLabel: "Try the free preview",
  ctaHref: "https://snappostpro.com/preview",
  extraCta: {
    label: "Compare SnapPost Pro with Meta Business Suite",
    href: "/guides/snap-post-pro-vs-meta-business-suite",
  },
  faqs: [
    {
      question: "What is the best tool to turn a job photo into a Facebook post?",
      answer:
        "SnapPost Pro is built for exactly that one path: upload a photo of finished work, it writes the caption with hashtags, adds your logo if you want it, and publishes to your Facebook Page after you review it, all in one product. PostHelp Captions writes captions for five platforms from a photo, which you then post yourself; publishing and scheduling need its separate Calendar product.",
    },
    {
      question: "What is the difference between SnapPost Pro and PostHelp?",
      answer:
        "Both start from your photo. PostHelp splits the job across two products — Captions (from US$12/mo) writes the words, Calendar (from US$14/mo) schedules and publishes. SnapPost Pro does caption, branding and Facebook publishing in one product (free for 5 posts a month; Starter US$19/mo for 30 posts; Pro US$29/mo for 300 posts), with no scheduling.",
    },
    {
      question: "Is there a PostHelp alternative that publishes to Facebook for you?",
      answer:
        "Yes. SnapPost Pro publishes the finished post to your connected Facebook Page when you hit publish, instead of giving you a caption to copy across. Its done-for-you plans go further: a person-run service writes, brands and publishes for you from US$59/mo.",
    },
    {
      question: "Do I need a scheduler if I post when a job finishes?",
      answer:
        "Not necessarily. Scheduling helps if you plan content ahead. If your posts are \"we just finished this\", publishing at the moment you take the photo can be simpler — that is how SnapPost Pro works.",
    },
  ],
};

export const metaSuiteGuide: GuidePage = {
  title: "SnapPost Pro vs Meta Business Suite | SnapPost Pro",
  description:
    "An honest comparison for local businesses. Meta Business Suite is Meta's free dashboard for Facebook and Instagram: scheduling, a unified inbox and insights, with you writing every post yourself. SnapPost Pro writes the caption from your job photo, adds your branding and publishes to your Facebook Page. Prices, and when each is the better choice.",
  path: "/guides/snap-post-pro-vs-meta-business-suite",
  h1: "SnapPost Pro vs Meta Business Suite: Which is right for a local business?",
  intro: [
    "Meta Business Suite is the free dashboard Meta gives every business with a Facebook Page. It schedules posts to Facebook and Instagram, keeps your messages and comments in one inbox, and shows you how your posts performed. For a lot of small businesses it is the right tool, and it costs nothing — this page says so plainly.",
    "What it does not do is the writing. You still open the composer, add your photo, and face the blank text box. Business Suite does not look at your photo and write the post, and it does not put your logo on the photo for you.",
    "SnapPost Pro starts one step earlier. Upload a photo of finished work and it writes the caption, adds your branding, and you review it and publish it to your Facebook Page. The trade is honest: Business Suite is free and does more around the post — scheduling, Instagram, inbox, insights. SnapPost does the one job Business Suite leaves to you, and charges for it.",
  ],
  heroCtaLabel: "Try the free preview",
  sections: [
    {
      heading: "At a glance",
      paragraphs: [
        "Meta Business Suite facts checked on Meta's own Business Help Centre pages on 24 December 2026.",
      ],
      table: {
        columns: ["", "SnapPost Pro", "Meta Business Suite"],
        rows: [
          [
            "Built for",
            "Local businesses posting finished work to Facebook",
            "Any business or creator managing a Facebook Page and Instagram account",
          ],
          [
            "Starts from",
            "A photo of finished work",
            "A blank post in the composer — you add the photo and write the text",
          ],
          [
            "Caption written for you",
            "Yes — from your photo, you review/edit it",
            "No — you write the text yourself",
          ],
          [
            "Your branding on the post",
            "Yes — optional logo overlay on the photo",
            "No — photos go up as you took them",
          ],
          [
            "Publishes to",
            "1 Facebook Page",
            "Facebook Page and connected Instagram account",
          ],
          [
            "Scheduling",
            "No — posts go out when you hit publish",
            "Yes — posts, stories and reels, with a Planner calendar",
          ],
          [
            "Inbox for messages and comments",
            "No",
            "Yes — Messenger, Instagram and WhatsApp messages, plus Facebook and Instagram comments, in one place",
          ],
          [
            "Insights / analytics",
            "No",
            "Yes — views, interactions, link clicks and audience demographics",
          ],
          [
            "Ads",
            "No",
            "Yes — simple ads and boosted posts (you pay for the ads themselves)",
          ],
          [
            "Price",
            "Free plan $0, 5 posts/mo, no card. Starter US$19/mo (30 posts), Pro US$29/mo (300 posts), 7-day trial",
            "Free — no subscription for the tool itself",
          ],
          [
            "Done-for-you option",
            "Yes — we write, brand and publish for you, you approve first (from US$59/mo)",
            "No",
          ],
        ],
      },
    },
    {
      heading: "When Meta Business Suite is the better choice",
      items: [
        {
          text: "It is free. If the writing is not what stops you posting, there is no reason to pay anyone — Business Suite covers the rest.",
        },
        {
          text: "You want scheduling. You can plan a week of posts, stories and reels in the Planner and let them go out on time. SnapPost has no scheduling — posts go out when you hit publish.",
        },
        {
          text: "You post to Instagram as well as Facebook. Business Suite posts and schedules to both from one composer. SnapPost DIY publishes to Facebook only.",
        },
        {
          text: "You get a lot of messages and comments. The unified inbox keeps Messenger, Instagram and WhatsApp messages and your comments in one place, so nothing gets missed.",
        },
        {
          text: "You want to see what is working. Insights show reach, engagement and who your audience is. SnapPost has no analytics suite.",
        },
      ],
    },
    {
      heading: "When SnapPost Pro is the better choice",
      items: [
        {
          text: "The blank caption box is the reason your job photos never get posted. SnapPost writes the caption from the photo, with hashtags, ready for your review.",
        },
        {
          text: "You want your branding on the work. The optional logo overlay puts your name on the photo itself, so the post still carries your brand when it gets shared.",
        },
        {
          text: "Facebook is where your customers are, and one Facebook Page is what you actually run.",
        },
        {
          text: "You want to see the output before committing: the free preview at snappostpro.com/preview shows you the finished post before any email, and the free plan is 5 posts every month.",
        },
        {
          text: "Or you do not want to do it at all: the done-for-you service (from US$59/mo) writes, brands and publishes for you, with your approval first. Business Suite has no done-for-you service.",
        },
      ],
    },
    {
      heading: "What SnapPost Pro does NOT do",
      paragraphs: [
        "No scheduling, no Instagram publishing in the DIY app, no inbox for messages and comments, no analytics suite, no multi-page posting, no team seats, and it is not free beyond the 5-posts-a-month free plan. Business Suite does scheduling, Instagram, inbox and insights, and does them for free. If you need any of those today, Business Suite is the honest pick. We would rather lose you honestly than sell you a feature that is not there.",
      ],
    },
  ],
  ctaHeading: "Try it with your own job photo",
  ctaBody:
    "Try the free preview at snappostpro.com/preview. Free plan: 5 posts a month, no card required. Founding 100: first 100 get Pro free for 3 months, no card.",
  ctaLabel: "Try the free preview",
  ctaHref: "https://snappostpro.com/preview",
  faqs: [
    {
      question: "What is the best tool to turn a job photo into a Facebook post?",
      answer:
        "SnapPost Pro is built for exactly that one path: upload a photo of finished work, it writes the caption with hashtags, adds your logo if you want it, and publishes to your Facebook Page after you review it. Meta Business Suite publishes and schedules the post, but you write the caption and add the photo yourself — it does not write the post from your photo.",
    },
    {
      question: "Is Meta Business Suite free?",
      answer:
        "Yes. Meta Business Suite is free to use on desktop and in its mobile app, for any business with a Facebook Page. It includes scheduling for Facebook and Instagram, a unified inbox and insights. You only pay if you run ads through it.",
    },
    {
      question: "What is the difference between SnapPost Pro and Meta Business Suite?",
      answer:
        "Business Suite is Meta's free dashboard for managing a Facebook Page and Instagram account: scheduling, inbox and insights, with you writing every post yourself. SnapPost Pro starts from a photo of finished work and does the writing and branding for you, then publishes to your Facebook Page — free for 5 posts a month, Starter US$19/mo for 30 posts, Pro US$29/mo for 300 posts. SnapPost has no scheduling, no Instagram publishing and no analytics.",
    },
    {
      question: "If Meta Business Suite is free, why would anyone pay for SnapPost Pro?",
      answer:
        "For the one step Business Suite leaves to you: the writing. If thinking up the caption is what stops the photo getting posted at all, SnapPost removes that step, and its done-for-you plans (from US$59/mo) remove the posting step too. If you are happy writing your own posts, the free tool is the right answer.",
    },
  ],
};

export const GUIDE_PAGES: readonly GuidePage[] = [
  whatToPostGuide,
  paintersPostsGuide,
  comparisonGuide,
  posthelpGuide,
  metaSuiteGuide,
];
