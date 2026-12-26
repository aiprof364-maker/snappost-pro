import FreeSampleArticle from "@/components/FreeSampleArticle";
import { gbpKitSample } from "@shared/freeSamplePages";

/**
 * VIDEO EMBED SLOT (this page only): when the SnapPost Pro demo video is
 * uploaded, add a video section to FreeSampleArticle behind a per-page flag
 * on the page data and enable it for this page, placed between the free
 * sample and the offer. Nothing is embedded yet, so nothing renders here.
 */
export default function FreeSampleGbpKit() {
  return <FreeSampleArticle page={gbpKitSample} />;
}
