import Link from "next/link";
import { CodeBlock } from "@/components/lesson/code-block";
import { GALLERY_PATH, listPhotos, photoHref } from "../_lib/photos";
import { PhotoArt } from "./photo-art";

const STEPS = [
  "Open the gallery and click a photo. It opens in a modal, and the address bar changes to the photo’s own URL.",
  "Close it with Escape, the Close button, a click outside the modal or the browser’s Back button. Each one goes back one entry in the history.",
  "Press Forward. The modal opens again, because the URL it belongs to is back.",
  "Open a photo and reload the page while the modal is showing. A reload isn’t intercepted, so you get the photo’s full page.",
  "Come back here and use the link to photo 3 below the preview. That navigation starts outside the gallery, so it isn’t intercepted either.",
];

type SlotRow = { action: string; children: string; modal: string };

const SLOT_ROWS: readonly SlotRow[] = [
  {
    action: "Open the gallery",
    children: "gallery/page.tsx, the grid",
    modal: "@modal/page.tsx, which renders nothing",
  },
  {
    action: "Click a photo in the grid",
    children: "gallery/page.tsx, kept from before",
    modal: "@modal/(.)photo/[id]/page.tsx, the modal",
  },
  {
    action: "Close the modal (Escape, Close, a click outside, Back)",
    children: "gallery/page.tsx",
    modal: "@modal/page.tsx again. The modal is hidden, not unmounted",
  },
  {
    action: "Reload a photo URL, or open it from outside the gallery",
    children: "gallery/photo/[id]/page.tsx, the full page",
    modal: "@modal/default.tsx, which renders nothing",
  },
];

const FILE_TREE = `
  gallery/
  ├── layout.tsx                  renders {children} and {modal}
  ├── page.tsx                    the grid, at /gallery
  ├── photo/[id]/page.tsx         the full photo page, when nothing intercepts the URL
  └── @modal/                     a slot, so it isn’t part of the URL
      ├── default.tsx             null, when nothing intercepts a photo URL
      ├── page.tsx                null, the slot’s page for /gallery itself
      └── (.)photo/[id]/page.tsx  the modal, on a click from inside the gallery
`;

/**
 * Demo for the parallel-intercepting lesson: the way into the gallery, the
 * steps to try, and what each slot renders at each step.
 *
 * A Server Component. The interactive part, the modal, is a Client Component
 * on the gallery route itself.
 */
export function GalleryLauncher() {
  const photos = listPhotos();

  return (
    <div className="grid gap-6">
      <div className="grid gap-3">
        <Link href={GALLERY_PATH} className="group grid max-w-xl gap-3 rounded-lg">
          <span className="grid grid-cols-6 gap-2">
            {photos.map((photo) => (
              <PhotoArt
                key={photo.id}
                photo={photo}
                decorative
                className="rounded border border-rule transition-colors group-hover:border-ink-3"
              />
            ))}
          </span>
          <span className="font-semibold text-ink underline decoration-rule-strong underline-offset-4 group-hover:decoration-ink">
            Open the gallery
          </span>
        </Link>
        <p className="text-sm text-ink-2">
          Or{" "}
          <Link
            href={photoHref("3")}
            className="font-semibold text-ink underline decoration-rule-strong underline-offset-4 hover:decoration-ink"
          >
            open photo 3 from this page
          </Link>
          . This link starts outside the gallery, so nothing intercepts it and you get the full photo page.
        </p>
      </div>

      <div>
        <p className="font-semibold text-ink">Try this</p>
        <ol className="prose-lesson mt-2 list-decimal pl-5 text-[0.95rem]">
          {STEPS.map((step) => (
            <li key={step}>{step}</li>
          ))}
        </ol>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-xl border-collapse text-left text-sm">
          <caption className="mb-2 text-left font-semibold text-ink">What each slot of gallery/layout.tsx renders</caption>
          <thead>
            <tr className="border-b border-rule text-ink-3">
              <th scope="col" className="py-2 pr-4 font-semibold">
                What you do
              </th>
              <th scope="col" className="py-2 pr-4 font-semibold">
                children
              </th>
              <th scope="col" className="py-2 font-semibold">
                modal (the @modal slot)
              </th>
            </tr>
          </thead>
          <tbody>
            {SLOT_ROWS.map((row) => (
              <tr key={row.action} className="border-b border-rule last:border-b-0">
                <th scope="row" className="py-2.5 pr-4 align-top font-semibold text-ink">
                  {row.action}
                </th>
                <td className="py-2.5 pr-4 align-top text-ink-2">{row.children}</td>
                <td className="py-2.5 align-top text-ink-2">{row.modal}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <CodeBlock title="The gallery’s files" lang="text" code={FILE_TREE} />
    </div>
  );
}
