/**
 * Route: /architecture/routing/gallery/photo/[id], the photo's full page.
 *
 * You get this page whenever the URL is loaded without interception: a
 * reload, a shared link, a full page load, or a <Link> from outside the
 * gallery. A click inside the gallery shows the same URL in the modal from
 * @modal/(.)photo/[id]/page.tsx instead.
 *
 * A Server Component. generateStaticParams lists every photo, so all six
 * pages are prerendered. The page still reads params inside <Suspense>, as
 * the docs recommend, so the shell around the photo doesn't depend on the URL.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BackLink } from "../../../_components/back-link";
import { PhotoArt } from "../../../_components/photo-art";
import { findPhoto, listPhotos } from "../../../_lib/photos";

export const metadata: Metadata = {
  title: "Gallery photo",
  description: "A gallery photo on its own page, rendered when the URL is loaded without interception.",
};

export function generateStaticParams() {
  return listPhotos().map((photo) => ({ id: photo.id }));
}

export default function PhotoPage({ params }: PageProps<"/architecture/routing/gallery/photo/[id]">) {
  return (
    <div className="grid gap-6">
      <nav aria-label="Back" className="flex flex-wrap gap-x-6 gap-y-2">
        <BackLink href="/architecture/routing/gallery">Back to the gallery</BackLink>
        <BackLink href="/architecture/routing#parallel-intercepting">
          Back to the parallel and intercepted routes lesson
        </BackLink>
      </nav>

      <p className="font-mono text-sm text-ink-3">gallery/photo/[id]/page.tsx</p>

      <Suspense fallback={<PhotoSkeleton />}>
        <PhotoDetails params={params} />
      </Suspense>
    </div>
  );
}

async function PhotoDetails({ params }: Pick<PageProps<"/architecture/routing/gallery/photo/[id]">, "params">) {
  const { id } = await params;
  const photo = findPhoto(id);
  if (!photo) notFound();

  return (
    <article className="grid max-w-[48rem] gap-5">
      <h1 className="text-[clamp(1.9rem,4vw,2.6rem)] font-extrabold leading-tight tracking-[-0.02em] text-ink">
        {photo.title}
      </h1>
      <PhotoArt photo={photo} className="rounded-xl border border-rule" />
      <p className="text-ink-2">{photo.description}</p>
      <div className="prose-lesson">
        <p>
          This is the full page for the photo. Compare it with the modal you get by clicking the same photo in the
          gallery: same URL, different file. The gallery layout still wraps this page, but its @modal slot rendered
          default.tsx, which is empty.
        </p>
      </div>
    </article>
  );
}

function PhotoSkeleton() {
  return (
    <div aria-hidden="true" className="grid max-w-[48rem] gap-5">
      <div className="h-10 w-1/3 rounded-md bg-sunken" />
      <div className="aspect-[4/3] rounded-xl border border-rule bg-sunken" />
    </div>
  );
}
