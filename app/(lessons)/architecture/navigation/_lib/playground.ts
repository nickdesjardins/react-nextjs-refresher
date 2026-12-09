/**
 * Routes and sample data for the navigation playground
 * (/architecture/navigation/playground). Plain module: Server Components,
 * Client Components, the Server Action and tests all import it.
 */

export const LESSONS_HREF = "/architecture/navigation";
export const PLAYGROUND_HREF = `${LESSONS_HREF}/playground`;

/** Lesson anchors on /architecture/navigation that playground pages link back to. */
export type LessonAnchor =
  | "link-and-prefetching"
  | "router-hooks"
  | "search-params-state"
  | "imperative-navigation"
  | "persistent-layouts";

export function lessonHref(anchor: LessonAnchor): string {
  return `${LESSONS_HREF}#${anchor}`;
}

/**
 * The tabs are static folders (playground/inbox, playground/drafts, ...),
 * not one [tab] segment, so each tab is a separate page with its own state.
 */
export const PLAYGROUND_TABS = [
  { id: "inbox", label: "Inbox" },
  { id: "drafts", label: "Drafts" },
  { id: "archive", label: "Archive" },
] as const;

export type TabId = (typeof PLAYGROUND_TABS)[number]["id"];

export function isTabId(value: unknown): value is TabId {
  return PLAYGROUND_TABS.some((tab) => tab.id === value);
}

export function tabHref(id: TabId): string {
  return `${PLAYGROUND_HREF}/${id}`;
}

export function tabLabel(id: TabId): string {
  return PLAYGROUND_TABS.find((tab) => tab.id === id)?.label ?? id;
}

export type Message = { id: string; from: string; subject: string; body: string };

/** Messages live at playground/messages/[id], the playground's one dynamic route. */
export const MESSAGES: readonly Message[] = [
  {
    id: "1",
    from: "Router",
    subject: "Your layout stayed put",
    body: "Open this from another playground page and only the page panel is replaced. The tabs, the layout counter and the note belong to the layout, which the server doesn’t render again. The active tab and the hooks readout still update, because they read the URL in the browser.",
  },
  {
    id: "2",
    from: "useParams",
    subject: "This page has a dynamic segment",
    body: "The folder for this page is called [id]. Look at the router hooks panel: useParams returns the id from the URL, and useSelectedLayoutSegments lists both segments.",
  },
  {
    id: "3",
    from: "Activity",
    subject: "Hidden, not gone",
    body: "Pages you leave are hidden instead of unmounted. Go back to a tab you counted on: its counter is where you left it.",
  },
];

export function getMessage(id: string): Message | undefined {
  return MESSAGES.find((message) => message.id === id);
}

export function messageHref(id: string): string {
  return `${PLAYGROUND_HREF}/messages/${id}`;
}

/** Short, readable label for a path this module renders, used in logs and the visit list. */
export function describePath(pathname: string): string {
  if (pathname === LESSONS_HREF) return "Navigation lessons";
  if (pathname === PLAYGROUND_HREF) return "Playground overview";
  const rest = pathname.startsWith(`${PLAYGROUND_HREF}/`) ? pathname.slice(PLAYGROUND_HREF.length + 1) : null;
  if (rest === null) return pathname;
  if (isTabId(rest)) return `${tabLabel(rest)} tab`;
  const message = /^messages\/([^/]+)$/.exec(rest);
  if (message) return `Message ${decodeURIComponent(message[1])}`;
  return pathname;
}
