import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { architectureModule, getPage, lessonProps } from "@/lib/modules";
import { GalleryLauncher } from "../_components/gallery-launcher";

const page = getPage(architectureModule, "/architecture/routing");

// Then: Pages Router. The open photo was a query parameter, hidden behind a
// masked URL, and reloads needed a second page.
const THEN_MASKED_URL = `
  // pages/gallery.tsx
  export default function Gallery({ photos }) {
    const router = useRouter();
    const { photoId } = router.query;

    return (
      <>
        {photos.map((photo) => (
          <Link
            key={photo.id}
            href={{ pathname: "/gallery", query: { photoId: photo.id } }}
            as={\`/gallery/photo/\${photo.id}\`} // what the address bar shows
            shallow // don't run getStaticProps again
          >
            <Thumbnail photo={photo} />
          </Link>
        ))}
        {photoId ? (
          <Modal onClose={() => router.back()}>
            <Photo id={photoId} />
          </Modal>
        ) : null}
      </>
    );
  }

  // pages/gallery/photo/[id].tsx: a second page for reloads and shared links
  export default function PhotoPage({ photo }) {
    return <Photo id={photo.id} />;
  }
`;

// Now: trimmed from ../gallery/layout.tsx, ../gallery/@modal/(.)photo/[id]/page.tsx
// and ../gallery/@modal/default.tsx.
const NOW_SLOTS = `
  // gallery/layout.tsx
  export default function GalleryLayout({ children, modal }: LayoutProps<"/architecture/routing/gallery">) {
    return (
      <>
        {children}
        {modal}
      </>
    );
  }

  // gallery/@modal/(.)photo/[id]/page.tsx
  type Params = PageProps<"/architecture/routing/gallery/photo/[id]">["params"];

  export default function InterceptedPhotoPage({ params }: { params: Params }) {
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
        <PhotoArt photo={photo} />
      </PhotoModal>
    );
  }

  // gallery/@modal/default.tsx (gallery/@modal/page.tsx is the same)
  export default function ModalDefault() {
    return null;
  }
`;

/**
 * Lesson: a slot renders a second page into a layout, an intercepting route
 * fills it on client-side navigations, and the result is a modal with its own
 * URL that reloads into a full page.
 */
export function ParallelInterceptingLesson() {
  return (
    <Lesson {...lessonProps(page, "parallel-intercepting")}>
      <Prose>
        <p>
          A folder whose name starts with <Code>@</Code> is a <strong>slot</strong>. Next.js renders it into the layout
          next to it and passes it as a prop named after the folder: <Code>gallery/@modal</Code> arrives in{" "}
          <Code>gallery/layout.tsx</Code> as <Code>modal</Code>, beside the usual <Code>children</Code>, which is
          itself an implicit slot. Slots aren’t URL segments, so <Code>@modal</Code> never shows up in the address bar.
          Each slot picks its own file for the current URL, which is how one URL can show the grid in{" "}
          <Code>children</Code> and a photo in <Code>modal</Code> at the same time.
        </p>
        <p>
          A folder whose name starts with <Code>(.)</Code> <strong>intercepts</strong> a route.{" "}
          <Code>@modal/(.)photo/[id]</Code> intercepts the <Code>photo/[id]</Code> route on the same level. The
          markers count route segments, not folders, and <Code>@modal</Code> is a slot rather than a segment, so “the
          same level” is the gallery. When you click a photo in the grid, Next.js renders the intercepting page into
          the <Code>modal</Code> slot, keeps the grid in <Code>children</Code>, and the URL becomes{" "}
          <Code>/architecture/routing/gallery/photo/3</Code>. <Code>(..)</Code> would intercept a route one level up,{" "}
          <Code>(..)(..)</Code> two levels up, and <Code>(...)</Code> one from the root of <Code>app</Code>.
        </p>
        <p>
          Interception only happens on a client-side navigation that starts in the gallery or a page below it. A
          reload, a shared link or a link from anywhere else loads the real route,{" "}
          <Code>gallery/photo/[id]/page.tsx</Code>, which is the photo’s full page. That’s the point of the pattern:
          the modal has a real URL that also works on its own.
        </p>
        <p>
          When the real route renders, the <Code>modal</Code> slot has no file for the URL, so Next.js renders{" "}
          <Code>@modal/default.tsx</Code>, which returns <Code>null</Code>. <Code>@modal/page.tsx</Code> does a
          different job. During a client-side navigation, a slot that has no match for the new URL keeps showing what
          it showed before, so a link from an open photo to <Code>/gallery</Code> would leave the modal on screen.{" "}
          <Code>@modal/page.tsx</Code> is the slot’s match for the gallery itself, and it renders <Code>null</Code>{" "}
          too. The modal needs both files.
        </p>
        <p>
          The modal is a native <Code>{"<dialog>"}</Code> in a Client Component. An effect calls{" "}
          <Code>showModal()</Code>, which puts the dialog in the top layer, makes the page behind it inert and moves
          focus inside. Escape, the Close button and a click outside all call <Code>router.back()</Code>, so the URL
          alone decides whether the modal is open. One detail comes from Cache Components: Next.js keeps recently
          visited routes mounted but hidden inside React’s <Code>{"<Activity>"}</Code> instead of unmounting them.
          When Back hides the modal, React runs its effect cleanups but keeps the component. The cleanup calls{" "}
          <Code>close()</Code>, so an invisible dialog can’t leave the page inert, and Forward runs the effect again to
          reopen it. For the same reason the title’s id comes from <Code>useId()</Code>: a hidden copy of the page
          stays in the DOM, and a fixed id could appear twice.
        </p>
      </Prose>

      <Demo
        title="A modal with its own URL"
        kind="mixed"
        file={[
          "app/(lessons)/architecture/routing/gallery/layout.tsx",
          "app/(lessons)/architecture/routing/gallery/@modal/(.)photo/[id]/page.tsx",
          "app/(lessons)/architecture/routing/_demos/photo-modal.tsx",
          "app/(lessons)/architecture/routing/gallery/@modal/default.tsx",
          "app/(lessons)/architecture/routing/gallery/@modal/page.tsx",
        ]}
        instructions="Follow the steps below. The table shows which file each slot renders at every step."
      >
        <GalleryLauncher />
      </Demo>

      <KeyPoints>
        <li>
          A click on a photo changes the address bar to the photo’s URL while the grid stays behind the modal.
        </li>
        <li>
          Back, Escape, Close and a click outside all close the modal and return the URL to the gallery. Forward opens
          it again.
        </li>
        <li>Reloading a photo URL renders the photo’s full page: no modal and no grid.</li>
        <li>
          The link to photo 3 from this lesson renders the full page too, because the navigation starts outside the
          gallery.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="A masked URL then, a slot and an intercepted route now"
        then={{ label: "Query parameter, as and shallow routing (Pages Router)", code: THEN_MASKED_URL }}
        now={{
          label: "A @modal slot filled by an intercepting route",
          code: NOW_SLOTS,
          note: "Trimmed from the gallery’s layout and @modal files.",
        }}
      >
        <p>
          The Pages Router version kept the open photo in a query parameter and used <Code>as</Code> to show the
          photo’s URL instead. The gallery page had to know about the modal, shallow routing skipped data fetching
          so the photo had to come from the gallery’s props or a fetch in the browser, and a reload of the masked URL
          landed on a second page that you kept in step by hand.
        </p>
        <p>
          Now the router handles both cases. A click inside the gallery renders the intercepting page into the slot;
          any other way of reaching the URL renders the real page. The gallery page doesn’t know the modal exists,
          and the modal’s page is a Server Component that reads its own data, so only the dialog frame ships as
          client code.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha" title="Render every slot, every time">
        <p>
          A layout that renders a slot only sometimes, such as <Code>{"{isOpen ? modal : null}"}</Code>, fails the
          instant navigation check that runs in development, with “An expected segment was not rendered during
          instant UI validation”. Render <Code>{"{modal}"}</Code> unconditionally and let the slot’s own files return{" "}
          <Code>null</Code>, as <Code>@modal/page.tsx</Code> and <Code>@modal/default.tsx</Code> do.
        </p>
      </Callout>

      <Callout tone="note" title="A slot that can go unmatched needs default.tsx">
        <p>
          If a named slot like <Code>@modal</Code> has no file for some URL and no <Code>default.tsx</Code>,{" "}
          <Code>next build</Code> fails with “Missing Required default.js for Parallel Route”. The implicit{" "}
          <Code>children</Code> slot is the exception: without a <Code>default.tsx</Code>, an unmatched{" "}
          <Code>children</Code> renders a 404 instead.
        </p>
      </Callout>
    </Lesson>
  );
}
