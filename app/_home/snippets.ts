/**
 * Code shown in the home page hero. "_home" is a PRIVATE FOLDER: the leading
 * underscore tells the App Router this folder is never a route, so it is a
 * safe place to colocate files that belong to the home page.
 */

export const THEN_FETCHING = `
// components/Posts.jsx: a Client Component, React 18 style
import { useEffect, useState } from "react";

export default function Posts() {
  const [posts, setPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;
    fetch("/api/posts") // needs a separate API route
      .then((res) => res.json())
      .then((data) => !ignore && setPosts(data))
      .catch((err) => !ignore && setError(err))
      .finally(() => !ignore && setIsLoading(false));
    return () => { ignore = true; };
  }, []);

  if (isLoading) return <Spinner />;
  if (error) return <p>Something went wrong.</p>;
  return <ul>{posts.map((p) => <li key={p.id}>{p.title}</li>)}</ul>;
}
`;

export const NOW_FETCHING = `
// app/posts/page.tsx: Server Components, React 19 + Next.js 16
import { Suspense } from "react";
import { db } from "@/lib/db";

export default function Page() {
  return (
    <Suspense fallback={<Spinner />}>
      <Posts />
    </Suspense>
  );
}

async function Posts() {
  const posts = await db.posts.list(); // runs on the server only
  return <ul>{posts.map((p) => <li key={p.id}>{p.title}</li>)}</ul>;
}

// Loading: the <Suspense> fallback streams first.
// Errors: the nearest error.tsx boundary renders.
// Bundle: none of this code is sent to the browser.
`;
