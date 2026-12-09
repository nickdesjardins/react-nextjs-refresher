import { actionsModule } from "./actions";
import { architectureModule } from "./architecture";
import { concurrentModule } from "./concurrent";
import { effectsModule } from "./effects";
import { hooksModule } from "./hooks";
import { serverComponentsModule } from "./server-components";
import type { ModuleEntry } from "./types";

export type { LessonEntry, ModuleEntry, ModulePage } from "./types";
export { getPage, lessonProps } from "./helpers";

/** All modules in recommended reading order. */
export const modules: ModuleEntry[] = [
  architectureModule,
  hooksModule,
  serverComponentsModule,
  actionsModule,
  concurrentModule,
  effectsModule,
];

export {
  actionsModule,
  architectureModule,
  concurrentModule,
  effectsModule,
  hooksModule,
  serverComponentsModule,
};
