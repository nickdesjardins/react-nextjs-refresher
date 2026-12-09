"use client";

import { useRouter } from "next/navigation";
import { startTransition, useId, useOptimistic } from "react";
import { Button } from "@/components/ui/button";
import { fieldDescriptionIds } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { DEFAULT_SORT, SORT_OPTIONS, type SortOrder } from "../_lib/navigation-apis";
import { MAX_QUERY_LENGTH, buildHref, filterUpdates } from "../_lib/search-params";

/**
 * The input half of /architecture/navigation#search-params-state.
 *
 * This component never filters anything. It writes `?q=` and `&sort=` to the
 * URL, and the Server Component that renders it (FilteredApiList) reads them
 * back and filters on the server. The current values arrive as props from
 * that server render, so a reload, a shared link or Back/Forward all show
 * the same state.
 *
 * Pending feedback follows the interactive-apps guide: useOptimistic shows
 * the new value at once, and useOptimistic(false) flags the wait, both
 * inside the transition that runs router.replace(). While it's pending the
 * old list stays on screen, dimmed through the data-pending attribute.
 */
export function FilterControls({ q, sort }: { q: string; sort: SortOrder }) {
  const router = useRouter();
  const [optimisticQ, setOptimisticQ] = useOptimistic(q);
  const [optimisticSort, setOptimisticSort] = useOptimistic(sort);
  const [isPending, setIsPending] = useOptimistic(false);
  const inputId = useId();
  const { hintId } = fieldDescriptionIds(inputId);

  function update(nextQ: string, nextSort: SortOrder) {
    // Only this handler needs the current URL, so it reads window.location
    // instead of subscribing with useSearchParams(). Keys that other demos
    // on this page own (step, ref) are kept.
    const href = buildHref(window.location.pathname, window.location.search, filterUpdates(nextQ, nextSort));
    startTransition(() => {
      setOptimisticQ(nextQ);
      setOptimisticSort(nextSort);
      setIsPending(true);
      // replace, not push: a history entry per keystroke would bury the
      // previous page under dozens of Back presses.
      router.replace(href, { scroll: false });
    });
  }

  return (
    <div data-pending={isPending ? "" : undefined} className="grid gap-3">
      <div className="grid gap-1.5">
        <label htmlFor={inputId} className="text-sm font-semibold text-ink">
          Filter the navigation APIs
        </label>
        <Input
          id={inputId}
          type="search"
          autoComplete="off"
          maxLength={MAX_QUERY_LENGTH}
          value={optimisticQ}
          onChange={(event) => update(event.target.value, optimisticSort)}
          aria-describedby={hintId}
        />
        <p id={hintId} className="text-sm text-ink-3">
          Matches names and descriptions. Every keystroke replaces ?q= in the URL.
        </p>
      </div>

      <div role="group" aria-label="Sort order" className="flex flex-wrap items-center gap-2">
        <span className="text-sm text-ink-2">Sort by</span>
        {SORT_OPTIONS.map((option) => (
          <Button
            key={option.value}
            size="sm"
            aria-pressed={optimisticSort === option.value}
            className="aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
            onClick={() => update(optimisticQ, option.value)}
          >
            {option.label}
          </Button>
        ))}
        <Button
          size="sm"
          variant="ghost"
          disabled={optimisticQ === "" && optimisticSort === DEFAULT_SORT}
          onClick={() => update("", DEFAULT_SORT)}
        >
          Clear the filter
        </Button>
      </div>

      <p role="status" className="flex min-h-5 items-center gap-2 text-sm text-ink-3">
        {isPending ? (
          <>
            <Spinner />
            Updating the URL, then the list
          </>
        ) : null}
      </p>
    </div>
  );
}
