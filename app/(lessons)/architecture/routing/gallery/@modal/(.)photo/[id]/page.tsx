/**
 * The intercepted photo route.
 *
 * `(.)photo` intercepts the `photo` segment at the same level. @modal is a
 * slot, not a URL segment, so "the same level" is /gallery. When you are
 * inside the gallery layout and navigate to /gallery/photo/3 with a <Link>,
 * Next.js renders this page into the @modal slot, and the children slot keeps
 * showing the grid. A full page load of the same URL isn't intercepted.
 *
 * A Server Component: it reads params and the photo data on the server and
 * hands the rendered artwork to the client <PhotoModal> as children.
 */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { PhotoArt } from "../../../../_components/photo-art";
import { PhotoModal } from "../../../../_demos/photo-modal";
import { findPhoto, photoHref } from "../../../../_lib/photos";

// The same title as the photo's full page: both render the same URL. Without
// it, opening the modal would reset the tab title to the site default.
export const metadata: Metadata = {
  title: "Gallery photo",
  description: "A gallery photo opened in a modal by an intercepted route.",
};

// Typegen names the intercepted page after the URL it intercepts.
type Params = PageProps<"/architecture/routing/gallery/photo/[id]">["params"];

export default function InterceptedPhotoPage({ params }: { params: Params }) {
  // No generateStaticParams here, so params are request data during the build.
  // Reading them inside <Suspense> keeps the build happy. The empty fallback
  // means nothing shows until the modal is ready.
  return (
    <Suspense fallback={null}>
      <PhotoInModal params={params} />
    </Suspense>
  );
}

async function PhotoInModal({ params }: { params: Params }) {
  const { id } = await params;
  const photo = findPhoto(id);
  if (!photo) notFound();

  return (
    <PhotoModal title={photo.title} fullPageHref={photoHref(photo.id)}>
      <PhotoArt photo={photo} className="rounded-lg border border-rule" />
      <p className="text-ink-2">{photo.description}</p>
    </PhotoModal>
  );
}
