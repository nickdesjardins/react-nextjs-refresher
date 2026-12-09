/**
 * Turns a title into a URL/id-safe slug.
 *
 * @example slugify("useState & batching!") // "usestate-batching"
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "") // strip accents
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
