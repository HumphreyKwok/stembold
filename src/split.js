// Decides which leading letters of each English word are bold.
// Pure text logic: knows nothing about pages, so it can also run in Node.
(() => {
  const FULLY_BOLD_MAX_LETTERS = 4;
  const MIN_STEM_LETTERS = 3;
  const MAX_STEM_SHARE = 0.75;

  // Longest first, so "effectively" splits before "ively" and not before "ly".
  const ENDINGS = [
    "ications", "ication", "ational", "ations", "ically", "ation", "ating", "icate",
    "ience", "iance", "ional", "ition", "ively", "ities", "ments",
    "able", "ally", "ance", "ence", "eous", "hood", "ible", "ical", "ings", "ions",
    "ious", "less", "ment", "ness", "ship", "ward",
    "ant", "ary", "ate", "ent", "ers", "est", "ful", "ies", "ing", "ion", "ise",
    "ish", "ism", "ist", "ity", "ive", "ize", "ory", "ous",
    "al", "ed", "er", "ic", "ly",
  ].sort((a, b) => b.length - a.length);

  // Runs of text between spaces. Chinese, Japanese and Korean do not use spaces
  // around English words, so those scripts end a run too.
  const CHUNK = /[^\s\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]+/gu;

  // Latin letters, with inner apostrophes ("don't"), not touching digits or other letters.
  // \u00AD is the invisible soft hyphen some sites put inside long words.
  const WORD =
    /(?<![\p{L}\p{M}\p{N}\u00AD])\p{Script=Latin}[\p{Script=Latin}\p{M}\u00AD]*(?:['’][\p{Script=Latin}\p{M}\u00AD]+)*(?![\p{L}\p{M}\p{N}])/gu;

  const NOT_COUNTED_AS_LETTERS = /['’\u00AD\p{M}]/gu;

  // What's, reader's, they've: the part after the apostrophe is not part of the stem.
  const SHORT_FORM = /['’](?:s|t|re|ve|ll|d|m)$/i;

  const LEADING_PUNCTUATION = /^[("'“‘[{<]+/u;

  const CODE_LIKE = [
    /:\/\//, // https://example.com
    /^www\./i,
    /[^\s@]@[^\s@]/, // me@example.com
    /_/, // snake_case
    /\\/, // C:\folder
    /\w\(\)/, // call()
    /^--[a-z]/i, // --flag
    /^(?:~|\.{1,2})?\/\w/, // /usr, ./file, ~/file
    /\/[^/]*\//, // src/app/main, but not and/or
    /[\p{L}\p{N}]\.\p{L}{2}/u, // example.com, file.js, but not e.g.
  ];

  const CAMEL_CASE = /^\p{Ll}+\p{Lu}/u; // useState, but not GitHub

  const looksLikeCode = (chunk) => {
    const core = chunk.replace(LEADING_PUNCTUATION, "");
    return CODE_LIKE.some((pattern) => pattern.test(core));
  };

  const halfOf = (length) => {
    const roundUp = length % 2 === 1 && length >= 7;
    return Math.floor(length / 2) + (roundUp ? 1 : 0);
  };

  const boldLength = (word) => {
    const { length } = word;
    const letterCount = word.replace(NOT_COUNTED_AS_LETTERS, "").length;
    if (letterCount <= FULLY_BOLD_MAX_LETTERS) return length;

    const shortForm = word.search(SHORT_FORM);
    if (shortForm > 0) return boldLength(word.slice(0, shortForm));

    const lower = word.toLowerCase();
    const ending = ENDINGS.find((candidate) => {
      const stem = length - candidate.length;
      return (
        lower.endsWith(candidate) && stem >= MIN_STEM_LETTERS && stem / length <= MAX_STEM_SHARE
      );
    });
    return ending ? length - ending.length : halfOf(length);
  };

  const findBoldParts = (text) =>
    [...text.matchAll(CHUNK)]
      .filter(([chunk]) => !looksLikeCode(chunk))
      .flatMap((chunkMatch) =>
        [...chunkMatch[0].matchAll(WORD)]
          .filter(([word]) => !CAMEL_CASE.test(word))
          .map((wordMatch) => {
            const start = chunkMatch.index + wordMatch.index;
            return { start, end: start + boldLength(wordMatch[0]) };
          }),
      );

  globalThis.StemboldSplit = Object.freeze({ boldLength, findBoldParts });
})();
