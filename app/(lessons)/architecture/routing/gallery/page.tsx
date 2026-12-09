/**
 * Route: /architecture/routing/gallery
 *
 * The photo grid. Each thumbnail is a <Link> to /gallery/photo/[id]. Because
 * this page renders inside gallery/layout.tsx, which also holds the @modal
 * slot, a click is intercepted by @modal/(.)photo/[id]/page.tsx: the photo
 * opens in a modal over this grid while the URL changes to the photo's own
 * address.
 *
 * A Server Component with only static data, so the whole page is prerendered.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { BackLink } from "../_components/back-link";
import { PhotoArt } from "../_components/photo-art";
import { listPhotos, photoHref } from "../_lib/photos";

export const metadata: Metadata = {
  title: "Gallery",
  description: "A photo grid whose photos open in a modal built from parallel and intercepted routes.",
};

export default function GalleryPage() {
  return (
    <div className="grid gap-6">
      <BackLink href="/architecture/routing#parallel-intercepting">
        Back to the parallel and intercepted routes lesson
      </BackLink>

      <header>
        <p className="font-mono text-sm text-ink-3">gallery/page.tsx</p>
        <h1 className="mt-2 text-[clamp(1.9rem,4vw,2.6rem)] font-extrabold leading-tight tracking-[-0.02em] text-ink">
          Gallery
        </h1>
        <div className="prose-lesson mt-3">
          <p>
            Open a photo. It appears in a modal, and the address bar changes to that photo’s own URL. Press Back,
            Escape or Close to return to the grid.
          </p>
          <p>
            Then open a photo again and reload the page while the modal is showing. A reload isn’t intercepted, so you
            get the photo’s full page instead.
          </p>
        </div>
      </header>

      <ul aria-label="Photos" className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-3">
        {listPhotos().map((photo) => (
          <li key={photo.id}>
            {/* scroll={false}: the modal opens over the grid, so keep the grid where it is. */}
            <Link href={photoHref(photo.id)} scroll={false} className="group block rounded-lg">
              <PhotoArt
                photo={photo}
                decorative
                className="rounded-lg border border-rule transition-colors group-hover:border-ink-3"
              />
              <span className="mt-2 block text-sm font-semibold text-ink group-hover:underline">{photo.title}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
