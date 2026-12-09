/**
 * default.tsx for the @modal slot.
 *
 * Next.js renders it when it can't match the slot to the URL and has no
 * earlier state for the slot to keep. Loading
 * /architecture/routing/gallery/photo/3 directly is that case, and so is a
 * <Link> to it from outside the gallery: interception only happens on soft
 * navigations that start in the gallery, so @modal has no page for that URL
 * and falls back to this file, which renders nothing.
 *
 * A named slot that can be unmatched, like this one, needs a default.tsx, or
 * `next build` fails.
 */
export default function ModalDefault() {
  return null;
}
