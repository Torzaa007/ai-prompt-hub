// Parse YouTube / Vimeo links into an embed URL, thumbnail and orientation.

export type VideoInfo = {
  provider: "youtube" | "vimeo";
  id: string;
  embedUrl: string;
  thumbnail?: string; // Vimeo needs an API call for thumbnails → use cover_url instead
  vertical: boolean; // YouTube Shorts are 9:16
};

export function parseVideo(url?: string): VideoInfo | null {
  if (!url) return null;
  let u: URL;
  try {
    u = new URL(url.trim());
  } catch {
    return null;
  }
  const host = u.hostname.replace(/^(www\.|m\.)/, "");

  // --- YouTube: youtu.be/ID, youtube.com/watch?v=ID, /shorts/ID, /embed/ID, /live/ID
  let id: string | null = null;
  let vertical = false;
  if (host === "youtu.be") {
    id = u.pathname.slice(1).split("/")[0];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    if (u.pathname === "/watch") id = u.searchParams.get("v");
    const m = u.pathname.match(/^\/(shorts|embed|live)\/([\w-]{11})/);
    if (m) {
      id = m[2];
      vertical = m[1] === "shorts";
    }
  }
  if (id && /^[\w-]{11}$/.test(id)) {
    return {
      provider: "youtube",
      id,
      embedUrl: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`,
      thumbnail: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
      vertical,
    };
  }

  // --- Vimeo: vimeo.com/123456789 or player.vimeo.com/video/123456789
  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const m = u.pathname.match(/(\d{6,})/);
    if (m) {
      return {
        provider: "vimeo",
        id: m[1],
        embedUrl: `https://player.vimeo.com/video/${m[1]}?autoplay=1`,
        vertical: false,
      };
    }
  }
  return null;
}
