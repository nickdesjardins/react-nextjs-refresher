import { Suspense } from "react";
import { Boundary } from "@/components/lesson/boundary";
import { Tabs } from "../_demos/tabs";
import { ChangelogPanel, DownloadsPanel, ReadmePanel } from "./package-panels";
import { PanelSkeleton } from "./panel-skeleton";

/**
 * Composition demo wiring (Server Component).
 *
 * The client <Tabs> receives its panels as props. Each panel is an async
 * Server Component in its own <Suspense> boundary: the server renders all
 * three and streams each one in when its query returns. Tabs only decides
 * which one is visible.
 */
export function PackageTabsDemo() {
  return (
    <Boundary kind="client" label="<Tabs> (client)">
      <Tabs
        label="Package tidepool"
        items={[
          {
            id: "readme",
            label: "Readme",
            panel: (
              <Boundary kind="server" label="<ReadmePanel> (server)">
                <Suspense fallback={<PanelSkeleton label="Loading the readme" lines={5} />}>
                  <ReadmePanel />
                </Suspense>
              </Boundary>
            ),
          },
          {
            id: "changelog",
            label: "Changelog",
            panel: (
              <Boundary kind="server" label="<ChangelogPanel> (server)">
                <Suspense fallback={<PanelSkeleton label="Loading the changelog" lines={6} />}>
                  <ChangelogPanel />
                </Suspense>
              </Boundary>
            ),
          },
          {
            id: "downloads",
            label: "Downloads",
            panel: (
              <Boundary kind="server" label="<DownloadsPanel> (server)">
                <Suspense fallback={<PanelSkeleton label="Loading downloads" lines={4} />}>
                  <DownloadsPanel />
                </Suspense>
              </Boundary>
            ),
          },
        ]}
      />
    </Boundary>
  );
}
