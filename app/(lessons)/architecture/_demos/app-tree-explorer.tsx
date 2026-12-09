"use client";

import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { cx } from "@/lib/cx";
import {
  APP_TREE,
  KIND_LABEL,
  baseName,
  buildTree,
  isFolderKind,
  isRendered,
  layoutChain,
  parentPath,
  type TreeItem,
  type TreeNode,
  type TreeNodeKind,
} from "../_lib/app-tree";
import { resolveRoute } from "../_lib/resolve-route";

/**
 * Live demo for /architecture#folders-are-routes: an explorer of this app's
 * real app/ folder.
 *
 * Client Component, because the selection and the URL switch are local UI
 * state. Everything it shows is computed from two plain modules:
 * - ../_lib/app-tree.ts: the hand-written tree, checked against the disk by a test
 * - ../_lib/resolve-route.ts: the routing rules, shared with the #organizing demo
 */

const TREE = buildTree(APP_TREE);
const START_PATH = "app/(lessons)/architecture/page.tsx";

const KIND_HINT: Partial<Record<TreeNodeKind, string>> = {
  group: "route group",
  private: "private",
  slot: "slot",
  intercept: "intercepting",
  dynamic: "dynamic",
  layout: "layout",
  special: "special file",
  metadata: "metadata",
};

export function AppTreeExplorer() {
  const [selectedPath, setSelectedPath] = useState(START_PATH);
  const [showUrls, setShowUrls] = useState(false);
  const selected = APP_TREE.find((node) => node.path === selectedPath) ?? APP_TREE[0];

  return (
    // grid-cols-1 is minmax(0, 1fr): a long URL in the details wraps instead of widening the page on a phone.
    <div className="grid grid-cols-1 gap-4">
      <Switch
        label="Show the URL next to each page"
        checked={showUrls}
        onChange={(event) => setShowUrls(event.target.checked)}
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]">
        <div className="grid content-start gap-2">
          {/* relative: the sr-only path spans position against this box, so they scroll and clip with it. */}
          <div className="relative max-h-136 overflow-auto rounded-lg border border-rule bg-paper p-2">
            <TreeLevel items={TREE} selectedPath={selectedPath} showUrls={showUrls} onSelect={setSelectedPath} />
          </div>
          <p className="text-sm text-ink-3">Every route file is listed. Private folders are shown for this page only.</p>
        </div>
        <NodeDetails node={selected} />
      </div>
    </div>
  );
}

type TreeLevelProps = {
  items: TreeItem[];
  selectedPath: string;
  showUrls: boolean;
  onSelect: (path: string) => void;
  nested?: boolean;
};

function TreeLevel({ items, selectedPath, showUrls, onSelect, nested = false }: TreeLevelProps) {
  return (
    <ul className={cx("grid gap-px", nested && "ml-2 border-l border-rule pl-2")}>
      {items.map(({ node, children }) => {
        const selected = node.path === selectedPath;
        const parent = parentPath(node.path);
        const hint = KIND_HINT[node.kind];
        return (
          <li key={node.path}>
            <div className="flex flex-wrap items-baseline gap-x-2">
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => onSelect(node.path)}
                className={cx(
                  "rounded px-1.5 py-0.5 text-left font-mono text-[0.82rem] leading-snug",
                  selected ? "bg-sunken font-bold text-ink" : "text-ink-2 hover:bg-sunken hover:text-ink",
                )}
              >
                {/* The full path keeps every button's name unique ("page.tsx" appears many times). */}
                {parent ? <span className="sr-only">{parent}/</span> : null}
                {baseName(node.path)}
                {isFolderKind(node.kind) ? "/" : ""}
              </button>
              {hint ? <span className="text-xs text-ink-3">{hint}</span> : null}
              {showUrls && node.url ? <code className="font-mono text-xs text-ink">{node.url}</code> : null}
            </div>
            {children.length > 0 ? (
              <TreeLevel items={children} selectedPath={selectedPath} showUrls={showUrls} onSelect={onSelect} nested />
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}

function NodeDetails({ node }: { node: TreeNode }) {
  const folder = isFolderKind(node.kind);
  const resolution = resolveRoute(folder ? `${node.path}/` : node.path);
  const insidePrivate = node.path.split("/").some((name) => name.startsWith("_"));
  const showChain = !insidePrivate && (folder || isRendered(node));
  const chain = showChain ? layoutChain(node.path) : [];

  return (
    <div className="grid grid-cols-1 content-start gap-4 break-words rounded-lg border border-rule bg-paper p-4">
      <div>
        <p className="text-sm text-ink-3">{KIND_LABEL[node.kind]}</p>
        <p className="break-all font-mono text-[0.9rem] font-bold text-ink">
          {node.path}
          {folder ? "/" : ""}
        </p>
        <p className="mt-1 text-ink-2">{node.role}</p>
      </div>

      <div>
        <p className="text-sm font-bold text-ink">URL</p>
        <output aria-label="URL of the selection" className="block font-semibold text-ink">
          {resolution.headline}
        </output>
        <p className="mt-1 text-sm text-ink-2">{resolution.explanation}</p>
      </div>

      {showChain ? (
        <div>
          <p className="text-sm font-bold text-ink">
            {folder ? "Layouts around everything in this folder" : "Layouts that wrap it, outermost first"}
          </p>
          {chain.length === 0 ? (
            <p className="mt-1 text-sm text-ink-2">
              None. The root layout is the outermost component: it renders <code className="inline-code">{"<html>"}</code>{" "}
              and <code className="inline-code">{"<body>"}</code> itself.
            </p>
          ) : (
            <ol aria-label="Layout chain" className="mt-1 grid gap-1 font-mono text-[0.82rem]">
              {chain.map((layout, index) => (
                <li key={layout} className="break-all text-ink-2" style={{ paddingLeft: `${index * 0.85}rem` }}>
                  {layout}
                </li>
              ))}
              {folder ? null : (
                <li className="break-all font-bold text-ink" style={{ paddingLeft: `${chain.length * 0.85}rem` }}>
                  {baseName(node.path)} (the selection)
                </li>
              )}
            </ol>
          )}
        </div>
      ) : null}
    </div>
  );
}
