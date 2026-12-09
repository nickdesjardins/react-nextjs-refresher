import { describe, expect, it } from "vitest";
import { ART_HEIGHT, ART_WIDTH, findPhoto, listPhotos, photoHref, type Shape } from "./photos";

/**
 * True when every coordinate of an SVG path is inside the canvas. The photos
 * use absolute commands only: H takes x values, V takes y values, and the
 * others (M, L, C, S, Q, T) take x,y pairs.
 */
function pathInsideArt(d: string): boolean {
  const tokens = d.match(/[A-Za-z]|-?\d+(?:\.\d+)?/g) ?? [];
  let command = "";
  let nextIsY = false;
  for (const token of tokens) {
    if (/[A-Za-z]/.test(token)) {
      if (token !== token.toUpperCase()) return false; // relative commands can't be checked this way
      command = token;
      nextIsY = false;
      continue;
    }
    const isY = command === "V" || (command !== "H" && nextIsY);
    const value = Number(token);
    if (value < 0 || value > (isY ? ART_HEIGHT : ART_WIDTH)) return false;
    if (command !== "H" && command !== "V") nextIsY = !nextIsY;
  }
  return tokens.length > 0;
}

/** True when the shape stays inside the artwork's coordinate space. */
function insideArt(shape: Shape): boolean {
  switch (shape.kind) {
    case "circle":
      return (
        shape.cx - shape.r >= 0 &&
        shape.cx + shape.r <= ART_WIDTH &&
        shape.cy - shape.r >= 0 &&
        shape.cy + shape.r <= ART_HEIGHT
      );
    case "rect":
      return shape.x >= 0 && shape.y >= 0 && shape.x + shape.width <= ART_WIDTH && shape.y + shape.height <= ART_HEIGHT;
    case "path":
      return pathInsideArt(shape.d);
  }
}

describe("gallery photos", () => {
  it("has six photos with unique ids and a description for the alt text", () => {
    const photos = listPhotos();
    expect(photos).toHaveLength(6);
    expect(new Set(photos.map((photo) => photo.id)).size).toBe(photos.length);
    for (const photo of photos) {
      expect(photo.description.length).toBeGreaterThan(0);
      expect(photo.shapes.length).toBeGreaterThan(0);
    }
  });

  it("draws every shape inside the canvas", () => {
    for (const photo of listPhotos()) {
      for (const shape of photo.shapes) {
        expect(insideArt(shape), `${photo.title}: ${JSON.stringify(shape)}`).toBe(true);
      }
    }
  });

  it("builds the lattice as a 6 by 4 grid", () => {
    expect(findPhoto("4")?.shapes).toHaveLength(24);
  });

  it("finds photos by id and returns null for unknown ids", () => {
    expect(findPhoto("3")?.title).toBe("Orbit");
    expect(findPhoto("99")).toBeNull();
  });

  it("builds photo URLs under the gallery", () => {
    expect(photoHref("3")).toBe("/architecture/routing/gallery/photo/3");
  });
});
