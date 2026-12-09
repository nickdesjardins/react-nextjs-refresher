import { Callout } from "@/components/lesson/callout";
import { Code } from "@/components/lesson/code";
import { Demo } from "@/components/lesson/demo";
import { KeyPoints } from "@/components/lesson/key-points";
import { Lesson } from "@/components/lesson/lesson";
import { Prose } from "@/components/lesson/prose";
import { ThenVsNow } from "@/components/lesson/then-vs-now";
import { concurrentModule, getPage, lessonProps } from "@/lib/modules";
import { ServerSidebar } from "../_components/weather-panel";
import { WeatherDashboard } from "../_demos/weather-dashboard";

const page = getPage(concurrentModule, "/concurrent");

// Then: a prop threaded through components that never read it, and the
// .Provider component that context used to need.
const THEN_DRILLING = `
  function Dashboard() {
    const [units, setUnits] = useState("celsius");
    return <Sidebar units={units} />;
  }

  function Sidebar({ units }) {
    return <WeatherCard units={units} />; // never reads units
  }

  function WeatherCard({ units }) {
    return <Temperature celsius={21} units={units} />; // neither does this
  }

  // The context way, written with .Provider:
  <UnitsContext.Provider value={units}>
    <Sidebar />
  </UnitsContext.Provider>
`;

// Now: trimmed from ../_demos/units-context.ts, ../_demos/weather-dashboard.tsx,
// this file, and ../_demos/temperature.tsx.
const NOW_CONTEXT = `
  // units-context.ts
  export const UnitsContext = createContext<Units>("celsius");

  // weather-dashboard.tsx (Client Component): owns and provides the units
  <UnitsContext value={units}>{contextTree}</UnitsContext>

  // context.tsx (Server Component): the tree in between renders on the server
  <WeatherDashboard contextTree={<ServerSidebar />} />

  // temperature.tsx (Client Component): the one component that reads it
  export function Temperature({ celsius }: { celsius: number }) {
    const units = use(UnitsContext);
    return <TemperatureReading celsius={celsius} units={units} />;
  }
`;

/**
 * Lesson: context replaces prop drilling. A client provider can wrap
 * server-rendered children, and only the components that read the value
 * need to be Client Components.
 */
export function ContextLesson() {
  return (
    <Lesson {...lessonProps(page, "context")}>
      <Prose>
        <p>
          Some values are needed far from where they live: the theme, the locale, the signed-in user, the units a
          dashboard displays. Passing them as props means every component in between accepts the prop and hands it
          on, even when it never reads it. That’s prop drilling. It ties the middle of your tree to data it doesn’t
          use, and each new reader means editing every level above it.
        </p>
        <p>
          Context lets a component provide a value to everything below it. Create the context once with{" "}
          <Code>createContext(defaultValue)</Code>, then render <Code>{"<UnitsContext value={units}>"}</Code> around
          a subtree. Any component inside reads the nearest value with <Code>use(UnitsContext)</Code> or{" "}
          <Code>useContext(UnitsContext)</Code>. Both return the same value; <Code>use</Code> can also be called
          inside an <Code>if</Code>. When the provided value changes, React re-renders the components that read it.
        </p>
        <p>
          In the App Router, context only works in Client Components: Server Components can’t create it or read
          it. The tree under a provider doesn’t have to be client code, though. A provider is a Client Component
          that accepts <Code>children</Code>, and a Server Component, usually a layout, can render it around Server
          Components. Only the components that read the value need <Code>{'"use client"'}</Code>.
        </p>
      </Prose>

      <Demo
        title="Units, three levels down"
        kind="mixed"
        file={[
          "app/(lessons)/concurrent/_demos/weather-dashboard.tsx",
          "app/(lessons)/concurrent/_components/weather-panel.tsx",
          "app/(lessons)/concurrent/_demos/temperature.tsx",
        ]}
        instructions="Flip “Show Fahrenheit” with prop drilling, then with context. Compare which boxes list units as a prop and which render counters move. The outlines mark Server Components (solid) and Client Components (dashed); “Outline components” in the header turns them on and off."
      >
        <WeatherDashboard contextTree={<ServerSidebar />} />
      </Demo>

      <KeyPoints>
        <li>
          With prop drilling, <Code>{"<Sidebar>"}</Code> and <Code>{"<WeatherCard>"}</Code> accept{" "}
          <Code>units</Code> and only pass it on.
        </li>
        <li>
          Each flip re-renders all four boxes with prop drilling. With context, only{" "}
          <Code>{"<WeatherDashboard>"}</Code>, which owns the state, and <Code>{"<Temperature>"}</Code>, which reads
          it, re-render.
        </li>
        <li>
          With context, <Code>{"<Sidebar>"}</Code> and <Code>{"<WeatherCard>"}</Code> have no props at all. They are
          Server Components: they render on the server, never in the browser, so they have no counter.
        </li>
        <li>
          The outlines nest client, server, client: a client provider wraps server components, which render the one
          client component that reads the context.
        </li>
      </KeyPoints>

      <ThenVsNow
        title="Prop drilling then, a provider around server children now"
        then={{ label: "props through every level, or <Ctx.Provider>", code: THEN_DRILLING }}
        now={{
          label: "<UnitsContext value> and use()",
          code: NOW_CONTEXT,
          note: "Trimmed from the demo above.",
        }}
      >
        <p>
          Context itself isn’t new, and <Code>{"<Ctx.Provider value>"}</Code> still works: you’ll meet it in older
          code and in parts of the Next.js docs. The syntax is shorter now. The context object is the provider, so
          you write <Code>{"<UnitsContext value={units}>"}</Code>, and <Code>use(UnitsContext)</Code> reads it, even
          inside a condition.
        </p>
        <p>
          The bigger change is what sits under the provider. In the Pages Router every component shipped to the
          browser and hydrated, the provider and everything under it included. In the App Router the provider is a
          small Client Component, the components between it and the readers can stay on the server, and only the
          provider and the readers hydrate.
        </p>
      </ThenVsNow>

      <Callout tone="rule">
        <p>
          Reach for context when many components at different depths need the same value. For one or two levels,
          props are clearer. Passing JSX as <Code>children</Code> also removes a lot of drilling: a wrapper that
          renders <Code>{"{children}"}</Code> doesn’t need to know what its children need.
        </p>
      </Callout>

      <Callout tone="gotcha">
        <p>
          A Server Component can render a provider, but it can’t read the value, even when it sits inside that
          provider. Only Client Components below the provider see it.
        </p>
      </Callout>
    </Lesson>
  );
}
