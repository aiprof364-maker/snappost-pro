import AudienceLandingPage from "@/components/AudienceLandingPage";
import salonPreview from "@/assets/landing-carousel/salon-preview.webp";
import { salonsPage } from "@shared/audienceLandingPages";

export default function Salons() {
  return (
    <AudienceLandingPage
      page={salonsPage}
      proof={{
        originalImageUrl: salonPreview,
        brandedImageUrl: salonPreview,
        originalAlt: "Sample salon interior before a logo is added",
        brandedAlt:
          "The same sample salon interior with a logo spot added by SnapPost Pro",
        showLogoOverlay: true,
      }}
    />
  );
}
