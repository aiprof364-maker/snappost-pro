import { trackGoogleAnalyticsEvent } from "@/lib/googleAnalytics";

async function saveAttachment(path: string, fallbackName: string) {
  const response = await fetch(path, { credentials: "include" });
  if (!response.ok) {
    throw new Error("Download failed");
  }
  const blob = await response.blob();
  const header = response.headers.get("content-disposition") ?? "";
  const named = header.match(/filename="([^"]+)"/)?.[1] ?? fallbackName;
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = named;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function downloadPath(postId: number, format: "manual" | "gbp", file: "image" | "caption") {
  return `/api/posts/${postId}/download?format=${format}&file=${file}`;
}

/** Image and caption for posting by hand, without connecting a Facebook Page. */
export async function downloadManualPost(postId: number) {
  await saveAttachment(downloadPath(postId, "manual", "image"), "snappost-post.jpg");
  await saveAttachment(
    downloadPath(postId, "manual", "caption"),
    "snappost-caption.txt"
  );
  trackGoogleAnalyticsEvent("manual_post_download", { format: "image_and_caption" });
}

/** Photo and text sized for a Google Business Profile update. */
export async function downloadGoogleBusinessPost(postId: number) {
  await saveAttachment(
    downloadPath(postId, "gbp", "image"),
    "snappost-google-business.jpg"
  );
  await saveAttachment(
    downloadPath(postId, "gbp", "caption"),
    "snappost-google-business.txt"
  );
  trackGoogleAnalyticsEvent("gbp_update_download", { format: "google_business_profile" });
}
