import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const source = readFileSync(new URL("./App.tsx", import.meta.url), "utf8");

const routedPages = [
  "Home",
  "Pricing",
  "Features",
  "Dashboard",
  "Analytics",
  "AdminDashboard",
  "AdminLeads",
  "Contact",
  "Changelog",
  "Privacy",
  "DeleteAccount",
  "VerifyEmail",
  "Login",
  "Contractors",
  "Landscapers",
  "Hairdressers",
  "FoodTrucks",
  "Realtors",
  "Cleaners",
  "AutoDetailers",
  "PetGroomers",
  "Painters",
  "Salons",
  "FreePreview",
  "NotFound",
] as const;

describe("route splitting", () => {
  it("loads every page through a dynamic import", () => {
    for (const page of routedPages) {
      expect(source).not.toMatch(
        new RegExp(`import\\s+${page}\\s+from\\s+["']\\./pages/${page}["']`)
      );
      expect(source).toContain(`import("./pages/${page}")`);
    }
  });

  it("does not pull the component showcase into the app shell", () => {
    expect(source).not.toContain("ComponentShowcase");
  });

  it("keeps the marketing shell from importing the preview page", () => {
    const home = readFileSync(
      new URL("./pages/Home.tsx", import.meta.url),
      "utf8"
    );
    expect(home).not.toContain("./pages/FreePreview");
    expect(home).not.toContain("pages/FreePreview");
  });
});
