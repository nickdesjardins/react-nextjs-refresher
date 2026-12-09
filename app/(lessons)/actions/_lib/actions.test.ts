// @vitest-environment node
import { updateTag } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { removeGuestbookEntry, removeIdea, sendMessage, signGuestbook, upvoteIdea } from "./actions";
import { getGuestbookEntries, getIdeas, getMessages } from "./store";

// The real functions need a Next.js request, so they are spies here. Nothing compiles "use cache" under Vitest, so
// the cached reads run as plain functions and only need cacheLife and cacheTag to exist.
vi.mock("next/cache", () => ({
  updateTag: vi.fn(),
  refresh: vi.fn(),
  revalidatePath: vi.fn(),
  revalidateTag: vi.fn(),
  cacheLife: vi.fn(),
  cacheTag: vi.fn(),
  io: vi.fn(),
}));

// The fake latency would only slow the tests down.
vi.mock("@/lib/sleep", () => ({ sleep: async () => {} }));

const globalForDemo = globalThis as typeof globalThis & { __actionsLessonStore?: unknown };

beforeEach(() => {
  // The store seeds itself again on the next read or write, so every test starts from the same rows.
  delete globalForDemo.__actionsLessonStore;
  vi.clearAllMocks();
});

describe("removeGuestbookEntry", () => {
  it("expires the list even when no entry has that id", async () => {
    await removeGuestbookEntry("g-missing");

    expect(updateTag).toHaveBeenCalledTimes(1);
    expect(updateTag).toHaveBeenCalledWith("actions:guestbook");
    expect(await getGuestbookEntries()).toHaveLength(2);
  });

  it("removes the entry and expires the list", async () => {
    await removeGuestbookEntry("g-seed-1");

    expect((await getGuestbookEntries()).map((entry) => entry.id)).toEqual(["g-seed-2"]);
    expect(updateTag).toHaveBeenCalledWith("actions:guestbook");
  });
});

describe("removeIdea", () => {
  it("expires the list even when no idea has that id", async () => {
    await removeIdea("i-missing");

    expect(updateTag).toHaveBeenCalledWith("actions:ideas");
    expect(await getIdeas()).toHaveLength(3);
  });
});

describe("upvoteIdea", () => {
  it("reports an idea that is gone and still expires the list, so its row leaves the page", async () => {
    expect(await upvoteIdea("i-missing")).toEqual({
      ok: false,
      error: "That idea isn't on the board anymore.",
    });
    expect(updateTag).toHaveBeenCalledWith("actions:ideas");
  });
});

describe("sendMessage", () => {
  it("cleans the text and saves the message with the neutral author", async () => {
    const id = crypto.randomUUID();

    expect(await sendMessage({ id, text: "  Hi\u202E there \n ", failOnPurpose: false })).toEqual({ ok: true });
    expect((await getMessages()).at(-1)).toEqual({ id, author: "Visitor", text: "Hi there" });
  });

  it("refuses text with nothing visible and stores nothing", async () => {
    const result = await sendMessage({ id: crypto.randomUUID(), text: "\u200B\u200B", failOnPurpose: false });

    expect(result).toEqual({ ok: false, error: "Write a message first." });
    expect((await getMessages()).map((message) => message.id)).toEqual(["m-seed-1", "m-seed-2"]);
  });
});

describe("signGuestbook", () => {
  it("saves the cleaned name under a random id", async () => {
    const data = new FormData();
    data.append("name", "\u202EAda");
    data.append("message", "Hello");
    await signGuestbook(data);

    const added = (await getGuestbookEntries()).at(-1);
    expect(added).toMatchObject({ name: "Ada", message: "Hello" });
    expect(added?.id).toMatch(/^g-[0-9a-f]{8}$/);
  });
});
