import { Suspense } from "react";
import { Boundary } from "@/components/lesson/boundary";
import { CommentBrowser } from "../_demos/comment-browser";
import { getDiscussion } from "../_lib/data";
import { PanelSkeleton } from "./panel-skeleton";

/**
 * use() demo, server half (Server Component).
 *
 * Starts the query and passes the pending promise to a Client Component
 * without awaiting it. This component returns right away, and the promise
 * streams to the browser when it resolves. Only <CommentBrowser>, the
 * component that calls use(), needs the <Suspense> boundary.
 */
export function DiscussionDemo() {
  const commentsPromise = getDiscussion();

  return (
    <Boundary kind="client" label="<CommentBrowser> (client)">
      <Suspense fallback={<PanelSkeleton label="Loading comments" lines={6} />}>
        <CommentBrowser commentsPromise={commentsPromise} />
      </Suspense>
    </Boundary>
  );
}
