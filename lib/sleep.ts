/**
 * Resolves after `ms` milliseconds. Used to simulate network/database latency
 * so streaming, pending states and optimistic updates are visible in demos.
 */
export function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
