/**
 * Home page (Server Component).
 *
 * Everything here renders on the server and is prerendered into the static
 * shell at build time. The only Client Component is <ThenNowSwitch>, and it
 * receives its two code samples already highlighted as props.
 */
import Link from "next/link";
import { CodeBlock } from "@/components/lesson/code-block";
import { ThenNowSwitch } from "@/components/site/then-now-switch";
import { cheatSheet } from "@/lib/cheatsheet";
import { modules } from "@/lib/modules";
import { NOW_FETCHING, THEN_FETCHING } from "./_home/snippets";

export default function HomePage() {
  return (
    <div className="mx-auto w-full max-w-360 px-5 sm:px-8">
      {/* Hero: the single most characteristic change, as code you can flip. */}
      {/* grid-cols-1 is minmax(0, 1fr): without it, the code sample's longest line sets the column width on a phone. */}
      <section className="grid grid-cols-1 items-start gap-12 py-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16 lg:py-20">
        <div className="lg:pt-6">
          <h1 className="text-[clamp(2.9rem,6.6vw,5rem)] font-extrabold leading-[0.97] tracking-[-0.035em] text-ink">
            Welcome back to React.
          </h1>
          <p className="mt-7 max-w-[44ch] text-xl leading-relaxed text-ink-2">
            A lot changed while you were away. This app is a working tour of React 19.3 and Next.js 16.5: each
            concept runs live, sits next to the pattern it replaced, and names the file to read.
          </p>
          <div className="mt-9 flex flex-wrap gap-3">
            <Link
              href="/architecture"
              className="inline-flex h-11 items-center rounded-md bg-ink px-5 font-bold text-paper hover:bg-ink-2"
            >
              Start with module 1
            </Link>
            <Link
              href="/hooks"
              className="inline-flex h-11 items-center rounded-md border border-rule-strong bg-surface px-5 font-bold text-ink hover:bg-sunken"
            >
              Go to the hooks lab
            </Link>
          </div>
        </div>

        <ThenNowSwitch
          thenLabel="Before your break"
          nowLabel="Today"
          then={<CodeBlock code={THEN_FETCHING} lang="tsx" era="then" />}
          now={<CodeBlock code={NOW_FETCHING} lang="tsx" />}
          thenCaption="Fetching after hydration: three pieces of state, a race-condition guard, a separate API route, and every line shipped to the browser."
          nowCaption="The component awaits its data on the server. Suspense streams the fallback first, error.tsx handles failures, and none of this code reaches the browser."
        />
      </section>

      {/* How to read the app: three independent conventions, so no numbering. */}
      <section aria-labelledby="conventions" className="border-t border-rule py-14">
        <h2 id="conventions" className="text-[1.75rem] font-bold tracking-[-0.015em] text-ink">
          How to read this app
        </h2>
        <dl className="mt-8 grid gap-8 md:grid-cols-3">
          <div>
            <dt className="flex items-center gap-2 font-bold text-ink">
              <span aria-hidden="true" className="size-3.5 rounded-sm border-[1.5px] border-server bg-server-wash" />
              <span aria-hidden="true" className="-ml-1 size-3.5 rounded-sm border-[1.5px] border-dashed border-client bg-client-wash" />
              Frames show where code runs
            </dt>
            <dd className="mt-2 text-ink-2">
              Ink-blue frames are Server Components; marigold frames are Client Components that hydrate in your browser.
              Use “Outline components” in the header to see the boundaries inside each demo.
            </dd>
          </div>
          <div>
            <dt className="font-bold text-ink">Faded code is the old way</dt>
            <dd className="mt-2 text-ink-2">
              Comparisons put the pattern you remember, deliberately faded, next to the one that replaced it, with a
              sentence on why it changed.
            </dd>
          </div>
          <div>
            <dt className="font-bold text-ink">Every demo names its file</dt>
            <dd className="mt-2 text-ink-2">
              Open it in your editor. The comments in each file explain why it is a Server or Client Component and what
              to look for.
            </dd>
          </div>
        </dl>
      </section>

      {/* Syllabus: the modules ARE a recommended sequence, so they are numbered. */}
      <section aria-labelledby="modules" className="border-t border-rule py-14">
        <h2 id="modules" className="text-[1.75rem] font-bold tracking-[-0.015em] text-ink">
          Modules
        </h2>
        <p className="mt-2 max-w-[60ch] text-ink-2">
          Recommended order. Each module stands alone, so feel free to jump to what you need.
        </p>
        <ol className="mt-8 divide-y divide-rule border-y border-rule">
          {modules.map((module) => (
            <li key={module.slug} className="grid gap-x-8 gap-y-2 py-6 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,1fr)]">
              <span aria-hidden="true" className="text-3xl font-light tabular-nums leading-none text-ink-3">
                {module.number}
              </span>
              <div>
                <h3 className="text-xl font-bold leading-snug">
                  <Link href={module.pages[0].href} className="text-ink underline-offset-4 hover:underline">
                    <span className="sr-only">Module {module.number}: </span>
                    {module.title}
                  </Link>
                </h3>
                <p className="mt-1.5 text-ink-2">{module.summary}</p>
              </div>
              <ul aria-label={`APIs in ${module.title}`} className="flex flex-wrap content-start gap-1.5">
                {module.apis.map((api) => (
                  <li key={api}>
                    <code className="inline-block rounded-md border border-rule bg-surface px-1.5 py-0.5 font-mono text-[0.78rem] text-ink-2">
                      {api}
                    </code>
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
      </section>

      {/* Cheat sheet. */}
      <section aria-labelledby="changes" className="border-t border-rule py-14">
        <h2 id="changes" className="text-[1.75rem] font-bold tracking-[-0.015em] text-ink">
          What changed while you were away
        </h2>
        <p className="mt-2 max-w-[60ch] text-ink-2">
          The patterns you probably remember, what replaced them, and where each one is demonstrated.
        </p>
        {/* relative: the sr-only header label is absolutely positioned, and without a positioned
            ancestor it escapes this scroll box and widens the whole page on a phone. */}
        <div className="relative mt-8 overflow-x-auto rounded-lg border border-rule bg-surface">
          <table className="w-full min-w-160 border-collapse text-left text-[0.95rem]">
            <thead>
              <tr className="border-b border-rule text-sm text-ink-3">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Then
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Now
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  <span className="sr-only">Lesson</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {cheatSheet.map((entry) => (
                <tr key={entry.then} className="border-b border-rule last:border-b-0">
                  <td className="px-4 py-3 align-top text-ink-3">{entry.then}</td>
                  <td className="px-4 py-3 align-top font-semibold text-ink">{entry.now}</td>
                  <td className="whitespace-nowrap px-4 py-3 align-top">
                    {/* Ink, not blue: blue is reserved for Server Components. */}
                    <Link
                      href={entry.href}
                      className="text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink"
                    >
                      See the demo
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
