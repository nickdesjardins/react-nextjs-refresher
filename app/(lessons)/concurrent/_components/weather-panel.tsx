import { Temperature } from "../_demos/temperature";
import { TreeNode } from "./tree-node";

/**
 * The context version of the tree in /concurrent#context, as Server Components.
 *
 * Neither component takes a `units` prop: the value travels through context
 * from the provider in ../_demos/weather-dashboard.tsx straight to
 * <Temperature>. The lesson renders <ServerSidebar /> and passes the result to
 * that Client Component as a prop, so this whole tree renders on the server
 * and reaches the browser as finished output. There are no render counters
 * here because these components never render in the browser.
 */
export function ServerSidebar() {
  return (
    <TreeNode name="Sidebar" kind="server" note="Renders on the server, never in the browser">
      <ServerWeatherCard />
    </TreeNode>
  );
}

function ServerWeatherCard() {
  return (
    <TreeNode name="WeatherCard" kind="server" note="Lisbon, sunny">
      <Temperature celsius={21} />
    </TreeNode>
  );
}
