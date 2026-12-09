// Image hosts that next/image may optimize. Also used by next.config.ts (images.remotePatterns).
// Add a host here when you store pictures somewhere new; other hosts still show, just unoptimized.
export const IMAGE_HOSTS = ["i.ytimg.com", "res.cloudinary.com"];

export function isOptimizable(src: string): boolean {
  if (src.startsWith("/")) return true; // files in public/images
  try {
    return IMAGE_HOSTS.includes(new URL(src).hostname);
  } catch {
    return false;
  }
}

/** "9:16" → 0.5625 (width / height). Defaults to 16:9. */
export function ratioOf(aspect?: string): number {
  const m = aspect?.match(/^(\d+(?:\.\d+)?)\s*[:/x]\s*(\d+(?:\.\d+)?)$/);
  if (!m) return 16 / 9;
  const r = Number(m[1]) / Number(m[2]);
  return r > 0 ? r : 16 / 9;
}
