"use client";

import { use } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { TemperatureReading, TreeNode } from "../_components/tree-node";
import { UnitsContext } from "./units-context";

/**
 * The leaf of the context version in /concurrent#context.
 *
 * It is the only component on its path that needs the units, so it is the
 * only one that reads the context, and the only one that has to be a Client
 * Component. The Server Components that render it (../_components/weather-panel.tsx)
 * pass a temperature and nothing about units.
 *
 * `use(UnitsContext)` returns the value of the nearest <UnitsContext value>
 * above. `useContext(UnitsContext)` would return the same value; `use` can
 * also be called inside conditions.
 */
export function Temperature({ celsius }: { celsius: number }) {
  const units = use(UnitsContext);

  return (
    <TreeNode
      name="Temperature"
      kind="client"
      props={[{ name: "celsius" }]}
      note={
        <>
          Reads <code className="inline-code">use(UnitsContext)</code>
        </>
      }
      counter={<CommitCounter />}
    >
      <TemperatureReading celsius={celsius} units={units} />
    </TreeNode>
  );
}
