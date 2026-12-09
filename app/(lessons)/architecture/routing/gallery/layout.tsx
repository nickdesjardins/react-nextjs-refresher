/**
 * Layout for /architecture/routing/gallery and everything below it.
 *
 * Next.js passes it one prop per slot:
 * - `children`, the implicit slot: gallery/page.tsx or gallery/photo/[id]/page.tsx
 * - `modal`, from the @modal folder: @modal/page.tsx, @modal/default.tsx or
 *   the intercepted @modal/(.)photo/[id]/page.tsx
 *
 * It renders both, always. Slots are not URL segments, so @modal never shows
 * up in the address bar. A layout that renders a slot only sometimes, such as
 * `{isOpen ? modal : null}`, fails the dev-time instant navigation check:
 * let the slot's own page return null instead.
 *
 * A Server Component: it only arranges the two slots.
 */
export default function GalleryLayout({ children, modal }: LayoutProps<"/architecture/routing/gallery">) {
  return (
    <>
      {children}
      {modal}
    </>
  );
}
