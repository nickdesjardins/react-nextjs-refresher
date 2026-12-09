import appPackage from "@/package.json";
import nextPackage from "next/package.json";
import { version as reactRuntimeVersion } from "react";

/**
 * Footer (Server Component). The versions are read on the server while the
 * static shell is prerendered, so this footer adds no JavaScript.
 *
 * Note the two React versions: package.json pins a stable React, but App
 * Router pages render with the React build that Next.js bundles internally
 * (a canary build that includes the stable APIs). `version` imported from
 * "react" in a Server Component reports that bundled build.
 */
export function SiteFooter() {
  return (
    <footer className="border-t border-rule">
      <div className="mx-auto w-full max-w-360 space-y-1 px-5 py-6 text-sm text-ink-3 sm:px-8">
        <p>
          Next.js {nextPackage.version}. package.json pins React {appPackage.dependencies.react}; App Router pages render
          with the React build bundled in Next.js ({reactRuntimeVersion}).
        </p>
        <p>Every demo runs live, and the file to read is named under it.</p>
      </div>
    </footer>
  );
}
