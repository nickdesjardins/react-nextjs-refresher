/**
 * Server-side syntax highlighting with Shiki.
 *
 * Why this lives on the server:
 *   Shiki ships TextMate grammars, themes and a regex engine. Running it in a
 *   Server Component means none of that code is sent to the browser: the
 *   client receives finished HTML. In a client-rendered app this whole library
 *   would be part of the JavaScript bundle.
 *
 * Why `"use cache"`:
 *   With `cacheComponents: true`, the result of `highlight()` is cached and
 *   computed while the static shell is prerendered at build time, so the
 *   highlighted code ships as plain HTML and costs nothing per request.
 *   `cacheLife("max")` says: this output practically never changes.
 */
import { cacheLife } from "next/cache";
import { createHighlighterCore, type HighlighterCore } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";

export type CodeLang = "tsx" | "ts" | "css" | "html" | "bash" | "json" | "text";

const LANG_IDS: Record<CodeLang, string> = {
  tsx: "tsx",
  ts: "typescript",
  css: "css",
  html: "html",
  bash: "bash",
  json: "json",
  text: "text",
};

// One highlighter per server process, created lazily on first use.
let highlighterPromise: Promise<HighlighterCore> | undefined;

function getHighlighter(): Promise<HighlighterCore> {
  highlighterPromise ??= createHighlighterCore({
    themes: [import("@shikijs/themes/vitesse-light"), import("@shikijs/themes/vitesse-dark")],
    langs: [
      import("@shikijs/langs/tsx"),
      import("@shikijs/langs/typescript"),
      import("@shikijs/langs/css"),
      import("@shikijs/langs/html"),
      import("@shikijs/langs/bash"),
      import("@shikijs/langs/json"),
    ],
    // The JavaScript regex engine avoids loading a WebAssembly binary.
    engine: createJavaScriptRegexEngine(),
  });
  return highlighterPromise;
}

/** Returns highlighted HTML for `code`. Both themes are emitted as CSS variables. */
export async function highlight(code: string, lang: CodeLang = "tsx"): Promise<string> {
  "use cache";
  cacheLife("max");

  const highlighter = await getHighlighter();
  return highlighter.codeToHtml(code, {
    lang: LANG_IDS[lang],
    themes: { light: "vitesse-light", dark: "vitesse-dark" },
    // `false` = no inline default color; globals.css picks light/dark via
    // the --shiki-light / --shiki-dark variables.
    defaultColor: false,
  });
}
