/**
 * This app's real app/ folder, written out by hand for the explorer in
 * /architecture#folders-are-routes.
 *
 * It lists every route file outside private folders (page, layout, loading,
 * error, not-found, default and the rest) with the folders that hold them,
 * the foundation files, and this page's own private folders with two of
 * their files. Other pages' private folders are left out to keep the tree
 * short.
 * app-tree.test.ts checks the list against the disk in both directions:
 * every listed path exists, and every route file on disk is listed. It also
 * checks every URL against resolveRoute(), so a route added, moved or removed
 * anywhere in app/ fails a test until this file catches up.
 *
 * Plain data: no node:fs here, because a Client Component imports it.
 */

export type TreeNodeKind =
  | "folder"
  | "dynamic"
  | "group"
  | "private"
  | "slot"
  | "intercept"
  | "page"
  | "layout"
  | "special"
  | "metadata"
  | "file";

export type TreeNode = {
  /** Repo-relative path. Folders have no trailing slash. */
  path: string;
  kind: TreeNodeKind;
  /** The URL this file serves, or null (folders, special files, slot and intercepting pages). */
  url: string | null;
  /** One line on the part this file or folder plays. */
  role: string;
};

export const FOLDER_KINDS: readonly TreeNodeKind[] = ["folder", "dynamic", "group", "private", "slot", "intercept"];

export function isFolderKind(kind: TreeNodeKind): boolean {
  return FOLDER_KINDS.includes(kind);
}

export const KIND_LABEL: Record<TreeNodeKind, string> = {
  folder: "Folder (route segment)",
  dynamic: "Dynamic segment",
  group: "Route group",
  private: "Private folder",
  slot: "Slot (parallel route)",
  intercept: "Intercepting route",
  page: "Page",
  layout: "Layout",
  special: "Special file",
  metadata: "Metadata file",
  file: "Plain file",
};

const LESSONS = "app/(lessons)";
const ARCH = `${LESSONS}/architecture`;
const PLAYGROUND = `${ARCH}/navigation/playground`;
const LAB = `${ARCH}/routing`;
const GALLERY = `${LAB}/gallery`;

/** The routing lab's real routes: a dynamic segment, and a modal built from a slot and an intercepted route. */
export const ROUTING_LAB_PATHS: readonly string[] = [
  `${LAB}/posts`,
  `${LAB}/posts/[slug]`,
  `${LAB}/posts/[slug]/page.tsx`,
  `${LAB}/posts/[slug]/loading.tsx`,
  `${LAB}/posts/[slug]/error.tsx`,
  `${LAB}/posts/[slug]/not-found.tsx`,
  GALLERY,
  `${GALLERY}/layout.tsx`,
  `${GALLERY}/page.tsx`,
  `${GALLERY}/photo`,
  `${GALLERY}/photo/[id]`,
  `${GALLERY}/photo/[id]/page.tsx`,
  `${GALLERY}/@modal`,
  `${GALLERY}/@modal/default.tsx`,
  `${GALLERY}/@modal/page.tsx`,
  `${GALLERY}/@modal/(.)photo`,
  `${GALLERY}/@modal/(.)photo/[id]`,
  `${GALLERY}/@modal/(.)photo/[id]/page.tsx`,
];

/** Depth-first, in the order the explorer shows them. */
export const APP_TREE: readonly TreeNode[] = [
  { path: "app", kind: "folder", url: null, role: "The root of the App Router. Every route lives under it." },
  {
    path: "app/layout.tsx",
    kind: "layout",
    url: null,
    role: "The root layout: renders <html> and <body>, the header and the footer around every route.",
  },
  { path: "app/page.tsx", kind: "page", url: "/", role: "The home page." },
  {
    path: "app/not-found.tsx",
    kind: "special",
    url: null,
    role: "The 404 UI for URLs that match no route and for notFound() calls that no closer not-found.tsx handles.",
  },
  { path: "app/globals.css", kind: "file", url: null, role: "Global styles and design tokens, imported by the root layout." },
  { path: "app/favicon.ico", kind: "metadata", url: "/favicon.ico", role: "The site icon." },
  { path: "app/_home", kind: "private", url: null, role: "Code that only the home page uses." },
  { path: "app/_home/snippets.ts", kind: "file", url: null, role: "The two code samples in the home page’s hero." },
  {
    path: LESSONS,
    kind: "group",
    url: null,
    role: "Gives every lesson page the sidebar layout without adding a segment to the URL.",
  },
  { path: `${LESSONS}/layout.tsx`, kind: "layout", url: null, role: "The module sidebar around every lesson page." },

  { path: ARCH, kind: "folder", url: null, role: "Module 1. Its subfolders hold the module’s other pages." },
  { path: `${ARCH}/page.tsx`, kind: "page", url: "/architecture", role: "This page: project anatomy." },
  {
    path: `${ARCH}/_lessons`,
    kind: "private",
    url: null,
    role: "This page’s five lessons, one file each. page.tsx imports them in order.",
  },
  {
    path: `${ARCH}/_lessons/organizing.tsx`,
    kind: "file",
    url: null,
    role: "The lesson on route groups and private folders.",
  },
  { path: `${ARCH}/_demos`, kind: "private", url: null, role: "The Client Component demos on this page, with their tests." },
  { path: `${ARCH}/_lib`, kind: "private", url: null, role: "Plain TypeScript behind the demos, with its tests." },
  {
    path: `${ARCH}/_lib/resolve-route.ts`,
    kind: "file",
    url: null,
    role: "The routing rules the explorer and the resolver apply to a path.",
  },
  { path: `${ARCH}/_components`, kind: "private", url: null, role: "Server Components used by the lessons." },
  { path: `${ARCH}/rendering`, kind: "folder", url: null, role: "Segment for the rendering page." },
  { path: `${ARCH}/rendering/page.tsx`, kind: "page", url: "/architecture/rendering", role: "Rendering and data flow." },
  { path: `${ARCH}/navigation`, kind: "folder", url: null, role: "Segment for the navigation page." },
  { path: `${ARCH}/navigation/page.tsx`, kind: "page", url: "/architecture/navigation", role: "Navigation." },
  {
    path: PLAYGROUND,
    kind: "folder",
    url: null,
    role: "The navigation playground: one layout with several pages below it.",
  },
  {
    path: `${PLAYGROUND}/layout.tsx`,
    kind: "layout",
    url: null,
    role: "Stays mounted while you move between the playground’s pages, so the state inside it survives.",
  },
  {
    path: `${PLAYGROUND}/page.tsx`,
    kind: "page",
    url: "/architecture/navigation/playground",
    role: "The playground’s overview page.",
  },
  { path: `${PLAYGROUND}/inbox`, kind: "folder", url: null, role: "Segment for the playground’s inbox." },
  {
    path: `${PLAYGROUND}/inbox/page.tsx`,
    kind: "page",
    url: "/architecture/navigation/playground/inbox",
    role: "The inbox, with links to the message pages.",
  },
  { path: `${PLAYGROUND}/drafts`, kind: "folder", url: null, role: "Segment for the playground’s drafts page." },
  {
    path: `${PLAYGROUND}/drafts/page.tsx`,
    kind: "page",
    url: "/architecture/navigation/playground/drafts",
    role: "A text area that keeps what you typed while the page is hidden.",
  },
  { path: `${PLAYGROUND}/archive`, kind: "folder", url: null, role: "Segment for the playground’s archive page." },
  {
    path: `${PLAYGROUND}/archive/page.tsx`,
    kind: "page",
    url: "/architecture/navigation/playground/archive",
    role: "A details element that stays open while the page is hidden.",
  },
  {
    path: `${PLAYGROUND}/messages`,
    kind: "folder",
    url: null,
    role: "A segment without a page.tsx, so /architecture/navigation/playground/messages itself is not a route.",
  },
  { path: `${PLAYGROUND}/messages/[id]`, kind: "dynamic", url: null, role: "Matches one message id." },
  {
    path: `${PLAYGROUND}/messages/[id]/page.tsx`,
    kind: "page",
    url: "/architecture/navigation/playground/messages/[id]",
    role: "One message. It reads the id from params inside Suspense.",
  },
  { path: LAB, kind: "folder", url: null, role: "The routing lab, with real dynamic, parallel and intercepted routes." },
  { path: `${LAB}/page.tsx`, kind: "page", url: "/architecture/routing", role: "The routing lab’s index page." },

  {
    path: `${LAB}/posts`,
    kind: "folder",
    url: null,
    role: "A segment without a page.tsx, so /architecture/routing/posts itself is not a route.",
  },
  { path: `${LAB}/posts/[slug]`, kind: "dynamic", url: null, role: "Matches one value from the URL: the post’s slug." },
  {
    path: `${LAB}/posts/[slug]/page.tsx`,
    kind: "page",
    url: "/architecture/routing/posts/[slug]",
    role: "One post. It reads the slug from params.",
  },
  { path: `${LAB}/posts/[slug]/loading.tsx`, kind: "special", url: null, role: "The fallback shown while a post loads." },
  { path: `${LAB}/posts/[slug]/error.tsx`, kind: "special", url: null, role: "Shown when rendering a post throws." },
  { path: `${LAB}/posts/[slug]/not-found.tsx`, kind: "special", url: null, role: "Shown when a post calls notFound()." },

  { path: GALLERY, kind: "folder", url: null, role: "A photo list whose photos open in a modal." },
  {
    path: `${GALLERY}/layout.tsx`,
    kind: "layout",
    url: null,
    role: "Receives the gallery page as children and the @modal slot as its modal prop.",
  },
  { path: `${GALLERY}/page.tsx`, kind: "page", url: "/architecture/routing/gallery", role: "The photo list." },
  { path: `${GALLERY}/photo`, kind: "folder", url: null, role: "A segment without a page.tsx of its own." },
  { path: `${GALLERY}/photo/[id]`, kind: "dynamic", url: null, role: "Matches one photo id." },
  {
    path: `${GALLERY}/photo/[id]/page.tsx`,
    kind: "page",
    url: "/architecture/routing/gallery/photo/[id]",
    role: "A photo as a full page: what a refresh or a shared link shows.",
  },
  { path: `${GALLERY}/@modal`, kind: "slot", url: null, role: "The gallery layout renders this slot as its modal prop." },
  {
    path: `${GALLERY}/@modal/default.tsx`,
    kind: "special",
    url: null,
    role: "What the slot shows after a full page load when nothing in it matches the URL.",
  },
  {
    path: `${GALLERY}/@modal/page.tsx`,
    kind: "page",
    url: null,
    role: "The slot’s content while the URL is the gallery itself.",
  },
  {
    path: `${GALLERY}/@modal/(.)photo`,
    kind: "intercept",
    url: null,
    role: "Intercepts the photo segment at the gallery’s level: the slot folder doesn’t count as a level.",
  },
  { path: `${GALLERY}/@modal/(.)photo/[id]`, kind: "dynamic", url: null, role: "The photo id, as in the real route." },
  {
    path: `${GALLERY}/@modal/(.)photo/[id]/page.tsx`,
    kind: "page",
    url: null,
    role: "The photo shown as a modal over the list during client-side navigation.",
  },

  { path: `${LESSONS}/hooks`, kind: "folder", url: null, role: "Segment for module 2." },
  { path: `${LESSONS}/hooks/page.tsx`, kind: "page", url: "/hooks", role: "Core hooks and state." },
  { path: `${LESSONS}/server-components`, kind: "folder", url: null, role: "Segment for module 3." },
  {
    path: `${LESSONS}/server-components/page.tsx`,
    kind: "page",
    url: "/server-components",
    role: "Server Components, Suspense and use().",
  },
  {
    path: `${LESSONS}/server-components/error.tsx`,
    kind: "special",
    url: null,
    role: "The error boundary for the Server Components page. If the page throws while rendering, it replaces the page, and the sidebar stays.",
  },
  { path: `${LESSONS}/actions`, kind: "folder", url: null, role: "Segment for module 4." },
  { path: `${LESSONS}/actions/page.tsx`, kind: "page", url: "/actions", role: "Actions, forms and optimistic UI." },
  { path: `${LESSONS}/concurrent`, kind: "folder", url: null, role: "Segment for module 5." },
  {
    path: `${LESSONS}/concurrent/page.tsx`,
    kind: "page",
    url: "/concurrent",
    role: "Context, transitions and concurrent rendering.",
  },
  { path: `${LESSONS}/effects`, kind: "folder", url: null, role: "Segment for module 6." },
  { path: `${LESSONS}/effects/page.tsx`, kind: "page", url: "/effects", role: "Escape hatches and useEffect discipline." },
];

export type TreeItem = { node: TreeNode; children: TreeItem[] };

export function parentPath(path: string): string | null {
  const slash = path.lastIndexOf("/");
  return slash === -1 ? null : path.slice(0, slash);
}

export function baseName(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1);
}

/** Nests the flat list by parent path, keeping the list order among siblings. */
export function buildTree(nodes: readonly TreeNode[] = APP_TREE): TreeItem[] {
  const items = new Map<string, TreeItem>();
  for (const node of nodes) items.set(node.path, { node, children: [] });
  const roots: TreeItem[] = [];
  for (const node of nodes) {
    const item = items.get(node.path);
    const parent = parentPath(node.path);
    const parentItem = parent === null ? undefined : items.get(parent);
    if (!item) continue;
    if (parentItem) parentItem.children.push(item);
    else roots.push(item);
  }
  return roots;
}

/**
 * The layouts that wrap a path, outermost first: every listed layout.tsx in
 * a folder that contains the path. A layout doesn't wrap itself, and a
 * folder's own layout wraps everything inside that folder.
 */
export function layoutChain(path: string, nodes: readonly TreeNode[] = APP_TREE): string[] {
  const layouts = new Set(nodes.filter((node) => node.kind === "layout").map((node) => node.path));
  const names = path.split("/");
  const chain: string[] = [];
  for (let depth = 1; depth <= names.length; depth++) {
    const layout = `${names.slice(0, depth).join("/")}/layout.tsx`;
    if (layout !== path && layouts.has(layout)) chain.push(layout);
  }
  return chain;
}

/** True when the router renders this node as part of a page, so a layout chain applies. */
export function isRendered(node: TreeNode): boolean {
  const insidePrivate = node.path.split("/").some((name) => name.startsWith("_"));
  return !insidePrivate && (node.kind === "page" || node.kind === "layout" || node.kind === "special");
}
