import { describe, expect, it } from "vitest";
import { cleanText } from "./clean-text";

describe("cleanText", () => {
  it("trims, and turns whitespace runs, newlines and control characters into one space", () => {
    expect(cleanText("  Ada Lovelace  ")).toBe("Ada Lovelace");
    expect(cleanText("line one\n\n\tline two\r\n")).toBe("line one line two");
    expect(cleanText("a\u00A0\u00A0b\u3000c")).toBe("a b c");
    expect(cleanText("a\u0000b\u0007c\u007F")).toBe("a b c");
    expect(cleanText("ab\uD800cd")).toBe("ab cd");
  });

  it("removes bidi overrides and isolates but keeps directional marks", () => {
    expect(cleanText("abc\u202Edef\u202C")).toBe("abcdef");
    expect(cleanText("a\u2066b\u2069c")).toBe("abc");
    expect(cleanText("abc\u200Edef")).toBe("abc\u200Edef");
  });

  it("keeps at most four stacking marks on one letter", () => {
    expect(cleanText("Z\u0334\u0321\u0322\u0348\u0319\u0343\u033E")).toBe("Z\u0334\u0321\u0322\u0348");
    expect(cleanText("a\u0335\u0356\u035D\u034B")).toBe("a\u0335\u0356\u035D\u034B");
  });

  it("keeps counting across joiners, spacing marks and other invisible characters", () => {
    const stackingMarks = (text: string) => text.match(/[\p{Mn}\p{Me}]/gu)?.length ?? 0;
    // ZWNJ, ZWJ, a tag character, ZWSP, an unassigned invisible code point and a spacing mark (Devanagari visarga)
    for (const separator of ["\u200C", "\u200D", "\u{E0020}", "\u200B", "\u2065", "\u0903"]) {
      expect(stackingMarks(cleanText("Z" + `\u0334\u0321\u0322${separator}`.repeat(20)))).toBe(4);
    }
  });

  it("never makes text longer, and cleaning the result again changes nothing", () => {
    // NFC would split U+09DF (Bengali YYA) into two code units, which is why cleanText doesn't normalize.
    expect(cleanText("\u09DF".repeat(40))).toHaveLength(40);

    // Strings built from characters that each step changes. The seed is fixed, so every run checks the same ones.
    const alphabet = ["a", "Z", " ", "\t", "\n", "\u0000", "\u00A0", "\u200B", "\u200C", "\u200D", "\u200E",
      "\u202E", "\u2066", "\u2069", "\u0301", "\u0334", "\u0903", "\u1031", "\u103D", "\u09DF",
      "\u3164", "\u2065", "\uD83D", "\uDE00", "\uFEFF", "\u{E0020}"];
    let state = 1;
    // xorshift32: a small generator that stays within 32-bit integers.
    const next = () => {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return state >>> 0;
    };
    for (let i = 0; i < 2000; i++) {
      let input = "";
      const length = 1 + (next() % 16);
      for (let j = 0; j < length; j++) input += alphabet[next() % alphabet.length];
      const once = cleanText(input);
      expect(once.length, JSON.stringify(input)).toBeLessThanOrEqual(input.length);
      expect(cleanText(once), JSON.stringify(input)).toBe(once);
    }
  });

  it("leaves emoji sequences and real scripts unchanged", () => {
    const samples = [
      "\u{1F469}\u{1F3FD}\u200D\u{1F680} astronaut",
      "\u{1F468}\u200D\u{1F469}\u200D\u{1F467}\u200D\u{1F466}",
      "\u{1F1E8}\u{1F1E6}",
      "1\uFE0F\u20E3",
      "\u{1F3F4}\u{E0067}\u{E0062}\u{E0065}\u{E006E}\u{E0067}\u{E007F}",
      "สวัสดีครับ น้ำ",
      "مَرْحَبًا",
      "שָׁלוֹם",
      "नमस्ते क्षत्रिय",
      "می\u200Cخواهم",
      // Burmese: the name element Kyaw, and "mud", which puts four stacking marks on one letter
      "\u1000\u103B\u1031\u102C\u103A",
      "\u101B\u103D\u103E\u1036\u1037",
      // Hindi "French", the Tibetan syllable hrih, cantillated Hebrew, and Vietnamese typed with separate accents
      "\u092B\u093C\u094D\u0930\u0947\u0902\u091A",
      "\u0F67\u0FB2\u0F71\u0F72\u0F7F",
      "\u05D5\u05B0\u05E9\u05C1\u05B4\u05E9\u05BC\u05C1\u05B4\u05A3\u05D9\u05DD",
      "Tie\u0302\u0301ng Vie\u0323\u0302t",
    ];
    for (const sample of samples) {
      expect(cleanText(sample)).toBe(sample);
    }
  });

  it("returns an empty string when nothing visible is left", () => {
    const blanks = ["", "   ", "\u200B\u200B", "\u200B \u200B", "\u0301\u0301\u0301", "\u3164",
      "\u2800\u2800", "\uFEFF", "\u2065\u2065\u2065"];
    for (const blank of blanks) {
      expect(cleanText(blank)).toBe("");
    }
  });
});
