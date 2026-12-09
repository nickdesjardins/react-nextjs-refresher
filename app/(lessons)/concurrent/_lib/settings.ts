/**
 * Fake settings service for /concurrent#async-transitions.
 *
 * Everything here runs in the browser with artificial latency. It is NOT a
 * Server Action: the actions module (/actions) covers those. Plain module.
 */
import { sleep } from "@/lib/sleep";

export type Theme = "light" | "dark" | "system";

export type Settings = { displayName: string; theme: Theme };

export const THEMES: readonly { value: Theme; label: string }[] = [
  { value: "light", label: "Light" },
  { value: "dark", label: "Dark" },
  { value: "system", label: "System" },
];

export const DEFAULT_SETTINGS: Settings = { displayName: "Ada Lovelace", theme: "system" };

/** How long the fake save takes. */
export const SAVE_DELAY_MS = 1000;

/** How long the fake profile-card request takes after a save. */
export const PROFILE_DELAY_MS = 800;

export const SAVE_FAILED_MESSAGE = "The settings service didn’t respond. Nothing was saved.";

/** Trims the name and falls back to a placeholder, so a blank field still saves something readable. */
export function normalizeSettings(settings: Settings): Settings {
  return { ...settings, displayName: settings.displayName.trim() || "Anonymous" };
}

/** Pretends to save. Rejects when `fail` is true, after the same delay. */
export async function saveSettings(settings: Settings, fail: boolean): Promise<Settings> {
  await sleep(SAVE_DELAY_MS);
  if (fail) throw new Error(SAVE_FAILED_MESSAGE);
  return normalizeSettings(settings);
}

/** Pretends to fetch the profile card for the saved settings. */
export async function loadProfile(settings: Settings): Promise<Settings> {
  await sleep(PROFILE_DELAY_MS);
  return settings;
}
