/**
 * A small matcher for dynamic route patterns, used by the pattern matcher demo
 * in /architecture#dynamic-and-advanced.
 *
 * It follows the tables in node_modules/next/dist/docs/app/api-reference/
 * file-conventions/dynamic-routes.md:
 * - [slug] matches exactly one segment:          /blog/a     gives { slug: "a" }
 * - [...slug] matches one or more segments:       /shop/a/b   gives { slug: ["a", "b"] }
 * - [[...slug]] also matches zero segments:       /shop       gives { slug: undefined }
 *
 * Segments are compared as written. The matcher ignores the query string, the
 * hash and empty segments, and doesn't decode percent escapes.
 */

export type PatternPart =
  | { kind: "static"; value: string }
  | { kind: "dynamic"; param: string }
  | { kind: "catch-all"; param: string }
  | { kind: "optional-catch-all"; param: string };

export type ParamValue = string | string[] | undefined;

export type MatchResult =
  | { matches: true; params: Record<string, ParamValue> }
  | { matches: false; reason: string };

function inner(segment: string, open: string, close: string): string | null {
  return segment.startsWith(open) && segment.endsWith(close) && segment.length > open.length + close.length
    ? segment.slice(open.length, segment.length - close.length)
    : null;
}

/** Splits "/blog/[slug]" into typed parts. A catch-all must come last. */
export function parsePattern(pattern: string): PatternPart[] {
  const parts = pattern
    .split("/")
    .filter((segment) => segment !== "")
    .map((segment): PatternPart => {
      const optional = inner(segment, "[[...", "]]");
      if (optional) return { kind: "optional-catch-all", param: optional };
      const catchAll = inner(segment, "[...", "]");
      if (catchAll) return { kind: "catch-all", param: catchAll };
      const dynamic = inner(segment, "[", "]");
      if (dynamic) return { kind: "dynamic", param: dynamic };
      return { kind: "static", value: segment };
    });
  const catchAllIndex = parts.findIndex((part) => part.kind === "catch-all" || part.kind === "optional-catch-all");
  if (catchAllIndex !== -1 && catchAllIndex !== parts.length - 1) {
    throw new Error(`A catch-all segment must be the last segment of "${pattern}".`);
  }
  return parts;
}

/** The path segments of a URL, without the query string, the hash or empty segments. */
export function urlSegments(url: string): string[] {
  const path = url.trim().split("#")[0].split("?")[0];
  return path.split("/").filter((segment) => segment !== "");
}

/** Does `url` match `pattern`, and with which params? */
export function matchPattern(pattern: string, url: string): MatchResult {
  const parts = parsePattern(pattern);
  const segments = urlSegments(url);
  const params: Record<string, ParamValue> = {};

  for (let index = 0; index < parts.length; index++) {
    const part = parts[index];
    const segment = segments[index];
    switch (part.kind) {
      case "static":
        if (segment === undefined) {
          return { matches: false, reason: `The URL ends before the “${part.value}” segment.` };
        }
        if (segment !== part.value) {
          return { matches: false, reason: `“${segment}” doesn’t match the static segment “${part.value}”.` };
        }
        break;
      case "dynamic":
        if (segment === undefined) {
          return {
            matches: false,
            reason: `[${part.param}] needs exactly one more segment, and the URL ends before it.`,
          };
        }
        params[part.param] = segment;
        break;
      case "catch-all": {
        const rest = segments.slice(index);
        if (rest.length === 0) {
          return {
            matches: false,
            reason: `[...${part.param}] needs at least one segment. [[...${part.param}]] would also match the URL without one.`,
          };
        }
        params[part.param] = rest;
        return { matches: true, params };
      }
      case "optional-catch-all": {
        const rest = segments.slice(index);
        params[part.param] = rest.length > 0 ? rest : undefined;
        return { matches: true, params };
      }
    }
  }

  if (segments.length > parts.length) {
    const leftover = segments.slice(parts.length).join("/");
    const lastPart = parts[parts.length - 1];
    return {
      matches: false,
      reason:
        lastPart?.kind === "dynamic"
          ? `[${lastPart.param}] matches exactly one segment, so “${leftover}” is left over.`
          : `Nothing in the pattern matches “${leftover}”.`,
    };
  }
  return { matches: true, params };
}

/** Prints params the way the Next.js docs do: { slug: ["a", "b"] }. */
export function formatParams(params: Record<string, ParamValue>): string {
  const entries = Object.entries(params).map(([key, value]) => {
    const printed =
      value === undefined
        ? "undefined"
        : Array.isArray(value)
          ? `[${value.map((item) => JSON.stringify(item)).join(", ")}]`
          : JSON.stringify(value);
    return `${key}: ${printed}`;
  });
  return entries.length === 0 ? "{}" : `{ ${entries.join(", ")} }`;
}

/** The params type for a pattern, as in the docs' table: { slug: string[] }. */
export function paramsType(pattern: string): string {
  const fields = parsePattern(pattern).flatMap((part) => {
    switch (part.kind) {
      case "static":
        return [];
      case "dynamic":
        return [`${part.param}: string`];
      case "catch-all":
        return [`${part.param}: string[]`];
      case "optional-catch-all":
        return [`${part.param}?: string[]`];
    }
  });
  return fields.length === 0 ? "{}" : `{ ${fields.join(", ")} }`;
}
