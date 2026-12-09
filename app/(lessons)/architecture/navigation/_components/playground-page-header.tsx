import Link from "next/link";
import { FilePath } from "@/components/lesson/file-path";

/**
 * Heading block shared by the playground pages: the page title, the file
 * that renders it, and a link back to the lesson it belongs to.
 * A Server Component with no state.
 */
export function PlaygroundPageHeader({
  title,
  file,
  backHref,
  backLabel,
}: {
  title: string;
  file: string;
  backHref: string;
  backLabel: string;
}) {
  return (
    <div className="grid gap-1.5">
      <h2 className="text-lg font-bold text-ink">{title}</h2>
      <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-ink-3">
        <span>Rendered by</span>
        <FilePath path={file} />
      </p>
      <p className="text-sm">
        <Link href={backHref} className="text-ink-2 underline underline-offset-4 hover:text-ink">
          {backLabel}
        </Link>
      </p>
    </div>
  );
}
