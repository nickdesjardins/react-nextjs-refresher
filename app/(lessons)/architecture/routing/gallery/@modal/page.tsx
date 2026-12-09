/**
 * page.tsx for the @modal slot at /architecture/routing/gallery itself.
 *
 * It renders nothing, and that is its job. On a soft navigation, a slot that
 * has no match for the new URL keeps showing what it showed before. Without
 * this file, a <Link> from an open photo to the gallery would leave the modal
 * on screen. With it, the slot matches /gallery and renders null.
 *
 * default.tsx covers URLs the slot has no page for and no earlier state to
 * keep: a reload of a photo URL, or a link to it from outside the gallery.
 * This file is the slot's page for /gallery itself, which a soft navigation
 * back to the gallery needs. The modal needs both.
 */
export default function ModalSlotPage() {
  return null;
}
