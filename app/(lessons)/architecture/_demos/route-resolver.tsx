"use client";

import { useId, useState } from "react";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ROLE_LABEL, resolveRoute } from "../_lib/resolve-route";

/**
 * Live demo for /architecture#organizing: "Where would this file be served?"
 *
 * Client Component, because it answers as you type. All the routing logic is
 * the pure resolveRoute() in ../_lib/resolve-route.ts, which has its own
 * tests; this file only renders the result.
 */

const RESOLVER_EXAMPLES: { group: string; paths: string[] }[] = [
  {
    group: "From this app",
    paths: [
      "app/page.tsx",
      "app/(lessons)/hooks/page.tsx",
      "app/(lessons)/layout.tsx",
      "app/(lessons)/architecture/_lessons/organizing.tsx",
      "app/_home/snippets.ts",
      "app/favicon.ico",
      "app/(lessons)/architecture/routing/posts/[slug]/page.tsx",
      "app/(lessons)/architecture/routing/gallery/@modal/page.tsx",
      "app/(lessons)/architecture/routing/gallery/@modal/(.)photo/[id]/page.tsx",
    ],
  },
  {
    group: "Other conventions",
    paths: [
      "app/blog/post-card.tsx",
      "app/blog/_components/post.tsx",
      "app/api/posts/route.ts",
      "app/(shop)/cart/page.tsx",
      "app/docs/[[...slug]]/page.tsx",
      "app/feed/(..)photo/[id]/page.tsx",
      "app/%5Fdrafts/page.tsx",
      "app/(shop)/",
    ],
  },
];

const START_PATH = "app/(lessons)/architecture/_lessons/organizing.tsx";

export function RouteResolver() {
  const inputId = useId();
  const selectId = useId();
  const [path, setPath] = useState(START_PATH);
  const result = resolveRoute(path);
  const isExample = RESOLVER_EXAMPLES.some((group) => group.paths.includes(path));
  const { hintId } = fieldDescriptionIds(inputId);

  return (
    // grid-cols-1 is minmax(0, 1fr), so the wide table below scrolls inside its box instead of widening the page.
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Field label="Path under app/" htmlFor={inputId} hint="End a folder’s path with a slash.">
          <Input
            id={inputId}
            value={path}
            onChange={(event) => setPath(event.target.value)}
            aria-describedby={hintId}
            spellCheck={false}
            autoComplete="off"
            className="font-mono text-sm"
          />
        </Field>
        <div className="grid content-start gap-1.5">
          <label htmlFor={selectId} className="text-sm font-semibold text-ink">
            Or pick an example
          </label>
          <select
            id={selectId}
            value={isExample ? path : ""}
            onChange={(event) => {
              if (event.target.value !== "") setPath(event.target.value);
            }}
            className="h-10 w-full min-w-0 rounded-md border border-rule-strong bg-surface px-2 font-mono text-sm text-ink"
          >
            <option value="">Choose a path</option>
            {RESOLVER_EXAMPLES.map((group) => (
              <optgroup key={group.group} label={group.group}>
                {group.paths.map((example) => (
                  <option key={example} value={example}>
                    {example}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      {/* break-words: a URL has no break points, so a long one would otherwise widen the page on a phone. */}
      <div className="break-words rounded-lg border border-rule bg-paper p-4">
        <output aria-label="Where it is served" className="block text-lg font-bold text-ink">
          {result.headline}
        </output>
        <p className="mt-1 text-ink-2">{result.explanation}</p>
        {result.notes.length > 0 ? (
          <ul className="mt-2 list-disc pl-5 text-sm text-ink-2">
            {result.notes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        ) : null}

        {result.parts.length > 0 ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-lg border-collapse text-left text-sm">
              <caption className="sr-only">How the router reads each part of the path</caption>
              <thead>
                <tr className="border-b border-rule text-ink-3">
                  <th scope="col" className="py-2 pr-3 font-semibold">
                    Part
                  </th>
                  <th scope="col" className="py-2 pr-3 font-semibold">
                    Read as
                  </th>
                  <th scope="col" className="py-2 font-semibold">
                    Adds to the URL
                  </th>
                </tr>
              </thead>
              <tbody>
                {result.parts.map((part, index) => (
                  <tr key={`${index}-${part.name}`} className="border-b border-rule align-top last:border-b-0">
                    <th scope="row" className="break-all py-2 pr-3 font-mono font-semibold text-ink">
                      {part.name}
                    </th>
                    <td className="py-2 pr-3">
                      <span className="font-semibold text-ink">{ROLE_LABEL[part.role]}</span>
                      <span className="block text-ink-3">{part.note}</span>
                    </td>
                    <td className="py-2 font-mono text-ink">
                      {part.adds ?? <span className="font-sans text-ink-3">nothing</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </div>
  );
}
