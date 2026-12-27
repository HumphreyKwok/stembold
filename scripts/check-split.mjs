// One-shot check of the bold rule. Run: node scripts/check-split.mjs
import "../src/split.js";

const { boldLength, findBoldParts } = globalThis.StemboldSplit;

// "|" marks where the bold part ends in the reference image.
const IMAGE_WORDS =
  "The| abil|ity to| commun|icate comp|lex id|eas clear|ly and| effect|ively is| one| of| the| " +
  "most| valu|able sk|ills in| profess|ional li|fe Success|ful commun|ication requ|ires a| deep| " +
  "under|standing of| both| the| sub|ject mat|ter and| the| intend|ed aud|ience";

// Text on the left, the bold parts we expect on the right.
const SENTENCES = [
  ["rename snake_case now", ["ren", "now"]],
  ["call useState here", ["call", "here"]],
  ["use foo.bar or run()", ["use", "or"]],
  ["see https://a.com/b today", ["see", "to"]],
  ["mail me@a.com or (www.a.com)", ["mail", "or"]],
  ["open src/app/main and ./run", ["open", "and"]],
  ["an h264 or mp3 file", ["an", "or", "file"]],
  ["add --force there", ["add", "th"]],
  ["GitHub and/or JavaScript", ["Git", "and", "or", "JavaS"]],
  ["don't use well-known e.g. this", ["don't", "use", "well", "kn", "e", "g", "this"]],
  ["What's the reader’s name", ["What", "the", "read", "name"]],
  ["O'Brien's soft\u00ADware caf\u0065\u0301", ["O'Br", "soft\u00AD", "cafe\u0301"]],
  ["我用React写程式", ["Re"]],
];

const show = (word, at) => `${word.slice(0, at)}|${word.slice(at)}`;

const imageResults = IMAGE_WORDS.split(" ").map((expected) => {
  const word = expected.replace("|", "");
  const actual = show(word, boldLength(word));
  return { expected, actual, ok: actual === expected };
});
const matched = imageResults.filter(({ ok }) => ok).length;
imageResults
  .filter(({ ok }) => !ok)
  .forEach(({ expected, actual }) => console.log(`differs: image ${expected}, rule ${actual}`));
console.log(`${matched}/${imageResults.length} match the image\n`);

const sentenceResults = SENTENCES.map(([text, expected]) => {
  const actual = findBoldParts(text).map(({ start, end }) => text.slice(start, end));
  const ok = JSON.stringify(actual) === JSON.stringify(expected);
  console.log(`${ok ? "ok   " : "WRONG"} ${text}  ->  ${actual.join(" ")}`);
  return ok;
});

const allGood = matched === 29 && sentenceResults.every(Boolean);
console.log(allGood ? "\nAll as expected" : "\nSomething differs from what we expect");
process.exitCode = allGood ? 0 : 1;
