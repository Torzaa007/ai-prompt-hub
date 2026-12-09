// Re-mounts on every navigation (unlike layout), so each page gets a short fade-in. See .page-enter in globals.css.
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
