/**
 * How a segment's special files wrap its page, for the segment builder demo
 * in /architecture#special-files.
 *
 * The order comes from node_modules/next/dist/docs/app/getting-started/
 * project-structure.md ("Component hierarchy"): layout, template, error
 * (a React error boundary), loading (a Suspense boundary), not-found (a
 * boundary for "not found" UI), then the page. A boundary only handles what
 * renders inside it, so error.tsx can't catch its own layout's errors
 * (file-conventions/error.md). route.ts takes no part: route handlers don't
 * participate in layouts (getting-started/route-handlers.md).
 */

export type NestingFile = "layout" | "template" | "error" | "loading" | "not-found";

export const NESTING_ORDER: readonly NestingFile[] = ["layout", "template", "error", "loading", "not-found"];

export type SegmentFiles = Record<NestingFile, boolean>;

export type Leaf = "page" | "route";

export type SegmentEvent = "render" | "suspend" | "page-throws" | "not-found" | "layout-throws";

export type LayerId = NestingFile | Leaf;

export type Layer = {
  id: LayerId;
  file: string;
  /** What Next.js builds from the file. */
  what: string;
  role: string;
  /** error.tsx must be a Client Component. The others are Server Components unless you opt in. */
  alwaysClient: boolean;
};

const LAYERS: Record<LayerId, Omit<Layer, "id">> = {
  layout: {
    file: "layout.tsx",
    what: "Layout",
    role: "Shared UI. It stays mounted while you move between the pages below it.",
    alwaysClient: false,
  },
  template: {
    file: "template.tsx",
    what: "Template, given a new key on navigation",
    role: "Like a layout, but it remounts when navigation changes the segment directly below it, so state inside it resets.",
    alwaysClient: false,
  },
  error: {
    file: "error.tsx",
    what: "Error boundary",
    role: "Shows error.tsx when something inside it throws. It must be a Client Component.",
    alwaysClient: true,
  },
  loading: {
    file: "loading.tsx",
    what: "Suspense boundary",
    role: "Shows loading.tsx while anything inside it waits for data.",
    alwaysClient: false,
  },
  "not-found": {
    file: "not-found.tsx",
    what: "Not-found boundary",
    role: "Shows not-found.tsx when notFound() is called inside it.",
    alwaysClient: false,
  },
  page: { file: "page.tsx", what: "Page", role: "The UI unique to this URL.", alwaysClient: false },
  route: {
    file: "route.ts",
    what: "Route handler",
    role: "Answers HTTP methods such as GET and POST with a Response. Nothing wraps it.",
    alwaysClient: false,
  },
};

/** The layers Next.js builds for a segment, outermost first. */
export function layersFor(files: SegmentFiles, leaf: Leaf): Layer[] {
  if (leaf === "route") return [{ id: "route", ...LAYERS.route }];
  const wrappers = NESTING_ORDER.filter((file) => files[file]).map((id): Layer => ({ id, ...LAYERS[id] }));
  return [...wrappers, { id: "page", ...LAYERS.page }];
}

/** Who deals with an event: a layer of this segment, a parent segment, or nobody. */
export type Handler = LayerId | "parent" | "none";

export type Outcome = { handledBy: Handler; message: string };

export function outcomeFor(files: SegmentFiles, leaf: Leaf, event: SegmentEvent): Outcome {
  if (leaf === "route") {
    return {
      handledBy: "route",
      message:
        "route.ts answers the request with a Response. Layouts, templates and boundaries don’t wrap route handlers, so these states don’t apply.",
    };
  }
  switch (event) {
    case "render":
      return {
        handledBy: "page",
        message: "Nothing to catch. Each wrapper renders in order, and the page renders inside the innermost one.",
      };
    case "suspend":
      return files.loading
        ? {
            handledBy: "loading",
            message:
              "loading.tsx shows at once as the Suspense fallback, and everything outside the boundary stays on screen. The page streams in when its data is ready.",
          }
        : {
            handledBy: "parent",
            message:
              "This segment has no loading.tsx, so the nearest Suspense boundary above takes over: a parent segment’s loading.tsx, or a <Suspense> in a parent layout. Its fallback hides this segment’s layout too. With no boundary anywhere above uncached data, next build fails, because Cache Components expects that data inside Suspense, unless the route opts out with export const instant = false.",
          };
    case "page-throws":
      return files.error
        ? {
            handledBy: "error",
            message:
              "error.tsx replaces everything inside its boundary, page included, and everything outside it stays on screen. The retry() function it receives re-fetches and re-renders the segment.",
          }
        : {
            handledBy: "parent",
            message:
              "No error.tsx here, so the error bubbles up to the nearest error.tsx in a parent segment, and its fallback replaces this segment’s layout too. If no error.tsx catches it, global-error.tsx or the built-in error page replaces the whole document.",
          };
    case "not-found":
      return files["not-found"]
        ? {
            handledBy: "not-found",
            message:
              "not-found.tsx renders in place of the page, and everything outside its boundary stays on screen. Next.js also adds a noindex robots tag to the page.",
          }
        : {
            handledBy: "parent",
            message:
              "No not-found.tsx here, so Next.js renders the nearest one in a parent segment, up to app/not-found.tsx, and falls back to its built-in 404 UI if there is none.",
          };
    case "layout-throws":
      return files.layout
        ? {
            handledBy: "parent",
            message:
              "This segment’s error.tsx sits inside the layout, so it can’t catch the layout’s own errors. They go to the parent segment’s error boundary instead. For the root layout, that is global-error.tsx.",
          }
        : {
            handledBy: "none",
            message: "This segment has no layout.tsx. Turn it on to see where a layout’s errors go.",
          };
  }
}

/** The layers whose output the handler's fallback replaces: everything inside the handling boundary. */
export function replacedLayers(layers: readonly Layer[], handledBy: Handler): LayerId[] {
  if (handledBy === "parent") return layers.map((layer) => layer.id);
  const index = layers.findIndex((layer) => layer.id === handledBy);
  if (index === -1 || handledBy === "page" || handledBy === "route") return [];
  return layers.slice(index + 1).map((layer) => layer.id);
}
