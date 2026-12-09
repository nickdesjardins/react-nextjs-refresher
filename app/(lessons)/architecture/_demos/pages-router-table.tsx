"use client";

import { useId, useState } from "react";
import { FilePath } from "@/components/lesson/file-path";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  CATEGORY_LABEL,
  filterMappings,
  splitInlineCode,
  type MappingCategory,
  type ResolvedMapping,
} from "../_lib/pages-router-map";

/**
 * Live demo for /architecture#pages-router-map: a filterable table from
 * Pages Router concepts to their App Router replacements.
 *
 * Client Component, because filtering is local UI state. The rows arrive as a
 * prop with their lesson links already resolved on the server (see
 * ../_lib/lesson-links.ts), so the module registry stays out of the browser.
 */

const CATEGORIES = Object.keys(CATEGORY_LABEL) as MappingCategory[];

export function PagesRouterTable({ rows }: { rows: ResolvedMapping[] }) {
  const filterId = useId();
  const categoryId = useId();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<MappingCategory | "all">("all");
  const visible = filterMappings(rows, query, category);
  const { hintId } = fieldDescriptionIds(filterId);

  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,13rem)]">
        <Field label="Filter by name" htmlFor={filterId} hint="For example getStaticProps, _app or router.">
          <Input
            id={filterId}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-describedby={hintId}
            spellCheck={false}
            autoComplete="off"
          />
        </Field>
        <div className="grid content-start gap-1.5">
          <label htmlFor={categoryId} className="text-sm font-semibold text-ink">
            Topic
          </label>
          <select
            id={categoryId}
            value={category}
            onChange={(event) => setCategory(event.target.value as MappingCategory | "all")}
            className="h-10 w-full rounded-md border border-rule-strong bg-surface px-2 text-ink"
          >
            <option value="all">All topics</option>
            {CATEGORIES.map((value) => (
              <option key={value} value={value}>
                {CATEGORY_LABEL[value]}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p aria-live="polite" className="text-sm text-ink-3">
        Showing {visible.length} of {rows.length} mappings.
      </p>

      <div className="overflow-x-auto rounded-lg border border-rule bg-paper">
        <table className="w-full min-w-2xl border-collapse text-left text-[0.92rem]">
          <thead>
            <tr className="border-b border-rule text-sm text-ink-3">
              <th scope="col" className="px-3 py-2.5 font-semibold">
                Pages Router
              </th>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                App Router
              </th>
              <th scope="col" className="px-3 py-2.5 font-semibold">
                See it in
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-3 py-4 text-ink-2">
                  No mapping matches “{query}”{category === "all" ? "" : ` in ${CATEGORY_LABEL[category]}`}.
                </td>
              </tr>
            ) : (
              visible.map((row) => (
                <tr key={row.then} className="border-b border-rule align-top last:border-b-0">
                  <td className="px-3 py-2.5 text-ink-3">
                    <InlineCode text={row.then} />
                  </td>
                  <td className="px-3 py-2.5 text-ink">
                    <InlineCode text={row.now} />
                  </td>
                  <td className="px-3 py-2.5 text-sm">
                    {row.links.length > 0 ? (
                      <ul className="grid gap-1">
                        {row.links.map((link) => (
                          <li key={link.href}>
                            <a
                              href={link.href}
                              className="text-ink underline decoration-rule-strong underline-offset-3 hover:decoration-ink"
                            >
                              {link.label}
                            </a>
                          </li>
                        ))}
                      </ul>
                    ) : row.file ? (
                      <span className="text-ink-2">
                        This page’s source: <FilePath path={row.file} />
                      </span>
                    ) : (
                      <span className="text-ink-3">Not demonstrated in this app</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function InlineCode({ text }: { text: string }) {
  return (
    <>
      {splitInlineCode(text).map((span, index) =>
        span.code ? (
          <code key={index} className="inline-code">
            {span.text}
          </code>
        ) : (
          <span key={index}>{span.text}</span>
        ),
      )}
    </>
  );
}
