import { CodeBlock } from "@/components/lesson/code-block";
import { getChangelog, getDownloads, getReadme } from "../_lib/data";
import { formatCount, formatDay } from "../_lib/format";

/**
 * The composition demo's tab panels: async Server Components.
 *
 * Each one awaits its own query (request-time, after `await io()`), so the
 * demo gives each its own <Suspense> boundary. They render on the server and
 * reach the client <Tabs> as finished output: this file, CodeBlock and the
 * Shiki highlighter behind it never ship to the browser.
 */

export async function ReadmePanel() {
  const readme = await getReadme();

  return (
    <div className="grid gap-3">
      <p className="text-ink-2">{readme.summary}</p>
      <CodeBlock code={readme.install} lang="bash" title="Install" />
      <CodeBlock code={readme.example} title="Usage" />
    </div>
  );
}

export async function ChangelogPanel() {
  const releases = await getChangelog();

  return (
    <ol aria-label="Changelog" className="grid gap-3">
      {releases.map((release) => (
        <li key={release.version} className="rounded-lg border border-rule bg-paper p-3">
          <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <span className="font-mono font-bold text-ink">{release.version}</span>
            <span className="font-semibold text-ink">{release.title}</span>
            <time dateTime={release.date} className="text-sm text-ink-3">
              {formatDay(release.date)}
            </time>
          </p>
          <p className="mt-1 text-sm text-ink-2">{release.notes}</p>
        </li>
      ))}
    </ol>
  );
}

export async function DownloadsPanel() {
  const rows = await getDownloads();

  return (
    <table className="w-full max-w-md border-collapse text-sm">
      <caption className="pb-2 text-left text-ink-3">Weekly downloads of tidepool, 2026</caption>
      <thead>
        <tr className="border-b border-rule-strong text-left">
          <th scope="col" className="py-1.5 pr-4 font-semibold text-ink">
            Week
          </th>
          <th scope="col" className="py-1.5 text-right font-semibold text-ink">
            Downloads
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.week} className="border-b border-rule">
            <th scope="row" className="py-1.5 pr-4 text-left font-normal text-ink-2">
              {row.week}
            </th>
            <td className="py-1.5 text-right tabular-nums text-ink">{formatCount(row.downloads)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
