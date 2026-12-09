/**
 * Layout for every lesson page.
 *
 * "(lessons)" is a ROUTE GROUP: the parentheses keep the folder name out of
 * the URL (/hooks, not /lessons/hooks). It exists only so these pages can
 * share this sidebar layout while the home page at "/" does not.
 *
 * Like every layout, it stays mounted when you move between lesson pages:
 * the sidebar keeps its scroll position and is not re-rendered.
 */
import type { ReactNode } from "react";
import { ModuleNav } from "@/components/site/module-nav";

export default function LessonsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto grid w-full max-w-360 lg:grid-cols-[17.5rem_minmax(0,1fr)]">
      <aside className="hidden border-r border-rule lg:block">
        <div className="sticky top-14 max-h-[calc(100dvh-3.5rem)] overflow-y-auto px-4 py-8">
          <ModuleNav />
        </div>
      </aside>

      <div className="min-w-0 px-5 pb-16 pt-8 sm:px-8 lg:px-12 xl:pl-24">
        {/* On small screens the module list collapses into a native disclosure (no JS). */}
        <details className="mb-8 rounded-lg border border-rule bg-surface px-3 py-2 lg:hidden">
          <summary className="cursor-pointer py-1 font-bold text-ink">All modules</summary>
          <div className="mt-3 pb-2">
            <ModuleNav />
          </div>
        </details>

        <div className="max-w-240">{children}</div>
      </div>
    </div>
  );
}
