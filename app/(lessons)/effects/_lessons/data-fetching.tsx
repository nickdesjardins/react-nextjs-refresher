import { Suspense } from "react";
import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { CodeBlock } from "@/components/lesson/code-block";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { Spinner } from "@/components/ui/spinner";
import { effectsModule, getPage, lessonProps } from "@/lib/modules";
import { ServerProfile } from "../_components/server-profile";
import { UserRaceDemo } from "../_demos/user-race";

const page = getPage(effectsModule, "/effects");

// Now: trimmed from ../_demos/user-race.tsx (the panel with the ignore flag).
const NOW_IGNORE_FLAG = `
  useEffect(() => {
    if (userId === null) return;
    let ignore = false;
    ignoreFlagApi.fetchUser(userId).then((result) => {
      if (ignore) return; // this run was cleaned up: drop the response
      setUser(result);
    });
    return () => {
      ignore = true;
    };
  }, [userId]);
`;

// Then: the React 16–18 way to load data, with the flags it needed.
const THEN_EFFECT_FETCH = `
  function Profile({ userId }) {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
      let ignore = false;
      setIsLoading(true);
      fetch(\`/api/users/\${userId}\`)
        .then((response) => response.json())
        .then((data) => !ignore && setUser(data))
        .catch((err) => !ignore && setError(err))
        .finally(() => !ignore && setIsLoading(false));
      return () => {
        ignore = true;
      };
    }, [userId]);

    if (error) return <p>Couldn’t load the profile.</p>;
    if (isLoading) return <Spinner />;
    return <ProfileCard user={user} />;
  }
`;

// Now: trimmed from ../_components/server-profile.tsx, ../_lib/users-server.ts and this lesson.
const NOW_SERVER_COMPONENT = `
  // _components/server-profile.tsx: an async Server Component
  export async function ServerProfile({ userId }: { userId: UserId }) {
    const user = await getUser(userId);
    return <ProfileCard user={user} />;
  }

  // _lib/users-server.ts
  export async function getUser(id: UserId): Promise<User> {
    await io(); // request-time data: keep it out of the prerendered shell
    await sleep(700); // stands in for a database query
    return USERS[id];
  }

  // _lessons/data-fetching.tsx
  <Suspense fallback={<ProfileFallback />}>
    <ServerProfile userId="grace" />
  </Suspense>
`;

/** Shown while <ServerProfile> waits for its data. Part of the static shell. */
function ProfileFallback() {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-dashed border-rule px-4 py-3 text-sm text-ink-3">
      <Spinner />
      Reading the profile on the server…
    </div>
  );
}

/**
 * Lesson: fetching in an effect is fragile. The ignore flag fixes races and
 * nothing else; in this app, fetch on the server instead.
 */
export function DataFetchingLesson() {
  return (
    <Lesson {...lessonProps(page, "data-fetching")}>
      <Prose>
        <p>
          For years the standard way to load data in React was an effect: render a loading state, fetch after the first
          commit, store the result in state. It works, but it’s fragile. A slow response can arrive after a newer one
          and overwrite it. Nothing is cached. And effects don’t run on the server, so the HTML holds only the loading
          state.
        </p>
        <p>
          The demo shows the race. The fake network answers in a fixed time for each user, and Ada’s answer is the
          slowest. Pick Ada and then Grace quickly: Grace’s response arrives first, then Ada’s. Both panels fetch in an
          effect. The one without cleanup stores every response it receives. The other adds the cleanup from the React
          docs: an <Code>ignore</Code> flag.
        </p>
      </Prose>

      <Demo
        title="Two effect fetches, one race"
        kind="client"
        file={["app/(lessons)/effects/_demos/user-race.tsx", "app/(lessons)/effects/_lib/users.ts"]}
        instructions="Press “Pick two users quickly”, or pick Ada and then Grace within a second. Wait for every request to finish, then compare the two panels and their logs."
      >
        <UserRaceDemo />
      </Demo>

      <KeyPoints>
        <li>The panel without cleanup ends on the older, slower response: it shows a user you didn’t pick last.</li>
        <li>
          The panel with the flag shows your pick. Its log still records the dropped response: the request ran to the
          end.
        </li>
        <li>
          Visit another page and come back: both panels request the picked user again. Their effects ran again when
          the page was shown, and nothing cached the first answer.
        </li>
      </KeyPoints>

      <Prose>
        <p>
          Each run of the effect gets its own <Code>ignore</Code> variable. When you pick another user, React runs the
          old run’s cleanup before the new run starts, so the old flag flips to <Code>true</Code> and the late response
          is dropped:
        </p>
      </Prose>

      <CodeBlock
        code={NOW_IGNORE_FLAG}
        title="app/(lessons)/effects/_demos/user-race.tsx (trimmed)"
        era="now"
        className="my-5"
      />

      <Prose>
        <p>
          The flag fixes the race and nothing else. The dropped request still runs to the end. Every remount fetches
          again. When a parent waits for its data before it renders a child that fetches its own, the requests run one
          after the other: a waterfall. And the server HTML still holds only the loading state, because the request
          can’t start until the JavaScript has loaded and the component has committed in the browser.
        </p>
        <p>
          In this app, start the fetch on the server. An async Server Component awaits its data while it renders, and
          the result is part of the HTML response. Here is the same profile, read that way:
        </p>
      </Prose>

      <Demo
        title="The same profile, read by an async Server Component"
        kind="server"
        file={[
          "app/(lessons)/effects/_components/server-profile.tsx",
          "app/(lessons)/effects/_lib/users-server.ts",
          "app/(lessons)/effects/_components/profile-card.tsx",
        ]}
        instructions="Reload the page and watch this panel: the fallback arrives first, and the card streams into the same response about 0.7 seconds later. None of this panel’s code runs in the browser."
      >
        <Suspense fallback={<ProfileFallback />}>
          <ServerProfile userId="grace" />
        </Suspense>
      </Demo>

      <ThenVsNow
        title="An effect fetch then, an async Server Component now"
        then={{ label: "useEffect + fetch, with loading, error and ignore flags", code: THEN_EFFECT_FETCH }}
        now={{
          label: "An async Server Component under Suspense",
          code: NOW_SERVER_COMPONENT,
          note: "Trimmed from the server demo above.",
        }}
      >
        <p>
          The effect version needs three pieces of state, a flag and a cleanup, and its request starts late. The server
          version is an async function that reads the data where the data lives. While it waits, the{" "}
          <Code>{"<Suspense>"}</Code> fallback shows; with <Code>await io()</Code> in front of the slow read, that
          fallback is what the prerendered shell contains in a production build, and the card streams in at request
          time.
        </p>
        <p>
          The details have their own lessons: <a href="/server-components#async-components">async Server Components</a>
          , and, for a Client Component that needs server data,{" "}
          <a href="/server-components#use-promise">a promise started on the server and read with use()</a>.
        </p>
      </ThenVsNow>

      <Callout tone="tip" title="When the browser has to fetch">
        <p>
          Some data only exists after an interaction, like search results as you type, or has to stay fresh in the
          browser, with polling or a refetch on focus. For that, the Next.js docs point to a client data library such
          as SWR or TanStack Query. They add a shared browser cache, request deduplication and revalidation, and they
          can start from data a Server Component provides.
        </p>
      </Callout>
    </Lesson>
  );
}
