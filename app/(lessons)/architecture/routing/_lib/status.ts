/**
 * Pure helpers for the status probe in the loading-and-errors lesson.
 */

/** An address the probe requests, with the label shown in its row. */
export type ProbeTarget = {
  label: string;
  href: string;
};

export type ProbeResult = { href: string; status: number; noindex: boolean } | { href: string; error: string };

/**
 * True when the HTML contains a robots meta tag that says noindex. Next.js
 * adds one when notFound() renders, whether the status ends up 404 or 200.
 */
export function hasNoindex(html: string): boolean {
  const metaTags = html.match(/<meta\b[^>]*>/gi) ?? [];
  return metaTags.some(
    (tag) => /\bname=["']robots["']/i.test(tag) && /\bcontent=["'][^"']*\bnoindex\b/i.test(tag),
  );
}

/** One sentence per result, for the live summary under the table. */
export function describeResult(target: ProbeTarget, result: ProbeResult): string {
  if ("error" in result) return `${target.label}: the request failed.`;
  return `${target.label}: ${result.status}${result.noindex ? " with noindex" : ""}.`;
}
