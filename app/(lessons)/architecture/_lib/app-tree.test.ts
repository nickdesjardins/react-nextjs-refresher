// @vitest-environment node
import { existsSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  APP_TREE,
  ROUTING_LAB_PATHS,
  baseName,
  buildTree,
  isFolderKind,
  layoutChain,
  parentPath,
  type TreeNode,
} from "./app-tree";
import { classifyFolder, resolveRoute } from "./resolve-route";

// This file sits in app/(lessons)/architecture/_lib/, four levels below the repo root.
const REPO_ROOT = fileURLToPath(new URL("../../../../", import.meta.url));
const missingOnDisk = (paths: readonly string[]) => paths.filter((path) => !existsSync(join(REPO_ROOT, path)));

/** File names Next.js gives a role in a segment. Test files such as error.test.tsx don't match. */
const ROUTE_FILE = /^(page|layout|template|loading|error|global-error|not-found|global-not-found|default|route)\.(tsx|ts|jsx|js)$/;

/** Every route file under `dir`, skipping private folders, which the router never reads. */
function routeFilesOnDisk(dir: string): string[] {
  return readdirSync(join(REPO_ROOT, dir)).flatMap((name) => {
    const path = `${dir}/${name}`;
    if (statSync(join(REPO_ROOT, path)).isDirectory()) return name.startsWith("_") ? [] : routeFilesOnDisk(path);
    return ROUTE_FILE.test(name) ? [path] : [];
  });
}

describe("APP_TREE on disk", () => {
  it("lists only foundation and module paths that exist", () => {
    const ownPaths = APP_TREE.map((node) => node.path).filter((path) => !ROUTING_LAB_PATHS.includes(path));
    expect(missingOnDisk(ownPaths)).toEqual([]);
  });

  // The routing lab's files belong to /architecture/routing. If this fails,
  // a route there was moved or removed: update the list and lesson 1's text.
  it("lists routing lab paths that exist", () => {
    expect(missingOnDisk(ROUTING_LAB_PATHS)).toEqual([]);
  });

  // The explorer says it shows every route, so a route file added anywhere
  // in app/ (outside private folders) must be added to APP_TREE too.
  it("lists every route file on disk outside private folders", () => {
    const listed = new Set(APP_TREE.map((node) => node.path));
    expect(routeFilesOnDisk("app").filter((path) => !listed.has(path))).toEqual([]);
  });
});

describe("APP_TREE shape", () => {
  it("has unique paths, and every node's parent folder is listed", () => {
    const paths = APP_TREE.map((node) => node.path);
    expect(new Set(paths).size).toBe(paths.length);
    for (const path of paths) {
      const parent = parentPath(path);
      if (parent !== null) expect(paths, `parent of ${path}`).toContain(parent);
    }
    for (const path of ROUTING_LAB_PATHS) expect(paths).toContain(path);
  });

  it("gives every folder the kind its name implies", () => {
    const expected: Record<string, TreeNode["kind"]> = {
      segment: "folder",
      dynamic: "dynamic",
      "catch-all": "dynamic",
      "optional-catch-all": "dynamic",
      group: "group",
      private: "private",
      slot: "slot",
      intercept: "intercept",
    };
    for (const node of APP_TREE.filter((candidate) => isFolderKind(candidate.kind) && candidate.path !== "app")) {
      expect(node.kind, node.path).toBe(expected[classifyFolder(baseName(node.path)).kind]);
    }
  });

  it("agrees with resolveRoute on the URL of every listed path", () => {
    for (const node of APP_TREE) {
      const result = resolveRoute(isFolderKind(node.kind) ? `${node.path}/` : node.path);
      const publicUrl = ["page", "route", "metadata"].includes(result.status) ? result.url : null;
      expect(publicUrl, node.path).toBe(node.url);
    }
    // Slot and intercepting pages are page files that own no URL.
    expect(resolveRoute("app/(lessons)/architecture/routing/gallery/@modal/page.tsx").status).toBe("slot");
    expect(resolveRoute("app/(lessons)/architecture/routing/gallery/@modal/(.)photo/[id]/page.tsx").status).toBe(
      "intercepting",
    );
  });

  it("nests the list under a single app root", () => {
    const roots = buildTree();
    expect(roots).toHaveLength(1);
    expect(roots[0].node.path).toBe("app");
    expect(roots[0].children.map((item) => baseName(item.node.path))).toContain("(lessons)");
  });
});

describe("layoutChain", () => {
  it("lists the layouts around a page, outermost first", () => {
    expect(layoutChain("app/page.tsx")).toEqual(["app/layout.tsx"]);
    expect(layoutChain("app/(lessons)/hooks/page.tsx")).toEqual(["app/layout.tsx", "app/(lessons)/layout.tsx"]);
  });

  it("adds a nested layout to the chain of every page below it", () => {
    expect(layoutChain("app/(lessons)/architecture/navigation/playground/messages/[id]/page.tsx")).toEqual([
      "app/layout.tsx",
      "app/(lessons)/layout.tsx",
      "app/(lessons)/architecture/navigation/playground/layout.tsx",
    ]);
  });

  it("includes the layout that renders a slot", () => {
    expect(layoutChain("app/(lessons)/architecture/routing/gallery/@modal/(.)photo/[id]/page.tsx")).toEqual([
      "app/layout.tsx",
      "app/(lessons)/layout.tsx",
      "app/(lessons)/architecture/routing/gallery/layout.tsx",
    ]);
  });

  it("never lists a layout as wrapping itself", () => {
    expect(layoutChain("app/layout.tsx")).toEqual([]);
    expect(layoutChain("app/(lessons)/layout.tsx")).toEqual(["app/layout.tsx"]);
  });
});
