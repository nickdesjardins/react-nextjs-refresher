"use client";

import { useId, useState, type ReactNode } from "react";
import { Switch } from "@/components/ui/switch";
import { cx } from "@/lib/cx";
import {
  NESTING_ORDER,
  layersFor,
  outcomeFor,
  replacedLayers,
  type Handler,
  type Layer,
  type LayerId,
  type Leaf,
  type NestingFile,
  type SegmentEvent,
  type SegmentFiles,
} from "../_lib/segment-files";

/**
 * Live demo for /architecture#special-files: pick which special files a
 * segment has, and see the component hierarchy Next.js builds from them.
 *
 * Client Component, because the toggles are local UI state. The nesting order
 * and the "who handles it" answers come from ../_lib/segment-files.ts, which
 * cites the Next.js docs and has its own tests. Nothing here runs a real
 * route: the routing lab (/architecture/routing#loading-and-errors) does.
 */

const FILE_NAMES: Record<NestingFile, string> = {
  layout: "layout.tsx",
  template: "template.tsx",
  error: "error.tsx",
  loading: "loading.tsx",
  "not-found": "not-found.tsx",
};

const EVENTS: { value: SegmentEvent; label: string }[] = [
  { value: "render", label: "It renders normally" },
  { value: "suspend", label: "page.tsx waits for data" },
  { value: "page-throws", label: "page.tsx throws an error" },
  { value: "not-found", label: "page.tsx calls notFound()" },
  { value: "layout-throws", label: "layout.tsx throws an error" },
];

const LEAVES: { value: Leaf; label: string }[] = [
  { value: "page", label: "page.tsx, the UI for the URL" },
  { value: "route", label: "route.ts, an HTTP handler" },
];

export function SegmentBuilder() {
  const leafName = useId();
  const eventName = useId();
  const [files, setFiles] = useState<SegmentFiles>({
    layout: true,
    template: false,
    error: true,
    loading: true,
    "not-found": false,
  });
  const [leaf, setLeaf] = useState<Leaf>("page");
  const [event, setEvent] = useState<SegmentEvent>("render");

  const layers = layersFor(files, leaf);
  const outcome = outcomeFor(files, leaf, event);
  const replaced = replacedLayers(layers, outcome.handledBy);
  const isRoute = leaf === "route";

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <fieldset className="grid content-start gap-2" disabled={isRoute}>
          <legend className="mb-1 text-sm font-bold text-ink">Files in this segment</legend>
          {NESTING_ORDER.map((file) => (
            <Switch
              key={file}
              label={<code className="font-mono">{FILE_NAMES[file]}</code>}
              checked={files[file]}
              onChange={(changeEvent) => {
                const checked = changeEvent.target.checked;
                setFiles((current) => ({ ...current, [file]: checked }));
              }}
            />
          ))}
        </fieldset>

        <fieldset className="grid content-start gap-2">
          <legend className="mb-1 text-sm font-bold text-ink">The segment answers with</legend>
          {LEAVES.map((option) => (
            <RadioOption
              key={option.value}
              name={leafName}
              checked={leaf === option.value}
              onChange={() => setLeaf(option.value)}
            >
              {option.label}
            </RadioOption>
          ))}
        </fieldset>

        <fieldset className="grid content-start gap-2" disabled={isRoute}>
          <legend className="mb-1 text-sm font-bold text-ink">What happens next</legend>
          {EVENTS.map((option) => (
            <RadioOption
              key={option.value}
              name={eventName}
              checked={event === option.value}
              onChange={() => setEvent(option.value)}
            >
              {option.label}
            </RadioOption>
          ))}
        </fieldset>
      </div>

      <div className="rounded-lg border border-rule bg-paper px-4 py-3">
        <p className="text-sm font-bold text-ink">Who handles it</p>
        <output aria-label="Who handles it" className="mt-1 block text-ink-2">
          {outcome.message}
        </output>
      </div>

      <div className="overflow-x-auto">
        <p className="mb-2 text-sm font-bold text-ink">The hierarchy Next.js builds, outermost first</p>
        {/* p-1 leaves room for the outline on the box that handles the event, which this scroll box would clip. */}
        <ul aria-label="Component hierarchy" className="min-w-0 p-1">
          <li>
            {isRoute ? (
              // Route handlers don't render inside any layout, so no parent box wraps route.ts.
              <LayerBox layer={layers[0]} handledBy={outcome.handledBy} replaced={replaced} />
            ) : (
              <Box
                title="Parent segments"
                what="Their layouts and boundaries"
                role="Everything here renders inside the parent segments, up to app/layout.tsx."
                handled={outcome.handledBy === "parent"}
                dashed
              >
                <LayerTree layers={layers} index={0} handledBy={outcome.handledBy} replaced={replaced} />
              </Box>
            )}
          </li>
        </ul>
      </div>
    </div>
  );
}

function RadioOption({
  name,
  checked,
  onChange,
  children,
}: {
  name: string;
  checked: boolean;
  onChange: () => void;
  children: ReactNode;
}) {
  return (
    <label className="flex cursor-pointer items-baseline gap-2 text-sm text-ink-2">
      <input type="radio" name={name} checked={checked} onChange={onChange} className="accent-current" />
      <span>{children}</span>
    </label>
  );
}

function LayerTree({
  layers,
  index,
  handledBy,
  replaced,
}: {
  layers: Layer[];
  index: number;
  handledBy: Handler;
  replaced: LayerId[];
}) {
  const layer = layers[index];
  if (!layer) return null;
  return (
    <ul className="mt-2.5">
      <li>
        <LayerBox layer={layer} handledBy={handledBy} replaced={replaced}>
          <LayerTree layers={layers} index={index + 1} handledBy={handledBy} replaced={replaced} />
        </LayerBox>
      </li>
    </ul>
  );
}

function LayerBox({
  layer,
  handledBy,
  replaced,
  children,
}: {
  layer: Layer | undefined;
  handledBy: Handler;
  replaced: LayerId[];
  children?: ReactNode;
}) {
  if (!layer) return null;
  return (
    <Box
      title={layer.file}
      what={layer.what}
      role={layer.role}
      handled={handledBy === layer.id && layer.id !== "page" && layer.id !== "route"}
      replaced={replaced.includes(layer.id)}
      client={layer.alwaysClient}
    >
      {children}
    </Box>
  );
}

function Box({
  title,
  what,
  role,
  handled = false,
  replaced = false,
  client = false,
  dashed = false,
  children,
}: {
  title: string;
  what: string;
  role: string;
  handled?: boolean;
  replaced?: boolean;
  client?: boolean;
  dashed?: boolean;
  children?: ReactNode;
}) {
  return (
    <div
      className={cx(
        "rounded-lg border-[1.5px] px-2.5 py-2 sm:px-3",
        client ? "border-dashed border-client bg-client-wash" : dashed ? "border-dashed border-rule-strong" : "border-rule-strong bg-surface",
        handled && "outline-2 outline-offset-2 outline-ink",
      )}
    >
      <div className={cx(replaced && "opacity-55")}>
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
          <code className="font-mono text-[0.85rem] font-bold text-ink">{title}</code>
          <span className="text-sm text-ink-2">{what}</span>
          {client ? <span className="text-xs font-semibold text-client-ink">Client Component</span> : null}
          {handled ? <strong className="text-xs text-ink">Handles it</strong> : null}
          {replaced ? <span className="text-xs font-semibold text-ink-3">Replaced by the fallback</span> : null}
        </p>
        <p className="text-[0.8rem] leading-snug text-ink-3">{role}</p>
      </div>
      {children}
    </div>
  );
}
