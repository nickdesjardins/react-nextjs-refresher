/**
 * Cleans text that visitors type into the demos on /actions. The server runs
 * it before it validates and saves the text, and the message thread also runs
 * it in the browser, so the optimistic copy shows what the server will save.
 * Other visitors can see the saved lists, so one entry shouldn't be able to
 * reorder or smear the text around it.
 *
 * - Removes the bidi embedding, override and isolate controls (U+202A to
 *   U+202E and U+2066 to U+2069), which can make text display in a different
 *   order than it was typed. Marks such as U+200E (LRM) stay.
 * - Turns control characters and runs of whitespace, newlines included, into
 *   one space, then trims.
 * - Keeps at most four stacking marks (nonspacing or enclosing marks, such as
 *   accents) on one letter. Spacing marks, joiners and other invisible
 *   characters between them don't restart the count. Four is enough for
 *   everyday text, such as Burmese ရွှံ့ ("mud"), and limits how far "zalgo"
 *   text can spill onto nearby lines. Rare text with five or more on one
 *   letter, such as some Sanskrit syllables written in Tibetan, loses the
 *   extra marks.
 * - Returns "" when nothing visible is left, such as a name made only of
 *   zero-width spaces.
 *
 * Every step removes characters or collapses runs, so the result is never
 * longer than the input, and text that fits a field's maxLength fits the
 * server's limit too. That is why there is no NFC step: NFC splits some
 * letters, such as the Bengali letter U+09DF, into two code units. Cleaning
 * the result again changes nothing.
 *
 * Zero-width joiners and non-joiners stay, so emoji sequences and the words
 * that need them keep working.
 *
 * A plain module, so the browser can run it too: the Server Actions, the
 * validators and the message thread's Client Component import it.
 */

const BIDI_CONTROLS = /[\u202A-\u202E\u2066-\u2069]/g;

// \p{Cs} matches a lone surrogate: half of an emoji, which renders as a box.
const CONTROLS_AND_SPACES = /[\p{Cc}\p{Cs}\s]+/gu;

// What can follow a letter without starting a new one on screen: marks of every
// kind, format characters such as ZWJ, ZWNJ and tags, and the other code points
// that render as nothing (\p{DI}, the Hangul fillers included). Only nonspacing
// and enclosing marks stack on the letter, so only they count toward the cap.
const MARK_RUN = /[\p{M}\p{Cf}\p{DI}]+/gu;
const STACKING_MARK = /[\p{Mn}\p{Me}]/u;
const MAX_STACKING_MARKS = 4;

// Spaces, format characters, marks and the code points that render as nothing,
// plus the blank braille pattern.
const NOTHING_VISIBLE = /^[\s\p{Cf}\p{M}\p{DI}\u2800]*$/u;

function capStackingMarks(run: string): string {
  let stacked = 0;
  let kept = "";
  for (const char of run) {
    if (STACKING_MARK.test(char)) {
      stacked += 1;
      if (stacked > MAX_STACKING_MARKS) continue;
    }
    kept += char;
  }
  return kept;
}

export function cleanText(value: string): string {
  const cleaned = value
    .replace(BIDI_CONTROLS, "")
    .replace(CONTROLS_AND_SPACES, " ")
    .replace(MARK_RUN, capStackingMarks)
    .trim();
  return NOTHING_VISIBLE.test(cleaned) ? "" : cleaned;
}
