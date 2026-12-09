// Cover image for a work: cover_url → YouTube thumbnail → placeholder.
// Vertical / square covers are shown whole (contain) so 9:16 product shots are not cropped in 16:9 frames.
import Image from "next/image";
import { isOptimizable, ratioOf } from "@/lib/images";
import { parseVideo } from "@/lib/video";

export type CoverData = {
  coverUrl: string;
  videoUrl: string;
  aspect: string;
  type: string;
  prompt: string;
};

type Props = { work: CoverData; alt: string; sizes: string; priority?: boolean; zoom?: boolean };

export function coverSrc(work: Pick<CoverData, "coverUrl" | "videoUrl">): string | undefined {
  return work.coverUrl || parseVideo(work.videoUrl)?.thumbnail;
}

export function Cover({ work, alt, sizes, priority = false, zoom = false }: Props) {
  const src = coverSrc(work);
  const zoomCls = zoom ? "transition-transform duration-200 ease-out group-hover:scale-[1.03]" : "";

  if (src) {
    // YouTube thumbnails are 4:3 with bars → always crop; otherwise crop only landscape covers
    const isThumb = !work.coverUrl;
    const landscape = isThumb || ratioOf(work.aspect) >= 1.3;
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        priority={priority}
        unoptimized={!isOptimizable(src)}
        className={`${landscape ? "object-cover" : "object-contain"} ${zoomCls}`}
      />
    );
  }

  // No picture: show the start of the prompt; empty prompt → labelled placeholder
  if (work.prompt) {
    return (
      <div className={`absolute inset-0 overflow-hidden p-5 ${zoomCls}`} aria-hidden="true">
        <p className="text-code line-clamp-6 text-muted">{work.prompt}</p>
      </div>
    );
  }
  return (
    <div className={`absolute inset-0 grid place-items-center ${zoomCls}`} aria-hidden="true">
      <span className="text-label text-muted">
        {work.type} · {work.aspect || "16:9"}
      </span>
    </div>
  );
}
