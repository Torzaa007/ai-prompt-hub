// Tiny, safe Markdown renderer for body_th / body_en (no HTML injection: everything becomes React elements).
// Supports: paragraphs, line breaks, # / ## / ### headings, - or * lists, 1. lists, **bold**, *italic*, `code`, [text](url)
import type { ReactNode } from "react";

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|\*[^*]+\*)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const key = `${keyBase}-${i++}`;
    if (t.startsWith("**")) out.push(<strong key={key}>{t.slice(2, -2)}</strong>);
    else if (t.startsWith("`")) out.push(<code key={key} className="text-code bg-surface px-1">{t.slice(1, -1)}</code>);
    else if (t.startsWith("[")) {
      const [, label, href] = t.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/) ?? [];
      const safe = /^(https?:|mailto:|\/)/.test(href ?? "");
      out.push(
        safe ? (
          <a key={key} href={href} className="underline underline-offset-4 decoration-accent" target={href!.startsWith("/") ? undefined : "_blank"} rel="noopener noreferrer">
            {label}
          </a>
        ) : (
          label
        ),
      );
    } else out.push(<em key={key}>{t.slice(1, -1)}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Inline content with single line breaks kept as <br>. */
function lines(text: string, keyBase: string): ReactNode[] {
  return text.split("\n").flatMap((line, i) => (i === 0 ? inline(line, `${keyBase}-${i}`) : [<br key={`${keyBase}-br${i}`} />, ...inline(line, `${keyBase}-${i}`)]));
}

export function Markdown({ text }: { text: string }) {
  const blocks = text.replace(/\r\n/g, "\n").trim().split(/\n{2,}/);
  return (
    <div className="space-y-4 text-body">
      {blocks.map((block, b) => {
        const key = `b${b}`;
        const heading = block.match(/^(#{1,3})\s+(.*)$/);
        if (heading && !block.includes("\n")) {
          const cls = heading[1].length === 1 ? "text-h2" : "text-h3";
          return (
            <h3 key={key} className={`${cls} pt-2`}>
              {inline(heading[2], key)}
            </h3>
          );
        }
        const rows = block.split("\n");
        // A block may start with a short line (e.g. **title**) followed by list items
        const firstItem = rows.findIndex((r) => /^\s*([-*]|\d+\.)\s+/.test(r));
        if (firstItem !== -1 && rows.slice(firstItem).every((r) => /^\s*([-*]|\d+\.)\s+/.test(r))) {
          const ordered = /^\s*\d+\./.test(rows[firstItem]);
          const items = rows.slice(firstItem).map((r) => r.replace(/^\s*([-*]|\d+\.)\s+/, ""));
          const List = ordered ? "ol" : "ul";
          return (
            <div key={key}>
              {firstItem > 0 && <p>{lines(rows.slice(0, firstItem).join("\n"), `${key}-p`)}</p>}
              <List className={`${ordered ? "list-decimal" : "list-disc"} pl-6 space-y-1`}>
                {items.map((it, i) => (
                  <li key={i}>{inline(it, `${key}-${i}`)}</li>
                ))}
              </List>
            </div>
          );
        }
        return <p key={key}>{lines(block, key)}</p>;
      })}
    </div>
  );
}
