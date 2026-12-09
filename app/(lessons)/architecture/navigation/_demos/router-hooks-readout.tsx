"use client";

import {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
  useSelectedLayoutSegment,
  useSelectedLayoutSegments,
} from "next/navigation";
import { Button } from "@/components/ui/button";
import { buildHref } from "../_lib/search-params";

/**
 * Live readout of the URL hooks from next/navigation
 * (/architecture/navigation#router-hooks).
 *
 * The same component renders in two places: on the lessons page, and in the
 * playground layout, where the segment hooks have pages below them to
 * report. Every caller wraps it in <Suspense>: useSearchParams() reads
 * request-time data, so it can't be resolved while the page is prerendered.
 */

const READOUT_ROWS = [
  "usePathname()",
  "useSearchParams().toString()",
  "useParams()",
  "useSelectedLayoutSegment()",
  "useSelectedLayoutSegments()",
] as const;

type ReadoutRow = (typeof READOUT_ROWS)[number];

export const REF_PARAM = "ref";
const REF_VALUE = "readout";

export function RouterHooksReadout() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();
  const segment = useSelectedLayoutSegment();
  const segments = useSelectedLayoutSegments();
  const router = useRouter();

  const values: Record<ReadoutRow, string> = {
    "usePathname()": JSON.stringify(pathname),
    "useSearchParams().toString()": JSON.stringify(searchParams.toString()),
    "useParams()": JSON.stringify(params),
    "useSelectedLayoutSegment()": JSON.stringify(segment),
    "useSelectedLayoutSegments()": JSON.stringify(segments),
  };

  const hasRef = searchParams.has(REF_PARAM);

  function toggleRef() {
    // Copy the read-only params, change one key, navigate to the result.
    const href = buildHref(pathname, searchParams.toString(), { [REF_PARAM]: hasRef ? null : REF_VALUE });
    router.push(href, { scroll: false });
  }

  return (
    <div className="grid gap-3">
      <ReadoutTable values={values} />
      <div>
        <Button size="sm" onClick={toggleRef}>
          {hasRef ? `Remove ?${REF_PARAM} from the URL` : `Add ?${REF_PARAM}=${REF_VALUE} to the URL`}
        </Button>
      </div>
    </div>
  );
}

function ReadoutTable({ values }: { values: Record<ReadoutRow, string> | null }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-rule bg-paper">
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-rule text-ink-3">
            <th scope="col" className="px-3 py-2 font-semibold">
              Hook call
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              Returns
            </th>
          </tr>
        </thead>
        <tbody>
          {READOUT_ROWS.map((row) => (
            <tr key={row} className="border-b border-rule last:border-b-0">
              <th scope="row" className="whitespace-nowrap px-3 py-2 font-mono text-[0.8rem] font-normal text-ink">
                {row}
              </th>
              <td className="px-3 py-2 font-mono text-[0.8rem] text-client-ink">
                {values === null ? (
                  <span className="text-ink-3">reading the URL…</span>
                ) : (
                  <output aria-label={row} className="break-all">
                    {values[row]}
                  </output>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Suspense fallback with the same rows, so nothing shifts when the values arrive. */
export function RouterHooksReadoutFallback() {
  return <ReadoutTable values={null} />;
}
