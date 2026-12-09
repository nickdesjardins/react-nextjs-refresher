"use client";

import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { formatParams, matchPattern, paramsType } from "../_lib/match-segment";

/**
 * Live demo for /architecture#dynamic-and-advanced: which URLs a dynamic
 * route matches, and the params object its page receives.
 *
 * Client Component, because it matches as you type. The matching rules live
 * in ../_lib/match-segment.ts (tested), which follows the tables in the
 * Next.js dynamic routes docs.
 */

const PATTERNS = [
  {
    pattern: "/blog/[slug]",
    file: "app/blog/[slug]/page.tsx",
    examples: ["/blog/hello-world", "/blog", "/blog/2024/recap"],
  },
  {
    pattern: "/docs/[...slug]",
    file: "app/docs/[...slug]/page.tsx",
    examples: ["/docs/routing", "/docs/routing/dynamic-routes", "/docs"],
  },
  {
    pattern: "/shop/[[...slug]]",
    file: "app/shop/[[...slug]]/page.tsx",
    examples: ["/shop", "/shop/shoes", "/shop/shoes/sale"],
  },
] as const;

export function PatternMatcher() {
  const patternName = useId();
  const inputId = useId();
  const [patternIndex, setPatternIndex] = useState(0);
  const [url, setUrl] = useState<string>(PATTERNS[0].examples[0]);
  const current = PATTERNS[patternIndex];
  const result = matchPattern(current.pattern, url);
  const { hintId } = fieldDescriptionIds(inputId);

  function choosePattern(index: number) {
    setPatternIndex(index);
    setUrl(PATTERNS[index].examples[0]);
  }

  return (
    // grid-cols-1 is minmax(0, 1fr): a long typed URL wraps in the result instead of widening the page on a phone.
    <div className="grid grid-cols-1 gap-5">
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        <fieldset className="grid content-start gap-2">
          <legend className="mb-1 text-sm font-bold text-ink">Route file</legend>
          {PATTERNS.map((option, index) => (
            <label key={option.pattern} className="flex cursor-pointer items-baseline gap-2 text-sm text-ink-2">
              <input
                type="radio"
                name={patternName}
                checked={index === patternIndex}
                onChange={() => choosePattern(index)}
                className="accent-current"
              />
              <code className="break-all font-mono text-[0.85rem] text-ink">{option.file}</code>
            </label>
          ))}
        </fieldset>

        <div className="grid content-start gap-3">
          <Field label="URL to match" htmlFor={inputId} hint="The query string and the hash are ignored.">
            <Input
              id={inputId}
              value={url}
              onChange={(event) => setUrl(event.target.value)}
              aria-describedby={hintId}
              spellCheck={false}
              autoComplete="off"
              className="font-mono text-sm"
            />
          </Field>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-sm text-ink-3">Try</span>
            {current.examples.map((example) => (
              <Button
                key={example}
                size="sm"
                variant="ghost"
                className="font-mono"
                aria-label={`Try ${example}`}
                onClick={() => setUrl(example)}
              >
                {example}
              </Button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 break-words rounded-lg border border-rule bg-paper p-4">
        <p className="flex flex-wrap items-baseline gap-x-2">
          <code className="font-mono font-bold text-ink">{current.pattern}</code>
          <output aria-label="Match result" className={result.matches ? "font-bold text-success" : "font-bold text-danger"}>
            {result.matches ? "Matches" : "Doesn’t match"}
          </output>
        </p>
        {result.matches ? (
          <dl className="grid gap-2 text-sm sm:grid-cols-[auto_minmax(0,1fr)] sm:gap-x-4">
            <dt className="text-ink-3">params is typed as</dt>
            <dd className="break-all font-mono text-ink">{`Promise<${paramsType(current.pattern)}>`}</dd>
            <dt className="text-ink-3">await params gives</dt>
            <dd className="break-all font-mono text-ink">{formatParams(result.params)}</dd>
          </dl>
        ) : (
          <p className="text-sm text-ink-2">
            {result.reason} Next.js would try the app’s other routes, and show the root not-found page if none
            matches.
          </p>
        )}
      </div>
    </div>
  );
}
