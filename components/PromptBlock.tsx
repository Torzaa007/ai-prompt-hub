// Prompt box: Mono text on --surface, 1px border, Copy button top-right (brief + Figma PromptBlock).
import { CopyButton } from "./CopyButton";

type Props = { title: string; text: string; copyLabel: string; copiedLabel: string };

export function PromptBlock({ title, text, copyLabel, copiedLabel }: Props) {
  return (
    <section className="reveal border border-border bg-surface" aria-label={title}>
      <div className="flex items-center justify-between gap-4 border-b border-border py-2 pl-4 pr-2">
        <h2 className="text-label text-muted">{title}</h2>
        <CopyButton
          text={text}
          label={copyLabel}
          copiedLabel={copiedLabel}
          icon
          ariaLabel={`${copyLabel} ${title}`}
          className="inline-flex h-8 items-center gap-2 border border-text px-2.5 text-label hover:bg-text hover:text-bg"
        />
      </div>
      <pre className="whitespace-pre-wrap break-words p-4 text-code">{text}</pre>
    </section>
  );
}
