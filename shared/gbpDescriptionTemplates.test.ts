import { describe, expect, it } from "vitest";
import {
  GBP_CATEGORIES,
  GBP_DESCRIPTION_LIMIT,
  GBP_TEMPLATES,
  GBP_TONES,
  generateGbpDescription,
  normalizeGbpInput,
  type GbpDescriptionInputs,
} from "./gbpDescriptionTemplates";

const TYPICAL_INPUTS: GbpDescriptionInputs = {
  businessName: "Smith and Sons Plumbing",
  town: "Greymouth",
  yearsInBusiness: "12",
  services: ["hot water repairs", "blocked drains", "bathroom renovations"],
  standoutFact: "same-day callouts across the Grey Valley",
};

const LONG_INPUTS: GbpDescriptionInputs = {
  businessName:
    "Alexander and Bartholomew Premium Home Services and Property Care Limited",
  town: "Rolleston and the wider Selwyn District",
  yearsInBusiness: "27",
  services: [
    "complete hot water cylinder replacement and repair services",
    "emergency blocked drain clearing and camera inspections",
    "full bathroom and laundry renovation project management",
  ],
  standoutFact:
    "same-day emergency callouts seven days a week with a written guarantee on every job we finish",
};

describe("gbp description templates", () => {
  it("covers the six kit categories, 2 tones and 12 templates", () => {
    expect(GBP_CATEGORIES).toHaveLength(6);
    expect(GBP_TONES).toHaveLength(2);
    expect(GBP_TEMPLATES).toHaveLength(12);
  });

  it("has exactly one template for every category and tone pairing", () => {
    for (const category of GBP_CATEGORIES) {
      for (const tone of GBP_TONES) {
        const matches = GBP_TEMPLATES.filter(
          template =>
            template.category === category.id && template.tone === tone.id
        );
        expect(matches, `${category.id}/${tone.id}`).toHaveLength(1);
      }
    }
  });

  it("gives every template the name, town, services and optional slots", () => {
    for (const template of GBP_TEMPLATES) {
      expect(template.template).toContain("{name}");
      expect(template.template).toContain("{town}");
      expect(template.template).toContain("{services}");
      expect(template.template).toContain("{yearsSentence}");
      expect(template.template).toContain("{standoutSentence}");
    }
  });

  it("follows the house style: no emojis, no em dashes, no 'not just'", () => {
    for (const template of GBP_TEMPLATES) {
      expect(template.template).not.toMatch(/\p{Extended_Pictographic}/u);
      expect(template.template).not.toContain("—");
      expect(template.template.toLowerCase()).not.toContain("not just");
    }
  });
});

describe("generateGbpDescription", () => {
  it("fills the template with the visitor's details", () => {
    const description = generateGbpDescription(
      "trades",
      "professional",
      TYPICAL_INPUTS
    );
    expect(description).toContain("Smith and Sons Plumbing");
    expect(description).toContain("Greymouth");
    expect(description).toContain(
      "hot water repairs, blocked drains and bathroom renovations"
    );
    expect(description).toContain("in business for 12 years");
    expect(description).toContain("Same-day callouts across the Grey Valley.");
    expect(description).not.toContain("{");
  });

  it("stays within 750 characters for every category and tone pairing", () => {
    for (const category of GBP_CATEGORIES) {
      for (const tone of GBP_TONES) {
        const description = generateGbpDescription(
          category.id,
          tone.id,
          TYPICAL_INPUTS
        );
        expect(description.length, `${category.id}/${tone.id}`).toBeGreaterThan(
          0
        );
        expect(
          description.length,
          `${category.id}/${tone.id}`
        ).toBeLessThanOrEqual(GBP_DESCRIPTION_LIMIT);
      }
    }
  });

  it("stays within 750 characters with long inputs in every pairing", () => {
    for (const category of GBP_CATEGORIES) {
      for (const tone of GBP_TONES) {
        const description = generateGbpDescription(
          category.id,
          tone.id,
          LONG_INPUTS
        );
        expect(
          description.length,
          `${category.id}/${tone.id}`
        ).toBeLessThanOrEqual(GBP_DESCRIPTION_LIMIT);
      }
    }
  });

  it("stays within 750 characters with extreme inputs in every pairing", () => {
    const extreme: GbpDescriptionInputs = {
      businessName: "A".repeat(200),
      town: "B".repeat(200),
      yearsInBusiness: "150",
      services: ["C".repeat(200), "D".repeat(200), "E".repeat(200)],
      standoutFact: "F".repeat(300),
    };
    for (const category of GBP_CATEGORIES) {
      for (const tone of GBP_TONES) {
        const description = generateGbpDescription(
          category.id,
          tone.id,
          extreme
        );
        expect(
          description.length,
          `${category.id}/${tone.id}`
        ).toBeLessThanOrEqual(GBP_DESCRIPTION_LIMIT);
      }
    }
  });

  it("drops the standout sentence before the years sentence when trimming", () => {
    const description = generateGbpDescription("trades", "professional", {
      ...LONG_INPUTS,
      standoutFact:
        "same-day emergency callouts seven days a week across the whole district, with a written guarantee on every job, free quotes before we start, and a real person answering the phone whenever you call us day or night",
    });
    expect(description.length).toBeLessThanOrEqual(GBP_DESCRIPTION_LIMIT);
    expect(description).not.toContain("Same-day emergency callouts");
    expect(description).toContain("in business for 27 years");
  });

  it("works with only the required fields filled in", () => {
    const description = generateGbpDescription("food", "friendly", {
      businessName: "The Daily Loaf",
      town: "Hokitika",
      services: ["sourdough and pastries"],
    });
    expect(description).toContain("The Daily Loaf");
    expect(description).toContain("sourdough and pastries");
    expect(description.length).toBeLessThanOrEqual(GBP_DESCRIPTION_LIMIT);
  });

  it("joins two services with 'and'", () => {
    const description = generateGbpDescription("pet-care", "professional", {
      businessName: "Happy Paws",
      town: "Westport",
      services: ["dog grooming", "pet sitting"],
    });
    expect(description).toContain("dog grooming and pet sitting");
  });

  it("returns nothing when the business name or town is blank", () => {
    expect(
      generateGbpDescription("retail", "friendly", {
        businessName: "   ",
        town: "Nelson",
        services: [],
      })
    ).toBe("");
    expect(
      generateGbpDescription("retail", "friendly", {
        businessName: "The Corner Shop",
        town: "",
        services: [],
      })
    ).toBe("");
  });

  it("tidies inputs before filling the slots", () => {
    expect(normalizeGbpInput("  Smith   Plumbing. ")).toBe("Smith Plumbing");
    const description = generateGbpDescription(
      "trades",
      "friendly",
      TYPICAL_INPUTS
    );
    expect(description).not.toContain("  ");
  });
});
