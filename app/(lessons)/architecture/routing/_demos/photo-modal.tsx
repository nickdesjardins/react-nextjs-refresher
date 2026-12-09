"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useLayoutEffect, useRef, type ReactNode } from "react";
import { Button } from "@/components/ui/button";

/**
 * The modal frame for the intercepted photo route,
 * gallery/@modal/(.)photo/[id]/page.tsx. The photo inside it arrives as
 * `children`, already rendered on the server.
 *
 * A Client Component because it needs the browser: a ref to the native
 * <dialog>, an effect to open it, and useRouter() to close it.
 *
 * - Opening: showModal() puts the dialog in the top layer, makes the page
 *   behind it inert and moves focus inside.
 * - Closing: the URL is the source of truth, so Close, Escape and a click on
 *   the backdrop all call router.back(). The address bar returns to the
 *   gallery, the @modal slot renders @modal/page.tsx (null), and this
 *   component is hidden.
 * - Hidden, not unmounted: Next.js keeps recently visited routes mounted
 *   inside <Activity>. When the slot is hidden, React runs layout effect
 *   cleanups, so close() runs there. Otherwise the invisible dialog would stay
 *   modal and keep the whole page inert. Forward shows the slot again, the
 *   effect runs again, and the dialog reopens.
 * - In development, Strict Mode runs the effect twice on mount (open, close,
 *   open), which is harmless here.
 */
export function PhotoModal({ title, fullPageHref, children }: { title: string; fullPageHref: string; children: ReactNode }) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDialogElement>(null);
  // useId, not a fixed id: hidden routes stay in the DOM, so a fixed id could repeat.
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Escape fires "cancel". Cancel the native close and go back instead,
      // so the URL and the screen stay in step.
      onCancel={(event) => {
        event.preventDefault();
        router.back();
      }}
      // A click on the backdrop targets the <dialog> itself; clicks on the
      // content land on the inner <div>.
      onClick={(event) => {
        if (event.target === event.currentTarget) router.back();
      }}
      className="m-auto max-h-[calc(100dvh-2rem)] w-[min(42rem,calc(100%-2rem))] overflow-y-auto rounded-xl border border-rule-strong bg-surface p-0 text-ink backdrop:bg-sunken/85"
    >
      <div className="grid gap-4 p-5">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="break-all font-mono text-xs text-ink-3">@modal/(.)photo/[id]/page.tsx</p>
            <h2 id={titleId} className="mt-1 text-2xl font-bold leading-tight">
              {title}
            </h2>
          </div>
          <Button size="sm" onClick={() => router.back()}>
            Close
          </Button>
        </div>

        {children}

        <p className="text-sm text-ink-2">
          The address bar shows this photo’s own URL, but the gallery is still underneath. Reload to get the full
          photo page instead, or{" "}
          <a href={fullPageHref} className="font-semibold text-ink underline underline-offset-4">
            open it with a full page load
          </a>
          .
        </p>
        <Link
          href="/architecture/routing#parallel-intercepting"
          className="text-sm font-semibold text-ink-2 underline decoration-rule-strong underline-offset-4 hover:text-ink"
        >
          Back to the parallel and intercepted routes lesson
        </Link>
      </div>
    </dialog>
  );
}
