// Section heading: Mono number + label ("01 — SELECTED WORK"), title, optional link, 1px rule on top.
import Link from "next/link";

type Props = {
  index?: string;
  label: string;
  title: string;
  action?: { href: string; label: string };
  id?: string;
};

export function SectionHeader({ index, label, title, action, id }: Props) {
  return (
    <div className="border-t border-muted pt-4">
      <p className="text-label text-muted">{index ? `${index} — ${label}` : label}</p>
      <div className="mt-2 flex items-end justify-between gap-4">
        <h2 id={id} className="text-h2">
          {title}
        </h2>
        {action && (
          <Link href={action.href} className="link-underline text-ui shrink-0 pb-1">
            {action.label}
          </Link>
        )}
      </div>
    </div>
  );
}
