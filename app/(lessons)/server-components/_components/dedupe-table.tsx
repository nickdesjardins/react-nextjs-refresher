import { Suspense } from "react";
import { Code } from "@/components/lesson/code";
import { getSignedInUser, getSignedInUserUncached, getUserQueryCounts } from "../_lib/data";
import { PanelSkeleton } from "./panel-skeleton";

/**
 * React cache() demo: two components ask for the signed-in user through
 * each loader during the same request, and the last column counts how many
 * queries actually ran.
 *
 * Every cell is its own async Server Component, so nothing is passed down:
 * each one calls the loader itself, as separate components in a real page
 * would.
 */
export function DedupeTable() {
  return (
    <Suspense fallback={<PanelSkeleton label="Running the user queries" lines={3} />}>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[30rem] border-collapse text-sm">
          <caption className="pb-2 text-left text-ink-3">
            Two components read the signed-in user through each loader, during the same request
          </caption>
          <thead>
            <tr className="border-b border-rule-strong text-left">
              <th scope="col" className="py-1.5 pr-4 font-semibold text-ink">
                Loader
              </th>
              <th scope="col" className="py-1.5 pr-4 font-semibold text-ink">
                Name
              </th>
              <th scope="col" className="py-1.5 pr-4 font-semibold text-ink">
                Plan
              </th>
              <th scope="col" className="py-1.5 text-right font-semibold text-ink">
                Queries this request
              </th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-rule">
              <th scope="row" className="py-2 pr-4 text-left font-normal text-ink-2">
                <Code>getSignedInUser()</Code> with <Code>cache()</Code>
              </th>
              <td className="py-2 pr-4 text-ink">
                <UserField field="name" cached />
              </td>
              <td className="py-2 pr-4 text-ink">
                <UserField field="plan" cached />
              </td>
              <td className="py-2 text-right text-base font-bold tabular-nums text-ink">
                <QueryCount cached />
              </td>
            </tr>
            <tr className="border-b border-rule">
              <th scope="row" className="py-2 pr-4 text-left font-normal text-ink-2">
                <Code>getSignedInUserUncached()</Code>
              </th>
              <td className="py-2 pr-4 text-ink">
                <UserField field="name" cached={false} />
              </td>
              <td className="py-2 pr-4 text-ink">
                <UserField field="plan" cached={false} />
              </td>
              <td className="py-2 text-right text-base font-bold tabular-nums text-ink">
                <QueryCount cached={false} />
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </Suspense>
  );
}

/** One component that needs the signed-in user, and calls the loader itself. */
async function UserField({ field, cached }: { field: "name" | "plan"; cached: boolean }) {
  const user = cached ? await getSignedInUser() : await getSignedInUserUncached();
  return user[field];
}

/** How many queries one loader ran during this request. */
async function QueryCount({ cached }: { cached: boolean }) {
  // Wait for this request's user query. By the time it returns, every
  // UserField in the table has called its loader. Calling the cached loader
  // again here doesn't add a query.
  await getSignedInUser();
  const counts = getUserQueryCounts();
  return cached ? counts.withCache : counts.withoutCache;
}
