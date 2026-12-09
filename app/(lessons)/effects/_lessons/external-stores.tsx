import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { CodeBlock } from "@/components/lesson/code-block";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { effectsModule, getPage, lessonProps } from "@/lib/modules";
import { BrowserReadouts } from "../_demos/browser-readouts";

const page = getPage(effectsModule, "/effects");

// Then: copying a browser value into state from an effect, the usual React 16–18 hook.
const THEN_EFFECT_SUBSCRIPTION = `
  function useOnlineStatus() {
    const [isOnline, setIsOnline] = useState(true); // a guess for the first render

    useEffect(() => {
      function update() {
        setIsOnline(navigator.onLine);
      }
      update(); // read the real value after the first commit
      window.addEventListener("online", update);
      window.addEventListener("offline", update);
      return () => {
        window.removeEventListener("online", update);
        window.removeEventListener("offline", update);
      };
    }, []);

    return isOnline;
  }
`;

// Now: trimmed from ../_lib/online-store.ts and ../_demos/browser-readouts.tsx.
const NOW_SYNC_EXTERNAL_STORE = `
  // _lib/online-store.ts: module level, so the functions never change
  export const onlineStore = {
    subscribe(onChange: () => void) {
      window.addEventListener("online", onChange);
      window.addEventListener("offline", onChange);
      return () => {
        window.removeEventListener("online", onChange);
        window.removeEventListener("offline", onChange);
      };
    },
    getSnapshot() {
      return navigator.onLine;
    },
    getServerSnapshot() {
      return true;
    },
  };

  // _demos/browser-readouts.tsx
  const online = useSyncExternalStore(
    onlineStore.subscribe,
    onlineStore.getSnapshot,
    onlineStore.getServerSnapshot,
  );
`;

// Now: trimmed from ../_lib/window-size-store.ts.
const NOW_CACHED_SNAPSHOT = `
  export function createWindowSizeStore(): WindowSizeStore {
    // The last snapshot handed to React. Replaced, never mutated.
    let cached: WindowSize | null = null;

    return {
      subscribe(onChange) {
        window.addEventListener("resize", onChange);
        return () => window.removeEventListener("resize", onChange);
      },
      getSnapshot() {
        const width = window.innerWidth;
        const height = window.innerHeight;
        if (cached === null || cached.width !== width || cached.height !== height) {
          cached = { width, height }; // a new object only when the size changed
        }
        return cached;
      },
      // The server has no window. \`null\` renders as "unknown" until hydration.
      getServerSnapshot: () => null,
    };
  }

  export const windowSizeStore = createWindowSizeStore();
`;

/**
 * Lesson: values that live outside React (browser APIs, third-party stores)
 * are read with useSyncExternalStore, not copied into state by an effect.
 */
export function ExternalStoresLesson() {
  return (
    <Lesson {...lessonProps(page, "external-stores")}>
      <Prose>
        <p>
          Some values live outside React: the network status, a media query, the window size, the state of a
          third-party library. React can’t see them change, so a component has to subscribe. The hook built for that
          is <Code>useSyncExternalStore</Code>, and it takes three functions: <Code>subscribe</Code>,{" "}
          <Code>getSnapshot</Code> and <Code>getServerSnapshot</Code>.
        </p>
        <p>
          <Code>subscribe</Code> registers a callback and returns a function that removes it. Declare it outside the
          component: React subscribes again whenever it receives a different function. <Code>getSnapshot</Code> reads
          the current value. React calls it on every render and compares results with <Code>Object.is</Code>, so while
          nothing has changed it must return the same value. A boolean or a number does that by itself. An object has
          to be cached and replaced, never mutated:
        </p>
      </Prose>

      <CodeBlock
        code={NOW_CACHED_SNAPSHOT}
        lang="ts"
        title="app/(lessons)/effects/_lib/window-size-store.ts (trimmed)"
        era="now"
        className="my-5"
      />

      <Prose>
        <p>
          <Code>getServerSnapshot</Code> is what the server renders. Client Components render on the server too (in
          this app, at build time, into the prerendered page), and <Code>useSyncExternalStore</Code> throws an error
          there without it. React uses the server snapshot again while hydrating, so the HTML matches. If the live
          value differs, React renders again right after.
        </p>
      </Prose>

      <Demo
        title="Four browser values, four stores"
        kind="client"
        file={[
          "app/(lessons)/effects/_demos/browser-readouts.tsx",
          "app/(lessons)/effects/_lib/online-store.ts",
          "app/(lessons)/effects/_lib/media-query-store.ts",
          "app/(lessons)/effects/_lib/window-size-store.ts",
        ]}
        instructions="Resize the window, set the DevTools Network panel to Offline, or emulate a color scheme or reduced motion in the DevTools Rendering panel. Then turn the network back on, reload the page and compare the render counts."
      >
        <BrowserReadouts />
      </Demo>

      <KeyPoints>
        <li>A change re-renders only the row that reads that store. Every row subscribes on its own.</li>
        <li>
          Resizing adds one render to the size row per new size. The store hands React the same object until the size
          changes.
        </li>
        <li>
          After a reload, rows whose live value matches the server snapshot render once. A row that differs, like the
          window size, renders a second time right after hydration.
        </li>
        <li>The server snapshot column is what the prerendered HTML shows before any JavaScript runs.</li>
      </KeyPoints>

      <ThenVsNow
        title="A copy in state then, a subscription now"
        then={{ label: "useEffect + addEventListener + setState", code: THEN_EFFECT_SUBSCRIPTION }}
        now={{
          label: "A store read with useSyncExternalStore",
          code: NOW_SYNC_EXTERNAL_STORE,
          note: "Trimmed from the demo’s store and its Network status row.",
        }}
      >
        <p>
          The effect version renders once with a guess, then reads the real value after the commit, and renders again
          if the guess was wrong. It does that on every mount, including when you reach the page through a client-side navigation and there is
          no server HTML to match. It also has to read the value again when it subscribes, or it misses a change that
          happens between the first render and the subscription.
        </p>
        <p>
          <Code>useSyncExternalStore</Code> reads the store during render, so a component mounted in the browser shows
          the real value on its first render. Only hydration starts from the server snapshot. It also keeps the screen
          consistent during transitions: React reads the snapshot again before committing, and if the store changed,
          it restarts the render as a blocking update so every component shows the same version of the store.
        </p>
      </ThenVsNow>

      <Callout tone="gotcha" title="A new object on every call loops">
        <p>
          If <Code>getSnapshot</Code> builds a fresh object each time, every call looks like a change, and React
          renders again and again. In development it warns “The result of getSnapshot should be cached to avoid an
          infinite loop”, and the loop ends with a “Maximum update depth exceeded” error. Keep the last snapshot and
          return it until the data changes, as the window size store does.
        </p>
      </Callout>

      <Callout tone="note">
        <p>
          This hook is for values React doesn’t own. When your own components own the state, use{" "}
          <Code>useState</Code> or <Code>useReducer</Code>. Every event log on this page is an external store read with{" "}
          <Code>useSyncExternalStore</Code>: that is why an effect can log a line without re-rendering the component
          that logged it.
        </p>
      </Callout>
    </Lesson>
  );
}
