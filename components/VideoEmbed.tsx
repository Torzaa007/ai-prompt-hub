"use client";
// Video facade: show a poster + play button; the YouTube/Vimeo iframe loads only after a click (keeps Lighthouse fast).
import Image from "next/image";
import { useState } from "react";
import { isOptimizable } from "@/lib/images";
import type { VideoInfo } from "@/lib/video";

type Props = { video: VideoInfo; poster?: string; title: string; playLabel: string; note: string; vertical: boolean };

export function VideoEmbed({ video, poster, title, playLabel, note, vertical }: Props) {
  const [playing, setPlaying] = useState(false);
  const frame = vertical ? "mx-auto aspect-[9/16] w-full max-w-[420px]" : "aspect-video w-full";

  return (
    <div className="border border-border bg-surface">
      <div className={`relative ${frame}`}>
        {playing ? (
          <iframe
            src={video.embedUrl}
            title={title}
            className="absolute inset-0 size-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 size-full" aria-label={`${playLabel}: ${title}`}>
            {poster && (
              <Image src={poster} alt="" fill priority sizes="(min-width: 1360px) 1200px, 100vw" unoptimized={!isOptimizable(poster)} className="object-cover" />
            )}
            <span className="absolute left-1/2 top-1/2 grid size-[72px] -translate-x-1/2 -translate-y-1/2 place-items-center bg-text text-bg transition-transform duration-150 group-hover:scale-105">
              <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
                <path d="M6 3.5v15l13-7.5z" fill="currentColor" />
              </svg>
            </span>
            {!poster && <span className="absolute inset-x-0 top-[calc(50%+56px)] text-center text-label text-muted">{note}</span>}
          </button>
        )}
      </div>
    </div>
  );
}
