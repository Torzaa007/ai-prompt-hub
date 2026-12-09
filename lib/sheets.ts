// The ONLY place that reads the Google Sheet (brief rule). Components receive typed Work / Profile objects.
//
// Flow: Sheet "Publish to web" CSV → fetch on the server → papaparse → Work[] → cached 5 minutes
// ('use cache' + cacheLife). /api/revalidate clears the 'works' and 'profile' tags for an instant update.
import Papa from "papaparse";
import { cacheLife, cacheTag } from "next/cache";
import type { Localized } from "./i18n";
import { sampleProfileRows, sampleWorkRows } from "./sample-data";

// ---------------------------------------------------------------- types
export type WorkType = "image" | "video" | "text";

export type Work = {
  slug: string;
  featured: boolean;
  order: number;
  date: string; // YYYY-MM-DD
  type: WorkType;
  category: string;
  title: Localized;
  summary: Localized;
  body: Localized;
  note: Localized;
  role: Localized;
  client: string;
  prompt: string;
  negativePrompt: string;
  tool: string;
  toolVersion: string;
  settings: string;
  sourceUrl: string; // original post (e.g. Facebook Reel); the site links out to it
  pageUrl: string; // page that published the original
  videoUrl: string;
  coverUrl: string;
  aspect: string; // "9:16" | "16:9" | "1:1" … empty = automatic
  gallery: string[];
  tags: string[];
};

export type Profile = {
  name: Localized;
  headline: Localized;
  intro: Localized; // hero text on Home (falls back to bio)
  bio: Localized;
  services: Localized; // comma separated; "Name — description" per item
  avatarUrl: string;
  year: number; // for the footer copyright
};

type Row = Record<string, string | undefined>;

const REVALIDATE_SECONDS = 300; // brief: site updates itself within ~5 minutes
const RETRY_AFTER_ERROR_SECONDS = 60;

// ---------------------------------------------------------------- helpers
const cell = (row: Row, key: string) => (row[key] ?? "").trim();
const loc = (row: Row, key: string): Localized => ({ th: cell(row, `${key}_th`), en: cell(row, `${key}_en`) });
const isTrue = (v: string) => /^(true|yes|y|1|✓)$/i.test(v.trim());
const list = (v: string) =>
  v
    .split(/[,\n]/)
    .map((s) => s.trim())
    .filter(Boolean);

function normalizeType(raw: string, row: Row): WorkType {
  const t = raw.toLowerCase();
  if (t === "image" || t === "video" || t === "text") return t;
  return cell(row, "video_url") ? "video" : "image"; // sensible guess for empty / unknown values
}

async function fetchCsv(url: string): Promise<Row[]> {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText}`);
  const text = await res.text();
  const parsed = Papa.parse<Row>(text, {
    header: true,
    skipEmptyLines: "greedy",
    transformHeader: (h) => h.trim().toLowerCase(),
  });
  if (parsed.errors.length) {
    console.warn(`[sheets] CSV parse warnings: ${parsed.errors.length}`, parsed.errors.slice(0, 3));
  }
  return parsed.data;
}

/** Turn sheet rows into works: drop hidden rows, skip rows without slug or with a duplicate slug, sort new → old. */
export function rowsToWorks(rows: Row[]): Work[] {
  const seen = new Set<string>();
  const works: Work[] = [];
  rows.forEach((row, i) => {
    const line = i + 2; // +1 header, +1 because sheets count from 1
    if (!isTrue(cell(row, "show"))) return;
    const slug = cell(row, "slug").toLowerCase();
    if (!slug) {
      console.warn(`[sheets] row ${line}: missing slug → skipped`);
      return;
    }
    if (!/^[a-z0-9-]+$/.test(slug)) {
      console.warn(`[sheets] row ${line}: slug "${slug}" should use only a-z, 0-9 and "-" → skipped`);
      return;
    }
    if (seen.has(slug)) {
      console.warn(`[sheets] row ${line}: duplicate slug "${slug}" → skipped`);
      return;
    }
    seen.add(slug);
    const order = Number(cell(row, "order"));
    works.push({
      slug,
      featured: isTrue(cell(row, "featured")),
      order: Number.isFinite(order) && cell(row, "order") !== "" ? order : Number.MAX_SAFE_INTEGER,
      date: cell(row, "date"),
      type: normalizeType(cell(row, "type"), row),
      category: cell(row, "category"),
      title: loc(row, "title"),
      summary: loc(row, "summary"),
      body: loc(row, "body"),
      note: loc(row, "note"),
      role: loc(row, "role"),
      client: cell(row, "client"),
      prompt: (row.prompt ?? "").trim(),
      negativePrompt: cell(row, "negative_prompt"),
      tool: cell(row, "tool"),
      toolVersion: cell(row, "tool_version"),
      settings: cell(row, "settings"),
      sourceUrl: cell(row, "source_url"),
      pageUrl: cell(row, "page_url"),
      videoUrl: cell(row, "video_url"),
      coverUrl: cell(row, "cover_url"),
      aspect: cell(row, "aspect"),
      gallery: list(cell(row, "gallery_urls")),
      tags: list(cell(row, "tags")).map((t) => t.toLowerCase()),
    });
  });
  // ISO dates sort correctly as strings; rows without a date go last
  return works.sort((a, b) => (b.date || "0").localeCompare(a.date || "0"));
}

function rowsToProfile(rows: Row[]): Profile {
  const map = new Map(rows.map((r) => [cell(r, "key").toLowerCase(), r]));
  const get = (key: string): Localized => {
    const r = map.get(key);
    return { th: r ? cell(r, "value_th") : "", en: r ? cell(r, "value_en") : "" };
  };
  const one = (key: string) => get(key).th || get(key).en;
  const bio = get("bio");
  const intro = get("intro");
  return {
    name: get("name"),
    headline: get("headline"),
    intro: intro.th ? intro : bio,
    bio,
    services: get("services"),
    avatarUrl: one("avatar_url"),
    year: new Date().getFullYear(),
  };
}

/** Local preview before the Google Sheet exists: the same CSV you will import into the sheet. */
async function readLocalTemplate(): Promise<Row[] | null> {
  try {
    const { readFile } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const text = await readFile(join(process.cwd(), "sheet-template", "works.csv"), "utf8");
    return Papa.parse<Row>(text.replace(/^﻿/, ""), {
      header: true,
      skipEmptyLines: "greedy",
      transformHeader: (h) => h.trim().toLowerCase(),
    }).data;
  } catch {
    return null;
  }
}

// Last successful result per server instance: used when Google is unreachable (brief: never break the page).
let lastGoodWorks: Work[] | null = null;
let lastGoodProfile: Profile | null = null;

// ---------------------------------------------------------------- public API
export async function getWorks(): Promise<Work[]> {
  "use cache";
  cacheTag("works");
  const url = process.env.SHEET_WORKS_CSV_URL;
  if (!url) {
    console.warn("[sheets] SHEET_WORKS_CSV_URL is not set → using sheet-template/works.csv (local preview)");
    cacheLife({ revalidate: REVALIDATE_SECONDS });
    return rowsToWorks((await readLocalTemplate()) ?? sampleWorkRows);
  }
  try {
    const works = rowsToWorks(await fetchCsv(url));
    lastGoodWorks = works;
    cacheLife({ revalidate: REVALIDATE_SECONDS });
    return works;
  } catch (err) {
    console.error("[sheets] could not load works CSV → keeping previous data", err);
    cacheLife({ revalidate: RETRY_AFTER_ERROR_SECONDS });
    return lastGoodWorks ?? [];
  }
}

export async function getWork(slug: string): Promise<Work | undefined> {
  return (await getWorks()).find((w) => w.slug === slug);
}

export async function getProfile(): Promise<Profile> {
  "use cache";
  cacheTag("profile");
  const url = process.env.SHEET_PROFILE_CSV_URL;
  if (!url) {
    cacheLife({ revalidate: REVALIDATE_SECONDS });
    return rowsToProfile(sampleProfileRows);
  }
  try {
    const profile = rowsToProfile(await fetchCsv(url));
    lastGoodProfile = profile;
    cacheLife({ revalidate: REVALIDATE_SECONDS });
    return profile;
  } catch (err) {
    console.error("[sheets] could not load profile CSV → keeping previous data", err);
    cacheLife({ revalidate: RETRY_AFTER_ERROR_SECONDS });
    return lastGoodProfile ?? rowsToProfile([]);
  }
}

// ---------------------------------------------------------------- derived helpers
/** Featured row on Home: featured=TRUE, sorted by `order`, max 3. */
export const featuredWorks = (works: Work[]) =>
  works
    .filter((w) => w.featured)
    .sort((a, b) => a.order - b.order)
    .slice(0, 3);

/** "MIDJOURNEY V7" style label used on cards. */
export const toolLabel = (w: Pick<Work, "tool" | "toolVersion">) =>
  [w.tool, w.toolVersion].filter(Boolean).join(" ");

/** 3 related works: same tool scores 2, each shared tag scores 1; ties → newest first. */
export function relatedWorks(work: Work, works: Work[], limit = 3): Work[] {
  return works
    .filter((w) => w.slug !== work.slug)
    .map((w) => ({
      w,
      score:
        (w.tool && w.tool.toLowerCase() === work.tool.toLowerCase() ? 2 : 0) +
        w.tags.filter((t) => work.tags.includes(t)).length,
    }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((x) => x.w);
}
