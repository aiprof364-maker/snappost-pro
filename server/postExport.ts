import {
  googleBusinessProfileText,
} from "@shared/googleBusinessProfile";
import {
  publishableCaption,
  publishableImageKey,
} from "@shared/referrals";

export type PostExportFormat = "manual" | "gbp";
export type PostExportFile = "image" | "caption";

export type ExportablePost = {
  id: number;
  userId: number;
  caption: string | null;
  brandedImageKey?: string | null;
  markedImageKey?: string | null;
  originalImageKey?: string | null;
};

const FILENAMES = {
  manual: { image: "snappost-post.jpg", caption: "snappost-caption.txt" },
  gbp: {
    image: "snappost-google-business.jpg",
    caption: "snappost-google-business.txt",
  },
} as const;

export function postExportCaption(
  caption: string | null | undefined,
  account: { plan?: string | null; subscriptionStatus?: string | null },
  format: PostExportFormat
) {
  const shared = publishableCaption(caption, account);
  return format === "gbp" ? googleBusinessProfileText(shared) : shared;
}

export async function buildPostExport(input: {
  post: ExportablePost;
  account: { plan?: string | null; subscriptionStatus?: string | null };
  format: PostExportFormat;
  file: PostExportFile;
  readImage: (key: string) => Promise<Buffer>;
  toGbpImage?: (image: Buffer) => Promise<Buffer>;
}) {
  if (input.file === "caption") {
    const text = postExportCaption(
      input.post.caption,
      input.account,
      input.format
    );
    return {
      body: Buffer.from(`${text}\n`, "utf8"),
      contentType: "text/plain; charset=utf-8",
      filename: FILENAMES[input.format].caption,
    };
  }

  const key = publishableImageKey(input.post, input.account);
  if (!key) return null;
  const source = await input.readImage(key);
  const body =
    input.format === "gbp"
      ? await (input.toGbpImage ?? (async image => image))(source)
      : source;
  return {
    body,
    contentType: "image/jpeg",
    filename: FILENAMES[input.format].image,
  };
}
