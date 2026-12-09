"use client";

import { useState, type ReactNode } from "react";
import { CommitCounter } from "@/components/demo/commit-counter";
import { Switch } from "@/components/ui/switch";
import { TemperatureReading, TreeNode } from "../_components/tree-node";
import type { Units } from "../_lib/units";
import { ChoiceGroup } from "./choice-group";
import { UnitsContext } from "./units-context";

type Approach = "props" | "context";

const APPROACHES = [
  { value: "props", label: "Prop drilling" },
  { value: "context", label: "Context" },
] as const;

/**
 * Live demo for /concurrent#context. <WeatherDashboard> owns the units, and
 * <Temperature>, three levels down, is the only component that displays them.
 *
 * - Prop drilling: every level below is a Client Component that receives
 *   `units`, and two of them only pass it on.
 * - Context: this component renders <UnitsContext value={units}> around
 *   `contextTree`, a tree of Server Components that the lesson rendered on the
 *   server (../_components/weather-panel.tsx). That is the same shape as a
 *   provider in a layout: a Client Component wrapping server-rendered children.
 *
 * Flipping the units re-renders this component either way. With context,
 * `contextTree` is the same element as before, so React skips it and only
 * re-renders the component that reads the context.
 */
export function WeatherDashboard({ contextTree }: { contextTree: ReactNode }) {
  const [approach, setApproach] = useState<Approach>("props");
  const [units, setUnits] = useState<Units>("celsius");

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
        <ChoiceGroup
          label="How the units reach Temperature"
          choices={APPROACHES}
          value={approach}
          onChange={setApproach}
        />
        <Switch
          label="Show Fahrenheit"
          checked={units === "fahrenheit"}
          onChange={(event) => setUnits(event.target.checked ? "fahrenheit" : "celsius")}
        />
      </div>

      <TreeNode
        name="WeatherDashboard"
        kind="client"
        note="Owns the units state and the controls above"
        counter={<CommitCounter />}
      >
        {approach === "props" ? (
          <DrilledSidebar units={units} />
        ) : (
          <UnitsContext value={units}>{contextTree}</UnitsContext>
        )}
      </TreeNode>
    </div>
  );
}

// The prop-drilling version. Sidebar and WeatherCard accept `units` only to
// hand it to their child, so they re-render every time it changes.

function DrilledSidebar({ units }: { units: Units }) {
  return (
    <TreeNode
      name="Sidebar"
      kind="client"
      props={[{ name: "units", passedThrough: true }]}
      counter={<CommitCounter />}
    >
      <DrilledWeatherCard units={units} />
    </TreeNode>
  );
}

function DrilledWeatherCard({ units }: { units: Units }) {
  return (
    <TreeNode
      name="WeatherCard"
      kind="client"
      props={[{ name: "units", passedThrough: true }]}
      note="Lisbon, sunny"
      counter={<CommitCounter />}
    >
      <DrilledTemperature celsius={21} units={units} />
    </TreeNode>
  );
}

function DrilledTemperature({ celsius, units }: { celsius: number; units: Units }) {
  return (
    <TreeNode
      name="Temperature"
      kind="client"
      props={[{ name: "celsius" }, { name: "units" }]}
      counter={<CommitCounter />}
    >
      <TemperatureReading celsius={celsius} units={units} />
    </TreeNode>
  );
}
