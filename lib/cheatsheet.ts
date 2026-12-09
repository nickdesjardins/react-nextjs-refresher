/**
 * "What changed while you were away": old pattern -> modern replacement,
 * each linked to the lesson that demonstrates it. Rendered on the home page.
 * `href` anchors must match lesson ids in lib/modules (checked by a test).
 */
export type CheatSheetEntry = {
  then: string;
  now: string;
  href: string;
};

export const cheatSheet: CheatSheetEntry[] = [
  {
    then: "pages/ with getServerSideProps and getStaticProps",
    now: "app/ with async Server Components that read data directly",
    href: "/architecture#pages-router-map",
  },
  {
    then: "Every component and library shipped to the browser",
    now: 'Server Components by default, "use client" only for interactive parts',
    href: "/architecture/rendering#server-by-default",
  },
  {
    then: "ISR with revalidate: 60, or export const dynamic",
    now: '"use cache" with cacheLife(), and updateTag() after a write',
    href: "/architecture/rendering#caching",
  },
  {
    then: "next/router with router.query and router.events",
    now: "next/navigation hooks: usePathname, useSearchParams, useRouter",
    href: "/architecture/navigation#router-hooks",
  },
  {
    then: "Pages unmount when you navigate away",
    now: "Recently visited pages are hidden with <Activity> and keep their state",
    href: "/architecture/navigation#persistent-layouts",
  },
  {
    then: "Class components with this.state and lifecycle methods",
    now: "Function components with hooks",
    href: "/hooks#state-snapshots",
  },
  {
    then: "forwardRef((props, ref) => …)",
    now: "ref is a regular prop on function components",
    href: "/hooks#refs",
  },
  {
    then: "useEffect + fetch + loading and error state",
    now: "Async Server Components wrapped in <Suspense>",
    href: "/server-components#async-components",
  },
  {
    then: "Fetching on the client after hydration",
    now: "Start the fetch on the server, unwrap the promise with use()",
    href: "/server-components#use-promise",
  },
  {
    then: "A class ErrorBoundary with componentDidCatch",
    now: "error.tsx for a route, catchError from next/error for a component",
    href: "/server-components#errors",
  },
  {
    then: "An API route, fetch POST, and isLoading/error flags",
    now: "Server Actions with useActionState",
    href: "/actions#use-action-state",
  },
  {
    then: "useFormState from react-dom",
    now: "useActionState from react, with a built-in isPending",
    href: "/actions#use-action-state",
  },
  {
    then: "Hand-written optimistic state and rollback",
    now: "useOptimistic",
    href: "/actions#use-optimistic",
  },
  {
    then: "<ThemeContext.Provider value={…}>",
    now: "<ThemeContext value={…}>",
    href: "/concurrent#context",
  },
  {
    then: "Debouncing input so heavy renders don't freeze typing",
    now: "useTransition and useDeferredValue",
    href: "/concurrent#use-transition",
  },
  {
    then: "useEffect + useState to subscribe to a browser API",
    now: "useSyncExternalStore",
    href: "/effects#external-stores",
  },
  {
    then: "Refs to read the latest props inside an effect",
    now: "useEffectEvent",
    href: "/effects#use-effect-event",
  },
];
