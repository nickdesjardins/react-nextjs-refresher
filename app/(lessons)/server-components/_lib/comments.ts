/**
 * Types and pure helpers for the use() demo's discussion comments.
 *
 * A plain module, so the "use client" comment browser can import it without
 * pulling in the server-only data layer, and tests can call it directly.
 */

export type CommentKind = "question" | "bug" | "idea";

export type DiscussionComment = {
  id: string;
  author: string;
  kind: CommentKind;
  /** ISO day, e.g. "2026-12-04". */
  postedOn: string;
  body: string;
};

export type CommentFilter = "all" | CommentKind;
export type CommentOrder = "newest" | "oldest";

export const COMMENT_FILTERS: readonly { value: CommentFilter; label: string }[] = [
  { value: "all", label: "All" },
  { value: "question", label: "Questions" },
  { value: "bug", label: "Bugs" },
  { value: "idea", label: "Ideas" },
];

export const KIND_LABELS: Record<CommentKind, string> = {
  question: "Question",
  bug: "Bug",
  idea: "Idea",
};

/** Filters by kind, then sorts by day. Returns a new array; the input is left untouched. */
export function selectComments(
  comments: readonly DiscussionComment[],
  filter: CommentFilter,
  order: CommentOrder,
): DiscussionComment[] {
  const matching = filter === "all" ? [...comments] : comments.filter((comment) => comment.kind === filter);
  return matching.sort((a, b) =>
    order === "newest" ? b.postedOn.localeCompare(a.postedOn) : a.postedOn.localeCompare(b.postedOn),
  );
}
