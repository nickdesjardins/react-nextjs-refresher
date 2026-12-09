import { Boundary } from "@/components/lesson/boundary";
import { DateStyleProvider, ReleaseCardWithUse, ReleaseCardWithUseContext } from "../_demos/date-style";
import { RELEASES, type Release } from "../_lib/fixtures";

/**
 * use-context demo wiring (Server Component).
 *
 * It renders the client provider and gives it three children. The two cards
 * are Client Components. ServerReleaseLine is a Server Component: it renders
 * here, on the server, and reaches the provider as finished output.
 */
export function DateStyleDemo() {
  const release = RELEASES[0];

  return (
    <Boundary kind="client" label="<DateStyleProvider> (client)">
      <DateStyleProvider>
        <Boundary kind="server" label="<ServerReleaseLine> (server)">
          <ServerReleaseLine release={release} />
        </Boundary>
        <div className="grid gap-5 sm:grid-cols-2">
          <Boundary kind="client" label="<ReleaseCardWithUse>">
            <ReleaseCardWithUse release={release} />
          </Boundary>
          <Boundary kind="client" label="<ReleaseCardWithUseContext>">
            <ReleaseCardWithUseContext release={release} />
          </Boundary>
        </div>
      </DateStyleProvider>
    </Boundary>
  );
}

/** Can't read DateStyleContext: Server Components have no way to read context. */
function ServerReleaseLine({ release }: { release: Release }) {
  return (
    <p className="text-sm text-ink-2">
      Latest release: {release.version}, published <time dateTime={release.date}>{release.date}</time>. A Server
      Component rendered this line. It can’t read the context, so it keeps the ISO date whichever style you pick.
    </p>
  );
}
