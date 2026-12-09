import { createContext } from "react";
import type { Units } from "../_lib/units";

/**
 * The context for /concurrent#context.
 *
 * createContext exists only in the client build of React (Server Components
 * resolve a build without it), so only Client Components import this module.
 * No "use client" is needed: the directive marks component entry points that
 * Server Components import, and no Server Component imports this file.
 *
 * The default value applies when no <UnitsContext value> is above the reader.
 */
export const UnitsContext = createContext<Units>("celsius");
