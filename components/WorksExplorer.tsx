"use client";
// Works page search + filters, all in the browser (works are only hundreds, so no search API).
// State lives in the URL so a filtered view can be shared:
//   ?q=serum&type=video&tool=veo&tag=product,fashion&sort=old
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { fill, type Locale } from "@/lib/i18n";
import type { CardLabels, CardWork } from "./WorkCard";
import { WorkRow } from "./WorkRow";

const PAGE_SIZE = 20; // rows shown before "Load more"

type Labels = {
  searchPlaceholder: string;
  searchLabel: string;
  sort: string;
  newest: string;
  oldest: string;
  type: string;
  tool: string;
  tags: string;
  all: string;
  showing: string;
  clear: string;
  empty: string;
  loadMore: string;
};

type Props = { works: CardWork[]; locale: Locale; labels: Labels; cardLabels: CardLabels };

const csv = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

export function WorksExplorer({ works, locale, labels, cardLabels }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const q = params.get("q") ?? "";
  const type = params.get("type") ?? "";
  const tool = params.get("tool") ?? "";
  const tags = csv(params.get("tag"));
  const sortOld = params.get("sort") === "old";

  // Search box keeps its own state and writes to the URL after 200 ms of no typing
  const [query, setQuery] = useState(q);
  const [limit, setLimit] = useState(PAGE_SIZE);

  function update(next: Record<string, string | null>) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    const qs = sp.toString().replace(/%2C/g, ",");
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    setLimit(PAGE_SIZE);
  }

  useEffect(() => {
    if (query === q) return;
    const t = setTimeout(() => update({ q: query.trim() || null }), 200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [query]);

  // Filter options come from the data itself (brief: tool list is automatic)
  const types = useMemo(() => (["image", "video", "text"] as const).filter((t) => works.some((w) => w.type === t)), [works]);
  const tools = useMemo(() => [...new Set(works.map((w) => w.tool).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [works]);
  const allTags = useMemo(() => {
    const count = new Map<string, number>();
    works.forEach((w) => w.tags.forEach((t) => count.set(t, (count.get(t) ?? 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([t]) => t);
  }, [works]);

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    const list = works.filter((w) => {
      if (type && w.type !== type) return false;
      if (tool && w.tool.toLowerCase() !== tool.toLowerCase()) return false;
      if (tags.length && !tags.every((t) => w.tags.includes(t))) return false;
      if (!needle) return true;
      // Search both languages + tags + tool + full prompt text
      const hay = [w.title.th, w.title.en, w.summary.th, w.summary.en, w.tags.join(" "), w.tool, w.prompt].join(" ").toLowerCase();
      return hay.includes(needle);
    });
    return sortOld ? [...list].reverse() : list;
  }, [works, q, type, tool, tags, sortOld]);

  const filtered = Boolean(q || type || tool || tags.length);
  const shown = results.slice(0, limit);
  const summary = [fill(labels.showing, { shown: shown.length, total: results.length }), tool, ...tags].filter(Boolean).join(" · ");

  const chip = (active: boolean, label: string, onClick: () => void, key: string) => (
    <button key={key} type="button" className="chip" aria-pressed={active} onClick={onClick}>
      {label}
    </button>
  );

  return (
    <>
      {/* ---------- filter panel ---------- */}
      <div className="border-y border-text">
        <div className="flex flex-col gap-4 border-b border-border py-4 md:flex-row md:items-center md:justify-between">
          <label className="relative block w-full md:max-w-[560px]">
            <span className="sr-only">{labels.searchLabel}</span>
            <svg className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted" width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
              <circle cx="8" cy="8" r="5.5" stroke="currentColor" strokeWidth="1.3" />
              <path d="m12 12 4 4" stroke="currentColor" strokeWidth="1.3" />
            </svg>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={labels.searchPlaceholder}
              className="h-12 w-full border border-border bg-surface pl-12 pr-4 text-small placeholder:text-muted focus:border-text"
            />
          </label>
          <label className="flex items-center gap-3">
            <span className="text-label text-muted">{labels.sort}</span>
            <select
              value={sortOld ? "old" : "new"}
              onChange={(e) => update({ sort: e.target.value === "old" ? "old" : null })}
              className="h-10 border border-border bg-bg px-2 text-ui"
            >
              <option value="new">{labels.newest}</option>
              <option value="old">{labels.oldest}</option>
            </select>
          </label>
        </div>

        <FilterRow label={labels.type}>
          {chip(!type, labels.all, () => update({ type: null }), "all")}
          {types.map((t) => chip(type === t, cardLabels.types[t] ?? t, () => update({ type: type === t ? null : t }), t))}
        </FilterRow>
        {tools.length > 0 && (
          <FilterRow label={labels.tool}>
            {chip(!tool, labels.all, () => update({ tool: null }), "all")}
            {tools.map((t) => chip(tool.toLowerCase() === t.toLowerCase(), t, () => update({ tool: tool.toLowerCase() === t.toLowerCase() ? null : t.toLowerCase() }), t))}
          </FilterRow>
        )}
        {allTags.length > 0 && (
          <FilterRow label={labels.tags} last>
            {allTags.map((t) =>
              chip(tags.includes(t), t, () => update({ tag: (tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t]).join(",") || null }), t),
            )}
          </FilterRow>
        )}
      </div>

      {/* ---------- results ---------- */}
      <div className="mt-8 flex items-center justify-between gap-4">
        <p className="text-label text-muted" aria-live="polite">
          {summary}
        </p>
        {filtered && (
          <button
            type="button"
            className="link-underline text-ui shrink-0"
            onClick={() => {
              setQuery("");
              update({ q: null, type: null, tool: null, tag: null });
            }}
          >
            {labels.clear}
          </button>
        )}
      </div>

      {results.length === 0 ? (
        <p className="mt-8 border border-border bg-surface p-8 text-body text-muted">{labels.empty}</p>
      ) : (
        // key = current filters: a new filter replays the card cascade; "Load more" only animates the new cards
        <ul key={params.toString()} className="stagger mt-8 border-t border-text">
          {shown.map((w, i) => (
            // cascade only the first few rows so long lists don't wait
            <WorkRow key={w.slug} work={w} locale={locale} labels={cardLabels} style={{ "--i": Math.min(i % PAGE_SIZE, 8) } as React.CSSProperties} />
          ))}
        </ul>
      )}

      {results.length > limit && (
        <div className="mt-12 flex justify-center">
          <button type="button" className="btn btn-secondary" onClick={() => setLimit((n) => n + PAGE_SIZE)}>
            {fill(labels.loadMore, { count: Math.min(PAGE_SIZE, results.length - limit) })}
          </button>
        </div>
      )}
    </>
  );
}

function FilterRow({ label, children, last = false }: { label: string; children: React.ReactNode; last?: boolean }) {
  return (
    <div className={`flex flex-col gap-3 py-4 md:flex-row md:items-start md:gap-6 ${last ? "" : "border-b border-border"}`} role="group" aria-label={label}>
      <span className="text-label text-muted md:w-24 md:shrink-0 md:pt-2">{label}</span>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
