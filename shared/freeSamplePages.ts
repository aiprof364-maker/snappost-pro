import type { GuideSection } from "./guidePages";
import type { TradeFaq } from "./tradeLandingPages";

export type FreeSampleOfferLink = {
  label: string;
  href: string;
};

/**
 * An optional step-up offer shown after a page's own offer: a bigger set
 * that contains this page's kit, for the reader who wants the whole system
 * rather than the one kit.
 */
export type FreeSampleStepUp = {
  heading: string;
  paragraphs: string[];
  offerLinks: FreeSampleOfferLink[];
};

/**
 * A free pre-sell page for one of the Copy Plan kits. The page gives the
 * reason before the price: the problem in the owner's own words, one
 * complete piece of the kit free on the page, then the offer for the full
 * kit. No email gate, no signup wall.
 */
export type FreeSamplePage = {
  title: string;
  description: string;
  path: string;
  h1: string;
  /** One-line hook shown on the /free-samples hub. */
  hook: string;
  /** The problem, in the owner's own words. */
  problem: string[];
  sampleHeading: string;
  /** Short name of the free piece, used to mark it inside the contents stack. */
  sampleName: string;
  sampleIntro: string[];
  /** The free sample itself, rendered as guide-style sections. */
  sample: GuideSection[];
  sampleNote?: string;
  kitName: string;
  kitInside: string[];
  priceLine: string;
  /** Short price line for the sticky buy bar, e.g. "NZ$29 on Etsy". */
  priceShort: string;
  offerLinks: FreeSampleOfferLink[];
  /** Step-up offer rendered after this page's own offer, where one applies. */
  stepUp?: FreeSampleStepUp;
  closing?: string;
  faqs: readonly TradeFaq[];
};

const SALE_LINE = "30% launch sale on now until 23 January 2027";

/** The guarantee every kit carries, stated the same way on every page. */
const GUARANTEE_FAQ: TradeFaq = {
  question: "What if it is not right for me?",
  answer:
    "Every kit comes with a 30-day money-back guarantee. If it is not right for you, message us through the store you bought it from within 30 days of purchase and we will refund you in full.",
};

export const tradieTrackerSample: FreeSamplePage = {
  title: "Free Sample: The Quote Log From the Tradie Quote & Job Cost Tracker | SnapPost Pro",
  description:
    "One complete piece of the Tradie Quote & Job Cost Tracker, free: the quote log that shows every quote you sent, what happened to it, and your real win rate. No email, no signup.",
  path: "/free-samples/tradie-quote-tracker",
  h1: "You know what you charged. Do you know what you made?",
  hook: "The quote log that shows your real win rate, free from the Tradie Quote & Job Cost Tracker.",
  problem: [
    "Ask a tradie what a job paid and he can tell you to the dollar. Ask what he actually made on it, after materials, the subbie and his own hours, and the answer is a shrug. The quotes live in a sent folder, the costs live in a shoebox, and the next job gets priced on hope.",
    "It starts with something smaller: knowing what happened to every quote you sent. Most owners cannot say how many quotes they sent last month, how many they won, or which ones they never followed up. That is the piece below. It is the Quotes page from the Tradie Quote & Job Cost Tracker, complete, with its example rows left in so you can see exactly how it works.",
  ],
  sampleHeading: "Free sample: the quote log",
  sampleName: "The quote log (the Quotes page)",
  sampleIntro: [
    "One row for every quote you send, and what happened to it. Log the quote the day you send it, set a follow-up date, and mark it Won or Lost when you hear back. The two example rows below are the ones that ship inside the tracker.",
  ],
  sample: [
    {
      table: {
        columns: ["Date", "Client", "Job", "Quote amount ($)", "Status", "Follow-up date", "Notes"],
        rows: [
          ["2 Dec 2026", "EXAMPLE - J. Smith", "Deck repair and re-stain", "2,400", "Won", "5 Dec 2026", "Deposit paid"],
          ["9 Dec 2026", "EXAMPLE - K. Lee", "Bathroom retile", "5,100", "Lost", "12 Dec 2026", "Went with a cheaper quote"],
        ],
      },
    },
    {
      heading: "How to run it",
      ordered: true,
      items: [
        { text: "Log every quote the day you send it. If it is not in the log, it did not happen." },
        { text: "Set the follow-up date when you send it, two to four days out, and actually make that call. Quotes rarely die on price. They die in the gap where nobody followed up." },
        { text: "Mark it Won or Lost the moment you hear. A lost quote with a note on why is worth more than a won one with nothing, because the notes are how you fix your pricing." },
        { text: "Once a month, count them: quotes sent, quotes won. That percentage is your win rate, and it tells you whether your problem is pricing or follow-up." },
      ],
    },
  ],
  sampleNote:
    "In the full tracker this page feeds the Dashboard on its own: quotes sent, quotes won, win rate, total quoted and total won, with no extra typing from you.",
  kitName: "Tradie Quote & Job Cost Tracker",
  kitInside: [
    "Dashboard: quotes sent, quotes won, win rate, total quoted, total won, job costs, job profit, average margin, and who still owes you, all on one screen",
    "Quotes log: every quote with its status (Sent, Won, Lost, Follow up) and follow-up date",
    "Job cost tracker: materials, labour hours costed at your own hourly rate, subcontractors and other costs, with profit and margin worked out for every job",
    "Invoice tracker: what you billed, what has been paid, what is still owing, and how many days overdue it is",
    "Settings page: set your hourly labour rate once and the whole workbook uses it",
    "One XLSX file that works in Google Sheets (free) and Microsoft Excel. Type only in the yellow cells; every grey cell calculates itself",
  ],
  priceLine: `NZ$29 on Etsy. ${SALE_LINE}.`,
  priceShort: "NZ$29 on Etsy",
  offerLinks: [
    {
      label: "Get the full tracker on Etsy",
      href: "https://www.etsy.com/listing/4647578035/tradie-quote-and-job-cost-tracker",
    },
  ],
  faqs: [
    {
      question: "Is this sample the real thing?",
      answer:
        "Yes. The table above is the Quotes page of the tracker exactly as it ships, example rows included. The full tracker adds the Dashboard, Job Costs and Invoices pages that turn the log into profit figures.",
    },
    {
      question: "Do I need Excel to use the tracker?",
      answer:
        "No. The file works in Google Sheets, which is free, and in Microsoft Excel. There is no app, no subscription and no account to sign up for.",
    },
    {
      question: "How many quotes can I log?",
      answer:
        "Each log page in the tracker has 30 rows ready, and you can add more rows as you go. The formulas carry down.",
    },
    {
      question: "How do I get the tracker after I pay?",
      answer:
        "It is an instant download from Etsy, straight after purchase. You get the XLSX file to keep, and you can download it again from your Etsy account at any time.",
    },
    {
      question: "Who is the tracker made for?",
      answer:
        "Sole traders and small crews who quote jobs and want to know what each job actually made. If you already run accounting software with job costing built in, you do not need it. If your quotes live in a sent folder and your costs in a shoebox, it was built for you.",
    },
    GUARANTEE_FAQ,
  ],
};

export const airbnbWelcomeBookSample: FreeSamplePage = {
  title: "Free Sample: House Rules Page From the Airbnb Welcome Book Template | SnapPost Pro",
  description:
    "One complete page of the Airbnb Welcome Book Template, free: the house rules page, written firm but welcoming, with simple placeholders for your property. No email, no signup.",
  path: "/free-samples/airbnb-welcome-book",
  h1: "Your guests keep asking the same questions. Your rules sound harsher than you mean them.",
  hook: "The complete house rules page from the Airbnb Welcome Book Template, free to copy.",
  problem: [
    "Every host knows the loop. The Wi-Fi password message at 9pm. The checkout question on the last morning. The party you only hear about from the neighbour. So the rules end up in a long message that reads like a warning, and guests skim it or miss it entirely.",
    "A welcome book fixes the loop when it is written the way a good host talks: warm first, clear second. Below is one complete page of the Airbnb Welcome Book Template, the house rules page, exactly as it ships. Swap the bracketed words for your own details and it is ready to use today.",
  ],
  sampleHeading: "Free sample: the house rules page",
  sampleName: "The house rules page",
  sampleIntro: [
    "Nothing scary, just the few things that keep the house lovely for the next guests, and keep our neighbours happy too. That is the tone of the page, and here it is in full.",
  ],
  sample: [
    {
      items: [
        {
          lead: "Quiet hours:",
          text: "Please keep noise down between [10:00 pm] and [7:00 am].",
        },
        {
          lead: "Smoking:",
          text: "No smoking or vaping inside. You are welcome to smoke outside, using the ashtray on the [deck].",
        },
        {
          lead: "Parties:",
          text: "No parties or events unless we have agreed them with you in advance.",
        },
        {
          lead: "Shoes:",
          text: "Please leave wet or muddy shoes at the door. Beach towels are in the [hall cupboard], please keep bath towels inside.",
        },
        {
          lead: "Kitchen:",
          text: "Help yourself to the basics in the pantry. Please wash up or load the dishwasher as you go.",
        },
        {
          lead: "Water and power:",
          text: "We are on [tank water / town supply], so short showers help a lot. Please turn heaters and lights off when you head out.",
        },
        {
          lead: "Pets:",
          text: "[Sorry, no pets inside / Pets are welcome outside only]. Please let us know before you bring one.",
        },
        {
          lead: "Breakages:",
          text: "Accidents happen. Just let us know so we can fix or replace things before the next guests arrive.",
        },
      ],
    },
    {
      paragraphs: [
        "The page closes with one line: \"Thank you for treating our place with care. It really does make a difference.\" Firm rules, said like a host. That is the whole trick.",
      ],
    },
  ],
  sampleNote:
    "Every bracketed word is a placeholder. In the full template the same pattern runs through all 12 pages, so the whole book takes an afternoon, most of it choosing photos.",
  kitName: "Airbnb Welcome Book Template",
  kitInside: [
    "Cover page and a short, warm welcome letter, already written",
    "The essentials page: address, check-in and check-out times, keys and lockbox code, parking, all in one tidy table",
    "Wi-Fi and house tech page: network name and password, plus simple how-tos for the TV, heating, hot water and bins",
    "House rules page (the free sample above), kitchen and laundry page",
    "Local eats, things to do nearby and day trips pages, with ready-made recommendation slots",
    "Emergency and useful numbers page, a tick-box checkout checklist, and a thank you page with a gentle review prompt",
    "Editable PowerPoint (PPTX) file that also edits in Canva and Google Slides, plus a print-ready PDF. 12 pages, A4",
  ],
  priceLine: `NZ$29 on Etsy. ${SALE_LINE}.`,
  priceShort: "NZ$29 on Etsy",
  offerLinks: [
    {
      label: "Get the full welcome book on Etsy",
      href: "https://www.etsy.com/nz/listing/4647577452/airbnb-welcome-book-template-editable",
    },
  ],
  faqs: [
    {
      question: "Can I use the house rules page on its own?",
      answer:
        "Yes. It is complete as it stands. Copy it, swap the bracketed placeholders for your details, and print it or send it to guests as it is.",
    },
    {
      question: "How do I edit the full template?",
      answer:
        "It is a PowerPoint file, so it opens in PowerPoint, uploads to Canva with every word editable, or opens in Google Slides. Every heading and placeholder is real text. Nothing is locked or flattened into a picture.",
    },
    {
      question: "Does it work for Vrbo or Booking.com places?",
      answer:
        "Yes. The template never names a platform inside the guest pages. It suits beach houses, city apartments, farm stays, cabins and holiday homes on any platform, or booked direct.",
    },
    {
      question: "How do I get the template after I pay?",
      answer:
        "It is an instant download from Etsy, straight after purchase. You get the editable PowerPoint file and the print-ready PDF to keep, and you can download them again from your Etsy account at any time.",
    },
    {
      question: "How long does it take to finish the book?",
      answer:
        "Most hosts finish it in an afternoon. The words are written for you; your part is swapping the bracketed placeholders for your own details and choosing your photos.",
    },
    GUARANTEE_FAQ,
  ],
};

export const adhdPlannerSample: FreeSamplePage = {
  title: "Free Sample: The Daily Top 3 Page From the ADHD Planner | SnapPost Pro",
  description:
    "One complete page of the ADHD Planner, free: the daily page with Top 3 priorities only, a visual time strip, a Now and Next box, and estimate vs actual timing. No email, no signup.",
  path: "/free-samples/adhd-planner",
  h1: "Long to-do lists do not survive contact with an ADHD brain.",
  hook: "The complete daily page from the ADHD Planner, free: Top 3 only, time you can see.",
  problem: [
    "Most planners fail in the same place: a long to-do list, tiny boxes, and a fresh wave of guilt every time a day gets missed. So the planner gets abandoned, and the list lives in your head instead, where it interrupts everything.",
    "This planner is built the other way around. Three priorities a day. Time you can see. A place to park every interrupting thought. Below is the complete daily page, exactly as it ships in the ADHD Planner. Print it, copy it into a notebook, or lay it out in your notes app. It works on its own.",
  ],
  sampleHeading: "Free sample: the daily page",
  sampleName: "The daily page",
  sampleIntro: [
    "One day. Three things. Every daily page in the planner carries the same layout, and here is every part of it.",
  ],
  sample: [
    {
      heading: "My Top 3 today",
      paragraphs: [
        "Three is enough. Write the three things that would make today a good day if they were the only things that happened. Everything else you do is a bonus, never a debt.",
      ],
      items: [{ text: "1." }, { text: "2." }, { text: "3." }],
    },
    {
      heading: "Now / Next",
      paragraphs: [
        "The box holds two things only: what you are doing now, and the one thing after it. When Next becomes Now, choose a new Next.",
      ],
      items: [
        { lead: "Now:", text: "the one thing in front of you" },
        { lead: "Next:", text: "the one thing after it, and nothing else" },
      ],
    },
    {
      heading: "The time strip",
      paragraphs: [
        "Down the side of the page runs a strip of hours, 6am to 10pm. Shade it as the day goes, or block out where things sit. Seeing time is easier than feeling it, and a shaded strip shows you where the day actually went.",
      ],
    },
    {
      heading: "How long will it really take?",
      paragraphs: [
        "Before a task, write how long you think it will take. After, write how long it really took. No judgement. Just data. Your guesses get better.",
      ],
      table: {
        columns: ["Task", "I think", "It took"],
        rows: [
          ["", "", ""],
          ["", "", ""],
          ["", "", ""],
        ],
      },
    },
    {
      heading: "Brain dump",
      paragraphs: [
        "A thought pops up mid-task? Write it in the brain dump box at the bottom of the page, then go back to what you were doing. It is saved. You do not have to hold it.",
      ],
    },
    {
      heading: "Body basics",
      paragraphs: [
        "One check row across the day: water, food, meds, movement, outside. Tick them off as you go. A lot of stuck days are an empty tank, and the row tells you before the day does.",
      ],
    },
  ],
  sampleNote:
    "Missed a day? Turn the page. A fresh day page is the restart, and nothing in the planner keeps score of the gap.",
  kitName: "ADHD Planner",
  kitInside: [
    "The daily page (7 included): Top 3 priorities, visual time strip from 6am to 10pm, Now / Next box, estimate vs actual boxes, brain dump box, body basics check row",
    "The weekly page (4 included): sorts the week into Must, Could and Skip, so skipping is a decision you make on purpose",
    "Brain Dump page and two Park It pages for mid-task thoughts",
    "Dopamine Menu: your own ready list of quick sparks, proper breaks and big rewards",
    "Never Miss Twice habit page: track up to three small habits over two weeks, with the rule printed on the page",
    "Two Project Breaker pages that turn one big, stuck task into tiny steps, plus a Monthly Reset page",
    "A 24 page printable PDF in A4. Print the pages you need as often as you need them, or use it in GoodNotes or Notability. Undated, so it never expires",
  ],
  priceLine: `NZ$24 on Etsy. ${SALE_LINE}.`,
  priceShort: "NZ$24 on Etsy",
  offerLinks: [
    {
      label: "Get the full planner on Etsy",
      href: "https://www.etsy.com/nz/listing/4647577194/adhd-planner-printable-pdf-daily-weekly",
    },
  ],
  faqs: [
    {
      question: "Can I just use this one page?",
      answer:
        "Yes. The daily page is the whole system in miniature: Top 3, Now and Next, visible time, estimate vs actual, and a place to park thoughts. The full planner adds the weekly sort, habit tracking and project pages around it.",
    },
    {
      question: "What if I miss days?",
      answer:
        "Then you turn the page and start the next one. The planner is undated, every page works on its own, and the habit rule printed in it is never miss twice: one miss is life, you just tick the next box.",
    },
    {
      question: "Is it printable and digital?",
      answer:
        "Both. It is an A4 PDF you can print as often as you like, and it imports into tablet notes apps such as GoodNotes and Notability.",
    },
    {
      question: "Who is the planner made for?",
      answer:
        "Adults with ADHD who have abandoned planners that punish a missed day. It runs on three priorities a day, time you can see, and a fresh restart on every page. If a detailed hourly schedule already works for you, this one will feel too light.",
    },
    {
      question: "How do I get the planner after I pay?",
      answer:
        "It is an instant download from Etsy, straight after purchase. You get the 24 page A4 PDF to keep, ready to print or import into GoodNotes or Notability, and you can download it again from your Etsy account at any time.",
    },
    GUARANTEE_FAQ,
  ],
};

export const chickenEggTrackerSample: FreeSamplePage = {
  title: "Free Sample: The Egg Log From the Chicken Flock & Egg Tracker | SnapPost Pro",
  description:
    "One complete piece of the Chicken Flock & Egg Tracker, free: the daily egg log that turns a day's collection into income, with its example rows. No email, no signup.",
  path: "/free-samples/chicken-egg-tracker",
  h1: "Feed keeps going up. Nobody can tell you what an egg costs.",
  hook: "The daily egg log from the Chicken Flock & Egg Tracker, free, example rows included.",
  problem: [
    "A bag of feed here, a bale of straw there, eggs out the gate to neighbours, and at the end of the season the same question: did the flock pay for itself, or did it quietly cost a fortune? Most keepers guess, because the numbers live in three different places, or nowhere.",
    "It starts with one honest page: a log of every day's eggs. Below is the Egg Log from the Chicken Flock & Egg Tracker, complete, with the example rows that ship inside the file so you can see exactly how a filled-in week reads.",
  ],
  sampleHeading: "Free sample: the egg log",
  sampleName: "The egg log",
  sampleIntro: [
    "One row for each day you collect. Type in the eggs collected, any broken or cracked, how many you kept for home, and how many dozen you sold. The income works itself out from your price per dozen.",
  ],
  sample: [
    {
      table: {
        columns: ["Date", "Eggs collected", "Broken / cracked", "Kept for home", "Sold (dozens)", "Income ($)", "Notes"],
        rows: [
          ["8 Dec 2026", "14", "1", "6", "0", "0", "EXAMPLE - quiet day, none sold"],
          ["15 Dec 2026", "16", "0", "4", "1", "8", "EXAMPLE - one dozen to a neighbour"],
          ["20 Dec 2026", "18", "2", "6", "1", "8", "EXAMPLE - two cracked in the nest box"],
          ["23 Dec 2026", "15", "1", "3", "1", "8", "EXAMPLE - one dozen sold at the gate"],
        ],
      },
    },
    {
      heading: "How to run it",
      ordered: true,
      items: [
        { text: "One row a day, filled in when you collect. Thirty seconds at the coop door beats an hour of guessing at the end of the month." },
        { text: "Count the broken ones. They are part of the real cost of an egg, and a rising broken count is often the first sign something in the coop needs fixing." },
        { text: "Set your price per dozen once, on the Settings page. Every income figure in the log reads from that one cell." },
        { text: "Write the notes. Quiet day, gate sale, broody hen. The notes are what turn a column of numbers into the story of your season." },
      ],
    },
  ],
  sampleNote:
    "The example income figures use the file's example price of $8 a dozen, the price set on its Settings page. In the full tracker this page feeds the Dashboard on its own: eggs this month, eggs in the last 7 days, egg income, and eggs per bird per week.",
  kitName: "Chicken Flock & Egg Tracker",
  kitInside: [
    "Dashboard: eggs this month, eggs in the last 7 days, total eggs, dozens sold, egg income, total costs, cost per egg, profit, flock size and eggs per bird per week, all on one screen",
    "Egg Log: one row per day for eggs collected, broken or cracked, kept for home and dozens sold, with income worked out from your price per dozen",
    "Flock page: every bird with its name or tag, breed, hatch date and status (Laying, Young, Broody, Retired, Gone)",
    "Costs log: every feed, bedding and supply purchase, so the cost per egg figure stays honest",
    "Settings page: set your price per dozen once and the whole workbook uses it",
    "One XLSX file that works in Google Sheets (free) and Microsoft Excel. Type only in the yellow cells; every grey cell calculates itself",
  ],
  priceLine: `NZ$19 on Etsy. ${SALE_LINE}.`,
  priceShort: "NZ$19 on Etsy",
  offerLinks: [
    {
      label: "Get the full tracker on Etsy",
      href: "https://www.etsy.com/nz/listing/4647576426/chicken-flock-and-egg-tracker",
    },
  ],
  faqs: [
    {
      question: "Is this sample the real thing?",
      answer:
        "Yes. The table above is the Egg Log page of the tracker exactly as it ships, example rows included. In the file, the Income column is a formula that multiplies your dozens sold by the price per dozen you set once.",
    },
    {
      question: "Do I need Excel to use the tracker?",
      answer:
        "No. The file works in Google Sheets, which is free, and in Microsoft Excel. There is no app, no subscription and no account to sign up for.",
    },
    {
      question: "How does the tracker work out cost per egg?",
      answer:
        "The Costs page logs every feed and supply purchase. The Dashboard divides your total costs by the eggs collected, so the cost per egg stays honest instead of hopeful.",
    },
    {
      question: "How do I get the tracker after I pay?",
      answer:
        "It is an instant download from Etsy, straight after purchase. You get the XLSX file to keep, and you can download it again from your Etsy account at any time.",
    },
    {
      question: "Who is the tracker made for?",
      answer:
        "Backyard and small-scale keepers who sell eggs at the gate or give them away, and want to know what each egg costs. It keeps one flock in one file. If you run a commercial laying operation with shed software, you have outgrown it.",
    },
    GUARANTEE_FAQ,
  ],
};

export const cleaningKitSample: FreeSamplePage = {
  title: "Free Sample: Before and After Post From the Cleaning Business Template Kit | SnapPost Pro",
  description:
    "One complete template from the Cleaning Business Template Kit, free: the Before and After social post with its ready to copy caption. No email, no signup.",
  path: "/free-samples/cleaning-business-kit",
  h1: "Your before and after photos are sitting in your phone, unposted.",
  hook: "The complete Before and After post template from the Cleaning Business Template Kit, free.",
  problem: [
    "Every cleaner has the photos. The kitchen that came up sparkling, the oven you would not believe. They sit in the camera roll because posting them means designing something, writing something, and finding ten spare minutes that a cleaning day never has. So the best proof of your work never leaves your phone.",
    "Below is one complete template from the Cleaning Business Template Kit, the Before and After post, exactly as it ships: the layout, the caption written for you, and the tip that comes with it. Fill in three brackets and post it today.",
  ],
  sampleHeading: "Free sample: the Before and After post",
  sampleName: "The Before and After post template",
  sampleIntro: [
    "Social post template 1 of 6 in the kit. Two photo boxes side by side, labelled BEFORE and AFTER, your own photos dropped in, and this caption underneath, ready to copy.",
  ],
  sample: [
    {
      heading: "The caption, ready to copy",
      paragraphs: [
        "\"Another [Suburb] kitchen sparkling again. Yours could look like this too. Book your clean on [Phone] or at [Website].\"",
        "The page footer carries your details on every post: [Your Business Name] | [Phone] | [Instagram Handle].",
      ],
    },
    {
      heading: "The tip that ships with it",
      paragraphs: [
        "Use a real photo of your own work. Real photos book more cleans than stock photos ever will.",
      ],
    },
    {
      heading: "How the kit pages work",
      ordered: true,
      items: [
        { text: "Open the file in Canva, PowerPoint or Google Slides. Every word and colour stays editable." },
        { text: "Fill in the brackets: anything in [square brackets] is waiting for your details. Find and Replace does them all at once." },
        { text: "Drop your own before and after photos into the marked boxes and add your logo." },
        { text: "Export the page as an image for Facebook and Instagram, or print the paperwork pages for clients." },
      ],
    },
  ],
  sampleNote:
    "Change the teal to your brand colour in a couple of clicks, swap the fonts, and delete any page you do not need. The design is a starting point, never a rule book.",
  kitName: "Cleaning Business Template Kit",
  kitInside: [
    "Six social media post templates: Before and After, Client Testimonial, Price Special, Booking Reminder, Meet the Team and Seasonal Offer, each with its caption written",
    "A one page price list: regular cleans, deep cleans, end of lease and move in cleans, plus oven, window and fridge add-ons",
    "A booking confirmation page with service, date, arrival window and a short how to get ready list for the client",
    "A thank you card that asks for a review and invites the client to book their next clean",
    "Cover and how to use pages that walk you through editing, including filling every placeholder at once with Find and Replace",
    "Editable PowerPoint (PPTX) file that also edits in Canva and Google Slides, plus a print-ready PDF. 11 pages, A4",
  ],
  priceLine: `NZ$29 on Etsy, or US$17 on Gumroad. ${SALE_LINE} on Etsy.`,
  priceShort: "NZ$29 on Etsy · US$17 on Gumroad",
  offerLinks: [
    {
      label: "Get the full kit on Etsy",
      href: "https://www.etsy.com/nz/listing/4647605011/cleaning-business-template-kit-editable",
    },
    {
      label: "Get the full kit on Gumroad",
      href: "https://creativeassetslab.gumroad.com/l/nvjhxl",
    },
  ],
  closing:
    "And when the posting itself is the part you never get to: SnapPost Pro turns one photo of a finished clean into a branded Facebook post with the caption written for you. That is the same before and after photo, posted the same day, at snappostpro.com/preview.",
  faqs: [
    {
      question: "Is this sample the real template?",
      answer:
        "Yes. The layout, the caption and the tip above are template 1 of 6 exactly as it ships in the kit. The kit file itself adds the designed page, ready to drop your photos into.",
    },
    {
      question: "What do I need to edit the kit?",
      answer:
        "Any one of Canva (free), PowerPoint or Google Slides. The kit is a PowerPoint file, and every heading, paragraph and placeholder is real editable text. Nothing is locked or flattened into a picture.",
    },
    {
      question: "Can I change the colours to match my business?",
      answer:
        "Yes. The kit uses one design system across every page, deep teal and aqua on warm cream, and you can change it to your brand colour in a couple of clicks.",
    },
    {
      question: "How do I get the kit after I pay?",
      answer:
        "It is an instant download from Etsy or Gumroad, straight after purchase. You get the editable PowerPoint file and the print-ready PDF to keep, and you can download them again from your account on the store you bought from, at any time.",
    },
    {
      question: "Who is the kit made for?",
      answer:
        "Solo cleaners and small cleaning teams who do good work and never post it. The pages cover social posts, a price list, a booking confirmation and a thank you card. If you already have a designer on call, you do not need it.",
    },
    GUARANTEE_FAQ,
  ],
};

/**
 * The five-kit bundle sold on Gumroad and Etsy, presented on the
 * /free-samples hub as the complete set and as the step-up on the Google
 * Business Profile kit page, the one bundle kit with a sample page here.
 */
export const MARKETING_KIT_BUNDLE: {
  name: string;
  kits: string[];
  priceLine: string;
  offerLinks: FreeSampleOfferLink[];
} = {
  name: "The Small Business Marketing Kit Bundle",
  kits: [
    "Google Business Profile Template Kit",
    "Google Review Request Pack",
    "Old School Job-Getting Kit",
    "Post Without the Second Job",
    "Before You Spend Another Dollar on Ads",
  ],
  priceLine:
    "US$49 on Gumroad, or NZ$79 on Etsy. Bought separately, the five kits come to US$85 on Gumroad and NZ$145 on Etsy, so the bundle saves US$36 / NZ$66.",
  offerLinks: [
    {
      label: "Get the bundle on Gumroad",
      href: "https://creativeassetslab.gumroad.com/l/small-business-marketing-kit-bundle",
    },
    {
      label: "Get the bundle on Etsy",
      href: "https://www.etsy.com/listing/4649158513/the-small-business-marketing-kit-bundle",
    },
  ],
};

export const gbpKitSample: FreeSamplePage = {
  title:
    "Free Sample: The Trades Description Template From the Google Business Profile Template Kit | SnapPost Pro",
  description:
    "One complete template from the Google Business Profile Template Kit, free: the trades and home services description, counted to fit Google's 750 character limit, ready to fill in and paste. No email, no signup.",
  path: "/free-samples/google-business-profile-kit",
  h1: "Your Google profile is the first listing customers see. Most leave the description blank.",
  hook: "One complete description template from the Google Business Profile Template Kit, free: the trades and home services one.",
  problem: [
    "When a customer searches for what you do, your Google Business Profile is the listing they find first: your phone number they can tap, your hours, your photos and your reviews, sitting above the ordinary search results. And on most profiles the description field, the one place you get to say in your own words why they should call you, sits empty, because writing it means starting from a blank box and guessing at Google's rules.",
    "Below is one complete template from the Google Business Profile Template Kit, the trades and home services description, exactly as it ships. Fill in the brackets with your own details and paste it into your profile today. It is counted to fit Google's 750 character limit, with room to spare once your own words go in.",
  ],
  sampleHeading: "Free sample: the trades and home services description template",
  sampleName: "The trades and home services description template",
  sampleIntro: [
    "Template 1 of 6 in the kit. Every word in [square brackets] is a placeholder waiting for your details. The count under the template is the count as written, brackets included.",
  ],
  sample: [
    {
      paragraphs: [
        "\"[Business Name] is a [trade] team based in [suburb], [city]. We handle [service 1], [service 2] and [service 3] for homes and small businesses across [service area]. Every job is quoted before we start, done by qualified staff, and backed by a written guarantee. Tidy work, honest timelines, and a real person on the phone when you call. Call [phone] or request a quote at [website].\"",
        "As written: 383 of 750 characters.",
      ],
    },
    {
      heading: "How to run it",
      ordered: true,
      items: [
        { text: "Replace every bracket with your own details. The first sentence carries the words customers type into Google, your trade and your place, so get those right first." },
        { text: "Read it out loud once. If it sounds like a person wrote it, it is ready. If it sounds like an advert, cut the adjectives and keep the facts." },
        { text: "Paste it into your profile under Edit profile, in the business information section, and save." },
        { text: "Update it when the business changes: a new service, a new area, a new hours pattern. Two minutes, twice a year." },
      ],
    },
  ],
  sampleNote:
    "The kit holds five more templates in the same pattern: food and hospitality, beauty, wellness and fitness, retail, property and events, and pet and care services. Each one is counted the same way, and each one follows the same rules: service and place first, plain words, and nothing in it you cannot back up today.",
  kitName: "Google Business Profile Template Kit",
  kitInside: [
    "The 15 step setup sequence that finishes the whole profile properly in one sitting, in order",
    "All six business description templates (trades, food, beauty and wellness, retail, property and events, pet and care), each counted and inside Google's 750 character limit, ready to fill in and paste",
    "Services list templates worded the way customers type them into Google, with full worked examples for a plumber, a cafe and a hair salon",
    "Google post templates for all three formats: What's New, Offer and Event, two worked examples of each with the character and title guidance for each",
    "The photo checklist: logo, cover, exterior, interior, team, at work and finished work, in upload order, with sizes and a file naming pattern",
    "Eight question and answer seeds with model answers: the questions customers ask Google about your business, answered once and kept current",
    "Categories and attributes checklist, plus the common mistakes that hold profiles back: keyword-stuffed names, PO Box addresses, wrong primary categories and stale hours",
    "An 11 page PDF, ready to print or keep open beside you while you work through the profile",
  ],
  priceLine: `US$17 on Gumroad, or NZ$29 on Etsy. ${SALE_LINE} on Etsy.`,
  priceShort: "US$17 on Gumroad · NZ$29 on Etsy",
  offerLinks: [
    {
      label: "Get the full kit on Gumroad",
      href: "https://creativeassetslab.gumroad.com/l/mpvycn",
    },
    {
      label: "Get the full kit on Etsy",
      href: "https://www.etsy.com/nz/listing/4649072436/the-google-business-profile-template-kit",
    },
  ],
  stepUp: {
    heading: "Or get all five kits",
    paragraphs: [
      "This kit is one of five in The Small Business Marketing Kit Bundle: the Google Business Profile Template Kit, the Google Review Request Pack, the Old School Job-Getting Kit, Post Without the Second Job, and Before You Spend Another Dollar on Ads.",
      MARKETING_KIT_BUNDLE.priceLine,
    ],
    offerLinks: MARKETING_KIT_BUNDLE.offerLinks,
  },
  closing:
    "Want the description written for you instead? The free Google Business Profile description generator on this site builds one from these same templates when you fill in a short form: snappostpro.com/free-google-business-description-generator.",
  faqs: [
    {
      question: "Is this sample the real template?",
      answer:
        "Yes. The template above is template 1 of 6 exactly as it ships in the kit, brackets and character count included. The full kit adds the other five templates and the rest of the profile system around it.",
    },
    {
      question: "Will my filled-in version fit Google's limit?",
      answer:
        "Yes, with room to spare. As written, brackets included, the template runs to 383 of Google's 750 characters. Real names, trades and services are shorter than the placeholders they replace, so a filled-in version lands close to that count. The kit counts every template the same way.",
    },
    {
      question: "What if my business is not a trade?",
      answer:
        "Use the template closest to your business, or take the kit: it holds templates for food and hospitality, beauty, wellness and fitness, retail, property and events, and pet and care services, each written for the way those customers search.",
    },
    {
      question: "How do I get the kit after I pay?",
      answer:
        "It is an instant download from Gumroad or Etsy, straight after purchase. You get the 11 page PDF to keep, and you can download it again from your account on the store you bought from, at any time.",
    },
    {
      question: "Who is the kit made for?",
      answer:
        "Any local business whose Google Business Profile sits half finished: trades, food and hospitality, beauty, wellness and fitness, retail, property and events, and pet and care services. If your profile is complete, current and bringing in calls, you have already done what the kit walks you through.",
    },
    GUARANTEE_FAQ,
  ],
};

export const salonBeautyKitSample: FreeSamplePage = {
  title:
    "Free Sample: Client Record Card and Booking Policy From the Salon and Beauty Business Kit | SnapPost Pro",
  description:
    "Two pages of the Salon and Beauty Business Kit, free: the client record card and the booking policy page, the two pages that end the most arguments in a salon. Enter your email and the sample PDF is yours.",
  path: "/free-samples/salon-and-beauty-business-kit",
  h1: "The client records and policies behind a fully booked chair",
  hook: "The client record card and booking policy page from the Salon and Beauty Business Kit, free from Paula at The Copper Comb.",
  problem: [
    "Clients come back to the stylist who remembers: their formula, their last cut, what they said about the wedding in March. And the deposit arguments, the no-shows, the \"I did not know\" cancellations: those end when the policy was sent before the booking, not explained after it.",
    "Paula has run The Copper Comb for nineteen years. Four chairs, two wash stations, one apprentice who cannot find a broom, and an empty chair called Kevin who only works Tuesdays. The paperwork in this kit is the paperwork Paula wishes someone had handed her in year three, when her client records were a shoebox and her booking policy was whatever she could remember saying out loud.",
  ],
  sampleHeading: "Free sample: the client record card and booking policy",
  sampleName: "The client record card and booking policy page",
  sampleIntro: [
    "Two pages from the kit, free as a PDF: the client record card (service and formula history for every client, on one card) and the booking policy page (deposits, cancellations, late arrivals and no-shows in plain words you can send at booking time). Enter your email on the page and the download appears. Paula will also send you the Sunday Night Reset, her weekly note for salon owners. No noise, unsubscribe any time.",
  ],
  sample: [
    {
      heading: "The client record card",
      items: [
        { lead: "Client details:", text: "name, phone, email, first visit date, and how they found you." },
        { lead: "Allergies and sensitivities:", text: "pulled from the patch test record, on the card where you will see it before every service." },
        { lead: "Service history:", text: "one row per visit: date, service, formula, products or design used, and price." },
        { lead: "Preferences and notes:", text: "likes, dislikes, and the life events worth remembering at the next visit." },
      ],
    },
    {
      heading: "The booking policy page",
      items: [
        { lead: "Booking deposits:", text: "appointments over a set length are held with a deposit, taken off the bill on the day, and not refunded for no-shows or late cancellations." },
        { lead: "Cancelling or moving:", text: "move or cancel ahead of the notice window and the deposit carries over once; inside it, the deposit is used, because that slot usually cannot be refilled." },
        { lead: "Running late:", text: "past the late limit the service may be shortened or rebooked, so the next client is not kept waiting." },
        { lead: "No-shows:", text: "two no-shows and future bookings need full payment up front." },
      ],
    },
  ],
  sampleNote:
    "The figures in square brackets on the policy page are yours to set: the deposit amount, the notice window and the late limit that suit your salon.",
  kitName: "Salon and Beauty Business Kit",
  kitInside: [
    "Client record card with service and formula history",
    "Consultation form, consent and waiver, patch test record",
    "Price list template and a plain-words booking policy page",
    "Aftercare cards for hair colour, nails and lashes, plus a rebooking and review card",
    "Appointment and income tracker spreadsheet",
  ],
  priceLine: `NZ$29 on Etsy. ${SALE_LINE}.`,
  priceShort: "NZ$29 on Etsy",
  offerLinks: [
    {
      label: "Get the full kit on Etsy",
      href: "https://www.etsy.com/listing/4651824789",
    },
  ],
  faqs: [
    {
      question: "Is the free sample the real thing?",
      answer:
        "Yes. The two pages in the sample PDF are pages of the kit exactly as it ships: the client record card and the booking policy page. The full kit adds the consultation form, consent and waiver, patch test record, price list, aftercare cards and the tracker around them.",
    },
    {
      question: "Why does this sample ask for an email?",
      answer:
        "The sample is a PDF file rather than a page of text, so the email is how it is handed over: enter it and the download appears straight away. The same signup puts you on Paula's Sunday Night Reset, her weekly note for salon owners. Every email carries a one-click unsubscribe.",
    },
    {
      question: "What do I need to use the kit?",
      answer:
        "The forms are a print-ready PDF: print them and fill them in by hand, or fill them in on screen. The tracker is a spreadsheet that works in Google Sheets (free) and Microsoft Excel. There is no app and no subscription.",
    },
    {
      question: "How do I get the kit after I pay?",
      answer:
        "It is an instant download from Etsy, straight after purchase. You get the PDF and the spreadsheet to keep, and you can download them again from your Etsy account at any time.",
    },
    {
      question: "Who is the kit made for?",
      answer:
        "Salon owners, chair renters and home-based beauty businesses taking their own bookings: hair, nails, lashes and beauty. If your client records live in a shoebox and your policies live in your head, it was built for you.",
    },
    GUARANTEE_FAQ,
  ],
};

export const FREE_SAMPLE_PAGES: readonly FreeSamplePage[] = [
  tradieTrackerSample,
  airbnbWelcomeBookSample,
  adhdPlannerSample,
  chickenEggTrackerSample,
  cleaningKitSample,
  gbpKitSample,
  salonBeautyKitSample,
];

export const FREE_SAMPLES_HUB_PATH = "/free-samples";
