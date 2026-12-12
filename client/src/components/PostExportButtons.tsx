import { Button } from "@/components/ui/button";
import {
  downloadGoogleBusinessPost,
  downloadManualPost,
} from "@/lib/postExport";
import { Download, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type PostExportButtonsProps = {
  postId: number;
  manual?: boolean;
  gbp?: boolean;
};

export default function PostExportButtons({
  postId,
  manual = true,
  gbp = true,
}: PostExportButtonsProps) {
  const [pending, setPending] = useState<"manual" | "gbp" | null>(null);

  const run = async (kind: "manual" | "gbp") => {
    setPending(kind);
    try {
      if (kind === "manual") await downloadManualPost(postId);
      else await downloadGoogleBusinessPost(postId);
    } catch {
      toast.error("Download failed. Try again in a moment.");
    } finally {
      setPending(null);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {manual ? (
        <Button
          type="button"
          variant="outline"
          className="gap-2"
          disabled={pending !== null}
          onClick={event => {
            event.stopPropagation();
            void run("manual");
          }}
        >
          {pending === "manual" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Download image and caption
        </Button>
      ) : null}
      {gbp ? (
        <Button
          type="button"
          variant="outline"
          className="gap-2"
          disabled={pending !== null}
          onClick={event => {
            event.stopPropagation();
            void run("gbp");
          }}
        >
          {pending === "gbp" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
          Google Business Profile
        </Button>
      ) : null}
    </div>
  );
}
