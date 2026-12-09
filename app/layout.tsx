/**
 * Root layout (Server Component). Wraps every route and never re-renders on
 * navigation, so the header and its toggle keep their state.
 *
 * Fonts come from next/font: they are downloaded at build time and served
 * from this app, with no request to Google at runtime. Each font exposes a
 * CSS variable that globals.css maps to Tailwind's font-sans / font-mono.
 */
import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Mono, Atkinson_Hyperlegible_Next } from "next/font/google";
import { SiteFooter } from "@/components/site/site-footer";
import { SiteHeader } from "@/components/site/site-header";
import "./globals.css";

// next/font has no metric overrides for these two families, so it cannot
// generate size-adjusted fallbacks (and warns on every build if asked to).
// We opt out and name the system fallbacks explicitly instead.
const sans = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  adjustFontFallback: false,
  fallback: ["ui-sans-serif", "system-ui", "sans-serif"],
});

const mono = Atkinson_Hyperlegible_Mono({
  variable: "--font-atkinson-mono",
  subsets: ["latin"],
  adjustFontFallback: false,
  fallback: ["ui-monospace", "SFMono-Regular", "monospace"],
});

export const metadata: Metadata = {
  title: {
    default: "React & Next.js Refresher",
    template: "%s | React & Next.js Refresher",
  },
  description:
    "A working tour of React 19 and Next.js 16. Every concept runs live, next to the pattern it replaced, with the source file to read.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      // Read by the CSS in globals.css to outline server/client regions.
      data-boundaries="on"
      className={`${sans.variable} ${mono.variable} h-full antialiased`}
      // Browser extensions (screen recorders, password managers, ...) often add
      // attributes to <html> before React hydrates, which React reports as a
      // hydration mismatch. This silences attribute mismatches on <html> only;
      // it does not apply to any descendant element.
      suppressHydrationWarning
    >
      <body className="flex min-h-full flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-3 focus:z-50 focus:rounded-md focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
        >
          Skip to content
        </a>
        <SiteHeader />
        {/* One persistent <main>: pages swap inside it, so its id never duplicates. */}
        <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
