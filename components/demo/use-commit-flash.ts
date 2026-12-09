import { useEffect, useRef } from "react";

/**
 * Returns a ref. The element it is attached to flashes after every commit of
 * the component that called the hook — like React DevTools' "Highlight
 * updates", but built into the page.
 *
 * No "use client" here: a hooks-only module just has to be imported from
 * Client Components. The directive marks component entry points, not hooks.
 *
 * @example
 * const flashRef = useCommitFlash<HTMLDivElement>();
 * return <div ref={flashRef}>...</div>;
 */
export function useCommitFlash<T extends HTMLElement>() {
  const ref = useRef<T>(null);

  // No dependency array: runs after every commit of the calling component.
  // Touching the DOM node (ref.current) is allowed in effects, not in render.
  useEffect(() => {
    const element = ref.current;
    // jsdom (tests) and very old browsers have no Web Animations API.
    if (!element || typeof element.animate !== "function") return;
    element.animate([{ boxShadow: "0 0 0 3px var(--flash)" }, { boxShadow: "0 0 0 3px transparent" }], {
      duration: 700,
      easing: "ease-out",
    });
  });

  return ref;
}
