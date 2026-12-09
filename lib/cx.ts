/**
 * Joins class names, skipping falsy values.
 * A dependency-free stand-in for `clsx` — enough for this app.
 *
 * @example cx("btn", isActive && "btn-active", undefined) // "btn btn-active"
 */
export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}
