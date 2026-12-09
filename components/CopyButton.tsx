"use client";
// Copy text (or the current page URL) to the clipboard; shows the "copied" label for 2 seconds.
import { useEffect, useRef, useState } from "react";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    // Fallback for older mobile browsers / non-secure contexts
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
  }
}

type Props = {
  text?: string; // omit to copy the current page URL
  label: string;
  copiedLabel: string;
  className?: string;
  icon?: boolean;
  ariaLabel?: string;
};

export function CopyButton({ text, label, copiedLabel, className = "", icon = false, ariaLabel }: Props) {
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      className={className}
      data-copied={copied}
      aria-label={ariaLabel}
      onClick={async (e) => {
        e.preventDefault();
        e.stopPropagation();
        await copyText(text ?? window.location.href);
        setCopied(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setCopied(false), 2000);
      }}
    >
      {icon &&
        (copied ? (
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <path d="M2.5 8.5l3.5 3.5 7.5-8" stroke="currentColor" strokeWidth="1.5" />
          </svg>
        ) : (
          <svg width="12" height="12" viewBox="0 0 16 16" fill="none" aria-hidden="true">
            <rect x="5.5" y="5.5" width="8" height="8" stroke="currentColor" />
            <path d="M3 10.5H2.5v-8h8V3" stroke="currentColor" />
          </svg>
        ))}
      <span aria-live="polite">{copied ? copiedLabel : label}</span>
    </button>
  );
}
