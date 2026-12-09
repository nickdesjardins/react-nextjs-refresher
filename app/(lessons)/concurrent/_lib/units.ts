/**
 * Temperature units for /concurrent#context.
 * Plain module (no React), so Server Components, Client Components and tests
 * can all import it. The context object itself lives in ../_demos/units-context.ts,
 * because createContext only exists in the client build of React.
 */

export type Units = "celsius" | "fahrenheit";

export function toFahrenheit(celsius: number): number {
  return (celsius * 9) / 5 + 32;
}

/** Formats a Celsius reading in the chosen units, rounded to whole degrees. */
export function formatTemperature(celsius: number, units: Units): string {
  return units === "celsius" ? `${Math.round(celsius)} °C` : `${Math.round(toFahrenheit(celsius))} °F`;
}
