"use client";

import { use, useId, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  COMMENT_FILTERS,
  KIND_LABELS,
  selectComments,
  type CommentFilter,
  type CommentOrder,
  type DiscussionComment,
} from "../_lib/comments";
import { formatDay } from "../_lib/format";

/**
 * use() demo: unwraps a promise that a Server Component started.
 *
 * The promise arrives as a prop. While it is pending, use() suspends this
 * component and the nearest <Suspense> (in discussion-demo.tsx) shows its
 * fallback. Once it resolves, the comments live in the browser, so filtering
 * and sorting never go back to the server.
 */
export function CommentBrowser({ commentsPromise }: { commentsPromise: Promise<DiscussionComment[]> }) {
  const comments = use(commentsPromise);
  return <CommentExplorer comments={comments} />;
}

/** The interactive list. Props only, so it can be tested without a promise or Suspense. */
export function CommentExplorer({ comments }: { comments: readonly DiscussionComment[] }) {
  const [filter, setFilter] = useState<CommentFilter>("all");
  const [order, setOrder] = useState<CommentOrder>("newest");
  const sortId = useId();
  const visible = selectComments(comments, filter, order);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-x-6 gap-y-3">
        <div role="group" aria-label="Show comments of kind" className="flex flex-wrap gap-1.5">
          {COMMENT_FILTERS.map((option) => (
            <Button
              key={option.value}
              size="sm"
              variant={filter === option.value ? "primary" : "secondary"}
              aria-pressed={filter === option.value}
              onClick={() => setFilter(option.value)}
            >
              {option.label}
            </Button>
          ))}
        </div>
        <div className="grid gap-1">
          <label htmlFor={sortId} className="text-sm font-semibold text-ink">
            Sort
          </label>
          <select
            id={sortId}
            value={order}
            onChange={(event) => setOrder(event.target.value === "oldest" ? "oldest" : "newest")}
            className="h-8 rounded-md border border-rule-strong bg-surface px-2 text-sm text-ink"
          >
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
          </select>
        </div>
      </div>

      <output className="text-sm text-ink-3">
        Showing {visible.length} of {comments.length} comments
      </output>

      <ul aria-label="Comments" className="grid gap-2">
        {visible.map((comment) => (
          <li key={comment.id} className="rounded-lg border border-rule bg-paper p-3">
            <p className="flex flex-wrap items-baseline gap-x-3 text-sm">
              <span className="font-semibold text-ink">{comment.author}</span>
              <span className="text-ink-3">{KIND_LABELS[comment.kind]}</span>
              <time dateTime={comment.postedOn} className="text-ink-3">
                {formatDay(comment.postedOn)}
              </time>
            </p>
            <p className="mt-1 text-ink-2">{comment.body}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}
