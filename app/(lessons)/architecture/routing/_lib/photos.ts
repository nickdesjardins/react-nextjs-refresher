/**
 * The gallery's "photos": six abstract compositions described as SVG shapes.
 *
 * Plain data and pure helpers, so Server Components, the client modal's
 * tests and the lesson page can all import it. The artwork uses only the
 * neutral ink and paper tokens: blue and marigold mean server and client in
 * this app, so the pictures stay out of those colors.
 */

export const GALLERY_PATH = "/architecture/routing/gallery";

/** Neutral color tokens; <PhotoArt> maps each one to a Tailwind fill class. */
export type Tone = "ink" | "ink-2" | "ink-3" | "rule" | "rule-strong" | "surface" | "sunken" | "paper";

export type Shape =
  | { kind: "circle"; cx: number; cy: number; r: number; tone: Tone }
  | { kind: "rect"; x: number; y: number; width: number; height: number; tone: Tone }
  | { kind: "path"; d: string; tone: Tone };

export type Photo = {
  id: string;
  title: string;
  /** Describes the picture; used as its alt text. */
  description: string;
  background: Tone;
  shapes: Shape[];
};

/** Every composition is drawn in this coordinate space (4:3). */
export const ART_WIDTH = 160;
export const ART_HEIGHT = 120;

// A 6 x 4 grid of squares for "Lattice", built once from its row and column.
const LATTICE_TONES: Tone[] = ["ink", "rule-strong", "ink-3"];
const latticeSquares: Shape[] = Array.from({ length: 24 }, (_, index) => {
  const row = Math.floor(index / 6);
  const column = index % 6;
  return {
    kind: "rect",
    x: 14 + column * 23,
    y: 16 + row * 23,
    width: 17,
    height: 17,
    tone: LATTICE_TONES[(row + column) % LATTICE_TONES.length],
  };
});

const PHOTOS: readonly Photo[] = [
  {
    id: "1",
    title: "Tide",
    description: "A pale sun above three wave bands that darken toward the bottom.",
    background: "sunken",
    shapes: [
      { kind: "circle", cx: 118, cy: 34, r: 18, tone: "rule-strong" },
      { kind: "path", d: "M0 70 C20 60 40 80 60 70 S100 60 120 70 S150 80 160 70 V120 H0 Z", tone: "ink-3" },
      { kind: "path", d: "M0 86 C20 76 40 96 60 86 S100 76 120 86 S150 96 160 86 V120 H0 Z", tone: "ink-2" },
      { kind: "path", d: "M0 102 C20 92 40 112 60 102 S100 92 120 102 S150 112 160 102 V120 H0 Z", tone: "ink" },
    ],
  },
  {
    id: "2",
    title: "Ridge",
    description: "Three overlapping mountain peaks under a small moon, the nearest peak darkest.",
    background: "surface",
    shapes: [
      { kind: "circle", cx: 30, cy: 26, r: 8, tone: "ink-3" },
      { kind: "path", d: "M0 120 L44 50 L88 120 Z", tone: "rule-strong" },
      { kind: "path", d: "M40 120 L96 32 L152 120 Z", tone: "ink-3" },
      { kind: "path", d: "M92 120 L130 66 L160 104 V120 Z", tone: "ink" },
    ],
  },
  {
    id: "3",
    title: "Orbit",
    description: "A dark disc inside a thin ring, with two small moons beside it.",
    background: "surface",
    shapes: [
      { kind: "circle", cx: 80, cy: 60, r: 44, tone: "rule-strong" },
      { kind: "circle", cx: 80, cy: 60, r: 41, tone: "surface" },
      { kind: "circle", cx: 80, cy: 60, r: 22, tone: "ink" },
      { kind: "circle", cx: 117, cy: 38, r: 7, tone: "ink-2" },
      { kind: "circle", cx: 48, cy: 90, r: 5, tone: "ink-3" },
    ],
  },
  {
    id: "4",
    title: "Lattice",
    description: "A grid of six by four squares in three repeating tones.",
    background: "surface",
    shapes: latticeSquares,
  },
  {
    id: "5",
    title: "Dunes",
    description: "Three layers of rolling dunes under an empty sky.",
    background: "sunken",
    shapes: [
      { kind: "path", d: "M0 64 Q40 40 80 60 T160 56 V120 H0 Z", tone: "rule" },
      { kind: "path", d: "M0 82 Q50 58 100 80 T160 76 V120 H0 Z", tone: "rule-strong" },
      { kind: "path", d: "M0 100 Q30 84 70 98 T160 94 V120 H0 Z", tone: "ink-3" },
    ],
  },
  {
    id: "6",
    title: "Harbor",
    description: "A row of tall and short buildings standing on a waterline, with streaks of reflection.",
    background: "surface",
    shapes: [
      { kind: "rect", x: 0, y: 84, width: 160, height: 36, tone: "sunken" },
      { kind: "rect", x: 14, y: 44, width: 18, height: 40, tone: "ink-2" },
      { kind: "rect", x: 36, y: 30, width: 14, height: 54, tone: "ink" },
      { kind: "rect", x: 54, y: 52, width: 22, height: 32, tone: "ink-3" },
      { kind: "rect", x: 80, y: 38, width: 16, height: 46, tone: "ink" },
      { kind: "rect", x: 100, y: 58, width: 26, height: 26, tone: "ink-2" },
      { kind: "rect", x: 130, y: 46, width: 16, height: 38, tone: "ink-3" },
      { kind: "rect", x: 18, y: 92, width: 30, height: 3, tone: "rule-strong" },
      { kind: "rect", x: 70, y: 100, width: 40, height: 3, tone: "rule-strong" },
      { kind: "rect", x: 120, y: 108, width: 26, height: 3, tone: "rule-strong" },
    ],
  },
];

export function listPhotos(): readonly Photo[] {
  return PHOTOS;
}

/** The photo with this id, or null when there is none. */
export function findPhoto(id: string): Photo | null {
  return PHOTOS.find((photo) => photo.id === id) ?? null;
}

export function photoHref(id: string): string {
  return `${GALLERY_PATH}/photo/${id}`;
}
