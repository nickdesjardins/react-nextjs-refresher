/**
 * "Where would this file be served?" A pure model of the App Router's
 * file-system routing rules, as the Next.js docs describe them
 * (getting-started/project-structure.md and the file-conventions pages).
 *
 * - A folder is a URL segment. A segment becomes public once it holds a page
 *   or route file. Other files in it are never served.
 * - (group) folders are left out of the URL.
 * - _private folders opt themselves and every folder inside them out of routing.
 * - @slot folders are parallel routes: the parent layout renders them as a
 *   prop, and they add no segment to the URL.
 * - (.)x, (..)x, (..)(..)x and (...)x intercept another route. The markers
 *   count route segments, not folders, so a @slot folder doesn't count.
 * - [x], [...x] and [[...x]] are dynamic segments.
 * - Metadata files (favicon.ico, robots, sitemap, icons) have their own rules.
 *
 * Plain module with no React or Next.js imports: the client demos on
 * /architecture and the unit tests both import it.
 */

export type InterceptMarker = "(.)" | "(..)" | "(..)(..)" | "(...)";

/** Longest first, because "(..)(..)photo" also starts with "(..)". */
const INTERCEPT_MARKERS: readonly InterceptMarker[] = ["(..)(..)", "(...)", "(..)", "(.)"];

/** How many route segments each marker steps up from the folder it sits in. */
const MARKER_LEVELS: Record<InterceptMarker, number | "root"> = {
  "(.)": 0,
  "(..)": 1,
  "(..)(..)": 2,
  "(...)": "root",
};

const MARKER_PHRASE: Record<InterceptMarker, string> = {
  "(.)": "at the same level",
  "(..)": "one level up",
  "(..)(..)": "two levels up",
  "(...)": "from the root of app/",
};

export type FolderKind =
  | "segment"
  | "dynamic"
  | "catch-all"
  | "optional-catch-all"
  | "group"
  | "private"
  | "slot"
  | "intercept";

export type FolderInfo =
  | { kind: "segment"; urlName: string; escaped: boolean }
  | { kind: "dynamic" | "catch-all" | "optional-catch-all"; param: string }
  | { kind: "group" }
  | { kind: "private" }
  | { kind: "slot"; slot: string }
  | { kind: "intercept"; marker: InterceptMarker; target: string }
  | { kind: "invalid"; why: string };

/** What a single folder name means to the router. */
export function classifyFolder(name: string): FolderInfo {
  // Intercept markers first: like route groups, they start with "(".
  for (const marker of INTERCEPT_MARKERS) {
    if (name.startsWith(marker)) {
      const target = name.slice(marker.length);
      if (target === "") {
        return { kind: "invalid", why: `${marker} needs a folder name after it, as in ${marker}photo.` };
      }
      return { kind: "intercept", marker, target };
    }
  }
  if (name.length > 2 && name.startsWith("(") && name.endsWith(")")) return { kind: "group" };
  if (name.startsWith("_")) return { kind: "private" };
  if (name.length > 1 && name.startsWith("@")) return { kind: "slot", slot: name.slice(1) };

  const optional = bracketed(name, "[[...", "]]");
  if (optional) return { kind: "optional-catch-all", param: optional };
  const catchAll = bracketed(name, "[...", "]");
  if (catchAll) return { kind: "catch-all", param: catchAll };
  const dynamic = bracketed(name, "[", "]");
  if (dynamic) return { kind: "dynamic", param: dynamic };

  // %5F is an encoded underscore: the documented way to get a URL segment
  // that starts with "_" without making the folder private.
  if (name.toLowerCase().startsWith("%5f")) return { kind: "segment", urlName: `_${name.slice(3)}`, escaped: true };
  return { kind: "segment", urlName: name, escaped: false };
}

function bracketed(name: string, open: string, close: string): string | null {
  if (!name.startsWith(open) || !name.endsWith(close)) return null;
  const inner = name.slice(open.length, name.length - close.length);
  return inner !== "" && !inner.includes("[") && !inner.includes("]") ? inner : null;
}

export type PartRole = FolderKind | "root" | "ignored" | "file";

export const ROLE_LABEL: Record<PartRole, string> = {
  root: "App root",
  segment: "Segment",
  dynamic: "Dynamic segment",
  "catch-all": "Catch-all segment",
  "optional-catch-all": "Optional catch-all",
  group: "Route group",
  private: "Private folder",
  slot: "Slot",
  intercept: "Intercepting folder",
  ignored: "Inside a private folder",
  file: "File",
};

export type PathPart = {
  name: string;
  role: PartRole;
  /** What this part adds to the URL, e.g. "/hooks"; null when it adds nothing. */
  adds: string | null;
  /** One plain sentence about this part. */
  note: string;
};

export type RouteStatus =
  | "page"
  | "route"
  | "metadata"
  | "slot"
  | "intercepting"
  | "folder"
  | "not-routable"
  | "invalid";

export type NotRoutableReason = "private-folder" | "special-file" | "not-a-route-file";

export type RouteResolution = {
  status: RouteStatus;
  /**
   * page, route and metadata: the public URL. slot: the URL the slot renders at.
   * intercepting: the URL it intercepts (null when the resolver can't tell).
   * folder: the URL the segment maps to. Otherwise null.
   */
  url: string | null;
  headline: string;
  explanation: string;
  parts: PathPart[];
  /** Extra facts worth showing, e.g. that a route group was left out of the URL. */
  notes: string[];
  reason?: NotRoutableReason;
};

/** Extensions Next.js accepts for page and route files by default (the pageExtensions setting). */
const CODE_EXTENSIONS = [".tsx", ".ts", ".jsx", ".js"];

const SPECIAL_FILES: Record<string, string> = {
  layout: "a layout: it wraps every page below it and stays mounted while you move between them",
  template: "a template: it wraps the pages below it like a layout, but remounts when navigation changes the segment directly below it",
  loading: "loading UI: Next.js wraps the segment in Suspense and shows this file as the fallback",
  error: "the error boundary for its segment, and it must be a Client Component",
  "global-error": "the error boundary that replaces the root layout when an error reaches it",
  "not-found": "the UI for notFound() calls in its segment",
  "global-not-found": "an experimental full-document 404 page for URLs that match no route",
  default: "the fallback a parallel route slot renders when nothing in it matches the URL after a full page load",
};

/**
 * The image types each metadata image file accepts, as Next.js matches them
 * (node_modules/next/dist/lib/metadata/is-metadata-route.js). Any of them can
 * also be generated from a .tsx, .ts, .jsx or .js file.
 */
const METADATA_IMAGE_EXTENSIONS: Record<string, readonly string[]> = {
  icon: [".ico", ".jpg", ".jpeg", ".png", ".svg"],
  "apple-icon": [".jpg", ".jpeg", ".png"],
  "opengraph-image": [".jpg", ".jpeg", ".png", ".gif"],
  "twitter-image": [".jpg", ".jpeg", ".png", ".gif"],
};

/** A file name with an extension, e.g. "page.tsx". "[...slug]" and "(.)photo" are folders. */
const FILE_NAME = /\.[A-Za-z0-9]+$/;

function toUrl(segments: readonly string[]): string {
  return `/${segments.join("/")}`;
}

function invalid(explanation: string, parts: PathPart[] = []): RouteResolution {
  return { status: "invalid", url: null, headline: "Not a path under app/", explanation, parts, notes: [] };
}

function metadataFile(
  fileName: string,
  base: string,
  ext: string,
  atAppRoot: boolean,
  segmentUrl: string,
): { url: string | null; explanation: string } | null {
  if (base === "favicon" && ext === ".ico") {
    return atAppRoot
      ? {
          url: "/favicon.ico",
          explanation:
            "favicon.ico is a metadata file. Next.js serves it at /favicon.ico and adds the icon link to the <head> of every page.",
        }
      : { url: null, explanation: "favicon.ico is a metadata file, but it only works directly inside app/." };
  }
  if (base === "robots" && [".txt", ".ts", ".js"].includes(ext)) {
    return atAppRoot
      ? { url: "/robots.txt", explanation: `${fileName} is a metadata file. Next.js serves it at /robots.txt for crawlers.` }
      : { url: null, explanation: `${fileName} is a metadata file, but it only works directly inside app/.` };
  }
  if (base === "sitemap" && [".xml", ".ts", ".js"].includes(ext)) {
    const url = segmentUrl === "/" ? "/sitemap.xml" : `${segmentUrl}/sitemap.xml`;
    return { url, explanation: `${fileName} is a metadata file. Next.js serves it at ${url}.` };
  }
  // Own keys only: a file named constructor.tsx must not match Object.prototype.
  if (
    Object.hasOwn(METADATA_IMAGE_EXTENSIONS, base) &&
    [...METADATA_IMAGE_EXTENSIONS[base], ...CODE_EXTENSIONS].includes(ext)
  ) {
    return {
      url: null,
      explanation: `${fileName} is a metadata file. Next.js serves the image and adds the matching tags to <head>.`,
    };
  }
  if (base === "manifest" && [".json", ".webmanifest", ".ts", ".js"].includes(ext)) {
    return atAppRoot
      ? { url: null, explanation: `${fileName} is a web app manifest, a metadata file that Next.js serves and links from <head>.` }
      : { url: null, explanation: `${fileName} is a metadata file, but it only works directly inside app/.` };
  }
  return null;
}

/**
 * Resolves a path such as "app/(lessons)/hooks/page.tsx" to the URL it serves,
 * or explains why it serves none. End a path with "/" to resolve a folder.
 */
export function resolveRoute(input: string): RouteResolution {
  const notes: string[] = [];
  let path = input.trim().replace(/\\/g, "/").replace(/\/{2,}/g, "/");
  if (path.startsWith("./")) path = path.slice(2);
  if (path.startsWith("/")) path = path.slice(1);
  if (path === "src/app" || path.startsWith("src/app/")) {
    path = path.slice("src/".length);
    notes.push("The optional src/ folder doesn’t change any URL.");
  }
  if (path === "") return invalid("Type a path that starts with app/, for example app/blog/page.tsx.");
  if (path !== "app" && !path.startsWith("app/")) {
    return invalid("Routes live in the app folder, so the path has to start with app/.");
  }

  const names = path.split("/").filter((name) => name !== "");
  if (names.some((name) => name === "." || name === "..")) {
    return invalid("Write the path without . or .. parts.");
  }
  const last = names[names.length - 1];
  const isFile = !path.endsWith("/") && names.length > 1 && FILE_NAME.test(last);
  const folderNames = isFile ? names.slice(1, -1) : names.slice(1);

  const parts: PathPart[] = [{ name: "app", role: "root", adds: "/", note: "The root of every route." }];
  const segments: string[] = [];
  // One entry per folder that is a segment or a route group, for the (..) check below.
  const levels: Array<"segment" | "group"> = [];
  let privateFolder: string | null = null;
  let slot: { name: string; owner: string } | null = null;
  let intercept: { folder: string; from: string; ambiguous: boolean } | null = null;

  for (let index = 0; index < folderNames.length; index++) {
    const name = folderNames[index];
    if (privateFolder) {
      parts.push({ name, role: "ignored", adds: null, note: "Inside a private folder, so the router never sees it." });
      continue;
    }
    const info = classifyFolder(name);
    switch (info.kind) {
      case "invalid":
        return invalid(info.why, parts);
      case "private":
        privateFolder = name;
        parts.push({ name, role: "private", adds: null, note: "Opts itself and everything inside it out of routing." });
        break;
      case "group":
        levels.push("group");
        notes.push(`${name} is left out of the URL.`);
        parts.push({ name, role: "group", adds: null, note: "Left out of the URL." });
        break;
      case "slot":
        // The layout in the folder that contains the slot renders it.
        slot ??= { name: info.slot, owner: index === 0 ? "app" : folderNames[index - 1] };
        parts.push({
          name,
          role: "slot",
          adds: null,
          note: `The parent layout renders it as the ${info.slot} prop. It adds no URL segment.`,
        });
        break;
      case "intercept": {
        if (intercept) return invalid("This resolver handles one intercepting folder per path.", parts);
        const step = MARKER_LEVELS[info.marker];
        let base: string[];
        let ambiguous = false;
        if (step === "root") {
          base = [];
        } else if (step === 0) {
          base = [...segments];
        } else {
          if (segments.length < step) {
            return invalid(
              `${info.marker} steps up ${step} segment${step === 1 ? "" : "s"}, but ${name} has only ${segments.length} above it.`,
              parts,
            );
          }
          // The docs count route segments for (..) and don't say whether a
          // route group in between counts. If one does, don't guess a target.
          ambiguous = levels.slice(-step).includes("group");
          base = segments.slice(0, segments.length - step);
        }
        intercept = { folder: name, from: toUrl(segments), ambiguous };
        segments.splice(0, segments.length, ...base, info.target);
        levels.push("segment");
        parts.push({
          name,
          role: "intercept",
          adds: null,
          note: `Intercepts the ${info.target} segment ${MARKER_PHRASE[info.marker]}.`,
        });
        break;
      }
      case "dynamic":
      case "catch-all":
      case "optional-catch-all": {
        segments.push(name);
        levels.push("segment");
        const note =
          info.kind === "dynamic"
            ? `Matches any one value and passes it as params.${info.param}.`
            : info.kind === "catch-all"
              ? `Matches one or more segments. params.${info.param} is an array.`
              : `Matches zero or more segments. params.${info.param} is an array, or undefined when there are none.`;
        parts.push({ name, role: info.kind, adds: `/${name}`, note });
        break;
      }
      case "segment":
        segments.push(info.urlName);
        levels.push("segment");
        parts.push({
          name,
          role: "segment",
          adds: `/${info.urlName}`,
          note: info.escaped
            ? `%5F stands for an underscore, so this segment is ${info.urlName} in the URL.`
            : "Adds its name to the URL.",
        });
        break;
    }
  }

  const url = toUrl(segments);

  if (privateFolder) {
    if (isFile) parts.push({ name: last, role: "ignored", adds: null, note: "Inside a private folder, so the router never sees it." });
    return {
      status: "not-routable",
      reason: "private-folder",
      url: null,
      headline: "No URL: inside a private folder",
      explanation: `${privateFolder} is a private folder. It and every folder inside it are left out of routing, so nothing in here gets a URL. That makes it a safe place for components, helpers and tests.`,
      parts,
      notes,
    };
  }

  if (!isFile) {
    const lastPart = parts[parts.length - 1];
    let explanation: string;
    if (lastPart.role === "root") {
      explanation = "app/ is the root of the App Router. It maps to /, which app/page.tsx serves.";
    } else if (lastPart.role === "group") {
      explanation = `A route group. The pages inside it are served as if the folder weren’t there, starting at ${url}.`;
    } else if (lastPart.role === "slot" && slot) {
      explanation = `A slot. The layout in ${slot.owner}/ renders its pages as the ${slot.name} prop, and it adds no URL segment.`;
    } else if (lastPart.role === "intercept") {
      explanation = intercept?.ambiguous
        ? "An intercepting folder whose target depends on how route groups count, which the docs don’t say."
        : `An intercepting folder: the pages inside it stand in for ${url} during client-side navigation.`;
    } else {
      explanation = `A folder is a route segment. This one maps to ${url}, but nothing is served there until it holds a page.tsx or route.ts.`;
    }
    return { status: "folder", url, headline: "A folder, not a file", explanation, parts, notes };
  }

  const dot = last.lastIndexOf(".");
  const base = last.slice(0, dot);
  const ext = last.slice(dot).toLowerCase();
  const atAppRoot = folderNames.length === 0;

  const metadata = metadataFile(last, base, ext, atAppRoot, url);
  if (metadata) {
    parts.push({ name: last, role: "file", adds: null, note: "A metadata file." });
    return {
      status: "metadata",
      url: metadata.url,
      headline: metadata.url ? `Served at ${metadata.url}` : "Metadata file",
      explanation: metadata.explanation,
      parts,
      notes,
    };
  }

  const isCode = CODE_EXTENSIONS.includes(ext);

  if (isCode && base === "page") {
    parts.push({ name: last, role: "file", adds: null, note: "Makes the segment public." });
    if (intercept) {
      const inSlot = slot ? ` Here it renders in the @${slot.name} slot.` : "";
      if (intercept.ambiguous) {
        return {
          status: "intercepting",
          url: null,
          headline: "Intercepting route, target unclear",
          explanation: `${intercept.folder} steps up past a route group. The docs count route segments for these markers but don’t say whether a route group counts, so this resolver doesn’t guess the target.`,
          parts,
          notes,
        };
      }
      return {
        status: "intercepting",
        url,
        headline: `Intercepts ${url}`,
        explanation: `${intercept.folder} intercepts ${url}. During a client-side navigation from inside ${intercept.from}, this page renders in the current layout instead of the real one, and the address bar shows ${url}. A refresh or a shared link loads the real page.${inSlot}`,
        parts,
        notes,
      };
    }
    if (slot) {
      return {
        status: "slot",
        url,
        headline: `Rendered in the @${slot.name} slot`,
        explanation: `This page fills the @${slot.name} slot: the layout in ${slot.owner}/ receives it as the ${slot.name} prop and renders it next to its children while the URL is ${url}. A slot adds no URL segment, so the page can’t be visited on its own.`,
        parts,
        notes,
      };
    }
    const dynamicNote = url.includes("[") ? " The bracketed parts match values from the URL, which the page reads from params." : "";
    return {
      status: "page",
      url,
      headline: `Served at ${url}`,
      explanation: `${last} makes this segment public, so a request for ${url} renders it.${dynamicNote}`,
      parts,
      notes,
    };
  }

  if (isCode && base === "route") {
    parts.push({ name: last, role: "file", adds: null, note: "Makes the segment an HTTP endpoint." });
    return {
      status: "route",
      url,
      headline: `Route handler at ${url}`,
      explanation: `${last} answers HTTP requests to ${url} (GET, POST and the other methods) with a Response instead of a page. It can’t share a folder with page.tsx.`,
      parts,
      notes,
    };
  }

  if (isCode && Object.hasOwn(SPECIAL_FILES, base)) {
    const rootNotFound = base === "not-found" && atAppRoot ? " At the root, it also handles URLs that match no route." : "";
    parts.push({ name: last, role: "file", adds: null, note: "A special file with no URL of its own." });
    return {
      status: "not-routable",
      reason: "special-file",
      url: null,
      headline: "No URL: a special file",
      explanation: `${last} is ${SPECIAL_FILES[base]}. Special files shape the pages around them but have no URL of their own.${rootNotFound}`,
      parts,
      notes,
    };
  }

  parts.push({ name: last, role: "file", adds: null, note: "Not a page or route file." });
  const explanation =
    !isCode && (base === "page" || base === "route")
      ? `With the default pageExtensions setting, only .tsx, .ts, .jsx and .js files can be pages or route handlers, so ${last} gets no URL.`
      : `${last} isn’t a page or route file, so it never gets a URL. It’s safe to keep it here: even in a public segment, only the content that page and route files return is sent to the client.`;
  return {
    status: "not-routable",
    reason: "not-a-route-file",
    url: null,
    headline: "No URL: not a page or route file",
    explanation,
    parts,
    notes,
  };
}
