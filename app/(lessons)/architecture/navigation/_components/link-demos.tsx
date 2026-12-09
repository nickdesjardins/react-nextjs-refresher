import Link from "next/link";
import { Code } from "@/components/lesson/code";
import { PendingHint } from "../_demos/pending-hint";
import { PLAYGROUND_HREF, messageHref } from "../_lib/playground";

/**
 * The links for /architecture/navigation#link-and-prefetching.
 *
 * A Server Component: <Link> works in Server Components as long as you
 * don't pass it functions. The pending hint is a Client Component rendered
 * inside each link, because useLinkStatus() reads the state of the
 * enclosing <Link>.
 */

const linkClass =
  "inline-flex items-center gap-2 rounded-md border border-rule-strong bg-paper px-3 py-1.5 text-sm font-semibold text-ink underline-offset-4 hover:underline";

/** The same destination, reached two ways. */
export function DocumentLinks() {
  return (
    <div className="flex flex-wrap gap-2">
      <Link href={PLAYGROUND_HREF} className={linkClass}>
        Open the playground with Link
        <PendingHint />
      </Link>
      {/* A plain <a> on purpose: the browser loads a whole new document. */}
      <a href={PLAYGROUND_HREF} className={linkClass}>
        Open it with a plain a element
      </a>
    </div>
  );
}

type PrefetchRow = {
  id: string;
  /** undefined is the default: the same as leaving the prop out. */
  prefetch: boolean | undefined;
  setting: string;
  production: string;
};

const PREFETCH_ROWS: readonly PrefetchRow[] = [
  {
    id: "1",
    prefetch: undefined,
    setting: "default",
    production: "The route’s App Shell: the static parts every message shares, without the message itself.",
  },
  {
    id: "2",
    prefetch: true,
    setting: "prefetch={true}",
    production: "The App Shell plus this link’s URL data: the message itself.",
  },
  { id: "3", prefetch: false, setting: "prefetch={false}", production: "Nothing. Everything loads after the click." },
];

/** Three links to the same dynamic route, one per prefetch setting. */
export function PrefetchLinks() {
  return (
    <div className="overflow-x-auto rounded-lg border border-rule bg-paper">
      <table className="w-full text-left text-sm">
        <caption className="sr-only">What each prefetch setting loads ahead of a click</caption>
        <thead>
          <tr className="border-b border-rule text-ink-3">
            <th scope="col" className="px-3 py-2 font-semibold">
              Link
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              Setting
            </th>
            <th scope="col" className="px-3 py-2 font-semibold">
              Prefetched in a production build
            </th>
          </tr>
        </thead>
        <tbody>
          {PREFETCH_ROWS.map((row) => (
            <tr key={row.id} className="border-b border-rule last:border-b-0">
              <th scope="row" className="whitespace-nowrap px-3 py-2 font-normal">
                <Link href={messageHref(row.id)} prefetch={row.prefetch} className={linkClass}>
                  Message {row.id}
                  <PendingHint />
                </Link>
              </th>
              <td className="whitespace-nowrap px-3 py-2">
                <Code>{row.setting}</Code>
              </td>
              <td className="min-w-56 px-3 py-2 text-ink-2">{row.production}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
