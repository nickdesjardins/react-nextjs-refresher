# React & Next.js Refresher

A hands-on tour of React 19 and Next.js 16 for developers coming back after a break. Every concept runs live in the page, sits next to the pattern it replaced, and names the file that implements it.

**[Open the live app](https://react-nextjs-refresher.vercel.app/)**

It works as a playground and as a study guide: read a lesson, use its demo, then open the file the demo names. The old patterns are all here for comparison: class components, `useEffect` fetching, hand-written pending and error state, prop drilling, the Pages Router and client-heavy bundles.

## Who it's for

You learned React with class components or early hooks, or Next.js with the Pages Router, and you want to catch up on what changed: Server Components, Suspense streaming, Server Actions, the React 19 hooks, Cache Components and the App Router.

## What's inside

| # | Module | Pages | What it covers |
|---|---|---|---|
| 1 | Architecture & navigation | `/architecture`, `/architecture/rendering`, `/architecture/navigation`, `/architecture/routing` | File conventions, Server and Client Components, the static shell and streaming, `"use cache"`, `<Link>` and the router hooks, layouts that keep state, dynamic, parallel and intercepted routes |
| 2 | Hooks & state | `/hooks` | `useState`, `useReducer`, `useRef` and ref as a prop, `useMemo`, `useCallback`, `memo`, custom hooks, stale closures |
| 3 | Server Components | `/server-components` | Async components, nested Suspense, `use()` with promises and context, composition, cached and request-time content, failed promises |
| 4 | Actions & forms | `/actions` | Server Actions, `useActionState`, `useFormStatus`, `useOptimistic`, actions from event handlers, revalidation |
| 5 | Context & concurrency | `/concurrent` | Context without prop drilling, `useTransition`, `useDeferredValue`, async transitions, `<Activity>` |
| 6 | Effects discipline | `/effects` | Derived state, event handlers, resetting with `key`, `useSyncExternalStore`, effects with cleanup, `useEffectEvent`, fetching without effects |

The modules are numbered in the suggested reading order. The home page also has a "What changed while you were away" table that maps each old pattern to the lesson that replaces it.

## Run it locally

You need Node.js 20.9 or later.

```bash
git clone https://github.com/nickdesjardins/react-nextjs-refresher.git
cd react-nextjs-refresher
npm install
npm run dev          # http://localhost:3000
```

Some behavior only shows up in a production build: the prerendered static shell, `"use cache"` lifetimes, prefetching and streamed status codes. The lessons that depend on it say so. To see it:

```bash
npm run build
npm start            # http://localhost:3000
```

Demo data such as guestbook entries, votes and armed failures lives in server memory, so restarting the dev server resets it. `npm start` also saves regenerated pages to disk, so after a restart a page can still show the old data until an action updates it, its cache lifetime runs out, or you run `npm run build` again. A few demos are slow or fail on purpose, to show loading and error states.

## How to read a page

- **Frames show where code runs.** Blue frames are Server Components and dashed marigold frames are Client Components. "Outline components" in the header shows the boundaries inside each demo.
- **Faded code is the old way.** Each lesson ends with a comparison: the pattern you remember (shown faded) next to the one that replaced it, with a sentence on why it changed.
- **Every demo names its file.** The path under each demo is the file to open next.
- **Each module page starts with "Read these files first"**, a short list picked for that module.

## Project structure

```text
app/
  layout.tsx              Root layout: fonts, header, footer
  page.tsx                Home: then/now hero, syllabus, cheat sheet
  globals.css             Design tokens, Tailwind 4 theme, prose and code styles
  not-found.tsx           Site-wide 404
  _home/snippets.ts       Code samples for the home page hero
  (lessons)/              Route group: shares the sidebar layout, not part of the URL
    layout.tsx
    architecture/         Module 1, four pages
      page.tsx              /architecture
      rendering/            /architecture/rendering
      navigation/           /architecture/navigation, plus playground/ sub-routes
      routing/              /architecture/routing: posts/[slug] and gallery/ with an @modal slot
    hooks/                Module 2: /hooks
    server-components/    Module 3: /server-components
    actions/              Module 4: /actions
    concurrent/           Module 5: /concurrent
    effects/              Module 6: /effects
components/
  lesson/                 Lesson building blocks: Lesson, Demo, ThenVsNow, CodeBlock, Callout, KeyPoints, Boundary
  demo/                   Instruments for demos: EventLog, CommitCounter, useCommitFlash
  site/                   Header, footer, module navigation, then/now switch, boundary toggle
  ui/                     Button, Input, Field, Switch, Badge, Spinner
lib/
  modules/                Module registry: titles, routes, lesson ids, reading order
  highlight.ts            Syntax highlighting with Shiki on the server, cached with "use cache"
  cheatsheet.ts           Rows of the home page's "what changed" table
  content-integrity.test.ts  Keeps demo file paths, anchors and lesson ids in sync
```

Every module folder has the same layout. The underscore makes these private folders: the router ignores them, so they never become URLs.

```text
<module>/
  page.tsx                The route: intro, "Read these files first", the lessons in order
  _lessons/               One file per lesson: prose, demo, key points, then vs now
  _demos/                 Interactive demos (mostly Client Components), each with its test
  _components/            Server Components that lessons and demos render
  _lib/                   Data, reducers, hooks, Server Actions and helpers, with tests
```

## Key files to read first

1. `next.config.ts`: Cache Components and Partial Prefetching are on. They decide what is static, what streams and what gets prefetched.
2. `app/layout.tsx` and `app/(lessons)/layout.tsx`: a root layout, and a route group layout that persists across lesson pages.
3. `lib/modules/types.ts` and `lib/modules/index.ts`: the registry behind the navigation and lesson numbering.
4. `components/lesson/lesson.tsx`, `demo.tsx`, `then-vs-now.tsx` and `boundary.tsx`: how a lesson is assembled, and how the server and client frames are drawn.
5. `app/(lessons)/hooks/_lessons/state-snapshots.tsx` with `app/(lessons)/hooks/_demos/snapshot-counter.tsx`: the smallest complete lesson, and the template the others follow.
6. `lib/highlight.ts` and `components/lesson/code-block.tsx`: syntax highlighting runs on the server inside `"use cache"`, so no highlighter ships to the browser.
7. `app/(lessons)/architecture/routing/posts/[slug]/` (`page`, `loading`, `error`, `not-found`) and `app/(lessons)/architecture/routing/gallery/@modal/(.)photo/[id]/page.tsx`: the special files and an intercepted route, working.
8. The "Read these files first" list at the top of each module page.

## Tests and checks

```bash
npm test             # Vitest, jsdom and Testing Library
npm run test:watch
npm run lint         # ESLint, including the React Compiler rules
npm run typecheck    # next typegen (route types such as PageProps<"/...">), then tsc
```

Tests sit next to the code they cover (`*.test.ts` and `*.test.tsx`) and query the page by role and accessible name. Vitest can't render async Server Components, so those are covered by `next build`, which prerenders every page and fails on Cache Components violations. `lib/content-integrity.test.ts` checks that every demo's file path exists, that cross-links point at real lessons, and that each lesson in the registry renders exactly once.

## The hosted version

The live app runs on [Vercel](https://vercel.com), because it needs a Node.js server for Server Actions, streaming and `"use cache"`. GitHub Pages only serves static files, so the project's GitHub Pages address, [nickdesjardins.github.io/react-nextjs-refresher](https://nickdesjardins.github.io/react-nextjs-refresher/), forwards to the live app instead. [`.github/workflows/pages.yml`](.github/workflows/pages.yml) publishes that forwarding page.

Server memory isn't shared between the instances of a serverless host. On the hosted version, demo data such as guestbook entries and votes can reset or differ from one request to the next. Run the app locally to see the demos exactly as the lessons describe them.

The /actions demos have no accounts and no moderation. What a visitor types there, such as a guestbook entry, a message, an idea or an RSVP name, can show up for other visitors, and the lessons say so next to each demo. Before saving, the server removes the invisible controls that can flip the direction of nearby text and limits how many accent marks can stack on one letter, but it doesn't filter what people write. To clear what visitors have posted on your deployment, redeploy it: a new deployment starts again from the seed data.

## Deploy your own copy

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fnickdesjardins%2Freact-nextjs-refresher)

Any host that runs `next start` on Node.js 20.9 or later works too. A static export doesn't: Next.js can't statically export an app that uses Cache Components, Server Actions or intercepting routes.

## Contributing

Issues and pull requests are welcome, corrections most of all: this is a study guide, so a wrong claim is a bug.

- Claims should hold for the versions pinned in `package.json`. When you change one, check it against the Next.js docs that ship in `node_modules/next/dist/docs` or against the React docs.
- Lessons share one anatomy: prose, a demo, key points, and a then-vs-now comparison. The "now" snippets are trimmed copies of real code in the same module, so update them when that code changes.
- Run `npm run lint`, `npm run typecheck` and `npm test` before you open a pull request.

## Stack

Next.js 16.5 (App Router, Turbopack, Cache Components), React 19.3, TypeScript (strict), Tailwind CSS 4, Shiki, Vitest with Testing Library, and ESLint with the React Compiler rules.

## License

[MIT](LICENSE)
