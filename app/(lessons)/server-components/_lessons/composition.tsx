import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { CodeBlock } from "@/components/lesson/code-block";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { getPage, lessonProps, serverComponentsModule } from "@/lib/modules";
import { PackageTabsDemo } from "../_components/package-tabs-demo";

const page = getPage(serverComponentsModule, "/server-components");

// Then: the tab state forces "use client" onto the file, so the panels become client code and their data is drilled down.
const THEN_CLIENT_TREE = `
  // package-tabs.tsx
  "use client"; // for useState, and every module imported here ships too

  import { Changelog, Downloads, Readme } from "./panels"; // Readme imports a syntax highlighter

  export function PackageTabs({ readme, releases, downloads }) {
    const [tab, setTab] = useState("readme");
    return (
      <div>
        <TabList value={tab} onChange={setTab} />
        {tab === "readme" && <Readme readme={readme} />}
        {tab === "changelog" && <Changelog releases={releases} />}
        {tab === "downloads" && <Downloads rows={downloads} />}
      </div>
    );
  }

  // page.tsx: fetch everything first, then drill it down as props
  export default async function Page() {
    const [readme, releases, downloads] = await Promise.all([getReadme(), getChangelog(), getDownloads()]);
    return <PackageTabs readme={readme} releases={releases} downloads={downloads} />;
  }
`;

// Now: trimmed from ../_components/package-tabs-demo.tsx and ../_components/package-panels.tsx.
const NOW_SERVER_SLOTS = `
  // package-tabs-demo.tsx (Server Component), without the <Boundary> outlines
  <Tabs
    label="Package tidepool"
    items={[
      {
        id: "readme",
        label: "Readme",
        panel: (
          <Suspense fallback={<PanelSkeleton label="Loading the readme" lines={5} />}>
            <ReadmePanel />
          </Suspense>
        ),
      },
      // ...the Changelog and Downloads panels, built the same way
    ]}
  />

  // package-panels.tsx (Server Component): each panel fetches its own data
  export async function ReadmePanel() {
    const readme = await getReadme();
    return (
      <div className="grid gap-3">
        {/* ...the summary and the install command */}
        <CodeBlock code={readme.example} title="Usage" />
      </div>
    );
  }
`;

// Now: trimmed from ../_demos/tabs.tsx.
const NOW_CLIENT_SHELL = `
  "use client";

  export function Tabs({ label, items }: TabsProps) {
    const [activeId, setActiveId] = useState(items[0]?.id);
    // ...ids from useId, and the arrow-key handler
    return (
      <div>
        <div role="tablist" aria-label={label}>
          {/* a role="tab" button per item, whose onClick calls setActiveId(item.id) */}
        </div>
        {items.map((item) => (
          <div key={item.id} role="tabpanel" hidden={item.id !== activeId}>
            {item.panel}
          </div>
        ))}
      </div>
    );
  }
`;

/**
 * Lesson: Server Components passed to a Client Component as props (slots)
 * stay on the server, so an interactive shell doesn't drag its content onto
 * the client.
 */
export function CompositionLesson() {
  return (
    <Lesson {...lessonProps(page, "composition")}>
      <Prose>
        <p>
          <Code>{'"use client"'}</Code> marks a boundary in the module graph. Once a file has it, every module the
          file imports and every component it renders directly becomes part of the client bundle. So when the top of
          a tree needs state, as a tab bar does, putting the directive there pulls everything below it onto the
          client: the panels, the code that fetches their data, and whatever libraries they use.
        </p>
        <p>
          The way out is to pass server content into the Client Component instead of importing it. A Client
          Component can take Server Components as <Code>children</Code> or as any other prop, often called a slot.
          The server renders them first, and the Client Component receives their output, as it receives any other
          prop. It decides where the slot appears and whether it’s visible, but it never loads or runs the code that
          produced it.
        </p>
        <p>
          In the demo, <Code>{"<Tabs>"}</Code> is a small Client Component that holds the selected tab. Its three
          panels are async Server Components, each in its own <Code>{"<Suspense>"}</Code> boundary, created by the
          Server Component that renders <Code>{"<Tabs>"}</Code> and passed in through its <Code>items</Code> prop.
          Each panel streams in when its query returns. Switching tabs is instant, because all three panels are
          already in the page and <Code>{"<Tabs>"}</Code> only changes which one is visible.
        </p>
      </Prose>

      <Demo
        title="Client tabs around server panels"
        kind="mixed"
        file={[
          "app/(lessons)/server-components/_demos/tabs.tsx",
          "app/(lessons)/server-components/_components/package-tabs-demo.tsx",
          "app/(lessons)/server-components/_components/package-panels.tsx",
        ]}
        instructions="Switch between the tabs with the mouse. Then focus a tab and use the arrow keys, Home and End."
      >
        <PackageTabsDemo />
      </Demo>

      <KeyPoints>
        <li>
          Switching tabs is instant and sends no request: the server rendered all three panels, and the hidden ones
          wait in the page.
        </li>
        <li>
          With “Outline components” on in the header, the solid blue server outlines sit inside the dashed marigold
          outline of <Code>{"<Tabs>"}</Code>: server output inside a client shell.
        </li>
        <li>
          With a tab focused, the arrow keys, Home and End move between tabs, and Tab moves into the open panel.
          That handling lives in the client shell, next to the selected tab; the panels have no client code.
        </li>
        <li>
          The readme’s code arrives already highlighted, as HTML. The highlighter ran on the server, so none of it
          loads in the browser, even though its output sits inside a Client Component.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="A client tree then, a client shell with server slots now"
        then={{ label: "“use client” at the top, data drilled down as props", code: THEN_CLIENT_TREE }}
        now={{
          label: "A small client shell, server panels passed in as props",
          code: NOW_SERVER_SLOTS,
          note: "Trimmed from the demo’s two server files. The client shell is below.",
        }}
      >
        <p>
          In the old version, the tab state forces <Code>{'"use client"'}</Code> onto the file, and the directive’s
          reach does the rest: the panels and everything they import join the client bundle, highlighter included.
          The panels can’t fetch their own data any more, so the page fetches all of it up front, waits for the
          slowest query, and drills the results down. The tabs component has to know every panel’s data, even
          though it only switches between them.
        </p>
        <p>
          In the new version, the client part is as small as the interaction: one piece of state and the buttons.
          The panels stay Server Components that fetch their own data and stream on their own, and they enter{" "}
          <Code>{"<Tabs>"}</Code> through a prop. A shell with one slot takes <Code>children</Code>; a shell with
          several takes named props, or a list as here.
        </p>
      </ThenVsNow>

      <CodeBlock code={NOW_CLIENT_SHELL} title="The client shell, trimmed from _demos/tabs.tsx" />

      <Callout tone="gotcha">
        <p>
          The slot works in one direction only. A Client Component can render Server Components it receives, but it
          can’t import one: whatever a <Code>{'"use client"'}</Code> file imports becomes client code. Here that
          would fail twice. <Code>ReadmePanel</Code> is async, and Client Components can’t be async functions. Its
          data layer starts with <Code>{'import "server-only"'}</Code>, which turns an import from the client side
          into a build error.
        </p>
      </Callout>

      <Callout tone="rule">
        <p>
          Push <Code>{'"use client"'}</Code> down to the leaves. Make the interactive part its own small component,
          and pass everything else into it as <Code>children</Code> or props.
        </p>
      </Callout>
    </Lesson>
  );
}
