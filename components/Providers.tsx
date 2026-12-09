"use client";
// Theme: light by default (user decision, ignores the OS setting); the header button switches to dark and
// next-themes remembers that choice in localStorage.
import { ThemeProvider } from "next-themes";
import type { ReactNode } from "react";

// next-themes injects an inline <script> that sets the theme before paint (no flash). It runs from the
// server HTML; on the client React 19 warns about rendering a <script>, so there we mark it as
// non-executable data. The script already ran from the HTML, so nothing changes for the visitor.
const scriptProps = typeof window === "undefined" ? undefined : ({ type: "application/json" } as const);

export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange scriptProps={scriptProps}>
      {children}
    </ThemeProvider>
  );
}
