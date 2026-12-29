import { Play } from "lucide-react";
import { useState } from "react";

const VIDEO_ID = "XU05jQpzPy4";
const VIDEO_TITLE =
  "SnapPost Pro — Turn One Photo of Your Finished Job Into a Facebook Post";

interface AvatarAdVideoProps {
  videoId?: string;
  videoTitle?: string;
}

export default function AvatarAdVideo({
  videoId = VIDEO_ID,
  videoTitle = VIDEO_TITLE,
}: AvatarAdVideoProps) {
  const [active, setActive] = useState(false);
  const thumbnailUrl = `https://i.ytimg.com/vi/${videoId}/oar2.jpg`;
  const embedUrl = `https://www.youtube-nocookie.com/embed/${videoId}`;
  const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;

  return (
    <figure className="flex h-full flex-col">
      <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-border bg-black shadow-lg shadow-primary/10">
        {active ? (
          <iframe
            className="absolute inset-0 h-full w-full border-0"
            src={`${embedUrl}?autoplay=1`}
            title={videoTitle}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            referrerPolicy="strict-origin-when-cross-origin"
          />
        ) : (
          <a
            href={watchUrl}
            onClick={event => {
              event.preventDefault();
              setActive(true);
            }}
            aria-label={`Play video: ${videoTitle}`}
            className="group absolute inset-0 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            <img
              src={thumbnailUrl}
              alt=""
              width={1080}
              height={1920}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover"
            />
            <span
              className="pointer-events-none absolute inset-0 bg-black/15"
              aria-hidden="true"
            />
            <span
              className="pointer-events-none absolute inset-0 flex items-center justify-center"
              aria-hidden="true"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white text-black shadow-lg transition duration-200 group-hover:scale-105">
                <Play className="ml-1 h-7 w-7 fill-current" />
              </span>
            </span>
          </a>
        )}
      </div>
    </figure>
  );
}
