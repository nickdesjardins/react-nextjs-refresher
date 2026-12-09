/** A repo-relative file path, shown so the reader can open it in their editor. */
export function FilePath({ path }: { path: string }) {
  return (
    <code className="break-all font-mono text-[0.78rem] text-ink-2" title="Open this file in your editor">
      {path}
    </code>
  );
}
