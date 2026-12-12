import { FREE_OFFER_LABEL, PLAN_POST_LIMITS, PLANS } from "./const";
import type { TradeFaq } from "./tradeLandingPages";

export type AudienceExample = {
  title: string;
  photo: string;
  caption: string;
  hashtags: string;
};

export type AudienceStep = {
  title: string;
  description: string;
};

export type AudienceLandingPage = {
  id: "painters" | "salons";
  path: "/painters" | "/salons";
  label: string;
  title: string;
  description: string;
  h1: string;
  eyebrow: string;
  intro: string;
  stepsHeading: string;
  steps: readonly AudienceStep[];
  exampleHeading: string;
  exampleIntro: string;
  examples: readonly AudienceExample[];
  proofCaption: string;
  proofHashtags: string;
  faqs: readonly TradeFaq[];
  closingHeading: string;
  closingBody: string;
};

const PRICING_ANSWER = `You can create ${PLAN_POST_LIMITS.free} Facebook posts each calendar month on the free plan, and no card is required. Free images include a small Made with SnapPost mark. After that, or to remove the mark, Starter is ${PLANS.starter.priceLabel} for ${PLANS.starter.postsPerMonth.replace(" / ", " per ")} and Pro is ${PLANS.pro.priceLabel} for ${PLANS.pro.postsPerMonth.replace(" / ", " per ")}. Paid plans have no SnapPost watermark. The first 100 people can also claim Pro free for 3 months, with no card and no charge unless they subscribe.`;

export const paintersPage: AudienceLandingPage = {
  id: "painters",
  path: "/painters",
  label: "Painters",
  title: "Painting Contractor Facebook Posts | SnapPost Pro",
  description: `US painting contractors can turn a finished paint job photo into a branded Facebook post. Review the caption first. ${FREE_OFFER_LABEL}. No card required.`,
  h1: "Turn paint job photos into professional social posts",
  eyebrow: "For painting contractors in the United States",
  intro:
    "The photo you take when the paint is dry is already the post. SnapPost Pro puts your logo on it if you have one, and writes a caption you can edit before it goes on your Facebook Page.",
  stepsHeading: "How it works",
  steps: [
    {
      title: "Upload the finished job",
      description:
        "Use a photo of the exterior, the room, or the cabinets after the paint is dry. One clear shot is enough.",
    },
    {
      title: "Add your logo if you have one",
      description:
        "The logo is optional. SnapPost Pro still writes the caption and prepares the image without it.",
    },
    {
      title: "Review the caption, then sign up",
      description:
        "Change the city, the color, or the call to action. Sign up to save the post on a free account.",
    },
  ],
  exampleHeading: "Example posts for a painting contractor",
  exampleIntro:
    "These captions are examples of what you would review and edit. They are not posts from customers, and they are not reviews. You upload a photo of your own finished paint job.",
  examples: [
    {
      title: "Exterior repaint",
      photo:
        "A daylight photo of the finished exterior. Leave the house number out of the frame if the customer wants it private.",
      caption:
        "Fresh color on this exterior, finished before the weekend. The trim is clean and the walls are ready for the weather.",
      hashtags: "#HousePainting #ExteriorPainting #PaintingContractor",
    },
    {
      title: "Interior walls and trim",
      photo:
        "The room after the floors are covered back up. Show the walls and trim, not open paint cans on a family photo.",
      caption:
        "Walls, ceiling, and trim finished in one visit. The room is ready to move back into.",
      hashtags: "#InteriorPainting #RoomPainting #LocalPainter",
    },
    {
      title: "Cabinets",
      photo:
        "Cabinet doors after the paint has cured, with the hardware back on and the counters cleared.",
      caption:
        "Cabinet paint, cured and ready for this kitchen to get used again. A smooth finish starts with the prep.",
      hashtags: "#CabinetPainting #KitchenPainting #PaintingContractor",
    },
  ],
  proofCaption:
    "Fresh color on this exterior, finished before the weekend. The trim is clean and the walls are ready for the weather.",
  proofHashtags: "#HousePainting #ExteriorPainting #PaintingContractor",
  faqs: [
    {
      question: "How many free posts does a painting contractor get?",
      answer: PRICING_ANSWER,
    },
    {
      question: "Do I need a Facebook Page before I can try it?",
      answer:
        "No. Make the preview from a photo first. Connect a Facebook Page, or follow the steps to create one, when you decide to publish.",
    },
    {
      question: "Can I change the caption before it goes on my Page?",
      answer:
        "Yes. Every caption is a draft. Nothing is published until you choose a Facebook Page and post it yourself.",
    },
    {
      question: "Does the free plan require a card?",
      answer: `No. ${FREE_OFFER_LABEL}. No card required. Free images include a small Made with SnapPost mark.`,
    },
  ],
  closingHeading: "Post the paint job you finished today.",
  closingBody: `See the branded post before you enter an email. Then sign up for ${FREE_OFFER_LABEL}. No card required.`,
};

export const salonsPage: AudienceLandingPage = {
  id: "salons",
  path: "/salons",
  label: "Hair salons",
  title: "Hair Salon Facebook Posts | SnapPost Pro",
  description: `US hair salons can turn a color, cut, or shop photo into a branded Facebook post. Review the caption first. ${FREE_OFFER_LABEL}. No card required.`,
  h1: "Turn salon photos into professional social posts",
  eyebrow: "For hair salons in the United States",
  intro:
    "A finished color, a fresh cut, or a photo of the shop is already the post. SnapPost Pro adds your logo if you have one, and writes a caption you can edit before it goes on your Facebook Page.",
  stepsHeading: "How it works",
  steps: [
    {
      title: "Upload the photo you can share",
      description:
        "Use a color, a cut, or the shop itself. Post only photos you have permission to share.",
    },
    {
      title: "Add your logo if you have one",
      description:
        "The logo is optional. The draft is ready with or without your name on the photo.",
    },
    {
      title: "Review the caption, then sign up",
      description:
        "Change the service, the city, or the booking line. Sign up to save the post on a free account.",
    },
  ],
  exampleHeading: "Example posts for a hair salon",
  exampleIntro:
    "These captions are examples of what you would review and edit. They are not posts from clients, and they are not reviews. The photo is a sample of the logo spot SnapPost Pro adds. It is not a client's salon.",
  examples: [
    {
      title: "Color",
      photo:
        "The finished color in good light, with the client's face cropped or posted only with permission.",
      caption:
        "Fresh color, finished and styled. Booking for the same look is open this week.",
      hashtags: "#HairColor #SalonColor #HairSalon",
    },
    {
      title: "Cut",
      photo:
        "The finished cut from the side or back if you do not have permission to show a face.",
      caption:
        "A clean cut, shaped and ready to go. This is the kind of chair time people book again.",
      hashtags: "#Haircut #SalonLife #HairSalon",
    },
    {
      title: "The shop",
      photo:
        "The styling floor when it is tidy: chairs, mirrors, and light. Skip paperwork and client lists.",
      caption:
        "Chairs open, lights on, and the floor ready for the afternoon. Come by or book ahead.",
      hashtags: "#HairSalon #SalonOwner #BookYourAppointment",
    },
  ],
  proofCaption:
    "Chairs open, lights on, and the floor ready for the afternoon. Come by or book ahead.",
  proofHashtags: "#HairSalon #SalonOwner #BookYourAppointment",
  faqs: [
    {
      question: "How many free posts does a hair salon get?",
      answer: PRICING_ANSWER,
    },
    {
      question: "Do I need a Facebook Page before I can try it?",
      answer:
        "No. Make the preview from a photo first. Connect a Facebook Page, or follow the steps to create one, when you decide to publish.",
    },
    {
      question: "Can I change the caption before it goes on my Page?",
      answer:
        "Yes. Every caption is a draft. Nothing is published until you choose a Facebook Page and post it yourself.",
    },
    {
      question: "Does the free plan require a card?",
      answer: `No. ${FREE_OFFER_LABEL}. No card required. Free images include a small Made with SnapPost mark.`,
    },
  ],
  closingHeading: "Post the look you finished today.",
  closingBody: `See the branded post before you enter an email. Then sign up for ${FREE_OFFER_LABEL}. No card required.`,
};

export const AUDIENCE_LANDING_PAGES = [paintersPage, salonsPage] as const;

export const AUDIENCE_LANDING_NAV = AUDIENCE_LANDING_PAGES.map(page => ({
  id: page.id,
  path: page.path,
  label: page.label,
}));

export function audienceLandingByPath(pathname: string) {
  const withoutQuery = pathname.split("?")[0] ?? "/";
  const normalized =
    withoutQuery.length > 1 && withoutQuery.endsWith("/")
      ? withoutQuery.slice(0, -1)
      : withoutQuery || "/";
  return AUDIENCE_LANDING_PAGES.find(page => page.path === normalized);
}
