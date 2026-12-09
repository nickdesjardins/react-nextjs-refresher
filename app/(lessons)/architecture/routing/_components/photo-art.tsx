import { cx } from "@/lib/cx";
import { ART_HEIGHT, ART_WIDTH, type Photo, type Tone } from "../_lib/photos";

// Full class names, so Tailwind finds them when it scans this file.
const FILL: Record<Tone, string> = {
  ink: "fill-ink",
  "ink-2": "fill-ink-2",
  "ink-3": "fill-ink-3",
  rule: "fill-rule",
  "rule-strong": "fill-rule-strong",
  surface: "fill-surface",
  sunken: "fill-sunken",
  paper: "fill-paper",
};

/**
 * Draws a gallery photo as inline SVG. No image files: the artwork is data
 * from _lib/photos.ts, and the tokens switch with the color scheme.
 *
 * A Server Component with no state. The intercepted modal page renders it on
 * the server and passes it to the client <PhotoModal> as children, so none of
 * this code ships to the browser.
 *
 * `decorative` hides the picture from assistive technology, for thumbnails
 * whose link text already names the photo.
 */
export function PhotoArt({
  photo,
  decorative = false,
  className,
}: {
  photo: Photo;
  decorative?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox={`0 0 ${ART_WIDTH} ${ART_HEIGHT}`}
      className={cx("block h-auto w-full", className)}
      {...(decorative ? { "aria-hidden": true } : { role: "img", "aria-label": photo.description })}
    >
      <rect width={ART_WIDTH} height={ART_HEIGHT} className={FILL[photo.background]} />
      {photo.shapes.map((shape, index) => {
        const className = FILL[shape.tone];
        switch (shape.kind) {
          case "circle":
            return <circle key={index} cx={shape.cx} cy={shape.cy} r={shape.r} className={className} />;
          case "rect":
            return (
              <rect
                key={index}
                x={shape.x}
                y={shape.y}
                width={shape.width}
                height={shape.height}
                className={className}
              />
            );
          case "path":
            return <path key={index} d={shape.d} className={className} />;
        }
      })}
    </svg>
  );
}
