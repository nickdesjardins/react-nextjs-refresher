/**
 * Removes the common leading indentation from a multi-line string and trims
 * blank first/last lines. Lets code snippets be written as indented template
 * literals inside source files while rendering flush-left.
 *
 * @example
 * dedent(`
 *     function hi() {
 *       return 1
 *     }
 * `) // "function hi() {\n  return 1\n}"
 */
export function dedent(input: string): string {
  const lines = input.replace(/\r\n/g, "\n").replace(/\t/g, "  ").split("\n");

  // Drop leading/trailing lines that are empty or whitespace-only.
  while (lines.length > 0 && lines[0].trim() === "") lines.shift();
  while (lines.length > 0 && lines[lines.length - 1].trim() === "") lines.pop();

  const indents = lines
    .filter((line) => line.trim() !== "")
    .map((line) => line.match(/^ */)?.[0].length ?? 0);
  const common = indents.length > 0 ? Math.min(...indents) : 0;

  return lines.map((line) => line.slice(common).trimEnd()).join("\n");
}
